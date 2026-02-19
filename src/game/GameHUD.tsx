import { Fuel, Gauge, Coins, Zap, Home } from 'lucide-react';

interface GameHUDProps {
  fuel: number;
  maxFuel: number;
  distance: number;
  coins: number;
  speed: number;
  nitro: number;
  maxNitro: number;
  onGasStart: () => void;
  onGasEnd: () => void;
  onBrakeStart: () => void;
  onBrakeEnd: () => void;
  onNitro: () => void;
  onHome: () => void;
}

export default function GameHUD({
  fuel,
  maxFuel,
  distance,
  coins,
  speed,
  nitro,
  maxNitro,
  onGasStart,
  onGasEnd,
  onBrakeStart,
  onBrakeEnd,
  onNitro,
  onHome,
}: GameHUDProps) {
  const fuelPercent = (fuel / maxFuel) * 100;
  const nitroPercent = (nitro / maxNitro) * 100;
  const fuelColor =
    fuelPercent > 50 ? 'hsl(140, 100%, 45%)' : fuelPercent > 25 ? 'hsl(50, 100%, 55%)' : 'hsl(0, 84%, 60%)';

  return (
    <>
      {/* Top HUD Bar */}
      <div className="fixed top-0 left-0 right-0 flex items-start gap-2 p-3 pointer-events-none z-10">

        {/* Home Button */}
        <button
          onClick={onHome}
          className="glass-panel rounded-2xl p-2 pointer-events-auto hover:bg-white/10 active:scale-95 transition-all"
        >
          <Home className="w-6 h-6 text-white/80" />
        </button>

        {/* Distance */}
        <div className="glass-panel rounded-2xl px-4 py-2 flex items-center gap-2">
          <Gauge className="w-4 h-4 text-primary" />
          <div>
            <div className="text-xs text-muted-foreground font-body">DIST</div>
            <div className="font-display text-lg neon-text leading-none">{distance}m</div>
          </div>
        </div>

        <div className="flex-1"></div>

        {/* Coins */}
        <div className="glass-panel rounded-2xl px-4 py-2 flex items-center gap-2">
          <Coins className="w-4 h-4 text-neon-yellow" />
          <div className="font-display text-lg leading-none" style={{ color: 'hsl(50, 100%, 55%)' }}>
            {coins}
          </div>
        </div>

        {/* Speed */}
        <div className="glass-panel rounded-2xl px-4 py-2 flex items-center gap-2">
          <div>
            <div className="text-xs text-muted-foreground font-body">SPD</div>
            <div className="font-display text-lg neon-text leading-none">{Math.floor(speed)}</div>
          </div>
          <span className="text-xs text-muted-foreground">km/h</span>
        </div>
      </div>

      {/* Fuel Bar - Adjusted position if needed, but top 70px should still work */}
      <div className="fixed top-[70px] left-3 right-3 pointer-events-none z-10">
        <div className="glass-panel rounded-xl p-2 flex items-center gap-2">
          <Fuel className="w-4 h-4 shrink-0" style={{ color: fuelColor }} />
          <div className="flex-1 h-3 rounded-full overflow-hidden" style={{ background: 'hsl(230, 15%, 12%)' }}>
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${fuelPercent}%`,
                background: `linear-gradient(90deg, ${fuelColor}, ${fuelColor}dd)`,
                boxShadow: `0 0 8px ${fuelColor}88`,
              }}
            />
          </div>
        </div>

        {/* Nitro Bar */}
        <div className="glass-panel rounded-xl p-2 flex items-center gap-2 mt-1">
          <Zap className="w-4 h-4 shrink-0 text-secondary" />
          <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: 'hsl(230, 15%, 12%)' }}>
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${nitroPercent}%`,
                background: 'linear-gradient(90deg, hsl(320, 100%, 55%), hsl(270, 100%, 65%))',
                boxShadow: '0 0 8px hsl(320, 100%, 55%, 0.5)',
              }}
            />
          </div>
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="fixed bottom-0 left-0 right-0 flex items-end justify-between p-4 z-10">
        {/* Brake */}
        <button
          className="glass-panel rounded-3xl w-24 h-24 flex items-center justify-center active:scale-95 transition-transform select-none"
          onTouchStart={(e) => { e.preventDefault(); onBrakeStart(); }}
          onTouchEnd={(e) => { e.preventDefault(); onBrakeEnd(); }}
          onMouseDown={onBrakeStart}
          onMouseUp={onBrakeEnd}
          onMouseLeave={onBrakeEnd}
        >
          <div className="text-center">
            <div className="font-display text-2xl neon-text-magenta">◀</div>
            <div className="text-xs text-muted-foreground font-body mt-1">BRAKE</div>
          </div>
        </button>

        {/* Nitro */}
        <button
          className="glass-panel rounded-full w-16 h-16 flex items-center justify-center active:scale-90 transition-transform select-none mb-4"
          onTouchStart={(e) => { e.preventDefault(); onNitro(); }}
          onClick={onNitro}
          style={{ boxShadow: nitro > 0 ? '0 0 20px hsl(320, 100%, 55%, 0.4)' : 'none' }}
        >
          <Zap className="w-6 h-6 text-secondary" />
        </button>

        {/* Gas */}
        <button
          className="glass-panel rounded-3xl w-24 h-24 flex items-center justify-center active:scale-95 transition-transform select-none"
          onTouchStart={(e) => { e.preventDefault(); onGasStart(); }}
          onTouchEnd={(e) => { e.preventDefault(); onGasEnd(); }}
          onMouseDown={onGasStart}
          onMouseUp={onGasEnd}
          onMouseLeave={onGasEnd}
        >
          <div className="text-center">
            <div className="font-display text-2xl neon-text">▶</div>
            <div className="text-xs text-muted-foreground font-body mt-1">GAS</div>
          </div>
        </button>
      </div>
    </>
  );
}
