// World: the run itself. Fixed-step physics, seeded spawning, the farmer AI.
// The turkey auto-runs; the player jumps, slides and dashes. Three stages
// (Farmyard -> Barn -> Kitchen) grow harder; reach 1500 m to escape.
// Events are a bitmask the main loop turns into sounds and announcements.
import {
  BASE_SPEED, CORN_FARMER_PUSH, DASH_COOLDOWN, DASH_FARMER_PUSH, DASH_SPEED,
  DASH_TIME, ESCAPE_DISTANCE, ESCAPE_TIME_BONUS, FARMER_CATCH_GAP, FARMER_HIDE_RESET, FARMER_START_GAP,
  FARMER_STUMBLE_CLOSE, GRAVITY, GROUND_Y, JUMP_VEL, LIVES, MAX_SPEED,
  PX_PER_M, SCORE_CORN, SCORE_DASH_BONUS, SCORE_FEATHER, SCORE_PER_M,
  SLIDE_TIME, SPEED_PER_100M, STAGE_EDGES, TURKEY_X,
} from './config.js';

export const EVENT_NONE = 0;
export const EVENT_HIT = 1;
export const EVENT_OVER = 2;
export const EVENT_ESCAPED = 4;
export const EVENT_CORN = 8;
export const EVENT_FEATHER = 16;
export const EVENT_STAGE = 32;
export const EVENT_HIDE = 64;
export const EVENT_DASH = 128;
export const EVENT_KNIFE_WARN = 256;

// Obstacle kinds. jumpOver: cleared by being airborne above it.
// slideUnder: cleared by sliding low. tall: needs a jump AND height.
const KIND_FENCE = 'fence';
const KIND_BALE = 'bale';
const KIND_MUD = 'mud';
const KIND_CRATE = 'crate';
const KIND_OVEN = 'oven';
const KIND_PIN = 'pin';
const KIND_KNIFE = 'knife';

function stageFor(distance) {
  if (distance >= STAGE_EDGES[2]) return 2;
  if (distance >= STAGE_EDGES[1]) return 1;
  return 0;
}

function speedFor(distance) {
  return Math.min(MAX_SPEED, BASE_SPEED + (distance / 100) * SPEED_PER_100M);
}

