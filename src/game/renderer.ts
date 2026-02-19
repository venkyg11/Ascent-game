import { GameState, Particle } from './types';
import { getTerrainHeight } from './terrain';
import { VEHICLES } from './vehicles';

const STARS: { x: number; y: number; size: number; twinkle: number; color: string }[] = [];
for (let i = 0; i < 200; i++) {
  STARS.push({
    x: Math.random() * 4000,
    y: Math.random() * 800,
    size: Math.random() * 2 + 0.5,
    twinkle: Math.random() * Math.PI * 2,
    color: Math.random() > 0.8 ? '#ffccaa' : (Math.random() > 0.8 ? '#aaccff' : '#ffffff')
  });
}

const PLANETS = [
  { x: 500, y: 150, size: 40, color: '#ff5533', ring: false },
  { x: 1200, y: 100, size: 80, color: '#3355ff', ring: true },
  { x: 2500, y: 200, size: 60, color: '#aa33ff', ring: false },
];

const JETS = [
  { x: -200, y: 100, speed: 2, size: 15 },
  { x: -500, y: 250, speed: 1.5, size: 20 },
];

export function render(ctx: CanvasRenderingContext2D, state: GameState, time: number) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;

  // Screen shake
  ctx.save();
  if (state.screenShake > 0) {
    const shakeX = (Math.random() - 0.5) * state.screenShake * 8;
    const shakeY = (Math.random() - 0.5) * state.screenShake * 8;
    ctx.translate(shakeX, shakeY);
  }

  // Space Background gradient - Dynamic based on distance
  const dist = state.distance;
  const bgGrad = ctx.createLinearGradient(0, 0, 0, H);

  if (dist < 1500) {
    // Earth-ish
    bgGrad.addColorStop(0, '#001133');
    bgGrad.addColorStop(1, '#224466');
  } else if (dist < 2500) {
    // Mars
    bgGrad.addColorStop(0, '#331100');
    bgGrad.addColorStop(1, '#662200');
  } else if (dist < 4000) {
    // Venus
    bgGrad.addColorStop(0, '#333300');
    bgGrad.addColorStop(1, '#666600');
  } else if (dist < 6000) {
    // Mercury
    bgGrad.addColorStop(0, '#222222');
    bgGrad.addColorStop(1, '#555555');
  } else if (dist < 7000) {
    // Jupiter
    bgGrad.addColorStop(0, '#442200');
    bgGrad.addColorStop(1, '#aa6622');
  } else if (dist < 8500) {
    // Saturn
    bgGrad.addColorStop(0, '#332200');
    bgGrad.addColorStop(1, '#665522');
  } else if (dist < 10000) {
    // Uranus
    bgGrad.addColorStop(0, '#003333');
    bgGrad.addColorStop(1, '#006666');
  } else {
    // Neptune / Deep Space
    bgGrad.addColorStop(0, '#000022');
    bgGrad.addColorStop(1, '#000066');
  }

  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Stars (parallax layer 0)
  // Stars (parallax layer 0)
  STARS.forEach(star => {
    const sx = ((star.x - state.cameraX * 0.05) % W + W) % W;
    const sy = ((star.y - state.cameraY * 0.02) % H + H) % H; // Gentle vertical parallax
    const alpha = 0.5 + Math.sin(time * 2 + star.twinkle) * 0.4;
    ctx.beginPath();
    ctx.arc(sx, sy, star.size, 0, Math.PI * 2);
    ctx.fillStyle = star.color;
    ctx.globalAlpha = alpha;
    ctx.fill();
    ctx.globalAlpha = 1;
  });

  // Planets (parallax layer 0.5)
  PLANETS.forEach(planet => {
    const px = ((planet.x - state.cameraX * 0.02) % (W * 3) + (W * 3)) % (W * 3) - W;
    const py = planet.y - state.cameraY * 0.01;

    ctx.beginPath();
    ctx.arc(px, py, planet.size, 0, Math.PI * 2);
    ctx.fillStyle = planet.color;
    ctx.shadowColor = planet.color;
    ctx.shadowBlur = 20;
    ctx.fill();
    ctx.shadowBlur = 0;

    if (planet.ring) {
      ctx.beginPath();
      ctx.ellipse(px, py, planet.size * 1.8, planet.size * 0.4, -0.2, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.lineWidth = 8;
      ctx.stroke();
    }
  });

  // Space Jets (background ambient movement)
  JETS.forEach((jet, idx) => {
    const jx = ((jet.x + time * 50 * jet.speed - state.cameraX * 0.1) % (W + 500) + (W + 500)) % (W + 500) - 200;
    const jy = jet.y + Math.sin(time + idx) * 20 - state.cameraY * 0.05;

    ctx.save();
    ctx.translate(jx, jy);
    // Simple jet shape
    ctx.fillStyle = '#8899aa';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-jet.size * 2, -jet.size * 0.5);
    ctx.lineTo(-jet.size * 2, jet.size * 0.5);
    ctx.fill();

    // Engine trail
    ctx.beginPath();
    ctx.moveTo(-jet.size * 2, 0);
    ctx.lineTo(-jet.size * 4 - Math.random() * 10, 0);
    ctx.strokeStyle = '#00ffff';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.restore();
  });

  // Parallax mountains (layer 1)
  drawMountainLayer(ctx, state.cameraX * 0.1, W, H, 0.6, '#0d1a30', '#111e38');
  drawMountainLayer(ctx, state.cameraX * 0.2, W, H, 0.5, '#0f2040', '#152a4a');
  drawMountainLayer(ctx, state.cameraX * 0.35, W, H, 0.4, '#132850', '#1a3560');

  // Camera transform
  ctx.save();
  ctx.translate(-state.cameraX + W * 0.3, -state.cameraY + H * 0.55);

  // Draw terrain
  drawTerrain(ctx, state, W, time);

  // Draw fuel cans
  state.fuelCans.forEach(fc => {
    if (fc.collected) return;
    drawFuelCan(ctx, fc.x, fc.y, time);
  });

  // Draw coins
  state.coinsList.forEach(coin => {
    if (coin.collected) {
      if (coin.sparkleTime > 0) drawCoinSparkle(ctx, coin, time);
      return;
    }
    drawCoin(ctx, coin.x, coin.y, time);
  });

  // Draw particles
  state.particles.forEach(p => drawParticle(ctx, p));

  // Draw vehicle
  drawVehicle(ctx, state, time);

  ctx.restore();
  ctx.restore();
}

