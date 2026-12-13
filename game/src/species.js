// The mere's catalogue: every fish that swims here, the three spots you can
// cast from, and the tackle the harbour shop will sell you. Pure data plus
// the small lookups the rest of the game asks for.

// Each species: where it lives (spot ids), when it feeds (day phases),
// how deep it cruises (0 = surface film, 1 = the cold bottom), how hard it
// fights once hooked, and what the fishmonger pays per kilogram.
export const SPECIES = [
  { id: 'dace',     name: 'Silver Dace',      spots: ['jetty', 'reeds'],        phases: ['dawn', 'day', 'dusk'], depth: 0.18, fight: 0.25, kg: [0.1, 0.5],  price: 6,   body: '#c8d6dd', belly: '#f2f6f4', fin: '#8fb3bd', pattern: 'plain',   shape: 'slim' },
  { id: 'perch',    name: 'Banded Perch',     spots: ['jetty', 'reeds'],        phases: ['day', 'dusk'],         depth: 0.42, fight: 0.45, kg: [0.3, 1.4],  price: 11,  body: '#7d9b4e', belly: '#e8e3b8', fin: '#c96f3b', pattern: 'bands',   shape: 'deep' },
  { id: 'roach',    name: 'Ember Roach',      spots: ['reeds'],                 phases: ['dawn', 'day'],         depth: 0.3,  fight: 0.35, kg: [0.2, 0.9],  price: 9,   body: '#9db8c4', belly: '#f4ead8', fin: '#d95f43', pattern: 'plain',   shape: 'deep' },
  { id: 'pike',     name: 'Reed Pike',        spots: ['reeds'],                 phases: ['dawn', 'dusk'],        depth: 0.5,  fight: 0.85, kg: [1.2, 5.5],  price: 16,  body: '#5d7a4a', belly: '#d9ddb4', fin: '#47603a', pattern: 'spots',   shape: 'long' },
  { id: 'trout',    name: 'Gloam Trout',      spots: ['jetty', 'deep'],         phases: ['dawn', 'dusk', 'night'], depth: 0.55, fight: 0.8, kg: [0.6, 3.2], price: 24,  body: '#8a7a5c', belly: '#f0dfc0', fin: '#b06a3c', pattern: 'speckle', shape: 'slim' },
  { id: 'bream',    name: 'Ledger Bream',     spots: ['deep', 'jetty'],         phases: ['day', 'dusk'],         depth: 0.72, fight: 0.5,  kg: [0.8, 3.8],  price: 13,  body: '#a8894f', belly: '#efe0b8', fin: '#7d6335', pattern: 'scales',  shape: 'deep' },
  { id: 'catfish',  name: 'Mudwhisker',       spots: ['deep'],                  phases: ['dusk', 'night'],       depth: 0.92, fight: 1.0,  kg: [2.0, 9.0],  price: 19,  body: '#4c4a55', belly: '#9a958c', fin: '#35333d', pattern: 'plain',   shape: 'long' },
  { id: 'eel',      name: 'Glass Eel',        spots: ['deep', 'reeds'],         phases: ['night'],               depth: 0.8,  fight: 0.65, kg: [0.4, 1.8],  price: 31,  body: '#b9c9c2', belly: '#eef4ee', fin: '#7d9a90', pattern: 'plain',   shape: 'eel' },
  { id: 'koi',      name: 'Lantern Koi',      spots: ['jetty', 'reeds', 'deep'], phases: ['dawn', 'night'],      depth: 0.35, fight: 0.7,  kg: [1.0, 4.0],  price: 64,  body: '#e8e2d4', belly: '#faf5ea', fin: '#e07840', pattern: 'koi',     shape: 'deep', rare: true },
  { id: 'sturgeon', name: 'Old Saltmere',     spots: ['deep'],                  phases: ['night', 'dawn'],       depth: 0.97, fight: 1.35, kg: [6.0, 18.0], price: 48,  body: '#6b7c84', belly: '#cfd6d2', fin: '#4c5a61', pattern: 'plates',  shape: 'long', rare: true },
];

export const SPOTS = [
  { id: 'jetty', name: 'Harbour Jetty',  key: '1', note: 'Calm water off the planks. Dace at first light, trout when it fades.', castMax: 0.72, snag: 0.02 },
  { id: 'reeds', name: 'Reed Shallows',  key: '2', note: 'Warm and weedy. Pike lie in the stems; roach rise in the morning.',   castMax: 0.6,  snag: 0.09 },
  { id: 'deep',  name: 'The Deep Hole',  key: '3', note: 'Cold black water past the buoy. Heavy fish, and things with whiskers.', castMax: 1.0, snag: 0.05 },
];

// The day is twelve casts long; the light walks through four phases.
export const PHASES = [
  { id: 'dawn',  name: 'Dawn',  from: 0 },
  { id: 'day',   name: 'Day',   from: 3 },
  { id: 'dusk',  name: 'Dusk',  from: 7 },
  { id: 'night', name: 'Night', from: 10 },
];
export const CASTS_PER_DAY = 12;

export function phaseForCast(castIndex) {
  let phase = PHASES[0];
  for (const p of PHASES) if (castIndex >= p.from) phase = p;
  return phase;
}

// Tackle. Rods change how far you can cast and how much tension the line
// forgives; baits bend which species notice you; the lantern opens the
// night water properly.
export const RODS = [
  { id: 'cane',   name: 'Cane Pole',       price: 0,   reach: 0.62, forgive: 0.8,  note: 'Grandad’s pole. Honest, short, creaks.' },
  { id: 'willow', name: 'Willow Rod',      price: 45,  reach: 0.82, forgive: 1.0,  note: 'Bends instead of breaking. +reach, +forgiveness.' },
  { id: 'carbon', name: 'Carbon Ledger',   price: 130, reach: 1.0,  forgive: 1.3,  note: 'Feather-light, far-casting, kind to bad hands.' },
];

export const BAITS = [
  { id: 'crumb',  name: 'Bread Crumb',  price: 0,  lures: ['dace', 'roach', 'bream'],        note: 'The classics. Small mouths, quick bites.' },
  { id: 'worm',   name: 'Garden Worm',  price: 18, lures: ['perch', 'trout', 'catfish', 'eel'], note: 'Wriggles. Everything with teeth looks twice.' },
  { id: 'spinner', name: 'Brass Spinner', price: 55, lures: ['pike', 'trout', 'perch'],        note: 'Flashes like a fleeing dace. Predators only.' },
  { id: 'glow',   name: 'Glow Grub',    price: 90, lures: ['eel', 'koi', 'sturgeon', 'catfish'], note: 'Pale green light for black water.' },
];

export const EXTRAS = [
  { id: 'lantern', name: 'Harbour Lantern', price: 35, note: 'Night bites come twice as fast, and you can see them.' },
  { id: 'keepnet', name: 'Keepnet',         price: 60, note: 'Fish arrive fresh: every catch pays +25%.' },
];

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id) || SPECIES[0];
}
export function spotById(id) {
  return SPOTS.find((s) => s.id === id) || SPOTS[0];
}
