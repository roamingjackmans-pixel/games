// Ski Snowboard Xtreme: a race down Sunpeak Summit in full flow. The bot autopilot rides for you (?autopilot), so the
// clip shows real play: carving through the pack, big air off the kickers with spins, flips and grabs, item boxes,
// snow spray and trick callouts. Runs the game from its source (the Vite dev server of C:\dev\SSXSmash on port 5193),
// skips the countdown and the first seconds of the run, then records.
import { serve } from '../tools.mjs';

const SRC = 'C:/dev/SSXSmash';
const PORT = 5193;
const URL = `http://localhost:${PORT}/games/SkiSnowboardXtreme/?quick=sunpeak&event=race&rider=skye&autopilot`;

export default {
  url: URL,
  seconds: 7,
  still: 0.45,
  async before(ctx) {
    const stop = await serve({ command: 'npx', args: ['vite', '--port', String(PORT), '--strictPort', '--bypass-lock'], cwd: SRC, url: URL });
    ctx.onDone(stop);
  },
  async setup(page) {
    await page.addStyleTag({ content: '#hud .keys{display:none!important}' });
    await page.waitForFunction(() => window.__sx?.race?.sim?.clock > 9, null, { timeout: 60000 });
  },
};
