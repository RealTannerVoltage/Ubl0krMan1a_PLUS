#!/usr/bin/env node
/**
 * Local Markdown proxy-link importer for Unbl0krM@n14!Plus.
 *
 * Maintainer-only tool. It is NOT exposed on the public website.
 *
 * Usage (from the repository root):
 *   node scripts/import-proxy-links.mjs
 *
 * Requirements:
 *   - D1 migrations must already be applied locally:
 *       npm run db:migrate:local
 *
 * Workflow:
 *   1. Lists the proxies from the local D1 database.
 *   2. You pick one by number or name.
 *   3. You paste Markdown links, then type END on its own line.
 *   4. Only the link URLs are extracted and validated (http/https only).
 *      Display text is never stored.
 *   5. New URLs are inserted; duplicates are skipped; nothing is overwritten.
 *   6. A summary is printed.
 *
 * Typing CANCEL at any prompt (or pressing Ctrl+C) aborts without changes.
 */

import { stdin, stdout, exit } from 'node:process';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import readline from 'node:readline';
import { extractLinkUrls, sqlQuote } from './lib/markdown-links.mjs';
import { chooseProxy, dedupeUrls, buildInsertStatements } from './lib/importer-core.mjs';

const DATABASE_NAME = 'ubl0krmania';

function die(message) {
  console.error(`\nError: ${message}`);
  exit(1);
}

function runWranglerD1(args) {
  try {
    return execFileSync('npx', ['wrangler', 'd1', 'execute', DATABASE_NAME, ...args], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe']
    });
  } catch (err) {
    const stderr = err && err.stderr ? String(err.stderr) : '';
    if (/no such table/i.test(stderr) || /no such table/i.test(String(err.message))) {
      die(
        'The local D1 database has no tables yet. Run `npm run db:migrate:local` first, then retry.'
      );
    }
    die(
      `Could not talk to the local D1 database. Is wrangler installed and has \`npm run db:migrate:local\` been run?\n${stderr.trim()}`
    );
  }
}

function parseD1Json(stdout) {
  let parsed;
  try {
    parsed = JSON.parse(stdout);
  } catch {
    die('Could not parse wrangler output. Try re-running the command.');
  }
  if (Array.isArray(parsed)) {
    for (const entry of parsed) {
      if (entry && Array.isArray(entry.results)) return entry.results;
    }
  }
  if (parsed && Array.isArray(parsed.results)) return parsed.results;
  die('Unexpected wrangler D1 output format.');
}

function d1Select(sql) {
  const stdout = runWranglerD1(['--local', '--command', sql, '--json']);
  return parseD1Json(stdout);
}

function d1RunSqlFile(sqlText) {
  const dir = mkdtempSync(join(tmpdir(), 'ubl0kr-import-'));
  const file = join(dir, 'insert.sql');
  writeFileSync(file, sqlText, 'utf8');
  try {
    runWranglerD1(['--local', '--file', file, '--json']);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const lineQueue = [];
let waiter = null;

function ask(prompt) {
  stdout.write(prompt);
  const queued = lineQueue.shift();
  if (queued !== undefined) return Promise.resolve(queued);
  return new Promise((resolve) => {
    waiter = resolve;
  });
}

function createLineReader() {
  const rl = readline.createInterface({ input: stdin });
  rl.on('line', (line) => {
    if (waiter) {
      const resolve = waiter;
      waiter = null;
      resolve(line);
    } else {
      lineQueue.push(line);
    }
  });
  rl.on('close', () => {
    if (waiter) {
      const resolve = waiter;
      waiter = null;
      resolve('');
    }
  });
  return rl;
}

async function main() {
  const rl = createLineReader();

  console.log('Unbl0krM@n14!Plus -- local Markdown proxy-link importer');
  console.log(`Local D1 database: ${DATABASE_NAME}\n`);

  let proxies;
  try {
    proxies = d1Select('SELECT id, slug, name FROM proxies ORDER BY id');
  } catch (err) {
    die(err instanceof Error ? err.message : String(err));
  }

  if (proxies.length === 0) {
    die('No proxies exist in the local database. Apply migrations first.');
  }

  console.log('Available proxies:');
  proxies.forEach((p, i) => {
    console.log(`  ${i + 1}. ${p.name} (${p.slug})`);
  });
  console.log('');

  const selection = (await ask('Select a proxy by number or name (or CANCEL): ')).trim();
  if (/^cancel$/i.test(selection)) {
    console.log('Cancelled. No changes were made.');
    exit(0);
  }

  const proxy = chooseProxy(proxies, selection);

  if (!proxy) {
    die(`No proxy matches "${selection}". No changes were made.`);
  }

  console.log(`\nPaste Markdown links for "${proxy.name}".`);
  console.log('Finish by typing END on its own line. Type CANCEL to abort.\n');

  const lines = [];
  while (true) {
    const line = await ask('');
    if (/^END$/i.test(line.trim())) break;
    if (/^CANCEL$/i.test(line.trim())) {
      console.log('Cancelled. No changes were made.');
      exit(0);
    }
    lines.push(line);
  }

  const { urls, invalid } = extractLinkUrls(lines.join('\n'));

  if (urls.length === 0) {
    console.log(
      `\nNo valid http(s) links found (${invalid.length} invalid link${invalid.length === 1 ? '' : 's'} rejected). No changes were made.`
    );
    exit(0);
  }

  const existing = d1Select(`SELECT url FROM proxy_servers WHERE proxy_id = ${sqlQuote(proxy.id)}`);
  const existingSet = new Set(existing.map((row) => row.url));

  const { toInsert, duplicates } = dedupeUrls(urls, existingSet);

  console.log(`\nAbout to add ${toInsert.length} new link(s) to "${proxy.name}" (${proxy.slug}).`);
  console.log(`Skipped ${duplicates} duplicate URL(s) already known for this proxy.`);
  console.log(`Rejected ${invalid.length} invalid link(s).`);
  const confirm = (await ask('Type YES to continue: ')).trim();
  if (confirm !== 'YES') {
    console.log('Cancelled. No changes were made.');
    exit(0);
  }

  const statements = buildInsertStatements(proxy.id, toInsert);
  d1RunSqlFile(statements.join('\n'));

  console.log(`\nDone. Added ${toInsert.length} URL(s) to "${proxy.name}".`);
  rl.close();
}

main().catch((err) => {
  die(err instanceof Error ? err.message : String(err));
});
