import { GameState, Particle } from './types';
import { generateTerrain, getTerrainHeight, getTerrainNormal } from './terrain';

import { VEHICLES } from './vehicles';
import { MAPS } from './maps';

// Base constants (will be modified by map config)
const BASE_GRAVITY = 0.35;
const BASE_FRICTION = 0.985;
const AIR_RESISTANCE = 0.999;
const ANGULAR_DAMPING = 0.92;
const NITRO_CONSUMPTION = 0.2;
const NITRO_FORCE = 0.35;
const WHEEL_BASE = 44;

export function createInitialState(userName: string = 'Astronaut', vehicleId: string = 'starter_buggy', mapId: string = 'forest'): GameState {
  const terrain = generateTerrain(0, 500, [], mapId);
  const segWidth = 15;
  const vehicleConfig = VEHICLES.find(v => v.id === vehicleId) || VEHICLES[0];

  return {
    vehicle: {
      x: 100,
      y: getTerrainHeight(terrain, 100, segWidth) - 20,
      angle: 0,
      velocityX: 0,
      velocityY: 0,
      angularVelocity: 0,
      wheelFrontAngle: 0,
      wheelRearAngle: 0,
      wheelFrontY: 0,
      wheelRearY: 0,
      suspensionFront: 0,
      suspensionRear: 0,
    },
    cameraX: 0,
    cameraY: 0,
    fuel: 100,
    maxFuel: 100,
    distance: 0,
    bestDistance: parseFloat(localStorage.getItem('hillclimb_best') || '0'),
    coins: parseInt(localStorage.getItem('hillclimb_coins') || '0'),
    diamonds: parseInt(localStorage.getItem('hillclimb_diamonds') || '0'),
    speed: 0,
    isGameOver: false,
    isStarted: false,
    terrain,
    terrainSegmentWidth: segWidth,
    coinsList: generateCoins(terrain, segWidth),
    fuelCans: generateFuelCans(terrain, segWidth),
    particles: [],
    gasPressed: false,
    brakePressed: false,
    nitroActive: false,
    nitroFuel: 50,
    maxNitro: 50,
    screenShake: 0,
    userName,
    vehicleId,
    mapId,
    failureReason: 'none',
  };
}

function generateCoins(terrain: number[], segWidth: number): GameState['coinsList'] {
  const coins: GameState['coinsList'] = [];
  for (let i = 80; i < terrain.length - 10; i += 15 + Math.floor(Math.random() * 20)) {
    const x = i * segWidth;
    coins.push({
      x,
      y: getTerrainHeight(terrain, x, segWidth),
      collected: false,
      sparkleTime: 0,
    });
  }
  return coins;
}

function generateFuelCans(terrain: number[], segWidth: number): GameState['fuelCans'] {
  const cans: GameState['fuelCans'] = [];
  for (let i = 120; i < terrain.length - 10; i += 60 + Math.floor(Math.random() * 40)) {
    const x = i * segWidth;
    cans.push({
      x,
      y: getTerrainHeight(terrain, x, segWidth),
      collected: false,
    });
  }
  return cans;
}