function drawMountainLayer(
  ctx: CanvasRenderingContext2D,
  offset: number,
  W: number,
  H: number,
  heightFactor: number,
  color1: string,
  color2: string,
) {
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 8) {
    const wx = x + offset;
    const y =
      H * heightFactor +
      Math.sin(wx * 0.003) * 60 +
      Math.sin(wx * 0.007 + 1) * 40 +
      Math.sin(wx * 0.001 + 2) * 80;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, H);
  ctx.closePath();

  const grad = ctx.createLinearGradient(0, H * heightFactor - 80, 0, H);
  grad.addColorStop(0, color1);
  grad.addColorStop(1, color2);
  ctx.fillStyle = grad;
  ctx.fill();
}

function drawTerrain(ctx: CanvasRenderingContext2D, state: GameState, W: number, time: number) {
  const startI = Math.max(0, Math.floor((state.cameraX - 100) / state.terrainSegmentWidth));
  const endI = Math.min(
    state.terrain.length - 1,
    Math.ceil((state.cameraX + W + 100) / state.terrainSegmentWidth),
  );

  // Main terrain fill
  ctx.beginPath();
  ctx.moveTo(startI * state.terrainSegmentWidth, state.terrain[startI]);
  for (let i = startI; i <= endI; i++) {
    ctx.lineTo(i * state.terrainSegmentWidth, state.terrain[i]);
  }
  ctx.lineTo(endI * state.terrainSegmentWidth, 1000);
  ctx.lineTo(startI * state.terrainSegmentWidth, 1000);
  ctx.closePath();

  const terrGrad = ctx.createLinearGradient(0, 300, 0, 700);
  terrGrad.addColorStop(0, '#1a3a5c');
  terrGrad.addColorStop(0.3, '#122a44');
  terrGrad.addColorStop(1, '#0a1a2e');
  ctx.fillStyle = terrGrad;
  ctx.fill();

  // Terrain edge glow
  ctx.beginPath();
  ctx.moveTo(startI * state.terrainSegmentWidth, state.terrain[startI]);
  for (let i = startI; i <= endI; i++) {
    ctx.lineTo(i * state.terrainSegmentWidth, state.terrain[i]);
  }
  ctx.strokeStyle = `hsla(185, 100%, 50%, ${0.4 + Math.sin(time * 1.5) * 0.1})`;
  ctx.lineWidth = 3;
  ctx.shadowColor = 'hsl(185, 100%, 50%)';
  ctx.shadowBlur = 15;
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Grid lines on terrain surface - neon style
  ctx.globalAlpha = 0.15;
  for (let i = startI; i <= endI; i += 5) {
    const tx = i * state.terrainSegmentWidth;
    ctx.beginPath();
    ctx.moveTo(tx, state.terrain[i]);
    ctx.lineTo(tx, state.terrain[i] + 400); // Extend deeper
    ctx.strokeStyle = '#00f0ff';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // Cross grid lines
  const groundY = 600;
  ctx.beginPath();
  for (let y = 0; y < 10; y++) {
    // Horizontal-ish lines mapping to terrain curvature would be complex, 
    // simple vertical fade is enough for "cyber" look
  }

  ctx.globalAlpha = 1;
}

function drawVehicle(ctx: CanvasRenderingContext2D, state: GameState, time: number) {
  const v = state.vehicle;

  ctx.save();
  ctx.translate(v.x, v.y);
  ctx.rotate(v.angle);

  // Vehicle body
  const vehicleConfig = VEHICLES.find(veh => veh.id === state.vehicleId) || VEHICLES[0];
  const color = vehicleConfig.color;

  // Vehicle body dimensions vary by type? For now standard
  const bodyW = 70;
  const bodyH = 30; // Slightly taller for "realistic engine" look

  // Glow under vehicle
  ctx.shadowColor = state.nitroActive ? '#ff00aa' : '#00f0ff';
  ctx.shadowBlur = state.nitroActive ? 30 : 15;

  // Body shape
  ctx.beginPath();
  ctx.moveTo(-bodyW / 2, 0);
  ctx.lineTo(-bodyW / 2 + 8, -bodyH);
  ctx.lineTo(bodyW / 2 - 5, -bodyH);
  ctx.lineTo(bodyW / 2, -5);
  ctx.lineTo(bodyW / 2, 0);
  ctx.closePath();

  const bodyGrad = ctx.createLinearGradient(0, -bodyH, 0, 0);
  bodyGrad.addColorStop(0, '#2a4a6a');
  bodyGrad.addColorStop(1, '#1a3050');
  ctx.fillStyle = bodyGrad;
  ctx.fill();
  ctx.strokeStyle = state.nitroActive ? '#ff00aa' : '#00f0ff';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Realistic Engine Detail
  ctx.fillStyle = '#111';
  ctx.fillRect(-bodyW / 2 + 10, -bodyH + 5, 20, 15); // Engine block area
  // Engine pipes
  ctx.beginPath();
  ctx.moveTo(-bodyW / 2 + 15, -bodyH + 5);
  ctx.lineTo(-bodyW / 2 + 5, -bodyH - 5);
  ctx.lineTo(-bodyW / 2 + 25, -bodyH - 5);
  ctx.lineTo(-bodyW / 2 + 25, -bodyH + 5);
  ctx.fillStyle = '#444';
  ctx.fill();
  ctx.strokeStyle = '#777';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Windshield
  ctx.beginPath();
  ctx.moveTo(-5, -bodyH + 2);
  ctx.lineTo(15, -bodyH + 2);
  ctx.lineTo(20, -8);
  ctx.lineTo(-2, -8);
  ctx.closePath();
  ctx.fillStyle = 'rgba(0, 240, 255, 0.15)';
  ctx.strokeStyle = 'rgba(0, 240, 255, 0.4)';
  ctx.lineWidth = 1;
  ctx.fill();
  ctx.stroke();

  // Headlight
  ctx.beginPath();
  ctx.arc(bodyW / 2 - 2, -8, 3, 0, Math.PI * 2);
  ctx.fillStyle = '#ffee88';
  ctx.shadowColor = '#ffee88';
  ctx.shadowBlur = 10;
  ctx.fill();
  ctx.shadowBlur = 0;

  // Nitro flame
  if (state.nitroActive || state.gasPressed) {
    const flameLen = state.nitroActive ? 25 + Math.random() * 15 : 10 + Math.random() * 8;
    ctx.beginPath();
    ctx.moveTo(-bodyW / 2, -5);
    ctx.lineTo(-bodyW / 2 - flameLen, -3 + Math.random() * 4 - 2);
    ctx.lineTo(-bodyW / 2, 0);
    ctx.closePath();
    ctx.fillStyle = state.nitroActive
      ? `rgba(255, 0, 170, ${0.6 + Math.random() * 0.4})`
      : `rgba(255, 150, 50, ${0.4 + Math.random() * 0.3})`;
    ctx.shadowColor = state.nitroActive ? '#ff00aa' : '#ff9933';
    ctx.shadowBlur = 15;
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  // Wheels
  const wheelRadius = 12;
  const wheelOffsets = [
    { x: -22, y: 5 + v.suspensionRear },
    { x: 22, y: 5 + v.suspensionFront },
  ];

  wheelOffsets.forEach((wo, idx) => {
    ctx.save();
    ctx.translate(wo.x, wo.y);
    const rot = idx === 0 ? v.wheelRearAngle : v.wheelFrontAngle;
    ctx.rotate(rot);

    // Tire
    ctx.beginPath();
    ctx.arc(0, 0, wheelRadius, 0, Math.PI * 2);
    ctx.fillStyle = '#1a1a2e';
    ctx.strokeStyle = '#3a5a7a';
    ctx.lineWidth = 3;
    ctx.fill();
    ctx.stroke();

    // Hub
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#00f0ff';
    ctx.shadowColor = '#00f0ff';
    ctx.shadowBlur = 6;
    ctx.fill();
    ctx.shadowBlur = 0;

    // Spokes
    ctx.strokeStyle = color; // Match vehicle color
    for (let s = 0; s < 5; s++) {
      const a = (s / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 4, Math.sin(a) * 4);
      ctx.lineTo(Math.cos(a) * (wheelRadius - 3), Math.sin(a) * (wheelRadius - 3));
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.3)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    ctx.restore();
  });

  ctx.restore();
  ctx.restore();

  // Draw User Name - Removed during gameplay as requested
  // ctx.save();
  // ...
  // ctx.restore();
}

function drawCoin(ctx: CanvasRenderingContext2D, x: number, y: number, time: number) {
  const bob = Math.sin(time * 3 + x * 0.1) * 4;
  const glow = 0.3 + Math.sin(time * 4 + x) * 0.15;

  ctx.save();
  ctx.translate(x, y - 15 + bob);

  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(255, 220, 50, ${0.9})`;
  ctx.shadowColor = 'rgba(255, 220, 50, 0.6)';
  ctx.shadowBlur = 12;
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.beginPath();
  ctx.arc(0, 0, 6, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(255, 240, 100, ${glow + 0.5})`;
  ctx.fill();

  // $ sign
  ctx.fillStyle = '#a07020';
  ctx.font = 'bold 10px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('$', 0, 1);

  ctx.restore();
}

function drawCoinSparkle(ctx: CanvasRenderingContext2D, coin: { x: number; y: number; sparkleTime: number }, _time: number) {
  const alpha = coin.sparkleTime;
  const spread = (1 - alpha) * 20;

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(
      coin.x + Math.cos(a) * spread,
      coin.y - 15 + Math.sin(a) * spread,
      2 * alpha,
      0,
      Math.PI * 2,
    );
    ctx.fillStyle = `rgba(255, 220, 50, ${alpha})`;
    ctx.fill();
  }
}

function drawFuelCan(ctx: CanvasRenderingContext2D, x: number, y: number, time: number) {
  const bob = Math.sin(time * 2.5 + x * 0.05) * 3;

  ctx.save();
  ctx.translate(x, y - 18 + bob);

  // Can body
  ctx.fillStyle = '#22cc66';
  ctx.shadowColor = 'rgba(34, 204, 102, 0.5)';
  ctx.shadowBlur = 10;
  ctx.fillRect(-7, -8, 14, 16);
  ctx.shadowBlur = 0;

  // Handle
  ctx.strokeStyle = '#22cc66';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-3, -8);
  ctx.lineTo(-3, -12);
  ctx.lineTo(3, -12);
  ctx.lineTo(3, -8);
  ctx.stroke();

  // F label
  ctx.fillStyle = '#0a1a2e';
  ctx.font = 'bold 9px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('F', 0, 1);

  ctx.restore();
}

function drawParticle(ctx: CanvasRenderingContext2D, p: Particle) {
  const alpha = p.life / p.maxLife;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
  ctx.fillStyle = p.color.replace('1)', `${alpha})`);
  ctx.fill();
}
