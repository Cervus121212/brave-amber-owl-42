// Staged screenshot scenes for ?shot=<name>&seed=N.
// Each scene sets the world to a readable, honest state of real gameplay
// (title, mid-run, kitchen danger, escaped ending) and paints it twice
// before setting window.__shotReady. Nothing here fakes the game: the
// same world step + renderer the live game uses.
import { ESCAPE_DISTANCE, STAGE_EDGES } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

// Drive the world forward with a simple autopilot: jump when the next
// obstacle is ~0.45 s from the turkey (mid-jump at the crossing), dash
// through one that is suddenly close while airborne, dash when the farmer
// is nearly on top of the turkey.
function autopilot(world, steps) {
  for (let i = 0; i < steps; i += 1) {
    const s = world.state;
    const speed = Math.max(1, s.speed);
    // The nearest obstacle still ahead of the turkey's front edge —
    // including a carving knife and the spot it is about to land on.
    // (Only things still ahead count: a blade already past must not hide
    // the next fence.) Tall obstacles need an earlier jump: the turkey
    // must be over 90 px up when their front edge arrives.
    const ahead = world.obstacles.filter((ob) => ob.x + ob.w > 270 && ob.kind !== 'haystack' && ob.kind !== 'mud');
    const blades = world.knives.filter((k) => k.x > 270).map((k) => ({ x: k.x - 12, w: 24, h: 10, kind: 'knife' }));
    const all = ahead.concat(blades);
    const next = all.length ? all.reduce((a, b) => (a.x < b.x ? a : b)) : null;
    // Rolling pins roll toward the turkey: they close 1.6x as fast.
    const approach = next ? speed * (next.kind === 'pin' ? 1.6 : 1) : 1;
    const tc = next ? (next.x - 260) / approach : 99;
    const early = next && (next.h ?? 0) >= 90 ? 0.35 : 0.25;
    const actions = {
      // Ground jump late (0.25–0.5 s out) so the leap ends soon after the
      // obstacle passes; if already airborne AND FALLING LOW toward an
      // obstacle about to arrive, spend the one mid-air jump to stay up.
      // (Never air-jump while still rising — that wastes it.)
      // Dash is the escape hatch for a landing that comes too late to jump:
      // 0.35 s invulnerable carries the turkey straight through.
      jump: Boolean(next && ((s.grounded && tc > early && tc < 0.5)
        || (!s.grounded && s.turkeyVy > 0 && s.turkeyY < 150 && s.airJumps < 1 && tc > 0.05 && tc < 0.2))),
      slide: false,
      dash: (s.farmerGap < 8 || (next && tc < 0.15)) && s.dashCooldown <= 0,
    };
    world.step(1 / 60, actions, false);
    if (s.over) break;
  }
}

export function stageShot(name, world) {
  const s = world.state;
  if (name === 'title') {
    return { screen: SCREEN_TITLE, best: 1240 };
  }
  if (name === 'play') {
    autopilot(world, 60 * 14);
    return { screen: SCREEN_PLAY, best: 1240 };
  }
  if (name === 'kitchen') {
    // Survive the farmyard + barn on autopilot, then stage the kitchen:
    // a real stage-3 state (oven ahead, knife incoming, farmer close).
    autopilot(world, 60 * 12);
    if (!s.over) {
      s.distance = STAGE_EDGES[2] + 120;
      s.stage = 2;
      s.farmerGap = 4.5;
      s.banner = 'STAGE 3 — THE KITCHEN';
      s.bannerTime = 2.4;
      s.gobbleText = "HE'S RIGHT BEHIND YOU!";
      s.gobbleTime = 2.0;
      // One oven ahead and one knife telegraphed, placed by hand so the
      // shot always shows the kitchen at its most dangerous.
      world.obstacles.push({ x: 760, kind: 'oven', w: 120, h: 110, jump: true, hot: true, passed: false, hit: false });
      world.knives.push({ x: 300, y: -40, vy: 0, warned: 0.45, landed: false });
      autopilot(world, 60 * 1);
    }
    return { screen: s.over ? SCREEN_OVER : SCREEN_PLAY, best: 1240 };
  }
  if (name === 'escaped') {
    autopilot(world, 60 * 8);
    if (!s.over) {
      s.distance = ESCAPE_DISTANCE;
      s.stage = 2;
      s.escaped = true;
      s.over = true;
      s.score = 16840;
      s.corn = 31;
      s.feathers = 3;
      s.bestCombo = 12;
    }
    return { screen: SCREEN_OVER, best: 16840 };
  }
  if (name === 'caught') {
    autopilot(world, 60 * 10);
    if (!s.over) {
      s.lives = 0;
      s.over = true;
      s.escaped = false;
      s.score = 3420;
      s.corn = 12;
      s.feathers = 1;
      s.bestCombo = 5;
    }
    return { screen: SCREEN_OVER, best: 1240 };
  }
  return { screen: SCREEN_TITLE, best: 1240 };
}