export function updatePhysics(state: GameState, dt: number): GameState {
  if (state.isGameOver || !state.isStarted) return state;

  const s = { ...state };
  const v = { ...s.vehicle };
  s.vehicle = v;
  s.particles = [...s.particles];

  // Extend terrain if needed
  const neededIndex = Math.ceil((v.x + 1500) / s.terrainSegmentWidth);
  if (neededIndex > s.terrain.length - 50) {
    s.terrain = generateTerrain(0, neededIndex + 200, s.terrain, s.mapId);
    // Generate new coins and fuel cans for extended terrain
    const lastCoinX = s.coinsList.length > 0 ? s.coinsList[s.coinsList.length - 1].x : 0;
    const lastFuelX = s.fuelCans.length > 0 ? s.fuelCans[s.fuelCans.length - 1].x : 0;
    for (let i = Math.ceil(lastCoinX / s.terrainSegmentWidth) + 15; i < s.terrain.length - 10; i += 15 + Math.floor(Math.random() * 20)) {
      const x = i * s.terrainSegmentWidth;
      s.coinsList.push({ x, y: getTerrainHeight(s.terrain, x, s.terrainSegmentWidth), collected: false, sparkleTime: 0 });
    }
    for (let i = Math.ceil(lastFuelX / s.terrainSegmentWidth) + 60; i < s.terrain.length - 10; i += 60 + Math.floor(Math.random() * 40)) {
      const x = i * s.terrainSegmentWidth;
      s.fuelCans.push({ x, y: getTerrainHeight(s.terrain, x, s.terrainSegmentWidth), collected: false });
    }
  }

  const vehicleConfig = VEHICLES.find(v => v.id === s.vehicleId) || VEHICLES[0];
  const mapConfig = MAPS.find(m => m.id === s.mapId) || MAPS[0];

  // Logic to apply map physics
  // Default gravity 0.35. Map gravity 0.5 means standard?
  // Let's assume map.gravity is a multiplier for 0.7 or just use it directly if it's close to 0.35
  // The map config used 0.5 as standard. physics used 0.35. Let's scale it.
  const currentGravity = mapConfig.gravity * 0.7; // 0.5 * 0.7 = 0.35
  const currentFriction = mapConfig.friction;

  const gasForce = vehicleConfig.stats.acceleration;
  const fuelConsumption = 0.06 / vehicleConfig.stats.fuelEfficiency;

  // Fuel
  if (s.gasPressed && s.fuel > 0) {
    s.fuel -= fuelConsumption * dt;
  }
  if (s.nitroActive && s.nitroFuel > 0) {
    s.nitroFuel -= NITRO_CONSUMPTION * dt;
    if (s.nitroFuel <= 0) {
      s.nitroActive = false;
      s.nitroFuel = 0;
    }
  }

  // Get terrain heights at wheel positions
  const cosA = Math.cos(v.angle);
  const sinA = Math.sin(v.angle);
  const frontWheelX = v.x + cosA * WHEEL_BASE / 2;
  const rearWheelX = v.x - cosA * WHEEL_BASE / 2;
  const frontTerrainY = getTerrainHeight(s.terrain, frontWheelX, s.terrainSegmentWidth);
  const rearTerrainY = getTerrainHeight(s.terrain, rearWheelX, s.terrainSegmentWidth);

  const frontWheelWorldY = v.y + sinA * WHEEL_BASE / 2;
  const rearWheelWorldY = v.y - sinA * WHEEL_BASE / 2;

  const frontOnGround = frontWheelWorldY + 15 >= frontTerrainY;
  const rearOnGround = rearWheelWorldY + 15 >= rearTerrainY;
  const onGround = frontOnGround || rearOnGround;

  if (s.fuel <= 0) {
    s.fuel = 0;
    s.gasPressed = false;
    // Delayed game over check? Or immediate if speed is low
    const speed = Math.sqrt(v.velocityX * v.velocityX + v.velocityY * v.velocityY);
    if (speed < 0.1 && onGround) {
      s.isGameOver = true;
      s.failureReason = 'fuel';
      saveBest(s);
    }
  }

  // Gravity
  v.velocityY += currentGravity * dt;

  // Ground collision and response
  if (onGround) {
    const normal = getTerrainNormal(s.terrain, v.x, s.terrainSegmentWidth);
    const terrainY = getTerrainHeight(s.terrain, v.x, s.terrainSegmentWidth);

    // Position correction
    if (v.y + 15 > terrainY) {
      v.y = terrainY - 15;
      // Bounce/landing
      if (v.velocityY > 3) {
        s.screenShake = Math.min(v.velocityY / 8, 1);
        // Dust particles on landing
        for (let i = 0; i < 8; i++) {
          s.particles.push(createDustParticle(v.x + (Math.random() - 0.5) * 40, terrainY));
        }
      }
      v.velocityY *= -0.2;
    }

    // Surface angle alignment
    const targetAngle = Math.atan2(
      frontTerrainY - rearTerrainY,
      WHEEL_BASE,
    );
    v.angularVelocity += (targetAngle - v.angle) * 0.1 * dt;

    // Driving force
    if (s.gasPressed && s.fuel > 0) {
      const force = s.nitroActive ? gasForce + NITRO_FORCE : gasForce;
      v.velocityX += Math.cos(v.angle) * force * dt;
      v.velocityY += Math.sin(v.angle) * force * dt * 0.3;

      // Exhaust particles
      if (Math.random() < 0.3) {
        s.particles.push(createExhaustParticle(v.x - cosA * 35, v.y + 5, s.nitroActive));
      }
    }

    if (s.brakePressed) {
      v.velocityX *= 1 - 0.25 * dt * 0.05;
    }

    // Friction
    v.velocityX *= currentFriction;

    // Suspension
    v.suspensionFront = frontOnGround ? Math.max(-3, (frontTerrainY - frontWheelWorldY - 15) * 0.3) : 0;
    v.suspensionRear = rearOnGround ? Math.max(-3, (rearTerrainY - rearWheelWorldY - 15) * 0.3) : 0;

    // Dust while driving
    if (Math.abs(v.velocityX) > 2 && Math.random() < 0.15) {
      s.particles.push(createDustParticle(v.x - cosA * 25, terrainY));
    }
  } else {
    // Air control
    if (s.gasPressed) v.angularVelocity -= 0.002 * dt;
    if (s.brakePressed) v.angularVelocity += 0.002 * dt;
    v.suspensionFront *= 0.9;
    v.suspensionRear *= 0.9;
  }

  // Air resistance
  v.velocityX *= AIR_RESISTANCE;
  v.angularVelocity *= ANGULAR_DAMPING;

  // Speed cap
  const speed = Math.sqrt(v.velocityX * v.velocityX + v.velocityY * v.velocityY);
  const maxVel = vehicleConfig.stats.maxSpeed;
  if (speed > maxVel) {
    const scale = maxVel / speed;
    v.velocityX *= scale;
    v.velocityY *= scale;
  }

  // Update position
  v.x += v.velocityX * dt;
  v.y += v.velocityY * dt;
  v.angle += v.angularVelocity * dt;

  // Wheel rotation
  const wheelSpeed = v.velocityX * 0.08 * dt;
  v.wheelFrontAngle += wheelSpeed;
  v.wheelRearAngle += wheelSpeed;

  // Prevent falling too far / flipping
  if (v.angle > Math.PI * 0.6 || v.angle < -Math.PI * 0.6) {
    s.isGameOver = true;
    s.failureReason = 'crash';
    saveBest(s);
  }

  if (v.y > 800) {
    s.isGameOver = true;
    s.failureReason = 'crash';
    saveBest(s);
  }

  // Camera
  s.cameraX += (v.x - s.cameraX - 0) * 0.08 * dt;
  s.cameraY += (v.y - s.cameraY - 0) * 0.06 * dt;

  // Distance
  const newDist = Math.max(s.distance, Math.floor((v.x - 100) / 10));
  if (newDist > s.distance) {
    // Reward logic based on milestones
    checkMilestones(newDist, s);
  }
  s.distance = newDist;
  s.speed = Math.abs(v.velocityX) * 15;

  // Screen shake decay
  s.screenShake *= 0.9;

  // Coin collection
  s.coinsList = s.coinsList.map(coin => {
    if (coin.collected) {
      return { ...coin, sparkleTime: Math.max(0, coin.sparkleTime - 0.02 * dt) };
    }
    const dx = v.x - coin.x;
    const dy = v.y - coin.y + 15;
    if (dx * dx + dy * dy < 900) {
      s.coins++;
      return { ...coin, collected: true, sparkleTime: 1 };
    }
    return coin;
  });

  // Fuel can collection
  s.fuelCans = s.fuelCans.map(fc => {
    if (fc.collected) return fc;
    const dx = v.x - fc.x;
    const dy = v.y - fc.y + 15;
    if (dx * dx + dy * dy < 900) {
      s.fuel = Math.min(s.maxFuel, s.fuel + 30);
      return { ...fc, collected: true };
    }
    return fc;
  });

  // Update particles
  s.particles = s.particles
    .map(p => ({
      ...p,
      x: p.x + p.vx * dt,
      y: p.y + p.vy * dt,
      vy: p.vy + 0.05 * dt,
      life: p.life - 0.02 * dt,
    }))
    .filter(p => p.life > 0);

  return s;
}

