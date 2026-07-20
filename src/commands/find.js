import chalk from 'chalk';
import { select } from '@inquirer/prompts';
import clipboardy from 'clipboardy';
import { getDb } from '../db.js';
import { buildFtsQuery, tagsToArray } from '../utils.js';

export async function findCommand(query, options) {
  if (!query || !query.trim()) {
    console.error(chalk.red('Error: provide a search query, e.g. `stash find compress`.'));
    process.exitCode = 1;
    return;
  }

  const db = getDb();
  const ftsQuery = buildFtsQuery(query);

  const rows = db
    .prepare(
      `
      SELECT s.id, s.content, s.description, s.tags, s.created_at,
             bm25(snippets_fts) AS rank
      FROM snippets_fts
      JOIN snippets s ON s.id = snippets_fts.rowid
      WHERE snippets_fts MATCH ?
      ORDER BY rank
      LIMIT ?
      `
    )
    .all(ftsQuery, options.limit ? Number(options.limit) : 15);

  if (rows.length === 0) {
    console.log(chalk.yellow(`No snippets matched "${query}".`));
    return;
  }

  // Non-interactive mode: --first copies the top match without prompting.
  if (options.first) {
    await copyAndReport(rows[0]);
    return;
  }

  let choice;
  try {
    choice = await select({
      message: `Found ${rows.length} match${rows.length === 1 ? '' : 'es'} — pick one to copy:`,
      choices: rows.map((r) => ({
        name: formatChoiceLabel(r),
        value: r.id,
      })),
    });
  } catch (err) {
    // User pressed Ctrl+C / force-closed the prompt — exit quietly.
    console.log(chalk.dim('\nCancelled.'));
    return;
  }

  const chosen = rows.find((r) => r.id === choice);
  await copyAndReport(chosen);
}

function formatChoiceLabel(row) {
  const tagStr = tagsToArray(row.tags).length
    ? chalk.cyan(` [${tagsToArray(row.tags).join(', ')}]`)
    : '';
  const desc = row.description ? chalk.dim(` — ${row.description}`) : '';
  const contentPreview =
    row.content.length > 70 ? row.content.slice(0, 67) + '...' : row.content;
  return `#${row.id} ${contentPreview}${tagStr}${desc}`;
}

async function copyAndReport(row) {
  try {
    await clipboardy.write(row.content);
    console.log(chalk.green(`✓ Copied to clipboard:`));
    console.log(chalk.dim(row.content));
  } catch (err) {
    // No clipboard utility available (common on headless/CI machines) —
    // degrade gracefully instead of crashing.
    console.log(
      chalk.yellow('⚠ Could not access the system clipboard, printing instead:')
    );
    console.log(row.content);
  }
}
