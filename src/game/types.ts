export interface Vec2 {
  x: number;
  y: number;
}

export interface Vehicle {
  x: number;
  y: number;
  angle: number;
  velocityX: number;
  velocityY: number;
  angularVelocity: number;
  wheelFrontAngle: number;
  wheelRearAngle: number;
  wheelFrontY: number;
  wheelRearY: number;
  suspensionFront: number;
  suspensionRear: number;
}

export interface Coin {
  x: number;
  y: number;
  collected: boolean;
  sparkleTime: number;
}

export interface FuelCan {
  x: number;
  y: number;
  collected: boolean;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

export interface GameState {
  vehicle: Vehicle;
  cameraX: number;
  cameraY: number;
  fuel: number;
  maxFuel: number;
  distance: number;
  bestDistance: number;
  coins: number;
  speed: number;
  isGameOver: boolean;
  isStarted: boolean;
  terrain: number[];
  terrainSegmentWidth: number;
  coinsList: Coin[];
  fuelCans: FuelCan[];
  particles: Particle[];
  gasPressed: boolean;
  brakePressed: boolean;
  nitroActive: boolean;
  nitroFuel: number;
  maxNitro: number;
  screenShake: number;
  userName: string;
  vehicleId: string;
  mapId: string;
  diamonds: number;
  failureReason: 'fuel' | 'crash' | 'none';
}

export type GameAction = 'gas' | 'brake' | 'nitro' | 'none';