function createDustParticle(x: number, y: number): Particle {
  return {
    x,
    y: y - 2,
    vx: (Math.random() - 0.5) * 2,
    vy: -Math.random() * 2 - 0.5,
    life: 1,
    maxLife: 1,
    size: Math.random() * 4 + 2,
    color: 'rgba(150, 180, 200, 1)',
  };
}

function createExhaustParticle(x: number, y: number, nitro: boolean): Particle {
  return {
    x,
    y,
    vx: -Math.random() * 3 - 1,
    vy: (Math.random() - 0.5) * 1.5,
    life: 1,
    maxLife: 1,
    size: Math.random() * 3 + 1,
    color: nitro ? 'rgba(255, 0, 170, 1)' : 'rgba(255, 150, 50, 1)',
  };
}

function checkMilestones(distance: number, state: GameState) {
  // Distance rewards
  if (distance % 500 === 0 && distance > 0) {
    state.coins += 100; // Small reward every 500m
    state.fuel = Math.min(state.maxFuel, state.fuel + 20); // Bonus fuel
  }

  // Vehicle Unlocks
  const unlocked = JSON.parse(localStorage.getItem('hillclimb_unlocked_vehicles') || '[]');
  let newUnlock = '';

  if (distance >= 4000 && !unlocked.includes('nebula_crusher')) newUnlock = 'nebula_crusher';
  else if (distance >= 6000 && !unlocked.includes('stellar_phantom')) newUnlock = 'stellar_phantom';
  else if (distance >= 8500 && !unlocked.includes('galaxy_titan')) newUnlock = 'galaxy_titan';
  else if (distance >= 10000 && !unlocked.includes('warp_speed')) newUnlock = 'warp_speed';

  if (newUnlock) {
    unlocked.push(newUnlock);
    localStorage.setItem('hillclimb_unlocked_vehicles', JSON.stringify(unlocked));
    // Notification logic could go here (e.g. state.notification = "Vehicle Unlocked!")
    state.coins += 1000; // Bonus coins for unlock
  }
}

function saveBest(state: GameState) {
  if (state.distance > state.bestDistance) {
    state.bestDistance = state.distance;
    localStorage.setItem('hillclimb_best', state.distance.toString());
  }
  localStorage.setItem('hillclimb_coins', state.coins.toString());
  localStorage.setItem('hillclimb_diamonds', state.diamonds.toString());
}
