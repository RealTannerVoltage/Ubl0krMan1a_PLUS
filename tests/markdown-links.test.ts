import { describe, expect, it } from 'vitest';
import { extractLinkUrls, normalizeHttpUrl, sqlQuote } from '../scripts/lib/markdown-links.mjs';
import {
  chooseProxy,
  dedupeUrls,
  buildInsertStatements
} from '../scripts/lib/importer-core.mjs';

describe('extractLinkUrls', () => {
  it('extracts only URLs, discarding display text', () => {
    const input = [
      '[Example Server](https://example.com)',
      '[Another Server](https://example.org)'
    ].join('\n');
    expect(extractLinkUrls(input)).toEqual({
      urls: ['https://example.com/', 'https://example.org/'],
      invalid: []
    });
  });

  it('supports multiple links on one line', () => {
    const input = 'Check [one](https://a.example) and [two](https://b.example) out';
    const { urls } = extractLinkUrls(input);
    expect(urls).toEqual(['https://a.example/', 'https://b.example/']);
  });

  it('supports link titles in the markdown', () => {
    const { urls, invalid } = extractLinkUrls('[A](https://example.com "a title")');
    expect(urls).toEqual(['https://example.com/']);
    expect(invalid).toEqual([]);
  });

  it('ignores ordinary text with no links', () => {
    const { urls, invalid } = extractLinkUrls('just some words\nand more words');
    expect(urls).toEqual([]);
    expect(invalid).toEqual([]);
  });

  it('rejects malformed links and non-http(s) schemes', () => {
    const input = [
      '[broken](https://)',
      '[js](javascript:alert(1))',
      '[ftp](ftp://example.com/file)',
      '[ok](https://good.example)'
    ].join('\n');
    const { urls, invalid } = extractLinkUrls(input);
    expect(urls).toEqual(['https://good.example/']);
    expect(invalid).toEqual(['https://', 'javascript:alert(1', 'ftp://example.com/file']);
  });

  it('returns empty results for empty input', () => {
    expect(extractLinkUrls('')).toEqual({ urls: [], invalid: [] });
    expect(extractLinkUrls('   \n  ')).toEqual({ urls: [], invalid: [] });
  });

  it('never returns label text in any form', () => {
    const { urls } = extractLinkUrls('[S3cr3t L4b3l with (parens)](https://example.net)');
    expect(urls).toEqual(['https://example.net/']);
    expect(JSON.stringify(urls)).not.toContain('L4b3l');
  });
});

describe('normalizeHttpUrl', () => {
  it('accepts http and https URLs', () => {
    expect(normalizeHttpUrl('https://example.com/x')).toBe('https://example.com/x');
    expect(normalizeHttpUrl('http://example.com')).toBe('http://example.com/');
  });

  it('rejects unsupported schemes and garbage', () => {
    expect(normalizeHttpUrl('javascript:alert(1)')).toBeNull();
    expect(normalizeHttpUrl('file:///etc/passwd')).toBeNull();
    expect(normalizeHttpUrl('not a url')).toBeNull();
    expect(normalizeHttpUrl('')).toBeNull();
    expect(normalizeHttpUrl('https://exa mple.com')).toBeNull();
  });
});

describe('sqlQuote', () => {
  it('escapes single quotes', () => {
    expect(sqlQuote("o'brien")).toBe("'o''brien'");
  });
});

describe('chooseProxy', () => {
  const proxies = [
    { id: 1, slug: 'utopia', name: 'Ut0pi@' },
    { id: 2, slug: 'space', name: 'Sp@c3' }
  ];

  it('selects by 1-based number', () => {
    expect(chooseProxy(proxies, '2')).toEqual(proxies[1]);
  });

  it('selects by exact name or slug, case-insensitively', () => {
    expect(chooseProxy(proxies, 'sp@c3')).toEqual(proxies[1]);
    expect(chooseProxy(proxies, 'SPACE')).toEqual(proxies[1]);
  });

  it('returns undefined on no match or cancellation input', () => {
    expect(chooseProxy(proxies, 'nope')).toBeUndefined();
    expect(chooseProxy(proxies, '')).toBeUndefined();
    expect(chooseProxy(proxies, 'CANCEL')).toBeUndefined();
  });
});

describe('dedupeUrls', () => {
  it('skips URLs already in the database and repeats in the paste', () => {
    const { toInsert, duplicates } = dedupeUrls(
      ['https://a.example/', 'https://b.example/', 'https://a.example/'],
      new Set(['https://b.example/'])
    );
    expect(toInsert).toEqual(['https://a.example/']);
    expect(duplicates).toBe(2);
  });

  it('preserves existing records by returning only new URLs', () => {
    const { toInsert } = dedupeUrls(['https://new.example/'], new Set(['https://old.example/']));
    expect(toInsert).toEqual(['https://new.example/']);
  });
});

describe('buildInsertStatements', () => {
  it('builds inserts bound to the selected proxy only', () => {
    const statements = buildInsertStatements(3, ['https://example.com/', "https://x.example/?a='1'"]);
    expect(statements).toEqual([
      'INSERT INTO proxy_servers (proxy_id, url) VALUES (3, \'https://example.com/\');',
      "INSERT INTO proxy_servers (proxy_id, url) VALUES (3, 'https://x.example/?a=''1''');"
    ]);
  });

  it('rejects invalid proxy ids', () => {
    expect(() => buildInsertStatements(0, ['https://example.com/'])).toThrow();
    expect(() => buildInsertStatements(-1, ['https://example.com/'])).toThrow();
  });
});
