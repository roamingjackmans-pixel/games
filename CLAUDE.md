# CLAUDE.md — josephjackman.com/games (the games site)

The /games/ page, the card clips, and `deploy/assemble.mjs`, which publishes every game from its own repo's `ready`
branch (README.md has the layout). Repo `roamingjackmans-pixel/games`, checked out at `C:\dev\GamesSite`. The
owner works on Windows 11 + PowerShell 5.1: commands you give them are exact PowerShell (chain with `;`).

## Rules
- No game source here. Games live in their own repos (`C:\dev\<Game>`) and ship through their `ready` branch; this
  repo only lists them in `deploy/library.json`. The two exceptions are the single-file games The Infinite Hive and
  Geode Gobbler (`deploy/infinitehive/`, `deploy/geodegobbler/`), whose sources are outside git
  (`C:\dev\Geodes` and the Hive's folder; `C:\dev\FlashGames\rotation.json` says how each one is built and copied here).
- Dungeon Joe moved out on 2026-12-02: its source is `roamingjackmans-pixel/dungeonjoe` at `C:\dev\DungeonJoe`.
  Its clip recipe (`deploy/previews/recipes/dungeonjoe.mjs`) still runs its dev server from that folder.
- Every new game's card gets a real gameplay clip (an animated WebP of actual play), never only a drawn poster or a
  menu (owner's rule). Recipe, `node deploy/previews/capture.mjs <folder>`, `py -I deploy/previews/to_webp.py
  <folder>`, look at the frames, then the card in `deploy/index.html`.
- Several sessions add cards here. Commit only your own files; never `git add -A`. Pull before you start.
- Keep the `folder` names in `deploy/library.json` stable: they are the game URLs, and players' saves and installed
  apps are tied to them.
- A push to `main` publishes the whole site within a few minutes. Commit and push only when the task calls for it.

## Commands
```powershell
npm install                                      # Playwright and Prettier, for the clip tools
node deploy/previews/capture.mjs <folder>        # record a card clip (deploy/previews/recipes/<folder>.mjs)
py -I deploy/previews/to_webp.py <folder>        # -> deploy/previews/<folder>.webp and <folder>-still.webp
npm run check                                    # which games have a newer `ready` commit than the live site
npm run assemble                                 # the whole site into site/ (delete site/ first)
gh workflow run deploy.yml -R roamingjackmans-pixel/games   # publish now instead of within 10 minutes
```
