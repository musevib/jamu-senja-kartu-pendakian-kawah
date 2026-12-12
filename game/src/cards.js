// The card pool of Jamu Senja: keris blades, batik shields, jamu brews and
// market spices. A card definition is plain data; combat.js interprets the
// effect fields. `up` holds the upgraded values a warung rest can grant.
//
// Effect fields (all optional):
//   dmg      damage to the target (per hit)
//   hits     how many times dmg lands
//   aoe      damage to every enemy instead of one target
//   block    block gained by the player
//   heal     HP restored
//   draw     cards drawn
//   energy   energy gained at once
//   energyNext  energy gained at the start of the next turn
//   rapuh    turns of Rapuh put on the target (takes +50% damage)
//   racun    Racun stacked on the target (that much damage each turn)
//   kuat     Kuat gained by the player (+damage on every hit)
//   selfDmg  HP the player pays
//   exhaust  the card leaves the combat after one use
//   power    a lasting effect, named by `powerId`

export const CARDS = {
  'keris-tebas': {
    name: 'Keris Tebas', cost: 1, type: 'serangan', target: 'enemy', rarity: 'awal',
    art: 'keris', dmg: 6, up: { dmg: 9 },
  },
  'batik-perisai': {
    name: 'Batik Perisai', cost: 1, type: 'skill', target: 'none', rarity: 'awal',
    art: 'perisai', block: 5, up: { block: 8 },
  },
  'jamu-kunyit': {
    name: 'Jamu Kunyit', cost: 1, type: 'skill', target: 'none', rarity: 'awal',
    art: 'jamu', heal: 4, up: { heal: 7 },
  },
  'sambal-ledak': {
    name: 'Sambal Ledak', cost: 2, type: 'serangan', target: 'all', rarity: 'awal',
    art: 'cabai', aoe: 4, up: { aoe: 6 },
  },
  'keris-pusaka': {
    name: 'Keris Pusaka', cost: 2, type: 'serangan', target: 'enemy', rarity: 'langka',
    art: 'keris', dmg: 12, up: { dmg: 16 },
  },
  'tusuk-sate': {
    name: 'Tusuk Sate', cost: 1, type: 'serangan', target: 'enemy', rarity: 'umum',
    art: 'sate', dmg: 3, hits: 3, up: { dmg: 4 },
  },
  'hujan-rempah': {
    name: 'Hujan Rempah', cost: 1, type: 'serangan', target: 'all', rarity: 'umum',
    art: 'rempah', aoe: 3, up: { aoe: 5 },
  },
  'kopi-tubruk': {
    name: 'Kopi Tubruk', cost: 0, type: 'skill', target: 'none', rarity: 'umum',
    art: 'kopi', draw: 2, up: { draw: 3 },
  },
  'gamelan-tempo': {
    name: 'Gamelan Tempo', cost: 1, type: 'skill', target: 'none', rarity: 'umum',
    art: 'gamelan', energyNext: 2, up: { energyNext: 3 },
  },
  'wayang-bayangan': {
    name: 'Wayang Bayangan', cost: 1, type: 'skill', target: 'enemy', rarity: 'umum',
    art: 'wayang', rapuh: 2, up: { rapuh: 3 },
  },
  'jamu-beras-kencur': {
    name: 'Jamu Beras Kencur', cost: 1, type: 'skill', target: 'none', rarity: 'umum',
    art: 'jamu', heal: 7, up: { heal: 11 },
  },
  'perisai-anyaman': {
    name: 'Perisai Anyaman', cost: 2, type: 'skill', target: 'none', rarity: 'umum',
    art: 'perisai', block: 11, up: { block: 15 },
  },
  'langkah-silat': {
    name: 'Langkah Silat', cost: 1, type: 'skill', target: 'none', rarity: 'umum',
    art: 'silat', block: 5, draw: 1, up: { block: 7, draw: 2 },
  },
  'keris-beracun': {
    name: 'Keris Beracun', cost: 1, type: 'serangan', target: 'enemy', rarity: 'umum',
    art: 'keris', dmg: 4, racun: 3, up: { dmg: 6, racun: 4 },
  },
  'api-kawah': {
    name: 'Api Kawah', cost: 2, type: 'serangan', target: 'all', rarity: 'langka',
    art: 'api', aoe: 8, up: { aoe: 11 },
  },
  'tombak-bambu': {
    name: 'Tombak Bambu', cost: 1, type: 'serangan', target: 'enemy', rarity: 'umum',
    art: 'tombak', dmg: 9, exhaust: true, up: { dmg: 13 },
  },
  'selendang-angin': {
    name: 'Selendang Angin', cost: 0, type: 'skill', target: 'none', rarity: 'umum',
    art: 'selendang', block: 3, up: { block: 5 },
  },
  'tumbal-bunga': {
    name: 'Tumbal Bunga', cost: 0, type: 'skill', target: 'none', rarity: 'langka',
    art: 'bunga', selfDmg: 3, energy: 2, up: { energy: 3 },
  },
  'jurus-pendekar': {
    name: 'Jurus Pendekar', cost: 1, type: 'skill', target: 'none', rarity: 'langka',
    art: 'silat', kuat: 1, up: { kuat: 2 },
  },
  'tungku-abadi': {
    name: 'Tungku Abadi', cost: 1, type: 'power', target: 'none', rarity: 'langka',
    art: 'tungku', powerId: 'tungku', up: { powerId: 'tungku-plus' },
  },
  'doa-pagi': {
    name: 'Doa Pagi', cost: 1, type: 'power', target: 'none', rarity: 'umum',
    art: 'doa', powerId: 'doa', up: { powerId: 'doa-plus' },
  },
  'anyaman-kuat': {
    name: 'Anyaman Kuat', cost: 1, type: 'power', target: 'none', rarity: 'umum',
    art: 'perisai', powerId: 'anyaman', up: { powerId: 'anyaman-plus' },
  },
};

