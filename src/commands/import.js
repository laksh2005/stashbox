import fs from 'node:fs';
import chalk from 'chalk';
import { getDb } from '../db.js';
import { normalizeTags } from '../utils.js';

export function importCommand(filePath, options) {
  if (!filePath) {
    console.error(chalk.red('Error: provide a file to import, e.g. `stash import backup.json`.'));
    process.exitCode = 1;
    return;
  }

  if (!fs.existsSync(filePath)) {
    console.error(chalk.red(`Error: file not found: ${filePath}`));
    process.exitCode = 1;
    return;
  }

  let payload;
  try {
    payload = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (err) {
    console.error(chalk.red(`Error: could not parse ${filePath} as JSON (${err.message}).`));
    process.exitCode = 1;
    return;
  }

  const snippets = Array.isArray(payload) ? payload : payload.snippets;
  if (!Array.isArray(snippets)) {
    console.error(
      chalk.red(
        'Error: expected either a top-level array of snippets, or an object with a "snippets" array (the format produced by `stash export`).'
      )
    );
    process.exitCode = 1;
    return;
  }

  const db = getDb();
  const insert = db.prepare(
    `INSERT INTO snippets (content, description, tags) VALUES (?, ?, ?)`
  );
  const existsStmt = db.prepare(
    `SELECT id FROM snippets WHERE content = ? AND tags = ?`
  );

  let imported = 0;
  let skipped = 0;

  const runAll = db.transaction((items) => {
    for (const item of items) {
      if (!item || typeof item.content !== 'string' || !item.content.trim()) {
        skipped++;
        continue;
      }
      const tags = normalizeTags(item.tags);

      if (!options.allowDuplicates && existsStmt.get(item.content, tags)) {
        skipped++;
        continue;
      }

      insert.run(item.content, item.description || '', tags);
      imported++;
    }
  });

  runAll(snippets);

  console.log(chalk.green(`✓ Imported ${imported} snippet${imported === 1 ? '' : 's'}`));
  if (skipped > 0) {
    console.log(chalk.dim(`  Skipped ${skipped} (duplicate or invalid). Use --allow-duplicates to import anyway.`));
  }
}
