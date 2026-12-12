// Wander Lands: four wanderers at the candlelit table, mid-game. Bots play every seat (?autoplay=4), so the clip shows
// real play: pieces moving across the hex board, tiles flipping, rune dice tumbling, story cards and the faction
// track. Runs the game from its source (the Vite dev server of C:\dev\WanderLands on port 5196) and records once
// a few rounds are in.
import { serve } from '../tools.mjs';

const SRC = 'C:/dev/WanderLands';
const PORT = 5196;
const URL = `http://localhost:${PORT}/games/wanderlands/?autoplay=4&campaign=alembic&seed=11`;

export default {
  url: URL,
  seconds: 8,
  still: 0.5,
  async before(ctx) {
    const stop = await serve({ command: 'npx', args: ['vite', '--port', String(PORT), '--strictPort', '--bypass-lock'], cwd: SRC, url: URL });
    ctx.onDone(stop);
  },
  async setup(page) {
    await page.waitForFunction(() => (window.__wl?.state()?.round ?? 0) >= 3, null, { timeout: 120000 });
  },
};