export const STARTER_DECK = [
  'keris-tebas', 'keris-tebas', 'keris-tebas', 'keris-tebas',
  'batik-perisai', 'batik-perisai', 'batik-perisai', 'batik-perisai',
  'jamu-kunyit', 'sambal-ledak',
];

export const REWARD_POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'awal');

export function cardDef(id) {
  return CARDS[id];
}

/** Effective numbers of a deck entry ({id, up}) with the upgrade merged in. */
export function eff(entry) {
  const def = CARDS[entry.id];
  if (!entry.up || !def.up) return def;
  return { ...def, ...def.up };
}

export function describe(entry) {
  const c = eff(entry);
  const parts = [];
  if (c.dmg) parts.push(`Serang ${c.dmg}${c.hits ? ` ×${c.hits}` : ''}.`);
  if (c.aoe) parts.push(`Serang semua musuh ${c.aoe}.`);
  if (c.block) parts.push(`Dapat ${c.block} Blok.`);
  if (c.heal) parts.push(`Sembuh ${c.heal} HP.`);
  if (c.draw) parts.push(`Tarik ${c.draw} kartu.`);
  if (c.energy) parts.push(`Dapat ${c.energy} Energi.`);
  if (c.energyNext) parts.push(`Giliran depan +${c.energyNext} Energi.`);
  if (c.rapuh) parts.push(`Musuh Rapuh ${c.rapuh} giliran (kena +50% serangan).`);
  if (c.racun) parts.push(`Musuh kena Racun ${c.racun}.`);
  if (c.kuat) parts.push(`Dapat ${c.kuat} Kuat.`);
  if (c.selfDmg) parts.push(`Bayar ${c.selfDmg} HP.`);
  if (c.powerId === 'tungku') parts.push('Tiap giliran ke-3: +1 Energi.');
  if (c.powerId === 'tungku-plus') parts.push('Tiap giliran ke-2: +1 Energi.');
  if (c.powerId === 'doa') parts.push('Tiap awal giliran: sembuh 1 HP.');
  if (c.powerId === 'doa-plus') parts.push('Tiap awal giliran: sembuh 2 HP.');
  if (c.powerId === 'anyaman') parts.push('Tiap awal giliran: dapat 2 Blok.');
  if (c.powerId === 'anyaman-plus') parts.push('Tiap awal giliran: dapat 3 Blok.');
  if (c.exhaust) parts.push('Habis setelah dipakai.');
  return parts.join(' ');
}

export const TYPE_LABEL = { serangan: 'Serangan', skill: 'Skill', power: 'Power' };
