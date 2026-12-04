import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

interface StoredUser {
  id: string;
  username: string;
  email: string;
  contactNumber?: string;
  passwordHash: string;
  salt: string;
  isGuest?: boolean;
  createdAt: string;
}

interface SessionRecord {
  token: string;
  userId: string;
  expiresAt: number;
}

// In-memory auth store for active runtime sessions
const usersById = new Map<string, StoredUser>();
const sessionsByToken = new Map<string, SessionRecord>();

// Simple file persistence for registered accounts (guests are never saved).
// Set DATA_DIR to a persistent disk/volume in production. On hosts with an
// ephemeral filesystem the file can still be lost on redeploy.
const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

function loadUsersFromDisk(): void {
  try {
    if (!fs.existsSync(USERS_FILE)) return;
    const raw = JSON.parse(fs.readFileSync(USERS_FILE, 'utf8')) as StoredUser[];
    if (!Array.isArray(raw)) return;
    for (const u of raw) {
      if (u && typeof u.id === 'string' && !u.isGuest) usersById.set(u.id, u);
    }
  } catch (err) {
    console.warn('Could not load saved accounts:', err instanceof Error ? err.message : err);
  }
}

function saveUsersToDisk(): void {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const registered = Array.from(usersById.values()).filter((u) => !u.isGuest);
    const tmp = `${USERS_FILE}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(registered, null, 2), { mode: 0o600 });
    fs.renameSync(tmp, USERS_FILE);
  } catch (err) {
    console.warn('Could not save accounts:', err instanceof Error ? err.message : err);
  }
}

loadUsersFromDisk();

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function verifyPassword(password: string, salt: string, storedHash: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(storedHash, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

function createSessionToken(userId: string): string {
  const raw = crypto.randomBytes(32).toString('hex');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(`${userId}.${raw}`).digest('hex');
  const token = `${raw}.${sig}`;
  sessionsByToken.set(token, {
    token,
    userId,
    expiresAt: Date.now() + 1000 * 60 * 60 * 24 * 7,
  });
  return token;
}

function sanitizeUser(user: StoredUser) {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    contactNumber: user.contactNumber || '',
    isGuest: Boolean(user.isGuest),
    createdAt: user.createdAt,
  };
}

interface AuthedRequest extends Request {
  authUser?: StoredUser;
  authToken?: string;
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = authHeader.slice(7).trim();
  const session = sessionsByToken.get(token);
  if (!session || session.expiresAt < Date.now()) {
    if (session) sessionsByToken.delete(token);
    res.status(401).json({ error: 'Session expired. Please sign in again.' });
    return;
  }
  const user = usersById.get(session.userId);
  if (!user) {
    res.status(401).json({ error: 'Account not found.' });
    return;
  }
  req.authUser = user;
  req.authToken = token;
  next();
}

function findUserByIdentifier(identifier: string): StoredUser | undefined {
  const norm = identifier.trim().toLowerCase();
  for (const user of usersById.values()) {
    if (user.isGuest) continue;
    if (user.email.toLowerCase() === norm || user.username.toLowerCase() === norm) {
      return user;
    }
  }
  return undefined;
}

function isSafeHttpUrl(urlStr: string): boolean {
  try {
    const parsed = new URL(urlStr);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Basic hardening: security headers and a small in-memory rate limiter
  // (protects the AI key from abuse; limits are generous for normal use).
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  const rateHits = new Map<string, { count: number; resetAt: number }>();
  const rateLimit =
    (max: number, windowMs: number) => (req: Request, res: Response, next: NextFunction) => {
      const now = Date.now();
      if (rateHits.size > 5000) {
        for (const [k, v] of rateHits) if (v.resetAt < now) rateHits.delete(k);
      }
      const key = `${req.ip}:${req.baseUrl}`;
      const entry = rateHits.get(key);
      if (!entry || entry.resetAt < now) {
        rateHits.set(key, { count: 1, resetAt: now + windowMs });
        next();
        return;
      }
      entry.count += 1;
      if (entry.count > max) {
        res.status(429).json({ error: 'Too many requests. Please wait a minute and try again.' });
        return;
      }
      next();
    };
  app.use('/api/auth', rateLimit(60, 60_000));
  app.use('/api/aura', rateLimit(30, 60_000));
  app.use('/api/feed', rateLimit(30, 60_000));

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      auraConfigured: Boolean(process.env.GEMINI_API_KEY || process.env.POLLINATIONS_API_KEY),
      pollinationsConfigured: Boolean(process.env.POLLINATIONS_API_KEY),
    });
  });

  // Register new account
  app.post('/api/auth/register', (req, res) => {
    const { username, email, password, contactNumber } = req.body ?? {};
    const cleanUser = typeof username === 'string' ? username.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const cleanPass = typeof password === 'string' ? password : '';
    const cleanContact = typeof contactNumber === 'string' ? contactNumber.trim().slice(0, 24) : '';

    if (cleanUser.length < 3 || cleanUser.length > 32) {
      res.status(400).json({ error: 'Username must be between 3 and 32 characters.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (cleanPass.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }

    for (const existing of usersById.values()) {
      if (existing.isGuest) continue;
      if (existing.email.toLowerCase() === cleanEmail) {
        res.status(409).json({ error: 'An account with this email already exists.' });
        return;
      }
      if (existing.username.toLowerCase() === cleanUser.toLowerCase()) {
        res.status(409).json({ error: 'That username is already taken.' });
        return;
      }
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const passwordHash = hashPassword(cleanPass, salt);
    const user: StoredUser = {
      id: `usr_${crypto.randomUUID()}`,
      username: cleanUser,
      email: cleanEmail,
      contactNumber: cleanContact,
      passwordHash,
      salt,
      isGuest: false,
      createdAt: new Date().toISOString(),
    };

    usersById.set(user.id, user);
    saveUsersToDisk();
    const token = createSessionToken(user.id);
    res.status(201).json({ token, user: sanitizeUser(user) });
  });

  // Login with email or username
  app.post('/api/auth/login', (req, res) => {
    const { identifier, password } = req.body ?? {};
    const cleanId = typeof identifier === 'string' ? identifier.trim() : '';
    const cleanPass = typeof password === 'string' ? password : '';

    if (!cleanId || !cleanPass) {
      res.status(400).json({ error: 'Please enter both your email/username and password.' });
      return;
    }

    const user = findUserByIdentifier(cleanId);
    if (!user || !verifyPassword(cleanPass, user.salt, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid credentials. Check your email/username and password.' });
      return;
    }

    const token = createSessionToken(user.id);
    res.json({ token, user: sanitizeUser(user) });
  });

  // Anonymous guest session (no personal info required)
  app.post('/api/auth/guest', (_req, res) => {
    const id = `guest_${crypto.randomUUID()}`;
    const guestUser: StoredUser = {
      id,
      username: 'Anonymous Student',
      email: '',
      contactNumber: '',
      passwordHash: '',
      salt: '',
      isGuest: true,
      createdAt: new Date().toISOString(),
    };
    usersById.set(id, guestUser);
    const token = createSessionToken(id);
    res.status(201).json({ token, user: sanitizeUser(guestUser) });
  });

  // Forgot password request (privacy-preserving response)
  app.post('/api/auth/forgot-password', (req, res) => {
    const { identifier } = req.body ?? {};
    const cleanId = typeof identifier === 'string' ? identifier.trim() : '';
    if (!cleanId) {
      res.status(400).json({ error: 'Please enter your email address or username.' });
      return;
    }
    // Always return a neutral message so account existence is never leaked
    res.json({
      ok: true,
      message:
        'If an account matches that email or username, recovery instructions have been prepared. In this local preview, you can also create a fresh account or continue anonymously.',
    });
  });

  // Authenticated session check
  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
    res.json({ user: sanitizeUser(req.authUser!) });
  });

  // Update account details
  app.patch('/api/auth/account', requireAuth, (req: AuthedRequest, res) => {
    const user = req.authUser!;
    const { username, email, contactNumber } = req.body ?? {};
    if (typeof username === 'string' && username.trim().length >= 3 && username.trim().length <= 32) {
      user.username = username.trim();
    }
    if (typeof email === 'string' && (!email.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))) {
      user.email = email.trim().toLowerCase();
    }
    if (typeof contactNumber === 'string') {
      user.contactNumber = contactNumber.trim().slice(0, 24);
    }
    if (!user.isGuest) saveUsersToDisk();
    res.json({ user: sanitizeUser(user) });
  });

  // Change password for registered accounts
  app.post('/api/auth/change-password', requireAuth, (req: AuthedRequest, res) => {
    const user = req.authUser!;
    if (user.isGuest) {
      res.status(400).json({ error: 'Anonymous guest sessions do not have a password. Register an account to set one.' });
      return;
    }
    const { currentPassword, newPassword } = req.body ?? {};
    if (typeof currentPassword !== 'string' || typeof newPassword !== 'string') {
      res.status(400).json({ error: 'Both current and new passwords are required.' });
      return;
    }
    if (newPassword.length < 8) {
      res.status(400).json({ error: 'New password must be at least 8 characters long.' });
      return;
    }
    if (!verifyPassword(currentPassword, user.salt, user.passwordHash)) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }
    const nextSalt = crypto.randomBytes(16).toString('hex');
    user.salt = nextSalt;
    user.passwordHash = hashPassword(newPassword, nextSalt);
    saveUsersToDisk();
    res.json({ ok: true, message: 'Password updated successfully.' });
  });

  // Logout
  app.post('/api/auth/logout', requireAuth, (req: AuthedRequest, res) => {
    if (req.authToken) {
      sessionsByToken.delete(req.authToken);
    }
    res.json({ ok: true });
  });

  const LANGUAGE_NAMES: Record<string, string> = {
    en: 'English',
    hi: 'Hindi (हिन्दी)',
    te: 'Telugu (తెలుగు)',
    ta: 'Tamil (தமிழ்)',
    es: 'Spanish (Español)',
    fr: 'French (Français)',
    de: 'German (Deutsch)',
  };

  const ALLOWED_FEED_CATEGORIES = new Set([
    'All Live Programs',
    'Government Jobs',
    'Private Jobs',
    'Internships',
    'Scholarships',
    'Research & Fellowships',
    'Hackathons & Tech News',
  ]);

  const isQuotaError = (err: unknown): boolean => {
    const m = err instanceof Error ? err.message : String(err);
    return m.includes('429') || m.includes('RESOURCE_EXHAUSTED') || m.toLowerCase().includes('quota');
  };

  const isAuthKeyError = (err: unknown): boolean => {
    const m = err instanceof Error ? err.message : String(err);
    return m.includes('403') || m.includes('PERMISSION_DENIED') || m.includes('API_KEY_INVALID');
  };

  const extractVerifiedSources = (
    rawChunks: { web?: { uri?: string; title?: string } }[] | undefined
  ): { title: string; uri: string }[] => {
    const sources: { title: string; uri: string }[] = [];
    const seen = new Set<string>();
    for (const chunk of rawChunks ?? []) {
      const uri = chunk.web?.uri;
      const title = chunk.web?.title;
      if (typeof uri === 'string' && isSafeHttpUrl(uri) && !seen.has(uri)) {
        seen.add(uri);
        sources.push({
          title: typeof title === 'string' && title.trim() ? title.trim() : new URL(uri).hostname,
          uri,
        });
      }
    }
    return sources;
  };

  const cleanSecret = (val: string | undefined): string =>
    typeof val === 'string' ? val.trim().replace(/^["']|["']$/g, '') : '';

  const isLikelyPollinationsKey = (key: string): boolean =>
    key.startsWith('sk_') || key.startsWith('pk_');

  const decodeEntitiesOnce = (str: string): string =>
    str
      .replace(/&#(\d+);/g, (_m, dec) => {
        const cp = Number.parseInt(dec, 10);
        if (!Number.isFinite(cp) || cp < 0x20 || cp > 0x10ffff || (cp >= 0xd800 && cp <= 0xdfff)) {
          return ' ';
        }
        return String.fromCodePoint(cp);
      })
      .replace(/&#x([0-9a-fA-F]+);/gi, (_m, hex) => {
        const cp = Number.parseInt(hex, 16);
        if (!Number.isFinite(cp) || cp < 0x20 || cp > 0x10ffff || (cp >= 0xd800 && cp <= 0xdfff)) {
          return ' ';
        }
        return String.fromCodePoint(cp);
      })
      .replace(/&nbsp;/gi, ' ')
      .replace(/&quot;/gi, '"')
      .replace(/&apos;/gi, "'")
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&mdash;/gi, '—')
      .replace(/&ndash;/gi, '–')
      .replace(/&hellip;/gi, '…')
      .replace(/&lsquo;|&rsquo;/gi, "'")
      .replace(/&ldquo;|&rdquo;/gi, '"')
      .replace(/&amp;/gi, '&');

  const unwrapAndDecodeHtml = (raw: string): string => {
    if (typeof raw !== 'string' || !raw) return '';
    let current = raw.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');
    for (let pass = 0; pass < 3; pass++) {
      const next = decodeEntitiesOnce(current);
      if (next === current) break;
      current = next;
    }
    return current;
  };

  const extractFirstHrefFromHtml = (raw: string): string | undefined => {
    const decoded = unwrapAndDecodeHtml(raw);
    const match = decoded.match(/<a\b[^>]*\bhref\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s"'=<>`]+))/i);
    const candidate = (match?.[1] || match?.[2] || match?.[3] || '').trim();
    return candidate && isSafeHttpUrl(candidate) ? candidate : undefined;
  };

  const extractPlainTextFromHtml = (raw: string): string => {
    if (typeof raw !== 'string' || !raw) return '';
    let current = raw.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');
    for (let pass = 0; pass < 3; pass++) {
      const decoded = decodeEntitiesOnce(current);
      const stripped = decoded
        .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
        .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
        .replace(/<!--[\s\S]*?-->/g, ' ')
        .replace(/<[^>]*>/g, ' ');
      if (stripped === current) break;
      current = stripped;
    }
    return current
      .replace(/<\s*\/?[a-zA-Z!][^>]*$/g, ' ')
      .replace(/[<>]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  };

  const normalizeForComparison = (str: string): string =>
    str
      .toLowerCase()
      .replace(/[^a-z0-9\u0900-\u0d7f]+/g, ' ')
      .trim();

  const GOOGLE_NEWS_LOCALE: Record<string, { hl: string; gl: string; ceid: string }> = {
    en: { hl: 'en-IN', gl: 'IN', ceid: 'IN:en' },
    hi: { hl: 'hi', gl: 'IN', ceid: 'IN:hi' },
    te: { hl: 'te', gl: 'IN', ceid: 'IN:te' },
    ta: { hl: 'ta', gl: 'IN', ceid: 'IN:ta' },
    es: { hl: 'es', gl: 'ES', ceid: 'ES:es' },
    fr: { hl: 'fr', gl: 'FR', ceid: 'FR:fr' },
    de: { hl: 'de', gl: 'DE', ceid: 'DE:de' },
  };

  interface DirectFeedItem {
    id: string;
    title: string;
    category: string;
    sourceName: string;
    statusNote: string;
    summary: string;
    details: string;
    url?: string;
  }

  const fetchGoogleNewsRss = async (
    searchQuery: string,
    langCode: string,
    fallbackCategory: string,
    limit = 6
  ): Promise<DirectFeedItem[]> => {
    const loc = GOOGLE_NEWS_LOCALE[langCode] || GOOGLE_NEWS_LOCALE.en;
    const rssUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(searchQuery)}&hl=${loc.hl}&gl=${loc.gl}&ceid=${loc.ceid}`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    try {
      const resp = await fetch(rssUrl, {
        headers: { 'User-Agent': 'CareerOS-LiveFeed/1.0' },
        signal: controller.signal,
      });
      if (!resp.ok) return [];
      const xml = await resp.text();
      const itemMatches = xml.match(/<item>[\s\S]*?<\/item>/g) || [];
      const parsed: DirectFeedItem[] = [];

      for (let i = 0; i < Math.min(itemMatches.length, limit); i++) {
        const block = itemMatches[i];
        const rawTitle = block.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || '';
        const rawLink = block.match(/<link>([\s\S]*?)<\/link>/i)?.[1] || '';
        const rawPubDate = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/i)?.[1] || '';
        const rawSource = block.match(/<source[^>]*>([\s\S]*?)<\/source>/i)?.[1] || '';
        const rawDesc = block.match(/<description>([\s\S]*?)<\/description>/i)?.[1] || '';

        const cleanTitle = extractPlainTextFromHtml(rawTitle);
        const decodedLink = unwrapAndDecodeHtml(rawLink).trim();
        const fallbackHref = extractFirstHrefFromHtml(rawDesc);
        const sourceName = extractPlainTextFromHtml(rawSource) || 'Google News';
        const decodedDescHtml = unwrapAndDecodeHtml(rawDesc);
        const isMultiLinkList = /<ol\b|<ul\b|<li\b/i.test(decodedDescHtml);
        const cleanDesc = extractPlainTextFromHtml(rawDesc);

        let dateLabel = 'Live News';
        if (rawPubDate) {
          const dt = new Date(rawPubDate);
          if (!Number.isNaN(dt.getTime())) {
            dateLabel = dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
          }
        }

        const safeLink = isSafeHttpUrl(decodedLink) ? decodedLink : fallbackHref;
        if (!cleanTitle) continue;

        const normTitle = normalizeForComparison(cleanTitle);
        const normSource = normalizeForComparison(sourceName);
        const titleWithoutSource = normSource && normTitle.endsWith(normSource)
          ? normTitle.slice(0, normTitle.length - normSource.length).trim()
          : normTitle;
        const normDesc = normalizeForComparison(cleanDesc);
        const descWithoutSource = normSource && normDesc.endsWith(normSource)
          ? normDesc.slice(0, normDesc.length - normSource.length).trim()
          : normDesc;

        const isDuplicateOrNoisy =
          !cleanDesc ||
          cleanDesc.length < 24 ||
          isMultiLinkList ||
          /https?:\/\/\S+/i.test(cleanDesc) ||
          normDesc === normTitle ||
          descWithoutSource === titleWithoutSource ||
          (titleWithoutSource.length > 12 && normDesc.startsWith(titleWithoutSource));

        const cleanSummary = isDuplicateOrNoisy
          ? dateLabel !== 'Live News'
            ? `Published by ${sourceName} on ${dateLabel}. Open the verified source link below to read the full article and official details.`
            : `Published by ${sourceName}. Open the verified source link below to read the full article and official details.`
          : cleanDesc.length > 260
          ? `${cleanDesc.slice(0, 257).trimEnd()}…`
          : cleanDesc;

        parsed.push({
          id: `gnews-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
          title: cleanTitle,
          category: fallbackCategory,
          sourceName,
          statusNote: `Live · ${dateLabel}`,
          summary: cleanSummary,
          details: `Source: ${sourceName} · Published: ${dateLabel} · Retrieved live via Google News`,
          url: safeLink,
        });
      }
      return parsed;
    } catch {
      return [];
    } finally {
      clearTimeout(timeout);
    }
  };

  const fetchRemotiveJobs = async (searchQuery: string, limit = 3): Promise<DirectFeedItem[]> => {
    const url = searchQuery
      ? `https://remotive.com/api/remote-jobs?search=${encodeURIComponent(searchQuery)}&limit=${limit}`
      : `https://remotive.com/api/remote-jobs?limit=${limit}`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    try {
      const resp = await fetch(url, {
        headers: { 'User-Agent': 'CareerOS-LiveFeed/1.0' },
        signal: controller.signal,
      });
      if (!resp.ok) return [];
      const data = (await resp.json().catch(() => ({}))) as {
        jobs?: {
          id?: number;
          url?: string;
          title?: string;
          company_name?: string;
          category?: string;
          job_type?: string;
          publication_date?: string;
          candidate_required_location?: string;
          salary?: string;
        }[];
      };
      const jobs = Array.isArray(data.jobs) ? data.jobs.slice(0, limit) : [];
      return jobs
        .filter((j) => j.title && j.url && isSafeHttpUrl(j.url))
        .map((j, idx) => {
          const dt = j.publication_date ? new Date(j.publication_date) : null;
          const dateStr =
            dt && !Number.isNaN(dt.getTime())
              ? dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
              : 'Active';
          const cleanJobTitle = extractPlainTextFromHtml(j.title || '');
          const cleanCompany = extractPlainTextFromHtml(j.company_name || '') || 'Hiring Company';
          const cleanCategory = extractPlainTextFromHtml(j.category || '') || 'Tech & Engineering';
          const cleanLocation = extractPlainTextFromHtml(j.candidate_required_location || '') || 'Remote / Global';
          const cleanSalary = extractPlainTextFromHtml(j.salary || '');
          const cleanJobType = extractPlainTextFromHtml((j.job_type || '').replace(/_/g, ' ')) || 'role';

          return {
            id: `remotive-${j.id || idx}-${Date.now()}`,
            title: `${cleanJobTitle} — ${cleanCompany}`,
            category: 'Private Jobs',
            sourceName: `${cleanCompany} · Live Job Board`,
            statusNote: `Open · ${dateStr}`,
            summary: `Active ${cleanJobType} in ${cleanCategory} (${cleanLocation}).`,
            details: [
              cleanLocation ? `Location: ${cleanLocation}` : null,
              cleanSalary ? `Compensation: ${cleanSalary}` : null,
              `Posted: ${dateStr}`,
            ]
              .filter(Boolean)
              .join(' · '),
            url: j.url,
          };
        });
    } catch {
      return [];
    } finally {
      clearTimeout(timeout);
    }
  };

  const fetchWikipediaLive = async (
    searchQuery: string,
    langCode: string,
    limit = 2
  ): Promise<DirectFeedItem[]> => {
    const wikiLang = ['en', 'hi', 'te', 'ta', 'es', 'fr', 'de'].includes(langCode) ? langCode : 'en';
    const url = `https://${wikiLang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(searchQuery)}&srlimit=${limit}&utf8=&format=json`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9000);
    try {
      const resp = await fetch(url, {
        headers: { 'User-Agent': 'CareerOS-LiveFeed/1.0 (student career app)' },
        signal: controller.signal,
      });
      if (!resp.ok) return [];
      const data = (await resp.json().catch(() => ({}))) as {
        query?: { search?: { pageid: number; title: string; snippet: string }[] };
      };
      const results = data.query?.search ?? [];
      return results.map((r) => {
        const cleanTitle = extractPlainTextFromHtml(r.title);
        const cleanSnippet = extractPlainTextFromHtml(r.snippet);
        const wikiUrl = `https://${wikiLang}.wikipedia.org/wiki/${encodeURIComponent(r.title.replace(/ /g, '_'))}`;
        return {
          id: `wiki-${r.pageid}-${Date.now()}`,
          title: `${cleanTitle} — Wikipedia Reference`,
          category: 'Wikipedia & Research',
          sourceName: `Wikipedia (${wikiLang.toUpperCase()})`,
          statusNote: 'Live Encyclopedia',
          summary: cleanSnippet ? `${cleanSnippet}…` : `Live Wikipedia reference article on ${cleanTitle}.`,
          details: 'Direct live reference article from Wikipedia to explore background concepts and history.',
          url: wikiUrl,
        };
      });
    } catch {
      return [];
    } finally {
      clearTimeout(timeout);
    }
  };

  const callPollinationsChat = async (params: {
    apiKey: string;
    messages: { role: 'system' | 'user' | 'assistant'; content: string }[];
  }): Promise<{ text: string; sources: { title: string; uri: string }[] }> => {
    // Use reliable healthy free-compatible official Pollinations models first
    const models = ['openai/gpt-5.4-nano', 'openai/gpt-6.2-sol'];
    let lastError: Error | null = null;

    for (const model of models) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 30000);
      try {
        const resp = await fetch('https://gen.pollinations.ai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${params.apiKey}`,
          },
          body: JSON.stringify({
            model,
            messages: params.messages,
          }),
          signal: controller.signal,
        });

        const data = (await resp.json().catch(() => ({}))) as {
          choices?: {
            message?: {
              content?: string;
              annotations?: { url_citation?: { url?: string; title?: string } }[];
            };
          }[];
          citations?: string[];
          error?: { message?: string } | string;
        };

        if (!resp.ok) {
          const errMsg =
            typeof data.error === 'string'
              ? data.error
              : data.error?.message || `Pollinations API returned HTTP ${resp.status}`;
          lastError = new Error(errMsg);
          if (resp.status === 401 || resp.status === 403) {
            throw lastError;
          }
          continue;
        }

        const text = data.choices?.[0]?.message?.content?.trim();
        if (!text) {
          lastError = new Error('Empty response from Pollinations AI.');
          continue;
        }

        const sources: { title: string; uri: string }[] = [];
        const seen = new Set<string>();
        const rawCitations = Array.isArray(data.citations) ? data.citations : [];
        for (const uri of rawCitations) {
          if (typeof uri === 'string' && isSafeHttpUrl(uri) && !seen.has(uri)) {
            seen.add(uri);
            sources.push({ title: new URL(uri).hostname, uri });
          }
        }
        const rawAnnotations = data.choices?.[0]?.message?.annotations ?? [];
        for (const ann of rawAnnotations) {
          const uri = ann.url_citation?.url;
          const title = ann.url_citation?.title;
          if (typeof uri === 'string' && isSafeHttpUrl(uri) && !seen.has(uri)) {
            seen.add(uri);
            sources.push({
              title: typeof title === 'string' && title.trim() ? title.trim() : new URL(uri).hostname,
              uri,
            });
          }
        }

        return { text, sources };
      } catch (err: unknown) {
        lastError = err instanceof Error ? err : new Error('Unable to reach Pollinations AI.');
        if (lastError.message.includes('401') || lastError.message.includes('403') || lastError.message.toLowerCase().includes('valid api key')) {
          throw lastError;
        }
      } finally {
        clearTimeout(timeout);
      }
    }

    throw lastError || new Error('Pollinations AI could not complete the request.');
  };

  // AURA AI General-Purpose & Career Companion chat endpoint (Server-side Gemini + optional valid Pollinations)
  app.post('/api/aura/chat', requireAuth, async (req: AuthedRequest, res) => {
    const geminiKey = cleanSecret(process.env.GEMINI_API_KEY);
    const rawPollinationsKey = cleanSecret(process.env.POLLINATIONS_API_KEY);
    const pollinationsKey = isLikelyPollinationsKey(rawPollinationsKey) ? rawPollinationsKey : '';

    if (!geminiKey && !pollinationsKey) {
      res.status(503).json({
        error:
          'AURA AI service is not configured yet. Please add a valid GEMINI_API_KEY or Pollinations sk_ key in Settings > Secrets.',
      });
      return;
    }

    const { message, history, userContext, language, useWebSearch } = req.body ?? {};
    const userMessage = typeof message === 'string' ? message.trim() : '';
    if (!userMessage || userMessage.length > 4000) {
      res.status(400).json({ error: 'Please provide a valid question (1–4000 characters).' });
      return;
    }

    const safeHistory = Array.isArray(history)
      ? history
          .filter(
            (m): m is { role: 'user' | 'model'; text: string } =>
              m &&
              (m.role === 'user' || m.role === 'model') &&
              typeof m.text === 'string' &&
              m.text.trim().length > 0
          )
          .slice(-12)
      : [];

    const langCode = typeof language === 'string' && LANGUAGE_NAMES[language] ? language : 'en';
    const langLabel = LANGUAGE_NAMES[langCode];
    const ctx = typeof userContext === 'object' && userContext ? userContext : {};

    const systemInstruction = `You are AURA, a friendly, brilliant, human-style AI companion inside CareerOS.
Core capabilities:
- You can answer ANY type of question the user asks — just like a versatile general-purpose AI assistant (coding & debugging, mathematics, physics, science, history, world knowledge, Wikipedia topics, writing/emails/essays, translation, daily advice, creative brainstorming, current events, AND career/engineering/job/internship/scholarship mentoring).
- Never refuse a normal general-knowledge or everyday question just because you live inside CareerOS. Help thoughtfully with whatever the user asks!
- Language rule: Reply in ${langLabel} by default, unless the user explicitly writes in or requests a different language.
- Personality & style: Warm, clear, human-sounding, articulate, and practical. Avoid stiff robotic clichés. Use clean paragraphs or structured bullet points so answers are effortless to read.
- Honesty & web grounding: When web search results are provided, ground current facts, news, programs, and public LinkedIn/Wikipedia/portal info in those results. Never claim access to private accounts or fabricate fake deadlines/URLs.

Optional student background (use only when relevant to career/study questions):
- Studying: ${String(ctx.studying || 'Not specified yet')}
- Branch/Department: ${String(ctx.branch || 'Not specified yet')}
- Career Goal: ${String(ctx.careerGoal || 'Exploring')}
- Current Skills: ${Array.isArray(ctx.skills) && ctx.skills.length > 0 ? ctx.skills.slice(0, 12).join(', ') : 'Not specified yet'}
- Interests: ${Array.isArray(ctx.interests) && ctx.interests.length > 0 ? ctx.interests.slice(0, 10).join(', ') : 'Not specified yet'}`;

    const forceSearch = Boolean(useWebSearch);
    const needsLiveWeb =
      forceSearch ||
      /\b(latest|current|recent|today|now|2025|2026|2027|news|live|trending|openings|deadline|apply|linkedin|wikipedia|scholarship|internship|hackathon|fellowship|research|government|govt|salary|hiring|portal|link|website|weather|score|price)\b/i.test(
        userMessage
      );

    let lastGeminiError: unknown = null;

    // 1) Try Gemini API first when GEMINI_API_KEY is available
    if (geminiKey) {
      try {
        const ai = new GoogleGenAI({
          apiKey: geminiKey,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            },
          },
        });

        const contents = [
          ...safeHistory.map((h) => ({
            role: h.role,
            parts: [{ text: h.text.slice(0, 2500) }],
          })),
          { role: 'user', parts: [{ text: userMessage }] },
        ];

        const attempts: { model: string; useSearch: boolean }[] = needsLiveWeb
          ? [
              { model: 'gemini-4-hydrogen', useSearch: true },
              { model: 'gemini-3.1-flash-lite', useSearch: true },
              { model: 'gemini-3.1-flash-lite', useSearch: false },
            ]
          : [
              { model: 'gemini-4-hydrogen', useSearch: false },
              { model: 'gemini-3.1-flash-lite', useSearch: false },
            ];

        for (const attempt of attempts) {
          try {
            const response = await ai.models.generateContent({
              model: attempt.model,
              contents,
              config: {
                systemInstruction,
                ...(attempt.useSearch ? { tools: [{ googleSearch: {} }] } : {}),
              },
            });
            if (response?.text?.trim()) {
              const sources = extractVerifiedSources(
                response.candidates?.[0]?.groundingMetadata?.groundingChunks
              );
              res.json({
                text: response.text.trim(),
                sources: sources.slice(0, 6),
              });
              return;
            }
          } catch (attemptErr: unknown) {
            lastGeminiError = attemptErr;
            if (isAuthKeyError(attemptErr) || !isQuotaError(attemptErr)) {
              break;
            }
            await new Promise((resolve) => setTimeout(resolve, 300));
          }
        }
      } catch (err: unknown) {
        lastGeminiError = err;
      }
    }

    // 2) Fall back to Pollinations AI if a valid sk_/pk_ key is configured in Secrets
    if (pollinationsKey) {
      try {
        const result = await callPollinationsChat({
          apiKey: pollinationsKey,
          messages: [
            { role: 'system', content: systemInstruction },
            ...safeHistory.map((h) => ({
              role: (h.role === 'user' ? 'user' : 'assistant') as 'user' | 'assistant',
              content: h.text.slice(0, 2500),
            })),
            { role: 'user', content: userMessage },
          ],
        });
        res.json({
          text: result.text,
          sources: result.sources.slice(0, 6),
        });
        return;
      } catch {
        // Fall through cleanly to honest status response below without crashing server logs
      }
    }

    if (lastGeminiError && isQuotaError(lastGeminiError)) {
      res.status(429).json({
        error:
          'Gemini API rate limit or quota has been reached for the current key. Please update GEMINI_API_KEY (or add an active Pollinations sk_ key) in Settings > Secrets, or wait a minute and retry.',
      });
      return;
    }
    if (lastGeminiError && isAuthKeyError(lastGeminiError)) {
      res.status(403).json({
        error:
          'Your API key could not be authorized. Please verify GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    res.status(502).json({
      error:
        'AURA could not connect to the AI provider right now. Check your API key in Settings > Secrets and click Retry.',
    });
  });

  // Direct Live Internet Feed (Google News RSS + Wikipedia Live API + Remotive Live Jobs — zero API key errors!)
  app.post('/api/feed/live', requireAuth, async (req: AuthedRequest, res) => {
    const { category, query, language, userContext } = req.body ?? {};
    const cleanCategory =
      typeof category === 'string' && ALLOWED_FEED_CATEGORIES.has(category)
        ? category
        : 'All Live Programs';
    const cleanQuery = typeof query === 'string' ? query.trim().slice(0, 240) : '';
    const langCode = typeof language === 'string' && LANGUAGE_NAMES[language] ? language : 'en';
    const ctx = typeof userContext === 'object' && userContext ? userContext : {};
    const userBranch = typeof ctx.branch === 'string' && ctx.branch.trim() ? ctx.branch.trim() : '';

    const categoryQueryMap: Record<string, string> = {
      'All Live Programs': 'government jobs OR internships OR scholarships OR research fellowship 2026',
      'Government Jobs': 'government jobs recruitment notification UPSC SSC PSU ISRO DRDO 2026',
      'Private Jobs': 'private company hiring engineering tech jobs LinkedIn careers 2026',
      Internships: 'student internship program engineering tech summer internship apply 2026',
      Scholarships: 'student scholarship fellowship grant application open 2026',
      'Research & Fellowships': 'university research fellowship summer research internship program 2026',
      'Hackathons & Tech News': 'engineering hackathon technology innovation news 2026',
    };

    const localizedKeywords: Record<string, Record<string, string>> = {
      hi: {
        'All Live Programs': 'सरकारी नौकरी OR इंटर्नशिप OR छात्रवृत्ति 2026',
        'Government Jobs': 'सरकारी नौकरी भर्ती UPSC SSC 2026',
        'Private Jobs': 'प्राइवेट नौकरी इंजीनियरिंग टेक भर्ती 2026',
        Internships: 'छात्र इंटर्नशिप कार्यक्रम आवेदन 2026',
        Scholarships: 'छात्रवृत्ति योजना आवेदन 2026',
        'Research & Fellowships': 'रिसर्च फेलोशिप कार्यक्रम 2026',
        'Hackathons & Tech News': 'हैकथॉन टेक्नोलॉजी समाचार 2026',
      },
      te: {
        'All Live Programs': 'ప్రభుత్వ ఉద్యోగాలు OR ఇంటర్న్‌షిప్ OR స్కాలర్‌షిప్ 2026',
        'Government Jobs': 'ప్రభుత్వ ఉద్యోగ నోటిఫికేషన్ 2026',
        'Private Jobs': 'ప్రైవేట్ సాఫ్ట్‌వేర్ ఇంజనీరింగ్ ఉద్యోగాలు 2026',
        Internships: 'విద్యార్థి ఇంటర్న్‌షిప్ దరఖాస్తు 2026',
        Scholarships: 'విద్యార్థి స్కాలర్‌షిప్ దరఖాస్తు 2026',
        'Research & Fellowships': 'రీసెర్చ్ ఫెలోషిప్ 2026',
        'Hackathons & Tech News': 'టెక్నాలజీ హ్యాకథాన్ వార్తలు 2026',
      },
      ta: {
        'All Live Programs': 'அரசு வேலைவாய்ப்பு OR உதவித்தொகை OR இன்டர்ன்ஷிப் 2026',
        'Government Jobs': 'அரசு வேலைவாய்ப்பு அறிவிப்பு 2026',
        'Private Jobs': 'தனியார் தொழில்நுட்ப வேலைவாய்ப்பு 2026',
        Internships: 'மாணவர் இன்டர்ன்ஷிப் 2026',
        Scholarships: 'மாணவர் உதவித்தொகை விண்ணப்பம் 2026',
        'Research & Fellowships': 'ஆராய்ச்சி உதவித்தொகை 2026',
        'Hackathons & Tech News': 'தொழில்நுட்ப செய்திகள் ஹேக்கத்தான் 2026',
      },
      es: {
        'All Live Programs': 'empleo público OR becas OR pasantías tecnología 2026',
        'Government Jobs': 'convocatoria empleo público oposiciones 2026',
        'Private Jobs': 'ofertas empleo ingeniería tecnología 2026',
        Internships: 'pasantías prácticas universitarias 2026',
        Scholarships: 'becas universitarias abiertas 2026',
        'Research & Fellowships': 'becas investigación universidad 2026',
        'Hackathons & Tech News': 'hackathon innovación tecnología noticias 2026',
      },
      fr: {
        'All Live Programs': 'emploi public OR stages OR bourses recherche 2026',
        'Government Jobs': 'concours fonction publique recrutement 2026',
        'Private Jobs': 'recrutement ingénieur tech offres emploi 2026',
        Internships: 'offres stage étudiant ingénieur 2026',
        Scholarships: 'bourses études candidatures 2026',
        'Research & Fellowships': 'bourses recherche doctorat 2026',
        'Hackathons & Tech News': 'hackathon actualités technologie 2026',
      },
      de: {
        'All Live Programs': 'Stellenangebote OR Praktikum OR Stipendium 2026',
        'Government Jobs': 'öffentlicher Dienst Stellenangebote 2026',
        'Private Jobs': 'Ingenieur Informatik Jobs Karriere 2026',
        Internships: 'Studenten Praktikum Bewerbung 2026',
        Scholarships: 'Stipendium Studenten Bewerbung 2026',
        'Research & Fellowships': 'Forschungsstipendium Universität 2026',
        'Hackathons & Tech News': 'Hackathon Technologie Nachrichten 2026',
      },
    };

    const effectiveNewsQuery = cleanQuery
      ? cleanCategory === 'All Live Programs'
        ? cleanQuery
        : `${cleanQuery} ${cleanCategory}`
      : localizedKeywords[langCode]?.[cleanCategory] ||
        (userBranch && cleanCategory === 'All Live Programs'
          ? `${userBranch} jobs internships scholarships 2026`
          : categoryQueryMap[cleanCategory] || categoryQueryMap['All Live Programs']);

    const wikiSearchTopic =
      cleanQuery ||
      (cleanCategory === 'Research & Fellowships'
        ? 'Research fellowship'
        : cleanCategory === 'Scholarships'
        ? 'Scholarship'
        : cleanCategory === 'Government Jobs'
        ? 'Civil service'
        : cleanCategory === 'Hackathons & Tech News'
        ? 'Hackathon'
        : userBranch || 'Engineering');

    try {
      const shouldFetchJobs =
        cleanCategory === 'Private Jobs' ||
        cleanCategory === 'All Live Programs' ||
        cleanCategory === 'Internships' ||
        /\b(job|hiring|engineer|developer|intern|remote)\b/i.test(cleanQuery);

      const shouldFetchWiki =
        Boolean(cleanQuery) ||
        cleanCategory === 'Research & Fellowships' ||
        cleanCategory === 'Hackathons & Tech News' ||
        cleanCategory === 'Scholarships';

      const [newsItems, jobItems, wikiItems] = await Promise.all([
        fetchGoogleNewsRss(
          effectiveNewsQuery,
          langCode,
          cleanCategory === 'All Live Programs' ? 'Live News & Programs' : cleanCategory,
          shouldFetchJobs ? 5 : 7
        ),
        shouldFetchJobs ? fetchRemotiveJobs(cleanQuery, 3) : Promise.resolve([]),
        shouldFetchWiki ? fetchWikipediaLive(wikiSearchTopic, langCode, 2) : Promise.resolve([]),
      ]);

      const combined: DirectFeedItem[] = [...jobItems, ...newsItems, ...wikiItems];

      if (combined.length === 0) {
        res.status(502).json({
          error: 'Could not retrieve live internet updates right now. Please try another query or retry.',
        });
        return;
      }

      const sources: { title: string; uri: string }[] = [];
      const seenUris = new Set<string>();
      for (const item of combined) {
        if (item.url && isSafeHttpUrl(item.url) && !seenUris.has(item.url)) {
          seenUris.add(item.url);
          sources.push({
            title: `${item.sourceName} — ${item.title}`.slice(0, 95),
            uri: item.url,
          });
        }
      }

      res.setHeader('Cache-Control', 'no-store');
      res.json({
        category: cleanCategory,
        query: cleanQuery,
        fetchedAt: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }),
        items: combined.slice(0, 10),
        sources: sources.slice(0, 10),
      });
    } catch {
      res.status(502).json({
        error: 'Unable to fetch live internet updates right now. Please try again shortly.',
      });
    }
  });

  // Mount Vite middleware in development or static dist in production
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CareerOS server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
