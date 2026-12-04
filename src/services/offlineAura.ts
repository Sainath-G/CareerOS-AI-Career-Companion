// Offline / fallback answers for AURA.
// Used when the live AI backend is not reachable (static hosting such as GitHub Pages),
// when no API key is configured, or when the AI quota is exhausted.
// These answers are rule-based and general. They never claim live data.

export interface OfflineAuraContext {
  studying?: string;
  branch?: string;
  careerGoal?: string;
  skills?: string[];
  skillsToImprove?: string[];
  interests?: string[];
}

const OFFLINE_NOTE =
  '\n\n(Offline mode: live AI is unavailable right now, so this is a ready-made guide. Try again later for a personalised answer.)';

function listOrDefault(items: string[] | undefined, fallback: string[]): string[] {
  const clean = (items ?? []).map((s) => s.trim()).filter(Boolean);
  return clean.length > 0 ? clean : fallback;
}

function has(text: string, words: string[]): boolean {
  return words.some((w) => text.includes(w));
}

function roadmap(ctx: OfflineAuraContext): string {
  const goal = ctx.careerGoal?.trim() || 'your target career';
  const focus = listOrDefault(ctx.skillsToImprove, ['one core skill', 'one tool', 'one small project']);
  return [
    `30-day starter plan for ${goal}:`,
    '',
    `Week 1: Pick one focus skill (${focus[0]}). Study 45 minutes a day using free material (NPTEL, SWAYAM, freeCodeCamp, YouTube).`,
    `Week 2: Practise by doing. Solve 10 small problems or exercises${focus[1] ? ` around ${focus[1]}` : ''}.`,
    'Week 3: Build one small project and put it on GitHub with a short README.',
    'Week 4: Write a one-page resume, share your project with 3 people, and apply to 5 internships or programmes.',
    '',
    'Tip: finish small things. One finished project beats five half-started courses.',
  ].join('\n');
}

function internships(): string {
  return [
    'How to find internships (free):',
    '1. Use official portals: the AICTE internship portal, the National Career Service portal (ncs.gov.in), and Internshala.',
    '2. Ask your college training and placement cell and seniors for referrals.',
    '3. Email small companies and startups directly with a 5-line message and a link to your project.',
    '4. Keep a simple tracker: company, date applied, follow-up date.',
    '',
    'Always check each portal for current dates and eligibility. I cannot see live listings in offline mode.',
  ].join('\n');
}

function scholarships(): string {
  return [
    'Where to look for scholarships:',
    '1. National Scholarship Portal (scholarships.gov.in) for central and state schemes.',
    '2. Your state scholarship portal and your college scholarship office.',
    '3. Company and foundation programmes for students, searched by your course and category.',
    '',
    'Keep these ready: income certificate, marksheets, ID proof, bank details. Check official sites for current dates and eligibility.',
  ].join('\n');
}

function projects(ctx: OfflineAuraContext): string {
  const interest = listOrDefault(ctx.interests, ['your favourite topic'])[0];
  return [
    'Project ideas that look good on a resume:',
    `1. A simple tool that solves a problem around ${interest} (for example, a tracker or calculator).`,
    '2. A dashboard that visualises a public dataset (Kaggle, data.gov.in).',
    '3. A mini automation that saves you time every week.',
    '',
    'Make it count: write a clear README, add screenshots, say what problem it solves, and publish it on GitHub.',
  ].join('\n');
}

function resume(): string {
  return [
    'One-page resume checklist:',
    '1. Name, email, phone, GitHub or LinkedIn link at the top.',
    '2. Two lines about your goal.',
    '3. Projects first: what you built, what you used, what changed because of it.',
    '4. Skills, education, and any certificates.',
    '5. Use simple fonts, one page, and export as PDF.',
    '',
    'Ask one senior or mentor to review it before you apply.',
  ].join('\n');
}

function interview(): string {
  return [
    'Interview preparation in 5 steps:',
    '1. Know your own projects well. Be ready to explain every line of your resume.',
    '2. Revise basics of your branch and your chosen skill.',
    '3. Practise a 60-second introduction out loud.',
    '4. Prepare 3 questions to ask the interviewer.',
    '5. Do one mock interview with a friend.',
    '',
    'If you do not know an answer, say how you would find it. That is a good answer.',
  ].join('\n');
}

function hackathons(): string {
  return [
    'Getting started with hackathons:',
    '1. Join a team of 3 to 4 with different strengths.',
    '2. Pick a small, clear problem. A working demo beats a big idea.',
    '3. Spend the last 20 percent of the time on your demo and a 2-minute pitch.',
    '4. Find events on Devfolio, Devpost, and your college clubs.',
  ].join('\n');
}

function freeLearning(): string {
  return [
    'Free ways to learn:',
    '1. NPTEL and SWAYAM for university-level courses.',
    '2. freeCodeCamp and CS50 for programming.',
    '3. Kaggle Learn for data and AI.',
    '4. YouTube channels from your favourite teachers.',
    '',
    'Pick one course and finish it before starting another.',
  ].join('\n');
}

function skillsAdvice(ctx: OfflineAuraContext): string {
  const improve = listOrDefault(ctx.skillsToImprove, ['your most important skill']);
  return [
    `Skills to focus on next: ${improve.slice(0, 3).join(', ')}.`,
    '',
    'Method: learn for 30 minutes, practise for 30 minutes, then build something tiny with it each week. Track your progress in the Skills section so you can see it grow.',
  ].join('\n');
}

export function offlineAuraReply(message: string, ctx: OfflineAuraContext = {}): string {
  const q = message.toLowerCase();
  let body: string;

  if (has(q, ['roadmap', 'plan', 'path', 'where do i start', 'start', 'how to become', 'guide'])) {
    body = roadmap(ctx);
  } else if (has(q, ['internship', 'intern '])) {
    body = internships();
  } else if (has(q, ['scholarship', 'fee', 'funding', 'financial'])) {
    body = scholarships();
  } else if (has(q, ['project', 'portfolio', 'build'])) {
    body = projects(ctx);
  } else if (has(q, ['resume', 'cv'])) {
    body = resume();
  } else if (has(q, ['interview'])) {
    body = interview();
  } else if (has(q, ['hackathon', 'competition'])) {
    body = hackathons();
  } else if (has(q, ['free', 'course', 'learn', 'study', 'resource'])) {
    body = freeLearning();
  } else if (has(q, ['skill', 'improve'])) {
    body = skillsAdvice(ctx);
  } else if (has(q, ['job', 'career', 'placement'])) {
    body = [
      'To move toward a job:',
      '1. Pick one target role and read 5 job descriptions for it.',
      '2. Note the skills that appear most often and learn those first.',
      '3. Build 2 small projects that prove them.',
      '4. Apply for internships while you are still studying.',
      '',
      'Ask me for a roadmap, resume tips, internships, scholarships, or interview prep.',
    ].join('\n');
  } else {
    body = [
      'I can help with: a 30-day roadmap, internships, scholarships, projects, resume, interview prep, hackathons, and free learning resources.',
      '',
      roadmap(ctx),
    ].join('\n');
  }

  return body + OFFLINE_NOTE;
}
