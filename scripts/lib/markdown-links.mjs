/**
 * Markdown link parsing for the local proxy importer.
 *
 * The display text of a Markdown link is NEVER returned or retained.
 * Only destination URLs are extracted.
 */

const LINK_RE = /!?\[([^\]\n]*)\]\(\s*([^)\s]+)(?:\s+"[^"]*")?\s*\)/g;

/**
 * Returns the URL string if it is a valid http(s) URL, otherwise null.
 */
export function normalizeHttpUrl(raw) {
  if (typeof raw !== 'string') return null;
  const candidate = raw.trim();
  if (candidate === '' || /\s/.test(candidate)) return null;
  let parsed;
  try {
    parsed = new URL(candidate);
  } catch {
    return null;
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
  if (parsed.hostname === '') return null;
  return parsed.toString();
}

/**
 * Parses pasted Markdown text and extracts link destinations only.
 *
 * @param {string} text - raw pasted Markdown
 * @returns {{ urls: string[], invalid: string[] }}
 *   urls: valid http(s) destinations, in order of appearance.
 *   invalid: the raw destination text of malformed or non-http(s) links.
 */
export function extractLinkUrls(text) {
  const urls = [];
  const invalid = [];
  if (typeof text !== 'string' || text.trim() === '') {
    return { urls, invalid };
  }
  for (const match of text.matchAll(LINK_RE)) {
    const rawUrl = match[2];
    const normalized = normalizeHttpUrl(rawUrl);
    if (normalized === null) {
      invalid.push(rawUrl);
    } else {
      urls.push(normalized);
    }
  }
  return { urls, invalid };
}

/**
 * Escapes a value for safe embedding as a single-quoted SQLite string literal.
 * Only call this on values that already passed normalizeHttpUrl().
 */
export function sqlQuote(value) {
  return `'${String(value).replace(/'/g, "''")}'`;
}
