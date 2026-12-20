// Clicker Battle: twenty minutes into a race against a Hard computer rival. The giant egg is being hammered (eggs
// spray out, +numbers float up), the field shows rows of platypuses from Webbed Flippers to Mecha-Platypuses, a
// golden egg pops up and gets grabbed, and a Mud Slide goes off on the rival. Laws Gold Rush + Click Revolution.
// Runs the built game locally (vite preview of C:\dev\ClickerBattle\dist on port 4198) with ?play&debug, which skips
// the menu and exposes the game's handle (window.__cb): eggs, buildings and upgrades are handed over to both players.
import { serve } from '../tools.mjs';

const SRC = 'C:/dev/ClickerBattle';
const PORT = 4198;
const URL = `http://localhost:${PORT}/games/clickerbattle/?play&bot=hard&debug&seed=11&laws=gold-rush,click-revolution`;

export default {
  url: URL,
  seconds: 5,
  still: 0.5,
  async before(ctx) {
    const stop = await serve({ command: 'npx', args: ['vite', 'preview', '--port', String(PORT), '--strictPort'], cwd: SRC, url: URL });
    ctx.onDone(stop);
  },
  async setup(page) {
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => !!window.__cb && window.__cb.m()?.phase === 'play', null, { timeout: 20000 });
    await page.evaluate(() => {
      const cb = window.__cb;
      const m = cb.m();
      m.t = 20 * 60_000;
      m.nextShiftAt = m.t + 4 * 60_000;
      m.shift = 'heatwave';
      m.shiftQueue = m.shiftQueue.filter((s) => s !== 'heatwave');
      const own = [60, 45, 40, 35, 30, 25, 20, 14, 9, 4, 0, 0];
      const rival = [55, 50, 45, 38, 32, 26, 22, 16, 11, 6, 1, 0];
      m.players[0].owned = own;
      m.players[1].owned = rival;
      m.players[1].made = 2.6e10;
      m.players[1].bank = 9e8;
      m.players[0].bank = 6e10;
      m.players[0].made = 1.4e10;
      m.players[0].clicks = 4000;
      m.players[0].golds = 9;
      // buy every upgrade that is open now, then keep a big bank
      for (let i = 0; i < 140; i++) cb.intent({ k: 'up', i });
      for (let i = 0; i < 120; i++) if (!m.players[1].ups.includes(i) && i % 3 === 0) m.players[1].ups.push(i);
      m.players[0].bank = 4e9;
      m.players[0].nextGold = m.t + 1500;
      m.players[0].powerReadyAt = 0;
    });
    await page.addStyleTag({ content: '.debug,.toasts{display:none!important}' });
    await page.waitForTimeout(600);
  },
  async during(page, until) {
    const box = await page.locator('.eggwrap canvas').boundingBox();
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height * 0.47;
    let k = 0;
    let fired = false;
    while (Date.now() < until) {
      const g = await page.evaluate(() => {
        const p = window.__cb.m().players[0];
        return p.gold ? { x: p.gold.x, y: p.gold.y } : null;
      });
      if (g && k > 12) {
        await page.mouse.click(box.x + g.x * box.width, box.y + g.y * box.height);
      } else {
        await page.mouse.click(cx + Math.sin(k) * 18, cy + Math.cos(k * 1.3) * 22);
      }
      if (!fired && k === 30) {
        fired = true;
        await page.keyboard.press('4');
      }
      k++;
      await page.waitForTimeout(85);
    }
  },
};
