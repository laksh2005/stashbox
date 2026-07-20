import chalk from 'chalk';
import { getDb } from '../db.js';
import { tagsToArray } from '../utils.js';

export function listCommand(options) {
  const db = getDb();

  let rows;
  if (options.tag) {
    rows = db
      .prepare(
        `
        SELECT * FROM snippets
        WHERE (',' || tags || ',') LIKE '%,' || ? || ',%'
        ORDER BY created_at DESC
        `
      )
      .all(options.tag);
  } else {
    rows = db.prepare(`SELECT * FROM snippets ORDER BY created_at DESC`).all();
  }

  if (rows.length === 0) {
    console.log(
      chalk.yellow(
        options.tag
          ? `No snippets tagged "${options.tag}".`
          : 'No snippets saved yet. Try `stash add "<command>"`.'
      )
    );
    return;
  }

  for (const row of rows) {
    const tagStr = tagsToArray(row.tags).length
      ? chalk.cyan(` [${tagsToArray(row.tags).join(', ')}]`)
      : '';
    console.log(`${chalk.bold(`#${row.id}`)} ${row.content}${tagStr}`);
    if (row.description) console.log(chalk.dim(`     ${row.description}`));
  }
  console.log(chalk.dim(`\n${rows.length} snippet${rows.length === 1 ? '' : 's'} total.`));
}
