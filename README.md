# josephjackman.com/games

The games page and the script that puts every game on it. Published to GitHub Pages from this repo (`games`), so
it lives at **https://josephjackman.com/games/**.

No game's source lives here. Each game has its own repo whose CI puts a built copy on a `ready` branch, and this
repo gathers them. The exceptions are The Infinite Hive and Geode Gobbler, which are single HTML files kept in
`deploy/`, and a few redirect folders. Until 2026-12-02 this repo was also Dungeon Joe's source; Dungeon Joe is now
`roamingjackmans-pixel/dungeonjoe` (checked out at `C:\dev\DungeonJoe`), published like every other game.

## What is where

```
deploy/index.html          the /games/ page: one card per game
deploy/404.html            the not-found page
deploy/library.json        every game: its folder under /games/, its repo and the folder of its `ready` branch to publish
deploy/assemble.mjs        copies every game from library.json into the site (build) or checks for new versions (check)
deploy/previews/           card stills and clips (<folder>-still.webp, <folder>.webp) and the tools that record them:
  capture.mjs, tools.mjs     record a recipe with Playwright
  to_webp.py, montage.py     turn the recording into the clip and still (needs Pillow)
  recipes/<folder>.mjs       how each game's clip is recorded (see the top of tools.mjs for the fields)
deploy/infinitehive/, deploy/geodegobbler/   single-file games kept here (index.html and flash.json)
deploy/<Capitalised>/      redirects, e.g. /games/Nixies/ -> /games/nixies/
.github/workflows/deploy.yml         publishes /games/ on every push to main
.github/workflows/library-watch.yml  every 10 minutes: if a game's `ready` branch moved, runs deploy.yml
```

## How it deploys

A push to `main` here runs `deploy.yml`: it copies the page, cards and clips, runs `node deploy/assemble.mjs build
site` (clones each game's `ready` branch) and publishes to Pages. A push to a game's own repo updates its `ready`
branch, and `library-watch.yml` notices within 10 minutes. To publish at once:

```powershell
gh workflow run deploy.yml -R roamingjackmans-pixel/games
```

What is live, and from which commit: https://josephjackman.com/games/library.json

## Adding a game

1. Its repo publishes a built copy on `ready` (copy another game's `.github/workflows/ready.yml`).
2. Add it to `deploy/library.json` (and a redirect folder if people may type its name capitalised).
3. Give it a card in `deploy/index.html` with a real gameplay clip: write `deploy/previews/recipes/<folder>.mjs`
   (other recipes show live-site, local dev server and multiplayer setups), then record and convert it:

```powershell
npm install
node deploy/previews/capture.mjs <folder>
py -I deploy/previews/to_webp.py <folder>
```

   Look at a few recorded frames before committing. The card uses `src="previews/<folder>-still.webp"` and
   `data-src="previews/<folder>.webp"`.

## Trying it locally

```powershell
npm install
npm run check      # which games have a newer `ready` commit than the live site
npm run assemble   # builds the whole site into site/ (clones every game; delete site/ first)
```
