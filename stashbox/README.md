# Stashbox

You finally remember the right `ffmpeg` flag combo. Two weeks later you need it again and you're back on Google.

Stashbox is a fast, local-first CLI for saving the shell commands, SQL queries, regex, and one-off scripts you'd otherwise re-Google forever. No account, no server, no internet required — everything lives in a single SQLite file on your machine.

```
$ stash add "ffmpeg -i in.mp4 -vcodec libx264 -crf 28 out.mp4" -t video,compress
✓ Saved snippet #1

$ stash find compress
? Found 1 match — pick one to copy:
❯ #1 ffmpeg -i in.mp4 -vcodec libx264 -crf 28 out.mp4 [video, compress]
✓ Copied to clipboard
```

<!-- TODO: drop a real terminal demo GIF here before launch -->

## Why

General snippet managers and note apps aren't built for the terminal. Stashbox is:

- **Local-first.** Nothing leaves your machine. Your snippets often contain internal hostnames, table names, or paths you don't want on someone else's server.
- **Fast.** SQLite + FTS5 full-text search. Fuzzy search stays instant whether you have 10 snippets or 10,000.
- **CLI-first.** It fits into the workflow you already have. No context switch to a browser tab or GUI app.

## Install

```
npm install -g stashbox
```

(Homebrew tap and standalone binaries planned — for now, npm is the fastest path.)

## Usage

### Save a snippet

```
stash add "<command>"
```

Options:
- `-t, --tags <comma,separated,tags>` — tag it for later filtering
- `-d, --description "<text>"` — a short note on what it does

If you don't pass either flag, Stashbox asks for tags and a description interactively:

```
stash add "docker system prune -af --volumes"
? Tags (comma-separated, optional): docker, cleanup
? Description (optional): nuke unused docker stuff
✓ Saved snippet #3
```

### Find and copy a snippet

```
stash find <query>
```

Searches your snippet content, description, and tags using SQLite FTS5 (full-text, prefix-matched — `compr` matches `compress`). Pick a result with the arrow keys and it's copied straight to your clipboard.

Skip the picker and copy the top match directly (handy for scripting/aliases):

```
stash find compress --first
```

### List everything

```
stash list
stash list --tag docker
```

### Remove a snippet

```
stash remove <id>
# or
stash rm <id>
```

### Backup / share a snippet pack

```
stash export                 # writes stashbox-export.json
stash export team-onboarding.json

stash import team-onboarding.json
stash import team-onboarding.json --allow-duplicates
```

`export`/`import` are also how a team lead shares a curated pack of onboarding commands (DB migrations, deploy scripts) with new hires — export once, hand over the JSON file.

Imports are deduplicated by default: re-importing the same file twice won't create duplicate rows.

## How it works

Everything lives in `~/.stashbox/db.sqlite`, created automatically on first run:

- `snippets` — the source of truth (content, description, tags, timestamps)
- `snippets_fts` — an FTS5 virtual table kept in sync via triggers, used for search

No daemon, no background service — the CLI opens the database file, does its work, and exits.

## What's not in v1

By design, this release stays narrow:

- No GUI (a lightweight Tauri app is a natural v1.5, reading/writing the same SQLite file)
- No cloud sync (planned as an end-to-end-encrypted paid tier — the client would encrypt before upload, so the server never sees plaintext)
- No team accounts or billing
- No shell plugin integrations (oh-my-zsh / fish plugin) yet

## Development

```
git clone <repo>
cd stashbox
npm install
npm link          # makes `stash` available globally, pointed at this checkout
```

The database path is always `~/.stashbox/db.sqlite`. To test against a clean, throwaway database, run commands with a temporary `$HOME`:

```
HOME=/tmp/stashbox-test stash add "echo hello"
```

## License

MIT
