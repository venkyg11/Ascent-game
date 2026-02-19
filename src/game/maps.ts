export interface MapConfig {
    id: string;
    name: string;
    description: string;
    gravity: number;
    friction: number;
    backgroundClass: string;
    groundColor: string;
    accentColor: string;
    skyGradient: string;
    difficulty: number;
}

export const MAPS: MapConfig[] = [
    {
        id: 'forest',
        name: 'Mountain Forest',
        description: 'Green hills and steep climbs.',
        gravity: 0.5, // Standard logic uses 0.5 in renderer? physics?
        friction: 0.98,
        backgroundClass: 'bg-green-950',
        groundColor: '#14532d', // green-900
        accentColor: '#4ade80', // green-400
        skyGradient: 'from-blue-900 to-green-950',
        difficulty: 1.0
    },
    {
        id: 'desert',
        name: 'Desert Canyon',
        description: 'Sandy terrain with slippery slopes.',
        gravity: 0.5,
        friction: 0.95, // More slippery
        backgroundClass: 'bg-orange-950',
        groundColor: '#7c2d12', // orange-900
        accentColor: '#fdba74', // orange-300
        skyGradient: 'from-orange-500 to-orange-950',
        difficulty: 1.2
    },
    {
        id: 'snow',
        name: 'Snowy Peaks',
        description: 'Icy tracks and low friction.',
        gravity: 0.5,
        friction: 0.92, // Very slippery
        backgroundClass: 'bg-slate-950',
        groundColor: '#f1f5f9', // slate-100 (white snow)
        accentColor: '#bae6fd', // sky-200
        skyGradient: 'from-slate-400 to-slate-900',
        difficulty: 1.5
    },
    {
        id: 'moon',
        name: 'Moon Surface',
        description: 'Low gravity and giant jumps.',
        gravity: 0.25, // Low gravity
        friction: 0.98,
        backgroundClass: 'bg-gray-950',
        groundColor: '#374151', // gray-700
        accentColor: '#9ca3af', // gray-400
        skyGradient: 'from-black to-gray-900',
        difficulty: 1.3
    },
    {
        id: 'city',
        name: 'City Rooftops',
        description: 'Industrial stunt course.',
        gravity: 0.5,
        friction: 1.0, // High grip
        backgroundClass: 'bg-indigo-950',
        groundColor: '#1e1b4b', // indigo-950
        accentColor: '#f43f5e', // rose-500 (neon)
        skyGradient: 'from-purple-900 to-indigo-950',
        difficulty: 1.8
    }
];
