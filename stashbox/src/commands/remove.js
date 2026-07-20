import chalk from 'chalk';
import { getDb } from '../db.js';

export function removeCommand(id) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId)) {
    console.error(chalk.red(`Error: "${id}" is not a valid snippet id.`));
    process.exitCode = 1;
    return;
  }

  const db = getDb();
  const existing = db.prepare(`SELECT id, content FROM snippets WHERE id = ?`).get(numericId);

  if (!existing) {
    console.error(chalk.red(`No snippet found with id #${numericId}.`));
    process.exitCode = 1;
    return;
  }

  db.prepare(`DELETE FROM snippets WHERE id = ?`).run(numericId);
  console.log(chalk.green(`✓ Removed snippet #${numericId}`));
  console.log(chalk.dim(existing.content));
}
