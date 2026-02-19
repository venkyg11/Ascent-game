import { useState } from 'react';
import { Play, Trophy, Coins, ChevronLeft, ChevronRight, Lock, Unlock, Map as MapIcon, Gem, Zap, Gauge, Move } from 'lucide-react';
import { VEHICLES } from './vehicles';
import { MAPS } from './maps';

interface GameMenuProps {
  onStart: (userName: string, vehicleId: string, mapId: string) => void;
  bestDistance: number;
  coins: number;
}

export default function GameMenu({ onStart, bestDistance, coins }: GameMenuProps) {
  const [name, setName] = useState(localStorage.getItem('hillclimb_username') || '');
  const [vehicleIndex, setVehicleIndex] = useState(0);
  const [mapIndex, setMapIndex] = useState(0);

  const [unlocked, setUnlocked] = useState<string[]>(
    JSON.parse(localStorage.getItem('hillclimb_unlocked_vehicles') || '["starter_buggy", "mars_rover", "cosmic_racer"]')
  );

  // New: Diamonds state (read only for now, would need parent update or reload hack)
  const [diamonds] = useState(parseInt(localStorage.getItem('hillclimb_diamonds') || '0'));

  // Navigation tabs: 'vehicle' | 'map'
  const [menuStep, setMenuStep] = useState<'vehicle' | 'map'>('vehicle');

  const currentVehicle = VEHICLES[vehicleIndex];
  const currentMap = MAPS[mapIndex];

  const isUnlocked = unlocked.includes(currentVehicle.id);
  const canAffordCoins = currentVehicle.currency === 'coins' && coins >= currentVehicle.cost;
  const canAffordDiamonds = currentVehicle.currency === 'diamonds' && diamonds >= currentVehicle.cost;
  const canAfford = currentVehicle.currency === 'coins' ? canAffordCoins : canAffordDiamonds;

  const handleNextVehicle = () => setVehicleIndex((prev) => (prev + 1) % VEHICLES.length);
  const handlePrevVehicle = () => setVehicleIndex((prev) => (prev - 1 + VEHICLES.length) % VEHICLES.length);

  const handleNextMap = () => setMapIndex((prev) => (prev + 1) % MAPS.length);
  const handlePrevMap = () => setMapIndex((prev) => (prev - 1 + MAPS.length) % MAPS.length);

  const handleUnlock = () => {
    if (canAfford && !isUnlocked) {
      const newUnlocked = [...unlocked, currentVehicle.id];
      setUnlocked(newUnlocked);
      localStorage.setItem('hillclimb_unlocked_vehicles', JSON.stringify(newUnlocked));

      // Deduct currency
      if (currentVehicle.currency === 'coins') {
        const remaining = coins - currentVehicle.cost;
        localStorage.setItem('hillclimb_coins', remaining.toString());
      } else {
        const remaining = diamonds - currentVehicle.cost;
        localStorage.setItem('hillclimb_diamonds', remaining.toString());
      }

      // Simple reload to sync state (Parent should handle this ideally)
      window.location.reload();
    }
  };

  const handlePlay = () => {
    if (!name.trim()) return;
    localStorage.setItem('hillclimb_username', name);
    onStart(name, currentVehicle.id, currentMap.id);
  };

  // Helper for stat bars
  const StatBar = ({ label, value, max = 100, icon: Icon, color }: any) => (
    <div className="flex items-center gap-2 text-xs font-bold text-white/80">
      <Icon className={`w-3 h-3 ${color}`} />
      <div className="w-12">{label}</div>
      <div className="flex-1 h-2 bg-black/50 rounded-full overflow-hidden border border-white/10">
        <div
          className={`h-full ${color.replace('text-', 'bg-')}`}
          style={{ width: `${Math.min(100, (value / max) * 100)}%` }}
        ></div>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
      <div className="glass-panel-heavy rounded-3xl p-6 max-w-lg w-full text-center flex flex-col gap-4 max-h-[95vh] overflow-y-auto border-4 border-white/5 shadow-2xl relative">

        {/* Currency Header */}
        <div className="flex justify-between items-center bg-black/40 p-2 rounded-xl border border-white/10">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-yellow-400" />
            <span className="font-display text-white">{bestDistance}m</span>
          </div>
          <div className="flex gap-4">
            <div className="flex items-center gap-1">
              <Coins className="w-4 h-4 text-yellow-400" />
              <span className="font-display text-yellow-400">{coins}</span>
            </div>
            <div className="flex items-center gap-1">
              <Gem className="w-4 h-4 text-cyan-400" />
              <span className="font-display text-cyan-400">{diamonds}</span>
            </div>
          </div>
        </div>

        {/* Title */}
        <div>
          <h1 className="font-display text-4xl italic text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">
            NEON HILL CLIMB
          </h1>
        </div>

        {/* --- VEHICLE SELECTION --- */}
        {menuStep === 'vehicle' && (
          <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="relative">
              <div className="flex items-center justify-between mb-1">
                <h2 className="text-sm uppercase tracking-widest text-muted-foreground">Select Vehicle</h2>
                <span className="text-xs text-cyan-400 font-bold px-2 py-0.5 bg-cyan-950/50 rounded border border-cyan-500/30">
                  {vehicleIndex + 1} / {VEHICLES.length}
                </span>
              </div>

              <div className="relative h-48 bg-gradient-to-b from-slate-800 to-slate-950 rounded-2xl border-2 border-white/10 overflow-hidden shadow-inner group">
                {/* Garage Background */}
                <div className="absolute inset-0 opacity-30"
                  style={{ backgroundImage: 'repeating-linear-gradient(90deg, transparent 0, transparent 19px, #ffffff 20px)' }}></div>

                {/* Previous/Next Buttons - Absolute */}
                <button onClick={handlePrevVehicle} className="absolute left-0 top-0 bottom-0 px-2 hover:bg-black/20 z-10 text-white/50 hover:text-white transition-colors">
                  <ChevronLeft className="w-8 h-8" />
                </button>
                <button onClick={handleNextVehicle} className="absolute right-0 top-0 bottom-0 px-2 hover:bg-black/20 z-10 text-white/50 hover:text-white transition-colors">
                  <ChevronRight className="w-8 h-8" />
                </button>

                {/* Vehicle Preview Main */}
                <div className="absolute inset-0 flex flex-col items-center justify-center p-4">
                  {/* MAX Banner - Visual Only for now */}
                  <div className="absolute top-2 bg-purple-600 text-white text-[10px] font-black italic px-3 py-0.5 rounded-full border border-purple-400 shadow-[0_0_10px_rgba(168,85,247,0.5)] transform -skew-x-12">
                    MAX UPGRADE
                  </div>

                  {/* Vehicle Image Placeholder */}
                  <div className="relative w-full h-24 flex items-center justify-center mt-2">
                    <div className={`w-32 h-16 rounded-xl shadow-2xl relative transition-transform duration-300 group-hover:scale-105`}
                      style={{ backgroundColor: currentVehicle.color }}>
                      {/* Windows */}
                      <div className="absolute top-0 right-4 w-10 h-6 bg-cyan-300/40 skew-x-[-15deg] rounded-sm border-2 border-white/20"></div>
                      {/* Wheels */}
                      <div className="absolute -bottom-3 -left-2 w-8 h-8 bg-black rounded-full border-4 border-gray-800 flex items-center justify-center">
                        <div className="w-2 h-2 bg-gray-500 rounded-full"></div>
                      </div>
                      <div className="absolute -bottom-3 -right-2 w-8 h-8 bg-black rounded-full border-4 border-gray-800 flex items-center justify-center">
                        <div className="w-2 h-2 bg-gray-500 rounded-full"></div>
                      </div>
                      <div className="absolute top-4 -left-4 w-4 h-2 bg-yellow-400 rounded blur-sm"></div>
                    </div>
                  </div>

                  <div className="mt-4 text-center">
                    <div className="font-display text-2xl text-white drop-shadow-md">{currentVehicle.name}</div>
                    <div className="text-xs text-white/60 italic">{currentVehicle.description}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Upgrade Bars */}
            <div className="bg-black/30 p-3 rounded-xl border border-white/5 space-y-1.5">
              <StatBar label="SPEED" value={currentVehicle.stats.maxSpeed} max={30} icon={Gauge} color="text-yellow-400" />
              <StatBar label="ACCEL" value={currentVehicle.stats.acceleration * 100} max={40} icon={Zap} color="text-blue-400" />
              <StatBar label="GRIP" value={currentVehicle.stats.grip} max={100} icon={Move} color="text-green-400" />
            </div>

            {/* Action Buttons */}
            {isUnlocked ? (
              <div className="grid grid-cols-1 gap-2">
                <button onClick={() => setMenuStep('map')} className="neon-button-primary w-full py-4 text-xl font-black italic tracking-wider">
                  NEXT: SELECT MAP
                </button>
                <div className="space-y-1">
                  <label className="text-xs text-muted-foreground uppercase tracking-widest">Driver Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-center text-white focus:outline-none focus:border-cyan-500"
                    placeholder="ENTER NAME"
                  />
                </div>
              </div>
            ) : (
              <button
                onClick={handleUnlock}
                disabled={!canAfford}
                className={`w-full py-3 rounded-xl font-bold text-lg flex items-center justify-center gap-2 border-b-4 transition-all active:border-b-0 active:translate-y-1 ${canAfford
                    ? 'bg-yellow-500 border-yellow-700 text-black hover:bg-yellow-400'
                    : 'bg-slate-700 border-slate-900 text-slate-400 cursor-not-allowed'
                  }`}
              >
                {canAfford ? <Unlock className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
                {currentVehicle.currency === 'coins' ? (
                  <span>BUY FOR {currentVehicle.cost} <span className="font-black">COINS</span></span>
                ) : (
                  <span>BUY FOR {currentVehicle.cost} <span className="font-black">DIAMONDS</span></span>
                )}
              </button>
            )}
          </div>
        )}

        {/* --- MAP SELECTION --- */}
        {menuStep === 'map' && (
          <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300 h-full flex flex-col">
            <div className="flex items-center justify-between">
              <button onClick={() => setMenuStep('vehicle')} className="p-2 hover:bg-white/10 rounded-full">
                <ChevronLeft className="w-5 h-5 text-white/70" />
              </button>
              <h2 className="text-sm uppercase tracking-widest text-muted-foreground">Select Route</h2>
              <div className="w-9"></div>
            </div>

            <div className="flex-1 flex flex-col justify-center gap-4">
              <div className="relative h-64 w-full overflow-hidden rounded-2xl border-4 border-white/10 shadow-lg group">
                {/* Dynamic Background Preview */}
                <div className={`absolute inset-0 ${currentMap.backgroundClass} transition-colors duration-500`}></div>
                <div className={`absolute bottom-0 w-full h-[30%]`} style={{ backgroundColor: currentMap.groundColor }}></div>
                <div className={`absolute top-0 w-full h-full bg-gradient-to-b ${currentMap.skyGradient} opacity-80`}></div>

                {/* Map Icon placeholder */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <MapIcon className="w-24 h-24 text-white/20" />
                </div>

                <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/90 to-transparent">
                  <h3 className="text-2xl font-display text-white">{currentMap.name}</h3>
                  <p className="text-white/70 text-sm">{currentMap.description}</p>
                </div>

                {/* Nav Buttons */}
                <button onClick={handlePrevMap} className="absolute left-2 top-1/2 -translate-y-1/2 p-2 bg-black/30 hover:bg-black/50 rounded-full text-white backdrop-blur-sm">
                  <ChevronLeft className="w-8 h-8" />
                </button>
                <button onClick={handleNextMap} className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-black/30 hover:bg-black/50 rounded-full text-white backdrop-blur-sm">
                  <ChevronRight className="w-8 h-8" />
                </button>
              </div>

              <div className="bg-black/30 p-4 rounded-xl border border-white/5 grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-xs text-muted-foreground uppercase">Difficulty</div>
                  <div className="text-lg font-bold text-red-400">{(currentMap.difficulty * 100).toFixed(0)}%</div>
                </div>
                <div className="text-center">
                  <div className="text-xs text-muted-foreground uppercase">Gravity</div>
                  <div className="text-lg font-bold text-blue-400">{currentMap.gravity < 0.5 ? 'LOW' : 'NORMAL'}</div>
                </div>
              </div>
            </div>

            <button
              onClick={handlePlay}
              className="neon-button-primary w-full py-4 text-xl font-black italic tracking-wider flex items-center justify-center gap-2 mt-auto"
            >
              <Play className="w-6 h-6 fill-current" />
              GO!
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
