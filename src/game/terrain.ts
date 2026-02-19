// Procedural terrain generation using layered sine waves
export function generateTerrain(startIndex: number, count: number, existing: number[], mapId: string = 'forest'): number[] {
  const result = [...existing];
  const baseY = 400;

  // Map specific modifiers
  let amplitudeMult = 1.0;
  let roughMult = 1.0;
  let featureFreq = 1.0;

  if (mapId === 'desert') {
    amplitudeMult = 0.8; // Rolling dunes
    roughMult = 0.5; // Smoother
  } else if (mapId === 'moon') {
    amplitudeMult = 1.5; // Big craters
    roughMult = 2.0; // Jagged
    featureFreq = 0.5; // Wider features
  } else if (mapId === 'city') {
    amplitudeMult = 0.5; // Flatter rooftops
    roughMult = 0.1; // Very smooth segments (concrete)
  } else if (mapId === 'snow') {
    roughMult = 1.2; // Icy bumps
  }

  for (let i = result.length; i < startIndex + count; i++) {
    const x = i * 0.02 * featureFreq;
    let y = baseY;

    // Base hills - larger amplitude
    y += Math.sin(x * 0.5) * 120 * amplitudeMult;
    y += Math.sin(x * 1.1 + 1.3) * 80 * amplitudeMult;

    // Feature hills - jagged or smooth
    y += Math.sin(x * 2.5 + 2.7) * 40 * roughMult;

    // Occasional very steep sections (mountains)
    if (i > 300) {
      if (mapId === 'city') {
        // City jumps/ramps
        if (i % 500 > 400) y -= 100; // Drop/Jump
      } else {
        y += Math.sin(x * 0.2) * 150 * amplitudeMult; // Big mountains
        y += Math.cos(x * 3.1 + 0.5) * 25 * roughMult; // Roughness
      }
    }

    // Make terrain progressively harder and more chaotic
    const difficulty = Math.min(i / 5000, 1.5);

    y += Math.sin(x * 4.0 + 4.2) * 30 * difficulty * roughMult;

    // Keep first section flat for starting (runway style)
    if (i < 50) {
      y = baseY;
    } else if (i < 100) {
      // Smooth transition from flat to hills
      const t = (i - 50) / 50;
      // Ease in transition
      const ease = t * t * (3 - 2 * t);
      const targetY = baseY + Math.sin((i * 0.02 * featureFreq) * 0.5) * 120 * amplitudeMult; // Match first wave roughly
      y = baseY + (targetY - baseY) * ease;
    }

    result.push(y);
  }

  return result;
}

export function getTerrainHeight(terrain: number[], worldX: number, segWidth: number): number {
  const index = worldX / segWidth;
  const i = Math.floor(index);
  const t = index - i;

  if (i < 0) return terrain[0] || 400;
  if (i >= terrain.length - 1) return terrain[terrain.length - 1] || 400;

  // Smooth interpolation
  return terrain[i] * (1 - t) + terrain[i + 1] * t;
}

export function getTerrainNormal(terrain: number[], worldX: number, segWidth: number): { nx: number; ny: number } {
  const h1 = getTerrainHeight(terrain, worldX - 2, segWidth);
  const h2 = getTerrainHeight(terrain, worldX + 2, segWidth);
  const dx = 4;
  const dy = h2 - h1;
  const len = Math.sqrt(dx * dx + dy * dy);
  return { nx: -dy / len, ny: dx / len };
}
