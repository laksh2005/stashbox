import chalk from 'chalk';
import { input } from '@inquirer/prompts';
import { getDb } from '../db.js';
import { normalizeTags } from '../utils.js';

export async function addCommand(content, options) {
  if (!content || !content.trim()) {
    console.error(chalk.red('Error: snippet content cannot be empty.'));
    process.exitCode = 1;
    return;
  }

  let { tags, description } = options;

  // If neither flag was given, prompt interactively so nothing gets
  // saved with zero context.
  if (tags === undefined && description === undefined) {
    tags = await input({ message: 'Tags (comma-separated, optional):' });
    description = await input({ message: 'Description (optional):' });
  }

  const normalizedTags = normalizeTags(tags);
  const db = getDb();

  const stmt = db.prepare(
    `INSERT INTO snippets (content, description, tags) VALUES (?, ?, ?)`
  );
  const result = stmt.run(content, description || '', normalizedTags);

  console.log(chalk.green(`✓ Saved snippet #${result.lastInsertRowid}`));
  console.log(chalk.dim(content));
  if (normalizedTags) console.log(chalk.cyan(`  tags: ${normalizedTags}`));
}
