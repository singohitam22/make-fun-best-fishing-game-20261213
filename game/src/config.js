// config.js — every tunable of Lanternmere: spots, day phases, species, gear.
export const VIEW = { w: 1280, h: 800, sceneW: 900, waterY: 438, dockY: 472 };
export const ANGLER = { x: 148, y: 472, rodTipX: 292, rodTipY: 288 };

export const SPOTS = [
  { id: 'reeds',  name: 'Reed Shallows', key: '1', depth: 'shallow', tint: '#2e7d74',
    blurb: 'Warm shallows. Small fish, quick bites.' },
  { id: 'jetty',  name: 'Sunken Jetty',  key: '2', depth: 'mid',     tint: '#256a7d',
    blurb: 'Old posts, bold fish. Jumpers live here.' },
  { id: 'deep',   name: 'Lantern Deep',  key: '3', depth: 'deep',    tint: '#1d4e6e',
    blurb: 'Cold and dark. Heavy, rare, patient fish.' },
];

export const PHASES = [
  { id: 'dawn',  name: 'Dawn',  sky: ['#f7c98b', '#f2e3c2', '#bcd8d2'], sun: '#fff3cf', sunY: 330, glow: 0.55 },
  { id: 'noon',  name: 'Noon',  sky: ['#7ec8e3', '#cdeef2', '#eaf6ee'], sun: '#fffbe8', sunY: 110, glow: 0.25 },
  { id: 'dusk',  name: 'Dusk',  sky: ['#3b3f6e', '#c65f4e', '#f2a65a'], sun: '#ffd9a0', sunY: 392, glow: 0.9 },
  { id: 'night', name: 'Night', sky: ['#0d1530', '#1c2b52', '#2c4468'], sun: '#e8eefc', sunY: 120, glow: 1.0 },
];
export const WEATHERS = [
  { id: 'calm',   name: 'Calm',   biteMul: 1.0,  label: 'glass water' },
  { id: 'breeze', name: 'Breeze', biteMul: 1.15, label: 'ripples hide you' },
  { id: 'rain',   name: 'Rain',   biteMul: 1.35, label: 'fish rise in rain' },
];

// Ten original Lanternmere species. behaviour drives the fight; spots/phases
// decide where and when each one feeds. value = coins per kilogram.
export const SPECIES = [
  { id:'minnow', name:'Ember Minnow',   rarity:'common',    behaviour:'calm',   kg:[0.1,0.5], value:14,  strength:0.35,
    spots:['reeds','jetty'], phases:['dawn','noon','dusk'], body:'#e8843c', belly:'#f7d9a8', fin:'#b34d1e', pattern:'stripe' },
  { id:'dace',   name:'Pale Dace',      rarity:'common',    behaviour:'calm',   kg:[0.2,0.8], value:16,  strength:0.45,
    spots:['reeds','jetty','deep'], phases:['dawn','noon','dusk','night'], body:'#b9c6c9', belly:'#eef3ee', fin:'#7d9299', pattern:'plain' },
  { id:'perch',  name:'Thorn Perch',    rarity:'common',    behaviour:'runner', kg:[0.4,1.4], value:22,  strength:0.7,
    spots:['reeds','jetty'], phases:['noon','dusk'], body:'#7fa653', belly:'#e6e3b8', fin:'#c94f2e', pattern:'bars' },
  { id:'trout',  name:'Cinder Trout',   rarity:'uncommon',  behaviour:'jumper', kg:[0.6,2.2], value:34,  strength:0.95,
    spots:['jetty','deep'], phases:['dawn','dusk'], body:'#8a6f8e', belly:'#e8c9c0', fin:'#5d4666', pattern:'spots' },
  { id:'pike',   name:'Reed Pike',      rarity:'uncommon',  behaviour:'runner', kg:[1.0,3.4], value:38,  strength:1.15,
    spots:['reeds','jetty'], phases:['dawn','noon'], body:'#5d7d4a', belly:'#d9e2b0', fin:'#3e5a30', pattern:'spots', long:true },
  { id:'cat',    name:'Mud Lantern Catfish', rarity:'rare', behaviour:'heavy',  kg:[1.8,5.5], value:46,  strength:1.3,
    spots:['jetty','deep'], phases:['dusk','night'], body:'#5a5f7a', belly:'#aab0c4', fin:'#3c405a', pattern:'plain', whiskers:true },
  { id:'koi',    name:'Gilded Koi',     rarity:'rare',      behaviour:'jumper', kg:[0.8,2.6], value:85,  strength:0.9,
    spots:['reeds','deep'], phases:['dawn','noon'], body:'#f2f0e6', belly:'#ffffff', fin:'#e8843c', pattern:'patches' },
  { id:'eel',    name:'Glass Eel',      rarity:'rare',      behaviour:'diver',  kg:[0.5,1.8], value:70,  strength:1.05,
    spots:['deep'], phases:['night','dusk'], body:'#9fd8d2', belly:'#e4f6f2', fin:'#5aa8a2', pattern:'stripe', long:true },
  { id:'sturgeon', name:'Old Bell Sturgeon', rarity:'epic', behaviour:'heavy',  kg:[4.0,11.0], value:65, strength:1.8,
    spots:['deep'], phases:['night','dawn'], body:'#6e7b8b', belly:'#c3ccd4', fin:'#47525f', pattern:'plates', long:true },
  { id:'mere',   name:'Lanternmere Wraith', rarity:'legendary', behaviour:'diver', kg:[3.0,8.0], value:160, strength:2.1,
    spots:['deep'], phases:['night'], body:'#2e4a6e', belly:'#bfe3ff', fin:'#ffd98a', pattern:'glow', whiskers:true },
];
export const RARITY_W = { common: 46, uncommon: 26, rare: 11, epic: 4.5, legendary: 1.2 };

// Gear tracks: each level changes the cast or the fight, never just a number.
export const GEAR = [
  { id:'rod',  name:'Willow Rod',   max:3, costs:[60,140,280],  effect:'longer casts, deeper water' },
  { id:'bait', name:'Ember Bait',   max:3, costs:[50,120,240],  effect:'faster bites, rarer fish' },
  { id:'line', name:'Silk Line',    max:3, costs:[55,130,260],  effect:'line tolerates more tension' },
  { id:'reel', name:'Brass Reel',   max:3, costs:[65,150,300],  effect:'reels in faster, steadier' },
];
export const gearLevel = (s, id) => s.gear[id];
export const castReach = (s) => 0.62 + 0.13 * s.gear.rod;          // fraction of lake width
export const biteSpeed = (s) => 1 + 0.35 * s.gear.bait;
export const rareBoost = (s) => 1 + 0.7 * s.gear.bait;
export const tensionLimit = (s) => 100 + 22 * s.gear.line;
export const reelSpeed = (s) => 1 + 0.32 * s.gear.reel;
