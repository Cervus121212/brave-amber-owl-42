// Renderer: every pixel is drawn in code — original Thanksgiving art,
// autumn palette, parallax farm-to-kitchen scenery. No image files.
import { GROUND_Y, STAGE_NAMES, TURKEY_X, VIEW_H, VIEW_W } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const SKY = ['#f7c873', '#f2a65a', '#e8833a'];
const HILL = ['#b5773a', '#96602e'];
const GROUND = '#7a5230';
const GRASS = '#c98a3d';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCloud(ctx, x, y, s) {
  ctx.fillStyle = 'rgba(255, 244, 214, 0.9)';
  ctx.beginPath();
  ctx.arc(x, y, 22 * s, 0, Math.PI * 2);
  ctx.arc(x + 24 * s, y - 8 * s, 18 * s, 0, Math.PI * 2);
  ctx.arc(x + 48 * s, y, 20 * s, 0, Math.PI * 2);
  ctx.fill();
}

// The turkey, drawn from shapes: fanned tail, brown body, red wattle,
// always mid-stride. `run` is the animation phase, `slide` flattens him.
function drawTurkey(ctx, x, groundY, height, run, slide, hidden) {
  if (hidden) return;
  ctx.save();
  ctx.translate(x, groundY - height);
  if (slide > 0) {
    ctx.scale(1.35, 0.62);
    ctx.translate(-14, 26);
  }
  const legSwing = Math.sin(run * 14) * 8;
  // Tail feathers, fanned.
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.rotate((i * 0.32) - 0.5);
    ctx.fillStyle = i % 2 === 0 ? '#8a5a2b' : '#a06a33';
    ctx.beginPath();
    ctx.ellipse(-16, -46, 9, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8b34b';
    ctx.beginPath();
    ctx.ellipse(-16, -64, 5, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Legs.
  ctx.strokeStyle = '#e8912d';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-4, -14);
  ctx.lineTo(-4 + legSwing, 0);
  ctx.moveTo(6, -14);
  ctx.lineTo(6 - legSwing, 0);
  ctx.stroke();
  // Body.
  ctx.fillStyle = '#7c4a21';
  ctx.beginPath();
  ctx.ellipse(0, -34, 26, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#96602e';
  ctx.beginPath();
  ctx.ellipse(2, -30, 18, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = '#5d3717';
  ctx.beginPath();
  ctx.ellipse(-2, -34, 14, 10, -0.4 + Math.sin(run * 14) * 0.25, 0, Math.PI * 2);
  ctx.fill();
  // Head + beak + wattle.
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.arc(20, -62, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2a007';
  ctx.beginPath();
  ctx.moveTo(28, -64);
  ctx.lineTo(40, -60);
  ctx.lineTo(28, -57);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d23b2e';
  ctx.beginPath();
  ctx.ellipse(24, -52, 4, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Eye, wide with panic.
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(23, -65, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(24, -65, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// The farmer: red plaid shirt, straw hat, pitchfork, forever one step behind.
function drawFarmer(ctx, x, groundY, bob, sprinting) {
  ctx.save();
  ctx.translate(x, groundY);
  const swing = Math.sin(bob) * (sprinting ? 12 : 8);
  // Legs.
  ctx.strokeStyle = '#3a4a6b';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-6, -52);
  ctx.lineTo(-6 + swing, 0);
  ctx.moveTo(6, -52);
  ctx.lineTo(6 - swing, 0);
  ctx.stroke();
  // Body: plaid shirt.
  ctx.fillStyle = '#b8352a';
  roundRect(ctx, -16, -96, 34, 48, 8);
  ctx.fill();
  ctx.strokeStyle = '#7c1d14';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-16 + (i + 1) * 11, -96);
    ctx.lineTo(-16 + (i + 1) * 11, -48);
    ctx.stroke();
  }
  // Arm + pitchfork.
  ctx.strokeStyle = '#e8b34b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(14, -88);
  ctx.lineTo(34, -120);
  ctx.stroke();
  ctx.strokeStyle = '#c9ced6';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(34, -120);
  ctx.lineTo(34, -146);
  ctx.moveTo(28, -140);
  ctx.lineTo(28, -150);
  ctx.moveTo(40, -140);
  ctx.lineTo(40, -150);
  ctx.stroke();
  // Head + straw hat.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(2, -108, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c33a';
  ctx.beginPath();
  ctx.ellipse(2, -116, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(2, -120, 12, 7, 0, Math.PI, 0);
  ctx.fill();
  // Angry eyes.
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(6, -110, 2, 0, Math.PI * 2);
  ctx.arc(12, -110, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawObstacle(ctx, ob, groundY, time) {
  const top = groundY - ob.h;
  if (ob.kind === 'fence') {
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(ob.x, top, 6, ob.h);
    ctx.fillRect(ob.x + ob.w - 6, top, 6, ob.h);
    ctx.fillRect(ob.x - 4, top + 12, ob.w + 8, 8);
    ctx.fillRect(ob.x - 4, top + 40, ob.w + 8, 8);
  } else if (ob.kind === 'bale') {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.arc(ob.x + ob.w / 2, groundY - ob.h / 2, ob.h / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a87c2a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(ob.x + ob.w / 2, groundY - ob.h / 2, ob.h / 2 - 8, 0, Math.PI * 2);
    ctx.stroke();
  } else if (ob.kind === 'mud') {
    ctx.fillStyle = '#5d3a1e';
    ctx.beginPath();
    ctx.ellipse(ob.x + ob.w / 2, groundY - 4, ob.w / 2, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a5230';
    ctx.beginPath();
    ctx.ellipse(ob.x + ob.w / 2 - 14, groundY - 5, 18, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (ob.kind === 'crate') {
    ctx.fillStyle = '#a8763e';
    ctx.fillRect(ob.x, top, ob.w, ob.h);
    ctx.strokeStyle = '#7a5230';
    ctx.lineWidth = 3;
    ctx.strokeRect(ob.x + 2, top + 2, ob.w - 4, ob.h - 4);
    ctx.beginPath();
    ctx.moveTo(ob.x, top);
    ctx.lineTo(ob.x + ob.w, groundY);
    ctx.moveTo(ob.x + ob.w, top);
    ctx.lineTo(ob.x, groundY);
    ctx.stroke();
  } else if (ob.kind === 'oven') {
    // The dreaded oven: black iron, glowing door, steam.
    ctx.fillStyle = '#2b2b30';
    roundRect(ctx, ob.x, top, ob.w, ob.h, 8);
    ctx.fill();
    const glow = 0.6 + Math.sin(time * 6 + ob.x) * 0.25;
    ctx.fillStyle = `rgba(255, ${Math.floor(120 + 60 * glow)}, 30, ${0.75 + glow * 0.2})`;
    roundRect(ctx, ob.x + 18, top + 34, ob.w - 36, 44, 6);
    ctx.fill();
    ctx.fillStyle = '#c9ced6';
    ctx.fillRect(ob.x + 14, top + 12, ob.w - 28, 8);
    ctx.fillStyle = '#ff5a1f';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('HOT!', ob.x + ob.w / 2, top + 96);
    // Steam wisps.
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.arc(ob.x + 30 + Math.sin(time * 3) * 6, top - 14, 8, 0, Math.PI * 2);
    ctx.arc(ob.x + ob.w - 30, top - 22, 10, 0, Math.PI * 2);
    ctx.fill();
  } else if (ob.kind === 'pin') {
    ctx.save();
    ctx.translate(ob.x + ob.w / 2, groundY - 13);
    ctx.rotate(time * 4);
    ctx.fillStyle = '#c9a06a';
    roundRect(ctx, -ob.w / 2, -10, ob.w, 20, 10);
    ctx.fill();
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.arc(-ob.w / 2 - 6, 0, 7, 0, Math.PI * 2);
    ctx.arc(ob.w / 2 + 6, 0, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (ob.kind === 'haystack') {
    ctx.fillStyle = '#e8b34b';
    ctx.beginPath();
    ctx.moveTo(ob.x, groundY);
    ctx.quadraticCurveTo(ob.x + ob.w / 2, top - 26, ob.x + ob.w, groundY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#b5773a';
    ctx.lineWidth = 2;
    for (let i = 1; i <= 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(ob.x + (ob.w * i) / 4, groundY - 6);
      ctx.quadraticCurveTo(ob.x + (ob.w * i) / 4 + 8, top + 20, ob.x + (ob.w * i) / 4, top + 8);
      ctx.stroke();
    }
    ctx.fillStyle = '#3a2a12';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDE! (↓)', ob.x + ob.w / 2, top - 10);
  }
}

function drawKnife(ctx, k, groundY) {
  if (k.warned > 0) {
    // Telegraph: a shadow + warning where the blade will land.
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(k.x, groundY - 4, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d23b2e';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', k.x, groundY - 96);
    return;
  }
  ctx.save();
  ctx.translate(k.x, k.y);
  ctx.fillStyle = '#dfe6ee';
  ctx.beginPath();
  ctx.moveTo(-4, 0);
  ctx.lineTo(4, 0);
  ctx.lineTo(0, 64);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d3717';
  ctx.fillRect(-6, -26, 12, 28);
  ctx.restore();
}

function drawPickup(ctx, p, groundY, turkeyY, time) {
  const y = groundY - 26 - p.y - turkeyY * 0.4 + Math.sin(time * 4 + p.x * 0.05) * 4;
  if (p.kind === 'corn') {
    ctx.fillStyle = '#f2c230';
    ctx.beginPath();
    ctx.ellipse(p.x, y, 10, 16, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c98a1d';
    ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(p.x - 6, y + i * 8);
      ctx.lineTo(p.x + 6, y + i * 8 - 3);
      ctx.stroke();
    }
    ctx.fillStyle = '#7cb342';
    ctx.beginPath();
    ctx.ellipse(p.x - 8, y + 10, 5, 9, -0.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Golden feather.
    ctx.save();
    ctx.translate(p.x, y);
    ctx.rotate(Math.sin(time * 3) * 0.3);
    ctx.fillStyle = '#ffd54a';
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b5773a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(0, 20);
    ctx.stroke();
    ctx.restore();
  }
}

function drawBackground(ctx, stage, scroll, time) {
  // Autumn sky.
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, SKY[0]);
  sky.addColorStop(0.6, SKY[1]);
  sky.addColorStop(1, SKY[2]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Sun.
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(1060, 110, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,243,196,0.35)';
  ctx.beginPath();
  ctx.arc(1060, 110, 70, 0, Math.PI * 2);
  ctx.fill();
  drawCloud(ctx, 200 - (scroll * 0.05) % 1400, 90, 1);
  drawCloud(ctx, 700 - (scroll * 0.05) % 1400, 150, 0.8);
  drawCloud(ctx, 1150 - (scroll * 0.05) % 1400, 70, 1.1);
  // Rolling hills.
  ctx.fillStyle = HILL[0];
  ctx.beginPath();
  ctx.moveTo(0, 520);
  for (let x = 0; x <= VIEW_W; x += 40) {
    ctx.lineTo(x, 500 + Math.sin((x + scroll * 0.2) * 0.008) * 26);
  }
  ctx.lineTo(VIEW_W, VIEW_H);
  ctx.lineTo(0, VIEW_H);
  ctx.closePath();
  ctx.fill();
  // Stage scenery: farm fences, barn wall, kitchen tiles.
  if (stage === 0) {
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 5;
    const off = (scroll * 0.4) % 120;
    for (let x = -off; x < VIEW_W; x += 120) {
      ctx.beginPath();
      ctx.moveTo(x, 540);
      ctx.lineTo(x, 600);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, 552);
    ctx.lineTo(VIEW_W, 552);
    ctx.moveTo(0, 578);
    ctx.lineTo(VIEW_W, 578);
    ctx.stroke();
    // Pumpkins.
    ctx.fillStyle = '#e8833a';
    for (let x = 100 - (scroll * 0.4) % 640; x < VIEW_W; x += 640) {
      ctx.beginPath();
      ctx.ellipse(x, 592, 26, 18, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage === 1) {
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(0, 380, VIEW_W, 220);
    ctx.strokeStyle = '#4a2c14';
    ctx.lineWidth = 3;
    for (let x = -((scroll * 0.3) % 90); x < VIEW_W; x += 90) {
      ctx.beginPath();
      ctx.moveTo(x, 380);
      ctx.lineTo(x, 600);
      ctx.stroke();
    }
    ctx.fillStyle = '#3a2410';
    ctx.fillRect(880, 420, 130, 180);
    ctx.fillStyle = '#ffd54a';
    ctx.beginPath();
    ctx.arc(945, 470, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a2410';
    ctx.beginPath();
    ctx.arc(945, 470, 18, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Kitchen: warm wall, checkered floor line, hanging pots.
    ctx.fillStyle = '#a85a3a';
    ctx.fillRect(0, 0, VIEW_W, 420);
    ctx.fillStyle = '#c98a5a';
    for (let x = -((scroll * 0.3) % 120); x < VIEW_W; x += 120) {
      ctx.fillRect(x, 60, 60, 60);
      ctx.fillRect(x + 60, 120, 60, 60);
    }
    ctx.strokeStyle = '#7a5230';
    ctx.lineWidth = 4;
    for (let x = 120 - (scroll * 0.3) % 300; x < VIEW_W; x += 300) {
      ctx.beginPath();
      ctx.moveTo(x, 40);
      ctx.lineTo(x, 120);
      ctx.stroke();
      ctx.fillStyle = '#2b2b30';
      ctx.beginPath();
      ctx.arc(x, 130, 22, 0, Math.PI);
      ctx.fill();
    }
  }
  // Ground.
  ctx.fillStyle = GROUND;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = GRASS;
  ctx.fillRect(0, GROUND_Y, VIEW_W, 10);
  ctx.fillStyle = '#8a5a2b';
  const goff = scroll % 46;
  for (let x = -goff; x < VIEW_W; x += 46) {
    ctx.fillRect(x, GROUND_Y + 34, 22, 4);
    ctx.fillRect(x + 12, GROUND_Y + 66, 18, 4);
  }
}

function drawHud(ctx, world, best) {
  const s = world.state;
  ctx.textAlign = 'left';
  // Score panel.
  ctx.fillStyle = 'rgba(30,18,6,0.72)';
  roundRect(ctx, 16, 14, 330, 92, 12);
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(`SCORE ${s.score}`, 30, 50);
  ctx.font = '20px Georgia, serif';
  ctx.fillText(`${Math.floor(s.distance)} m  •  ${STAGE_NAMES[s.stage]}  •  Best ${best}`, 30, 82);
  // Lives as hearts, clear of the score panel.
  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = i < s.lives ? '#e84a3a' : 'rgba(255,255,255,0.25)';
    const hx = 404 + i * 36;
    ctx.beginPath();
    ctx.arc(hx, 40, 11, 0, Math.PI * 2);
    ctx.arc(hx + 16, 40, 11, 0, Math.PI * 2);
    ctx.moveTo(hx - 2, 48);
    ctx.lineTo(hx + 28, 48);
    ctx.lineTo(hx + 13, 66);
    ctx.closePath();
    ctx.fill();
  }
  // Farmer danger bar: the closer he is, the redder it gets.
  const danger = 1 - Math.min(1, Math.max(0, s.farmerGap / 30));
  ctx.fillStyle = 'rgba(30,18,6,0.72)';
  roundRect(ctx, 16, 118, 330, 46, 12);
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('FARMER', 30, 138);
  ctx.fillStyle = danger > 0.75 ? '#e84a3a' : danger > 0.45 ? '#f2a007' : '#7cb342';
  roundRect(ctx, 110, 126, Math.max(10, 220 * danger), 18, 9);
  ctx.fill();
  ctx.strokeStyle = '#fff3c4';
  ctx.lineWidth = 2;
  roundRect(ctx, 110, 126, 220, 18, 9);
  ctx.stroke();
  if (danger > 0.75) {
    ctx.fillStyle = '#e84a3a';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText("HE'S RIGHT BEHIND YOU!", 360, 142);
  }
  // Dash cooldown + corn count, bottom left.
  ctx.fillStyle = 'rgba(30,18,6,0.72)';
  roundRect(ctx, 16, VIEW_H - 58, 300, 42, 12);
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.font = '18px Georgia, serif';
  const dashReady = s.dashCooldown <= 0 ? 'DASH READY (Shift)' : `Dash ${s.dashCooldown.toFixed(1)}s`;
  ctx.fillText(`🌽 ${s.corn}   🪶 ${s.feathers}   ${dashReady}`, 30, VIEW_H - 30);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let scroll = 0;

  function drawTitle(world, best) {
    const s = world.state;
    drawBackground(ctx, 0, s.time * 40, s.time);
    // Title turkey, big and proud, centre stage.
    drawTurkey(ctx, 640, GROUND_Y, 0, s.time, 0, false);
    ctx.fillStyle = 'rgba(30,18,6,0.55)';
    roundRect(ctx, 240, 60, 800, 210, 18);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd54a';
    ctx.font = 'bold 64px Georgia, serif';
    ctx.fillText('TURKEY RUN', 640, 140);
    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillText('The Great Thanksgiving Escape', 640, 182);
    ctx.font = '19px Georgia, serif';
    ctx.fillText('Outrun the farmer. Dodge the oven and the carving knife.', 640, 220);
    ctx.fillText('Reach the forest gate at 1500 m — or become dinner.', 640, 248);
    // Controls card.
    ctx.fillStyle = 'rgba(30,18,6,0.72)';
    roundRect(ctx, 380, 300, 520, 150, 14);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.font = '20px Georgia, serif';
    ctx.fillText('SPACE / ↑ — Jump (twice = double jump)   ↓ — Slide / Hide', 640, 336);
    ctx.fillText('SHIFT / X — Dash      P — Pause      M — Mute', 640, 372);
    ctx.fillText('Corn pushes the farmer back. Golden feathers are worth 250.', 640, 408);
    ctx.fillStyle = '#ffd54a';
    ctx.font = 'bold 24px Georgia, serif';
    const blink = Math.sin(s.time * 4) > -0.2;
    if (blink) ctx.fillText('Press SPACE or click to start', 640, 500);
    ctx.font = '18px Georgia, serif';
    ctx.fillStyle = '#fff3c4';
    ctx.fillText(`Best score: ${best}`, 640, 540);
    ctx.fillText('An original game — no turkeys were harmed. Yet.', 640, 668);
  }

  function drawPlay(world, best, animate = true) {
    const s = world.state;
    if (animate) scroll += s.speed * (1 / 60);
    ctx.save();
    if (s.shake > 0) {
      ctx.translate((Math.random() - 0.5) * s.shake * 30, (Math.random() - 0.5) * s.shake * 20);
    }
    drawBackground(ctx, s.stage, scroll, s.time);
    // Farmer looms at the left when close; otherwise a dust cloud hints him.
    if (s.farmerGap < 9) {
      const fx = Math.max(-30, 60 - s.farmerGap * 14);
      drawFarmer(ctx, fx, GROUND_Y, s.farmerBob, s.farmerState === 'sprint');
    } else {
      ctx.fillStyle = 'rgba(180,140,90,0.5)';
      ctx.beginPath();
      ctx.ellipse(30, GROUND_Y - 8, 40 + Math.sin(s.time * 6) * 8, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const ob of world.obstacles) drawObstacle(ctx, ob, GROUND_Y, s.time);
    for (const p of world.pickups) drawPickup(ctx, p, GROUND_Y, s.turkeyY, s.time);
    for (const k of world.knives) drawKnife(ctx, k, GROUND_Y);
    // Particles.
    ctx.fillStyle = 'rgba(200,160,100,0.8)';
    for (const pt of world.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.max);
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Hidden turkey: show the haystack rustling instead.
    if (s.hidden > 0 && s.hiddenAt !== null) {
      ctx.fillStyle = '#fff3c4';
      ctx.font = 'bold 20px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('HIDDEN…', s.hiddenAt + 45, GROUND_Y - 110);
      drawTurkey(ctx, TURKEY_X, GROUND_Y, 0, s.time, 0, true);
    } else {
      const flicker = s.invulnerable > 0 && Math.floor(s.time * 12) % 2 === 0;
      if (!flicker) drawTurkey(ctx, TURKEY_X, GROUND_Y, s.turkeyY, s.time, s.sliding, false);
    }
    if (s.gobbleTime > 0) {
      ctx.fillStyle = '#fff3c4';
      ctx.font = 'bold 24px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(s.gobbleText, TURKEY_X + 60, GROUND_Y - 170);
    }
    // Stage banner.
    if (s.bannerTime > 0) {
      ctx.globalAlpha = Math.min(1, s.bannerTime);
      ctx.fillStyle = 'rgba(30,18,6,0.8)';
      roundRect(ctx, 340, 250, 600, 70, 14);
      ctx.fill();
      ctx.fillStyle = '#ffd54a';
      ctx.font = 'bold 34px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(s.banner, 640, 296);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
    drawHud(ctx, world, best);
    // Escape progress bar, bottom.
    ctx.fillStyle = 'rgba(30,18,6,0.72)';
    roundRect(ctx, 340, VIEW_H - 58, 924, 42, 12);
    ctx.fill();
    const prog = Math.min(1, s.distance / 1500);
    ctx.fillStyle = '#7cb342';
    roundRect(ctx, 354, VIEW_H - 46, 896 * prog, 18, 9);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`FOREST GATE ${Math.max(0, Math.ceil(1500 - s.distance))} m`, 802, VIEW_H - 30);
  }

  function drawPaused(world, best) {
    drawPlay(world, best, false);
    ctx.fillStyle = 'rgba(20,12,4,0.6)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd54a';
    ctx.font = 'bold 54px Georgia, serif';
    ctx.fillText('PAUSED', 640, 330);
    ctx.fillStyle = '#fff3c4';
    ctx.font = '22px Georgia, serif';
    ctx.fillText('Press P or Space to keep running.', 640, 380);
  }

  function drawOver(world, best) {
    const s = world.state;
    // Escaped means the forest: the farmyard sky again, not the kitchen.
    drawBackground(ctx, s.escaped ? 0 : s.stage, scroll, s.time);
    ctx.fillStyle = 'rgba(20,12,4,0.66)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    if (s.escaped) {
      ctx.fillStyle = '#ffd54a';
      ctx.font = 'bold 60px Georgia, serif';
      ctx.fillText('ESCAPED!', 640, 150);
      ctx.fillStyle = '#fff3c4';
      ctx.font = '26px Georgia, serif';
      ctx.fillText('You made it to the forest. Thanksgiving is cancelled — for you.', 640, 196);
      drawTurkey(ctx, 640, 560, 0, s.time, 0, false);
      ctx.font = '22px Georgia, serif';
      ctx.fillText('The farmer is still searching the barn. Gobble gobble.', 640, 620);
    } else {
      ctx.fillStyle = '#e84a3a';
      ctx.font = 'bold 60px Georgia, serif';
      ctx.fillText('CAUGHT!', 640, 150);
      ctx.fillStyle = '#fff3c4';
      ctx.font = '26px Georgia, serif';
      ctx.fillText('The farmer got you. Dinner is served…', 640, 196);
      drawFarmer(ctx, 560, 560, s.time * 8, false);
      drawTurkey(ctx, 740, 560, 0, s.time, 0, false);
      ctx.font = '22px Georgia, serif';
      ctx.fillText('Tip: corn pushes him back, haystacks hide you, dash through danger.', 640, 620);
    }
    ctx.fillStyle = 'rgba(30,18,6,0.8)';
    roundRect(ctx, 440, 250, 400, 130, 14);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 28px Georgia, serif';
    ctx.fillText(`Score ${s.score}   •   ${Math.floor(s.distance)} m`, 640, 292);
    ctx.font = '20px Georgia, serif';
    ctx.fillText(`Corn ${s.corn}   •   Feathers ${s.feathers}   •   Best combo ${s.bestCombo}`, 640, 330);
    ctx.fillText(`Best ${best}   •   ${STAGE_NAMES[s.stage]}`, 640, 360);
    ctx.fillStyle = '#ffd54a';
    ctx.font = 'bold 24px Georgia, serif';
    if (Math.sin(s.time * 4) > -0.2) ctx.fillText('Press SPACE or R to run again', 640, 668);
  }

  return {
    draw(world, screen, best) {
      ctx.clearRect(0, 0, VIEW_W, VIEW_H);
      if (screen === SCREEN_TITLE) drawTitle(world, best);
      else if (screen === SCREEN_PLAY) drawPlay(world, best);
      else if (screen === SCREEN_PAUSED) drawPaused(world, best);
      else drawOver(world, best);
    },
  };
}
