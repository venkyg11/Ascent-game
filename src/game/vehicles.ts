export interface VehicleConfig {
    id: string;
    name: string;
    cost: number;
    currency: 'coins' | 'diamonds';
    color: string;
    bodyStyle: 'buggy' | 'sport' | 'tank' | 'scifi' | 'carch';
    stats: {
        maxSpeed: number; // 10-25
        acceleration: number; // 0.1-0.4
        fuelEfficiency: number; // 0.5-2.0
        weight: number; // 0.5-2.0
        grip: number; // 0-100 (visual)
    };
    description: string;
}

export const VEHICLES: VehicleConfig[] = [
    // Tier 1: Starters
    {
        id: 'starter_buggy',
        name: 'Hill Climber',
        cost: 0,
        currency: 'coins',
        color: '#ef4444',
        bodyStyle: 'buggy',
        stats: { maxSpeed: 12, acceleration: 0.18, fuelEfficiency: 1.0, weight: 1.0, grip: 40 },
        description: "Reliable starter buggy."
    },
    {
        id: 'scooty',
        name: 'Scooter',
        cost: 100,
        currency: 'coins',
        color: '#fde047',
        bodyStyle: 'buggy',
        stats: { maxSpeed: 10, acceleration: 0.15, fuelEfficiency: 1.5, weight: 0.6, grip: 30 },
        description: "Efficient but slow."
    },
    {
        id: 'motocross',
        name: 'Motocross Bike',
        cost: 500,
        currency: 'coins',
        color: '#22c55e',
        bodyStyle: 'buggy',
        stats: { maxSpeed: 16, acceleration: 0.25, fuelEfficiency: 1.1, weight: 0.7, grip: 45 },
        description: "Great for jumps."
    },

    // Tier 2: Utility
    {
        id: 'tractor',
        name: 'Farm Tractor',
        cost: 1000,
        currency: 'coins',
        color: '#16a34a',
        bodyStyle: 'tank',
        stats: { maxSpeed: 10, acceleration: 0.20, fuelEfficiency: 0.9, weight: 1.5, grip: 80 },
        description: "High traction levels."
    },
    {
        id: 'pickup',
        name: 'Pickup Truck',
        cost: 1500,
        currency: 'coins',
        color: '#3b82f6',
        bodyStyle: 'carch',
        stats: { maxSpeed: 14, acceleration: 0.22, fuelEfficiency: 0.95, weight: 1.3, grip: 60 },
        description: "Good all-rounder."
    },
    {
        id: 'ambulance',
        name: 'Ambulance',
        cost: 2000,
        currency: 'coins',
        color: '#ffffff',
        bodyStyle: 'carch',
        stats: { maxSpeed: 15, acceleration: 0.23, fuelEfficiency: 1.0, weight: 1.4, grip: 55 },
        description: "Emergency response."
    },

    // Tier 3: Sports & Power
    {
        id: 'rally_car',
        name: 'Rally Car',
        cost: 3000,
        currency: 'coins',
        color: '#f97316',
        bodyStyle: 'sport',
        stats: { maxSpeed: 18, acceleration: 0.28, fuelEfficiency: 0.85, weight: 1.1, grip: 70 },
        description: "Built for dirt tracks."
    },
    {
        id: 'hot_rod',
        name: 'Hot Rod',
        cost: 4500,
        currency: 'coins',
        color: '#dc2626',
        bodyStyle: 'sport',
        stats: { maxSpeed: 22, acceleration: 0.35, fuelEfficiency: 0.7, weight: 1.2, grip: 50 },
        description: "Insane acceleration."
    },
    {
        id: 'muscle_car',
        name: 'Muscle Car',
        cost: 5000,
        currency: 'coins',
        color: '#1e293b',
        bodyStyle: 'sport',
        stats: { maxSpeed: 20, acceleration: 0.30, fuelEfficiency: 0.75, weight: 1.4, grip: 55 },
        description: "Raw power."
    },

    // Tier 4: Heavy & Offroad
    {
        id: 'monster_truck',
        name: 'Monster Truck',
        cost: 7500,
        currency: 'coins',
        color: '#7e22ce',
        bodyStyle: 'tank',
        stats: { maxSpeed: 16, acceleration: 0.25, fuelEfficiency: 0.6, weight: 1.8, grip: 90 },
        description: "Crushes everything."
    },
    {
        id: 'tank',
        name: 'Battle Tank',
        cost: 10000,
        currency: 'coins',
        color: '#4b5563',
        bodyStyle: 'tank',
        stats: { maxSpeed: 12, acceleration: 0.20, fuelEfficiency: 0.5, weight: 2.5, grip: 100 },
        description: "Unstoppable force."
    },
    {
        id: 'snowmobile',
        name: 'Snowmobile',
        cost: 8000,
        currency: 'coins',
        color: '#06b6d4',
        bodyStyle: 'buggy',
        stats: { maxSpeed: 18, acceleration: 0.30, fuelEfficiency: 1.0, weight: 0.8, grip: 65 },
        description: "Glides over bumps."
    },

    // Tier 5: Futuristic & Special
    {
        id: 'hover_car',
        name: 'Hover Car',
        cost: 250,
        currency: 'diamonds',
        color: '#8b5cf6',
        bodyStyle: 'scifi',
        stats: { maxSpeed: 22, acceleration: 0.32, fuelEfficiency: 1.2, weight: 0.6, grip: 40 },
        description: "Future tech."
    },
    {
        id: 'steam_car',
        name: 'Steam Punk',
        cost: 150,
        currency: 'diamonds',
        color: '#92400e',
        bodyStyle: 'carch',
        stats: { maxSpeed: 14, acceleration: 0.25, fuelEfficiency: 0.8, weight: 1.6, grip: 75 },
        description: "Vintage power."
    },
    {
        id: 'solar_racer',
        name: 'Solar Racer',
        cost: 300,
        currency: 'diamonds',
        color: '#38bdf8',
        bodyStyle: 'scifi',
        stats: { maxSpeed: 20, acceleration: 0.28, fuelEfficiency: 2.0, weight: 0.5, grip: 35 },
        description: "Infinite energy."
    },

    // Tier 6: Ultimate
    {
        id: 'void_runner',
        name: 'Void Runner',
        cost: 500,
        currency: 'diamonds',
        color: '#000000',
        bodyStyle: 'scifi',
        stats: { maxSpeed: 24, acceleration: 0.38, fuelEfficiency: 1.1, weight: 0.8, grip: 60 },
        description: "Dark matter engine."
    },
    {
        id: 'neon_rider',
        name: 'Neon Rider',
        cost: 400,
        currency: 'diamonds',
        color: '#d946ef',
        bodyStyle: 'scifi',
        stats: { maxSpeed: 23, acceleration: 0.35, fuelEfficiency: 1.0, weight: 0.7, grip: 65 },
        description: "Synthwave speed."
    },
    {
        id: 'mars_rover_mk2',
        name: 'Mars Rover MK2',
        cost: 12000,
        currency: 'coins',
        color: '#ea580c',
        bodyStyle: 'tank',
        stats: { maxSpeed: 16, acceleration: 0.28, fuelEfficiency: 1.5, weight: 1.3, grip: 85 },
        description: "Exploration expert."
    },
    {
        id: 'dragster',
        name: 'Top Fuel Dragster',
        cost: 600,
        currency: 'diamonds',
        color: '#facc15',
        bodyStyle: 'sport',
        stats: { maxSpeed: 30, acceleration: 0.50, fuelEfficiency: 0.3, weight: 1.0, grip: 50 },
        description: "Pure straight line speed."
    },
    {
        id: 'ufo',
        name: 'UFO',
        cost: 1000,
        currency: 'diamonds',
        color: '#10b981',
        bodyStyle: 'scifi',
        stats: { maxSpeed: 25, acceleration: 0.40, fuelEfficiency: 1.5, weight: 0.4, grip: 40 },
        description: "Out of this world."
    }
];
