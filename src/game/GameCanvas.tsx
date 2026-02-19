import { useRef, useEffect, useCallback, useState } from 'react';
import { GameState } from './types';
import { createInitialState, updatePhysics } from './physics';
import { render } from './renderer';
import GameHUD from './GameHUD';
import GameMenu from './GameMenu';
import GameOver from './GameOver';

export default function GameCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<GameState>(createInitialState());
  const animRef = useRef<number>(0);
  const [hudState, setHudState] = useState({
    fuel: 100,
    maxFuel: 100,
    distance: 0,
    coins: 0,
    speed: 0,
    nitro: 50,
    maxNitro: 50,
  });
  const [gamePhase, setGamePhase] = useState<'menu' | 'playing' | 'gameover'>('menu');
  const lastTimeRef = useRef(0);
  const hudTickRef = useRef(0);

  const handleStart = useCallback((userName: string, vehicleId: string, mapId: string) => {
    stateRef.current = createInitialState(userName, vehicleId, mapId);
    stateRef.current.isStarted = true;
    setGamePhase('playing');
  }, []);

  const handleRestart = useCallback(() => {
    // Reuse previous settings
    const { userName, vehicleId, mapId } = stateRef.current;
    handleStart(userName, vehicleId, mapId);
  }, [handleStart]);

  // Input handlers
  const setGas = useCallback((pressed: boolean) => {
    stateRef.current.gasPressed = pressed;
  }, []);

  const setBrake = useCallback((pressed: boolean) => {
    stateRef.current.brakePressed = pressed;
  }, []);

  const toggleNitro = useCallback(() => {
    const s = stateRef.current;
    if (s.nitroFuel > 0) {
      s.nitroActive = !s.nitroActive;
    }
  }, []);

  // Keyboard input
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'd') setGas(true);
      if (e.key === 'ArrowLeft' || e.key === 'a') setBrake(true);
      if (e.key === ' ' || e.key === 'n') toggleNitro();
      // if (e.key === 'Enter' && gamePhase === 'menu') handleStart(); // Remove auto-start on enter from menu to enforce name input
      if (e.key === 'Enter' && gamePhase === 'gameover') handleRestart();
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'd') setGas(false);
      if (e.key === 'ArrowLeft' || e.key === 'a') setBrake(false);
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, [setGas, setBrake, toggleNitro, gamePhase, handleStart, handleRestart]);

  // Game loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const loop = (time: number) => {
      const rawDt = lastTimeRef.current ? (time - lastTimeRef.current) / 16.67 : 1;
      const dt = Math.min(rawDt, 3); // Cap delta time
      lastTimeRef.current = time;

      const state = stateRef.current;

      if (state.isStarted && !state.isGameOver) {
        stateRef.current = updatePhysics(state, dt);
      }

      // Check game over
      if (stateRef.current.isGameOver && gamePhase === 'playing') {
        setGamePhase('gameover');
      }

      render(ctx, stateRef.current, time * 0.001);

      // Update HUD at lower frequency
      hudTickRef.current++;
      if (hudTickRef.current % 3 === 0) {
        const s = stateRef.current;
        setHudState({
          fuel: s.fuel,
          maxFuel: s.maxFuel,
          distance: s.distance,
          coins: s.coins,
          speed: s.speed,
          nitro: s.nitroFuel,
          maxNitro: s.maxNitro,
        });
      }

      animRef.current = requestAnimationFrame(loop);
    };

    animRef.current = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener('resize', resize);
    };
  }, [gamePhase]);

  return (
    <div className="fixed inset-0 overflow-hidden" style={{ touchAction: 'none' }}>
      <canvas ref={canvasRef} className="block w-full h-full" />

      {gamePhase === 'menu' && (
        <GameMenu onStart={handleStart} bestDistance={stateRef.current.bestDistance} coins={stateRef.current.coins} />
      )}

      {gamePhase === 'playing' && (
        <GameHUD
          {...hudState}
          onGasStart={() => setGas(true)}
          onGasEnd={() => setGas(false)}
          onBrakeStart={() => setBrake(true)}
          onBrakeEnd={() => setBrake(false)}
          onNitro={toggleNitro}
          onHome={() => setGamePhase('menu')}
        />
      )}

      {gamePhase === 'gameover' && (
        <GameOver
          distance={stateRef.current.distance}
          coins={stateRef.current.coins}
          bestDistance={stateRef.current.bestDistance}
          onRestart={handleRestart}
          onMenu={() => setGamePhase('menu')}
          failureReason={stateRef.current.failureReason}
        />
      )}
    </div>
  );
}
