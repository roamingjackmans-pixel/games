// Spell Infinity: round 4 against Kilnheart, the elder dragon. A caster in a star robe stands with two summoned creatures
// and a turret; siren notes, a meteor and thunder bolts fly at the dragon, numbers pop, then the dragon answers.
// Runs the built game locally (vite preview of C:\dev\SpellInfinity\dist on port 4200). The game's handle (window.__si)
// sets the spells, starts the fight and tops the mana up so the whole clip is casting.
import { serve } from '../tools.mjs';

const SRC = 'C:/dev/SpellInfinity';
const PORT = 4200;
const URL = `http://localhost:${PORT}/games/spellinfinity/`;

export default {
  url: URL,
  seconds: 5,
  still: 1.1,
  async before(ctx) {
    const stop = await serve({ command: 'npx', args: ['vite', 'preview', '--port', String(PORT), '--strictPort'], cwd: SRC, url: URL });
    ctx.onDone(stop);
  },
  async setup(page) {
    await page.waitForFunction(() => !!window.__si, null, { timeout: 20000 });
    await page.evaluate(() => {
      const { app } = window.__si;
      const sp = (name, els, cards) => ({ name, els, sections: [{ cards }], whole: {} });
      app.save.settings.log = false;
      app.save.seenHelp = true;
      app.save.gear = { main: 'wand', off: 'orb', outfit: 'robe' };
      app.save.spells = [sp('Boulderback', ['earth'], { summon: 3, damage: 1 }), sp('Star Fox', ['fire', 'light'], { summon: 2, damage: 1 }), sp('Storm Turret', ['fire', 'air'], { turret: 1, damage: 2 })];
      app.fight({ ...app.setup('kilnheart'), items: [], seed: 12 });
      const b = app.view.b;
      b.mana = 999;
      b.units[0].hp = 330;
    });
    for (const k of ['1', '2', '3']) await page.keyboard.press(k);
    await page.evaluate(() => {
      const { app } = window.__si;
      const sp = (name, els, cards) => ({ name, els, sections: [{ cards }], whole: {} });
      app.view.stage.finish();
      app.view.b.spells = [sp('Siren Volley', ['water', 'air', 'void'], { missile: 1, damage: 2, spray: 1 }), sp('Meteor', ['fire', 'earth', 'void'], { missile: 1, damage: 3 }), sp('Thunder Fan', ['fire', 'air'], { missile: 1, damage: 2, spray: 2 })];
      app.view.b.costs = app.view.b.spells.map((x) => window.__si.spell.costOf(x).total);
      app.view.b.mana = 145;
      app.view.round = 4;
      app.view.paint();
    });
    await page.waitForTimeout(1200);
  },
  async during(page, until) {
    const keys = ['1', 's', '2', '3', 'e'];
    for (const k of keys) {
      if (Date.now() > until) return;
      await page.evaluate(() => (window.__si.app.view.b.mana = Math.max(window.__si.app.view.b.mana, 132)));
      await page.keyboard.press(k);
      await page.waitForTimeout(k === 's' ? 350 : k === '2' ? 300 : 700);
    }
  },
};