export function createWorld(random) {
  const state = {
    distance: 0,
    score: 0,
    lives: LIVES,
    stage: 0,
    farmerGap: FARMER_START_GAP,
    speed: BASE_SPEED,
    time: 0,
    corn: 0,
    feathers: 0,
    hides: 0,
    dashes: 0,
    bestCombo: 0,
    combo: 0,
    over: false,
    escaped: false,
    // Turkey physics
    turkeyY: 0, // height above ground
    turkeyVy: 0,
    grounded: true,
    airJumps: 0, // one mid-air jump per leap: a second chance over tall crates
    sliding: 0,
    dashing: 0,
    dashCooldown: 0,
    invulnerable: 0,
    hidden: 0,
    hiddenAt: null,
    // Farmer animation state
    farmerState: 'chase', // chase | search | sprint
    farmerBob: 0,
    shake: 0,
    banner: '',
    bannerTime: 0,
    gobbleText: '',
    gobbleTime: 0,
  };

  let obstacles = [];
  let pickups = [];
  let particles = [];
  let knives = [];
  let nextSpawnX = 900;
  let nextCornX = 700;
  let knifeTimer = 0;

  function spawnDust(x, y, n) {
    for (let i = 0; i < n; i += 1) {
      particles.push({
        x: x + random.range(-8, 8),
        y: y + random.range(-4, 4),
        vx: random.range(-60, -10),
        vy: random.range(-40, -5),
        life: random.range(0.3, 0.7),
        max: 0.7,
        size: random.range(2, 5),
      });
    }
  }

  function spawnObstacle(x, kind) {
    const base = { x, kind, passed: false, hit: false };
    if (kind === KIND_FENCE) Object.assign(base, { w: 26, h: 74, jump: true });
    else if (kind === KIND_BALE) Object.assign(base, { w: 64, h: 58, jump: true });
    else if (kind === KIND_MUD) Object.assign(base, { w: 110, h: 10, jump: true, slow: true });
    else if (kind === KIND_CRATE) Object.assign(base, { w: 70, h: 88, jump: true });
    else if (kind === KIND_OVEN) Object.assign(base, { w: 120, h: 110, jump: true, hot: true });
    else if (kind === KIND_PIN) Object.assign(base, { w: 90, h: 26, jump: true, rolls: true });
    obstacles.push(base);
  }

  function planSpawn() {
    // Called when the spawn cursor passes the right edge: pick the next
    // obstacle fitting the current stage, plus corn / feather pickups.
    const stage = state.stage;
    const table = stage === 0
      ? [KIND_FENCE, KIND_FENCE, KIND_BALE, KIND_MUD, KIND_FENCE, KIND_BALE]
      : stage === 1
        ? [KIND_CRATE, KIND_FENCE, KIND_BALE, KIND_CRATE, KIND_MUD, KIND_BALE]
        : [KIND_OVEN, KIND_CRATE, KIND_PIN, KIND_OVEN, KIND_PIN, KIND_BALE];
    const kind = random.pick(table);
    spawnObstacle(nextSpawnX, kind);
    // A haystack hide spot sometimes appears in the farmyard and barn.
    if (stage < 2 && random.next() < 0.22) {
      obstacles.push({ x: nextSpawnX + 260, kind: 'haystack', w: 90, h: 84, hide: true, passed: false, hit: false });
    }
    // Spawn gaps are measured in SECONDS of travel, not pixels: at any
    // speed the turkey gets well over a second of ground between obstacles,
    // so landing from one leap and jumping the next is always possible —
    // even after spending the mid-air jump.
    nextSpawnX += state.speed * random.range(1.3, 1.7);
    // Corn trail between obstacles.
    const cornCount = random.int(3, 5);
    for (let i = 0; i < cornCount; i += 1) {
      pickups.push({ x: nextCornX + i * 46, y: random.pick([0, 0, 90]), kind: 'corn', taken: false });
    }
    nextCornX = nextSpawnX + random.range(120, 260);
    if (random.next() < 0.18) {
      pickups.push({ x: nextSpawnX + random.range(0, 200), y: 150, kind: 'feather', taken: false });
    }
  }

  function reset() {
    state.distance = 0;
    state.score = 0;
    state.lives = LIVES;
    state.stage = 0;
    state.farmerGap = FARMER_START_GAP;
    state.speed = BASE_SPEED;
    state.time = 0;
    state.corn = 0;
    state.feathers = 0;
    state.hides = 0;
    state.dashes = 0;
    state.combo = 0;
    state.bestCombo = 0;
    state.over = false;
    state.escaped = false;
    state.turkeyY = 0;
    state.turkeyVy = 0;
    state.grounded = true;
    state.airJumps = 0;
    state.sliding = 0;
    state.dashing = 0;
    state.dashCooldown = 0;
    state.invulnerable = 0;
    state.hidden = 0;
    state.hiddenAt = null;
    state.slowTimer = 0;
    state.farmerState = 'chase';
    state.shake = 0;
    state.banner = 'STAGE 1 — THE FARMYARD';
    state.bannerTime = 2.2;
    state.gobbleText = 'GOBBLE! RUN!';
    state.gobbleTime = 1.6;
    obstacles = [];
    pickups = [];
    particles = [];
    knives = [];
    nextSpawnX = 1000;
    nextCornX = 700;
    knifeTimer = 2.5;
    // Seed the opening so it reads instantly: corn first, fence after.
    pickups.push({ x: 780, y: 0, kind: 'corn', taken: false });
    pickups.push({ x: 826, y: 0, kind: 'corn', taken: false });
    pickups.push({ x: 872, y: 0, kind: 'corn', taken: false });
  }

  function turkeyBox() {
    // Collision box: sliding makes the turkey low and long.
    if (state.sliding > 0) return { x: TURKEY_X - 34, y: GROUND_Y - 34 - state.turkeyY, w: 76, h: 34 };
    return { x: TURKEY_X - 26, y: GROUND_Y - 66 - state.turkeyY, w: 52, h: 66 };
  }

  function hitObstacle(ob) {
    if (state.invulnerable > 0 || state.dashing > 0 || state.hidden > 0) return false;
    const tb = turkeyBox();
    const top = GROUND_Y - ob.h;
    const overlapX = tb.x + tb.w > ob.x && tb.x < ob.x + ob.w;
    if (!overlapX) return false;
    if (ob.kind === KIND_MUD) {
      // Mud does not hurt: it swallows speed once and lets the farmer close in.
      if (tb.y + tb.h >= GROUND_Y - 4 && state.grounded && !ob.hit) {
        ob.hit = true;
        state.slowTimer = 0.6;
        state.farmerGap = Math.max(0, state.farmerGap - 2);
      }
      return false;
    }
    if (ob.kind === 'haystack') return false;
    // Cleared if the turkey's feet are above the obstacle top.
    const feetY = GROUND_Y - state.turkeyY;
    if (feetY <= top + 6) return false;
    return true;
  }

  function step(dt, actions, paused) {
    let events = EVENT_NONE;
    if (paused || state.over) return events;
    state.time += dt;

    // --- player actions ---
    if (actions.jump && state.sliding <= 0) {
      if (state.grounded) {
        state.turkeyVy = JUMP_VEL;
        state.grounded = false;
        state.airJumps = 0;
        spawnDust(TURKEY_X, GROUND_Y, 6);
      } else if (state.airJumps < 1) {
        // Mid-air second jump: a smaller hop that saves a mistimed leap.
        state.turkeyVy = JUMP_VEL * 0.85;
        state.airJumps += 1;
        spawnDust(TURKEY_X, GROUND_Y - state.turkeyY, 6);
      }
    }
    if (actions.slide && state.grounded && state.sliding <= 0) {
      state.sliding = SLIDE_TIME;
    }
    if (actions.dash && state.dashCooldown <= 0 && state.dashing <= 0) {
      state.dashing = DASH_TIME;
      state.dashCooldown = DASH_COOLDOWN;
      state.dashes += 1;
      events |= EVENT_DASH;
      spawnDust(TURKEY_X - 20, GROUND_Y - 20, 10);
    }

    // --- timers ---
    if (state.sliding > 0) state.sliding -= dt;
    if (state.dashing > 0) state.dashing -= dt;
    if (state.slowTimer > 0) state.slowTimer -= dt;
    if (state.dashCooldown > 0) state.dashCooldown -= dt;
    if (state.invulnerable > 0) state.invulnerable -= dt;
    if (state.bannerTime > 0) state.bannerTime -= dt;
    if (state.gobbleTime > 0) state.gobbleTime -= dt;
    if (state.shake > 0) state.shake -= dt;

    // --- vertical physics ---
    if (!state.grounded) {
      state.turkeyVy += GRAVITY * dt;
      state.turkeyY += -state.turkeyVy * dt;
      if (state.turkeyY <= 0) {
        state.turkeyY = 0;
        state.turkeyVy = 0;
        state.grounded = true;
        state.airJumps = 0;
        spawnDust(TURKEY_X, GROUND_Y, 4);
      }
    }

    // --- forward motion ---
    const rawSpeed = speedFor(state.distance) + (state.dashing > 0 ? DASH_SPEED : 0);
    const speed = state.slowTimer > 0 ? rawSpeed * 0.55 : rawSpeed;
    state.speed = speed;
    const dx = speed * dt;
    // Distance in metres: pixels scrolled, scaled so a full escape run
    // lasts about two minutes (roughly 10 m/s at cruise speed).
    state.distance += (dx / PX_PER_M) * 0.35;
    state.score = Math.floor(state.distance * SCORE_PER_M) + state.corn * SCORE_CORN
      + state.feathers * SCORE_FEATHER + state.dashes * SCORE_DASH_BONUS;

    // --- stage changes ---
    const stage = stageFor(state.distance);
    if (stage !== state.stage) {
      state.stage = stage;
      state.banner = `STAGE ${stage + 1} — ${['THE FARMYARD', 'THE BARN', 'THE KITCHEN'][stage]}`;
      state.bannerTime = 2.4;
      events |= EVENT_STAGE;
    }

    // --- hide in a haystack (press slide while overlapping one) ---
    if (state.hidden > 0) {
      state.hidden -= dt;
      if (state.hidden <= 0) {
        state.farmerGap = FARMER_HIDE_RESET;
        state.farmerState = 'search';
        state.gobbleText = 'HE LOST YOU! RUN!';
        state.gobbleTime = 1.8;
      }
    } else {
      for (const ob of obstacles) {
        if (ob.kind === 'haystack' && !ob.passed && actions.slide) {
          const tb = turkeyBox();
          if (tb.x + tb.w > ob.x && tb.x < ob.x + ob.w) {
            state.hidden = 2.0;
            state.hiddenAt = ob.x;
            state.hides += 1;
            ob.passed = true;
            events |= EVENT_HIDE;
            break;
          }
        }
      }
    }

    // --- farmer AI: closes in on every stumble, falls back on corn/dash ---
    if (state.hidden <= 0) {
      state.farmerGap -= dt * 0.55; // the farmer never truly gives up
      if (state.farmerGap < 6) state.farmerState = 'sprint';
      else if (state.farmerState === 'sprint' && state.farmerGap > 12) state.farmerState = 'chase';
      if (state.farmerGap <= FARMER_CATCH_GAP) {
        state.over = true;
        state.escaped = false;
        state.farmerState = 'chase';
        return events | EVENT_OVER;
      }
    }
    state.farmerBob += dt * (state.farmerState === 'sprint' ? 22 : 12);

    // --- falling carving knives (barn + kitchen): telegraph, then drop ---
    knifeTimer -= dt;
    if (state.stage >= 1 && knifeTimer <= 0) {
      knifeTimer = Math.max(1.1, 2.6 - state.stage * 0.5 - state.distance / 1500);
      // Never pile a knife onto an obstacle already coming: the landing
      // spot must be clear ground, or the pair is undodgeable.
      const crowded = obstacles.some((ob) => ob.x > TURKEY_X - 100 && ob.x < TURKEY_X + 800);
      if (!crowded) {
        const kx = TURKEY_X + speed * 1.08;
        knives.push({ x: kx, y: -40, vy: 0, warned: 0.45, landed: false });
        events |= EVENT_KNIFE_WARN;
      }
    }
    for (const k of knives) {
      if (k.warned > 0) {
        k.warned -= dt;
      } else {
        k.vy += 3200 * dt;
        k.y += k.vy * dt;
        if (k.y >= GROUND_Y - 10 && !k.landed) {
          k.landed = true;
          k.y = GROUND_Y - 10;
          spawnDust(k.x, GROUND_Y, 8);
        }
      }
    }
    for (const k of knives) {
      if (k.landed && k.landTime === undefined) k.landTime = state.time;
    }
    knives = knives.filter((k) => !k.landed || state.time - (k.landTime ?? state.time) < 1.2);
    for (const k of knives) {
      // Only a stuck blade hurts: jump over it (any jump clears its 10 px
      // bite) or dash through it. The falling blade is a warning, not a hit.
      if (k.landed) {
        const tb = turkeyBox();
        if (Math.abs(k.x - (tb.x + tb.w / 2)) < 26 && tb.y + tb.h > k.y && tb.y < k.y + 90) {
          if (state.invulnerable <= 0 && state.dashing <= 0) {
            k.landed = true;
            k.landTime = state.time;
            state.lives -= 1;
            state.invulnerable = 1.4;
            state.farmerGap = Math.max(0, state.farmerGap - FARMER_STUMBLE_CLOSE);
            state.combo = 0;
            state.shake = 0.4;
            events |= EVENT_HIT;
            if (state.lives <= 0) {
              state.over = true;
              return events | EVENT_OVER;
            }
          }
        }
      }
    }

    // --- scroll the world ---
    for (const ob of obstacles) {
      ob.x -= dx;
      if (ob.rolls) ob.x -= dx * 0.6; // rolling pins roll toward the turkey
    }
    for (const p of pickups) p.x -= dx;
    // Knives scroll with the ground, falling or stuck, so each blade stays
    // over the spot it was aimed at.
    for (const k of knives) k.x -= dx;
    // The spawn cursor lives in screen space: it scrolls with the world.
    nextSpawnX -= dx;
    nextCornX -= dx;
    for (const pt of particles) {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
    }
    particles = particles.filter((pt) => pt.life > 0);
    if (state.hiddenAt !== null) state.hiddenAt -= dx;

    // --- obstacle collisions + passing ---
    for (const ob of obstacles) {
      if (!ob.passed && ob.x + ob.w < TURKEY_X - 30) {
        ob.passed = true;
        if (ob.kind !== 'haystack' && ob.kind !== KIND_MUD) {
          state.combo += 1;
          state.bestCombo = Math.max(state.bestCombo, state.combo);
        }
      }
      if (!ob.hit && hitObstacle(ob)) {
        ob.hit = true;
        state.lives -= 1;
        state.invulnerable = 1.4;
        state.farmerGap = Math.max(0, state.farmerGap - FARMER_STUMBLE_CLOSE);
        state.combo = 0;
        state.shake = 0.4;
        events |= EVENT_HIT;
        if (state.lives <= 0) {
          state.over = true;
          return events | EVENT_OVER;
        }
      }
    }
    obstacles = obstacles.filter((ob) => ob.x > -220);

    // --- pickups ---
    const tb = turkeyBox();
    for (const p of pickups) {
      if (p.taken) continue;
      const px = p.x;
      const py = GROUND_Y - 26 - p.y - state.turkeyY * 0.4;
      if (Math.abs(px - (tb.x + tb.w / 2)) < 34 && Math.abs(py - (tb.y + tb.h / 2)) < 46) {
        p.taken = true;
        if (p.kind === 'corn') {
          state.corn += 1;
          state.farmerGap = Math.min(40, state.farmerGap + CORN_FARMER_PUSH);
          events |= EVENT_CORN;
        } else {
          state.feathers += 1;
          state.farmerGap = Math.min(40, state.farmerGap + DASH_FARMER_PUSH);
          events |= EVENT_FEATHER;
        }
      }
    }
    pickups = pickups.filter((p) => !p.taken && p.x > -60);

    // --- spawn ahead ---
    while (nextSpawnX < 1400) planSpawn();

    // --- escape! ---
    if (state.distance >= ESCAPE_DISTANCE) {
      state.over = true;
      state.escaped = true;
      state.score += Math.max(0, ESCAPE_TIME_BONUS - Math.floor(state.time) * 20);
      return events | EVENT_ESCAPED;
    }
    return events;
  }

  reset();

  return {
    state,
    get obstacles() {
      return obstacles;
    },
    get pickups() {
      return pickups;
    },
    get particles() {
      return particles;
    },
    get knives() {
      return knives;
    },
    reset,
    step,
    turkeyBox,
  };
}
