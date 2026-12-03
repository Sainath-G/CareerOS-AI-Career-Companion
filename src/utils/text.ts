const decodeHtmlEntitiesOnce = (str: string): string =>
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

/**
 * Safely strips HTML/XML markup, escaped tags, and truncated tag fragments
 * into clean plain text suitable for React text node rendering.
 */
export function toCleanPlainText(raw?: string | null): string {
  if (typeof raw !== 'string' || !raw) return '';
  let current = raw.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');

  for (let pass = 0; pass < 3; pass++) {
    const decoded = decodeHtmlEntitiesOnce(current);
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
}
