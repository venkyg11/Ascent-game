import { RotateCcw, Home, Trophy, Coins, MapPin } from 'lucide-react';

interface GameOverProps {
  distance: number;
  coins: number;
  bestDistance: number;
  onRestart: () => void;
  onMenu: () => void;
  failureReason?: 'fuel' | 'crash' | 'none';
}

export default function GameOver({ distance, coins, bestDistance, onRestart, onMenu, failureReason }: GameOverProps) {
  const isNewBest = distance >= bestDistance;

  const getMessage = () => {
    if (failureReason === 'fuel') return { title: 'OUT OF FUEL', subtitle: 'Keep an eye on the gauge!' };
    if (failureReason === 'crash') return { title: 'CRITICAL FAILURE', subtitle: 'Vehicle destroyed!' };
    return { title: 'MISSION FAILED', subtitle: 'Try again, Commander.' };
  };

  const { title, subtitle } = getMessage();

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center p-6 bg-black/80 backdrop-blur-md">
      <div className="glass-panel rounded-3xl p-8 max-w-sm w-full text-center space-y-6 border border-white/10 shadow-2xl relative overflow-hidden">
        {/* Decorative scanning line */}
        <div className="absolute top-0 left-0 w-full h-1 bg-neon-cyan animate-pulse"></div>

        <div>
          <h2 className="font-display text-3xl text-red-500 tracking-wider mb-2 drop-shadow-[0_0_10px_rgba(255,0,0,0.5)]">
            {title}
          </h2>
          <p className="text-muted-foreground font-body">{subtitle}</p>
        </div>

        {isNewBest && (
          <div className="font-display text-sm tracking-wider" style={{ color: 'hsl(50, 100%, 55%)' }}>
            ⭐ NEW BEST! ⭐
          </div>
        )}

        {/* Stats */}
        <div className="space-y-3">
          <div className="flex items-center justify-between glass-panel rounded-xl px-4 py-3">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary" />
              <span className="font-body text-sm text-muted-foreground">Distance</span>
            </div>
            <span className="font-display text-lg neon-text">{distance}m</span>
          </div>

          <div className="flex items-center justify-between glass-panel rounded-xl px-4 py-3">
            <div className="flex items-center gap-2">
              <Coins className="w-4 h-4 text-neon-yellow" />
              <span className="font-body text-sm text-muted-foreground">Coins</span>
            </div>
            <span className="font-display text-lg" style={{ color: 'hsl(50, 100%, 55%)' }}>{coins}</span>
          </div>

          <div className="flex items-center justify-between glass-panel rounded-xl px-4 py-3">
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-neon-yellow" />
              <span className="font-body text-sm text-muted-foreground">Best</span>
            </div>
            <span className="font-display text-lg" style={{ color: 'hsl(50, 100%, 55%)' }}>{bestDistance}m</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button onClick={onMenu} className="neon-glow-btn-secondary flex-1 flex items-center justify-center gap-2 text-sm">
            <Home className="w-4 h-4" />
            MENU
          </button>
          <button onClick={onRestart} className="neon-glow-btn flex-1 flex items-center justify-center gap-2 text-sm">
            <RotateCcw className="w-4 h-4" />
            RETRY
          </button>
        </div>
      </div>
    </div>
  );
}
