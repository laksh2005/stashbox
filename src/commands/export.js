import fs from 'node:fs';
import chalk from 'chalk';
import { getDb } from '../db.js';

export function exportCommand(filePath) {
  const target = filePath || 'stashbox-export.json';
  const db = getDb();
  const rows = db
    .prepare(`SELECT id, content, description, tags, created_at, updated_at FROM snippets ORDER BY id`)
    .all();

  const payload = {
    format: 'stashbox-export',
    version: 1,
    exported_at: new Date().toISOString(),
    snippets: rows,
  };

  fs.writeFileSync(target, JSON.stringify(payload, null, 2), 'utf8');
  console.log(chalk.green(`✓ Exported ${rows.length} snippet${rows.length === 1 ? '' : 's'} to ${target}`));
}
