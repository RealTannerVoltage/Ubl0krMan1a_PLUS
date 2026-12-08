import { sqlQuote } from './markdown-links.mjs';

/**
 * Pure helpers for the local proxy importer, kept separate from the
 * interactive CLI so they can be unit-tested.
 */

/**
 * Picks a proxy by 1-based number, exact name (case-insensitive), or slug.
 * Returns undefined when nothing matches.
 */
export function chooseProxy(proxies, selection) {
  const trimmed = String(selection ?? '').trim();
  if (trimmed === '') return undefined;
  const byNumber = Number.parseInt(trimmed, 10);
  if (String(byNumber) === trimmed) {
    return proxies[byNumber - 1];
  }
  const lower = trimmed.toLowerCase();
  return proxies.find(
    (p) => p.name.toLowerCase() === lower || String(p.slug).toLowerCase() === lower
  );
}

/**
 * Deduplicates candidate URLs against an existing URL set and within the
 * candidate list itself. Order is preserved. Existing records are never
 * touched.
 */
export function dedupeUrls(urls, existingSet) {
  const seen = new Set();
  const toInsert = [];
  let duplicates = 0;
  for (const url of urls) {
    if (existingSet.has(url) || seen.has(url)) {
      duplicates += 1;
      continue;
    }
    seen.add(url);
    toInsert.push(url);
  }
  return { toInsert, duplicates };
}

/**
 * Builds parameterized-safe INSERT statements for one proxy.
 * proxyId must come from the already-selected proxy row.
 */
export function buildInsertStatements(proxyId, urls) {
  if (!Number.isInteger(proxyId) || proxyId <= 0) {
    throw new Error('Invalid proxy id');
  }
  return urls.map(
    (url) => `INSERT INTO proxy_servers (proxy_id, url) VALUES (${proxyId}, ${sqlQuote(url)});`
  );
}
