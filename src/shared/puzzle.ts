/* Naval Tile Match: puzzle-er shob logic. UI nai, shudhu hishab. */

export const TYPES = ['🧅', '☕', '🌊', '🌅', '🐟', '🛶', '🌴', '🦀', '🍦'] as const; // piyaju, chai, dheu, sunset, ilish, sampan, narkel gach, kakra, ice cream
export type WeatherKey = 'sunny' | 'cloudy' | 'rainy' | 'tide';
export const WEATHER: Record<WeatherKey, { emoji: string; name: string; color: string }> = {
  sunny: { emoji: '☀️', name: 'Sunny', color: '#d9731a' },
  cloudy: { emoji: '🌫️', name: 'Cloudy', color: '#5f6f86' },
  rainy: { emoji: '🌧️', name: 'Rainy', color: '#2f5d8a' },
  tide: { emoji: '🌊', name: 'High Tide', color: '#138a8a' },
};
export const TRAY_NORMAL = 6; // sadharon tray-te koyta ghor
export const TRAY_TIDE = 5; // jowar-e koyta ghor
export const PHASE_LEN = 6; // koyta move por por weather bodlay

export type Tile = { x: number; y: number; z: number; type: number };
export type Puzzle = { tiles: Tile[]; weather: WeatherKey[] };
export type Status = 'play' | 'win' | 'lose';
export type GameState = { gone: boolean[]; tray: number[]; picks: number; cleared: number; status: Status };

/* ---------- Daily seed: date theke "random" ---------- */
const hashString = (s: string): number => {
  let h = 1779033703 ^ s.length;
  for (let i = 0; i < s.length; i++) {
    h = Math.imul(h ^ s.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return h >>> 0;
};
const makeRandom = (seed: number) => () => {
  seed = (seed | 0) + 0x6d2b79f5 | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const covers = (a: Tile, b: Tile): boolean => a.z > b.z && Math.abs(a.x - b.x) < 1 && Math.abs(a.y - b.y) < 1;

/* ---------- Board layout: 3 tala pyramid, 54 tile ---------- */
const layout = (): Tile[] => {
  const t: Tile[] = [];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) t.push({ x: c, y: r, z: 0, type: 0 });
  for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) t.push({ x: c + 0.5, y: r + 0.5, z: 1, type: 0 });
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) t.push({ x: c + 1, y: r + 1, z: 2, type: 0 });
  return t;
};

/* Solvable puzzle: ulto dik theke 3-ta free tile tule ek-i type dei,
   tahole kono ekta order-e shob clear kora jay. */
const assignTypes = (tiles: Tile[], rand: () => number): number[] => {
  for (let attempt = 0; attempt < 500; attempt++) {
    const left = new Set(tiles.map((_, i) => i));
    const type: number[] = [];
    let g = 0;
    let ok = true;
    while (left.size > 0) {
      const ids = [...left];
      const free = ids.filter((i) => !ids.some((j) => covers(tiles[j]!, tiles[i]!)));
      if (free.length < 3) {
        ok = false;
        break;
      }
      for (let n = 0; n < 3; n++) {
        const picked = free.splice(Math.floor(rand() * free.length), 1)[0]!;
        type[picked] = g % TYPES.length;
        left.delete(picked);
      }
      g++;
    }
    if (ok) return type;
  }
  return tiles.map((_, i) => i % TYPES.length); // fallback (prai lagbe na)
};

export const buildPuzzle = (date: string): Puzzle => {
  const rand = makeRandom(hashString('naval-tile-' + date));
  const tiles = layout();
  assignTypes(tiles, rand).forEach((ty, i) => {
    tiles[i]!.type = ty;
  });
  const keys: WeatherKey[] = ['sunny', 'cloudy', 'rainy', 'tide'];
  const weather: WeatherKey[] = ['sunny', ...Array.from({ length: 30 }, () => keys[Math.floor(rand() * 4)]!)];
  return { tiles, weather };
};

/* ---------- Game state ---------- */
export const initialState = (p: Puzzle): GameState => ({
  gone: p.tiles.map(() => false),
  tray: [],
  picks: 0,
  cleared: 0,
  status: 'play',
});

export const phaseOf = (s: GameState): number => Math.floor(s.picks / PHASE_LEN);
export const weatherNow = (p: Puzzle, s: GameState): WeatherKey => p.weather[phaseOf(s)] ?? 'sunny';
export const trayMax = (p: Puzzle, s: GameState): number => (weatherNow(p, s) === 'tide' ? TRAY_TIDE : TRAY_NORMAL);
// Brishtite kon type bhije jay (-1 = kono type na)
export const wetType = (p: Puzzle, s: GameState): number =>
  weatherNow(p, s) === 'rainy' ? (phaseOf(s) * 5 + 2) % TYPES.length : -1;

/* Ek-bar-e shob tile-er obostha hishab kore (screen-e dekhate + pick check korte) */
export type View = { free: boolean[]; wet: boolean[]; canPick: boolean[] };
export const analyse = (p: Puzzle, s: GameState): View => {
  const free = p.tiles.map((t, i) => !s.gone[i] && !p.tiles.some((o, j) => !s.gone[j] && covers(o, t)));
  const wt = wetType(p, s);
  const strict = p.tiles.some((t, i) => free[i] && t.type !== wt);
  // shob free tile-i bhija hole brishti thamiye dei, jate keu atke na jay
  const wet = p.tiles.map((t, i) => !!free[i] && t.type === wt && strict);
  const canPick = p.tiles.map((_, i) => !!free[i] && !wet[i]);
  return { free, wet, canPick };
};

export const applyPick = (p: Puzzle, s: GameState, i: number): GameState => {
  if (s.status !== 'play' || !analyse(p, s).canPick[i]) return s;
  const gone = s.gone.slice();
  gone[i] = true;
  let tray = [...s.tray, i].sort((a, b) => (p.tiles[a]?.type ?? 0) - (p.tiles[b]?.type ?? 0));
  let cleared = s.cleared;
  for (let ty = 0; ty < TYPES.length; ty++) {
    const same = tray.filter((k) => p.tiles[k]?.type === ty);
    if (same.length >= 3) {
      const out = same.slice(0, 3);
      tray = tray.filter((k) => !out.includes(k));
      cleared++;
      break;
    }
  }
  const next: GameState = { gone, tray, picks: s.picks + 1, cleared, status: 'play' };
  if (gone.every(Boolean) && tray.length === 0) next.status = 'win';
  else if (tray.length >= trayMax(p, next)) next.status = 'lose'; // tray bhore gelo
  return next;
};

export const scoreOf = (s: GameState): number => s.cleared * 10 + (s.status === 'win' ? 50 : 0);

export const shareText = (p: Puzzle, s: GameState, date: string): string => {
  const seq = p.weather.slice(0, phaseOf(s) + 1).map((k) => WEATHER[k].emoji).join('');
  const head = s.status === 'win' ? '✅ Board cleared' : '❌ Tray overflowed';
  return `Naval Tile Match ${date}\n${head} · ${s.cleared * 3}/54 tiles · ${s.picks} moves\n${seq}\n${scoreOf(s)} memory points`;
};
