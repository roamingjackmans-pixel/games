// Increment That Soul: Together!: dusk at home beside the Cursed Soulstone. A little timber cottage with a campfire and
// torches glowing, the stone crackling as it's struck, and a pack of creatures charging in for the hero to cut down.
// Runs the built game locally (vite preview of C:\dev\IncrementThatSoul\dist on port 4196) with ?debug, which exposes
// the game's own handle (window.__its): a fresh world, the opening scene skipped, materials and a forged sword handed
// over, the cottage built by hand, the clock wound to dusk, and creatures spawned beside the hero (who can't die).
import { serve } from '../tools.mjs';

const SRC = 'C:/dev/IncrementThatSoul';
const PORT = 4196;
const URL = `http://localhost:${PORT}/games/incrementthatsoul/?debug`;

export default {
  url: URL,
  seconds: 5,
  still: 0.55,
  async before(ctx) {
    const stop = await serve({ command: 'npx', args: ['vite', 'preview', '--port', String(PORT), '--strictPort'], cwd: SRC, url: URL });
    ctx.onDone(stop);
  },
  async setup(page) {
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => !!window.__its, null, { timeout: 20000 });
    await page.evaluate(() => {
      const w = window.__its;
      w.app.profile.settings.hints = false;
      w.app.profile.name = 'Wren';
      w.newGame();
      w.app.cut.finish();
      const run = w.run;
      run.flags.debug = 1;
      w.debug('god', 1);
      w.debug('mats', 600);
      w.debug('souls', 4e6);
      w.debug('gear', 2);
      const p = run.players.me;
      for (const id of ['sprite', 'imp', 'miner']) w.intent({ t: 'gen', id, n: 25 });
      p.x = 1021.5;
      p.y = 1030.5;
    });
    await page.waitForTimeout(200);
    await page.evaluate(() => {
      const w = window.__its;
      // put on the forged gear (it arrived on the last step)
      const bag = w.run.players.me.bag.slice().sort((a, b) => (a.b.startsWith('sword') ? 1 : 0) - (b.b.startsWith('sword') ? 1 : 0));
      for (const it of bag) w.intent({ t: 'equip', uid: it.uid });
      const b = (id, x, y) => w.intent({ t: 'build', id, x, y });
      // clear the trees where the cottage goes (as if they were chopped)
      for (let x = 1012; x <= 1021; x++) for (let y = 1025; y <= 1035; y++) w.run.world.gone[String(y * 2048 + x)] = w.run.t;
      // a 6 x 5 cottage south-west of the stone, its door facing the fire
      const x0 = 1014;
      const y0 = 1027;
      for (let x = x0; x <= x0 + 5; x++)
        for (let y = y0; y <= y0 + 4; y++) {
          const edge = x === x0 || x === x0 + 5 || y === y0 || y === y0 + 4;
          if (!edge) b('floorWood', x, y);
          else b(x === x0 + 5 && y === y0 + 2 ? 'doorWood' : 'wallWood', x, y);
        }
      b('bed', x0 + 1, y0 + 1);
      b('table', x0 + 3, y0 + 2);
      b('torch', x0 + 4, y0 + 1);
      b('campfire', 1022, 1033);
      b('torch', 1026, 1030);
      b('torch', 1019, 1034);
      b('bench', 1028, 1032);
      b('forge', 1030, 1031);
      b('floorPath', 1020, 1029);
      b('floorPath', 1021, 1029);
    });
    await page.waitForTimeout(200);
    await page.evaluate(() => {
      const w = window.__its;
      const run = w.run;
      // dusk: the lights are on but the land is still warm
      const len = 720;
      const want = 0.665;
      const now = ((run.t + run.dayOff) / len) % 1;
      run.dayOff += ((want - now + 1) % 1) * len;
      const p = run.players.me;
      p.x = 1024.2;
      p.y = 1027.6;
      w.app.renderer.camX = 1023;
      w.app.renderer.camY = 1029;
      // a pack comes in from the east
      for (const k of [6, 6, 6, 1, 1, 0, 0, 6, 1]) w.debug('spawn', k);
      for (const e of run.enemies) {
        e.x += 5 + Math.random() * 5;
        e.y += (Math.random() - 0.5) * 6;
      }
    });
    await page.addStyleTag({ content: '#h-hint,#h-ach,#h-toasts{display:none!important}' });
    await page.waitForTimeout(900);
  },
  async during(page, until) {
    // swing at whatever is closest; between fights, strike the stone
    await page.mouse.down();
    while (Date.now() < until) {
      const at = await page.evaluate(() => {
        const w = window.__its;
        const p = w.run.players.me;
        let best = null;
        let bd = 9;
        for (const e of w.run.enemies) {
          if (e.hp <= 0 || e.k === 'villager') continue;
          const d = Math.hypot(e.x - p.x, e.y - p.y);
          if (d < bd) {
            bd = d;
            best = e;
          }
        }
        return best ? w.app.renderer.toPage(best.x, best.y - 0.4) : w.app.renderer.toPage(1024, 1023);
      });
      await page.mouse.move(at[0], at[1]);
      await page.waitForTimeout(90);
    }
    await page.mouse.up();
  },
};
