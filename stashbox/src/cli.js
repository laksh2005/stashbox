import { Command } from 'commander';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

import { addCommand } from './commands/add.js';
import { findCommand } from './commands/find.js';
import { listCommand } from './commands/list.js';
import { removeCommand } from './commands/remove.js';
import { exportCommand } from './commands/export.js';
import { importCommand } from './commands/import.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8'));

export function run(argv) {
  const program = new Command();

  program
    .name('stash')
    .description('Local-first CLI for saving and instantly retrieving shell commands, SQL queries, and code snippets')
    .version(pkg.version);

  program
    .command('add <content>')
    .description('save a new snippet')
    .option('-t, --tags <tags>', 'comma-separated tags, e.g. -t video,compress')
    .option('-d, --description <text>', 'a short description of the snippet')
    .action(addCommand);

  program
    .command('find <query>')
    .description('fuzzy/full-text search saved snippets and copy your pick to the clipboard')
    .option('--first', 'skip the picker and copy the top match directly')
    .option('--limit <n>', 'max number of results to show', '15')
    .action(findCommand);

  program
    .command('list')
    .description('show all saved snippets')
    .option('--tag <tag>', 'filter by a single tag')
    .action(listCommand);

  program
    .command('remove <id>')
    .alias('rm')
    .description('delete a snippet by id')
    .action(removeCommand);

  program
    .command('export [file]')
    .description('export all snippets to a JSON file (default: stashbox-export.json)')
    .action(exportCommand);

  program
    .command('import <file>')
    .description('import snippets from a JSON file (as produced by `stash export`)')
    .option('--allow-duplicates', 'import even if an identical snippet already exists')
    .action(importCommand);

  program.parseAsync(argv);
}
