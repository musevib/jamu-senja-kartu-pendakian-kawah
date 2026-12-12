// The creatures of the crater path. Every enemy telegraphs its next move as
// an intent, so a fight is read before it is fought. Patterns cycle with a
// little seeded jitter; the boss enrages when its HP falls low.

export const ENEMIES = {
  'tikus-pasar': {
    name: 'Tikus Pasar', hp: [20, 26], gold: [10, 16], art: 'tikus',
    pattern: [
      { kind: 'attack', dmg: 5, label: 'Gigitan' },
      { kind: 'attack', dmg: 5, label: 'Gigitan' },
      { kind: 'block', amt: 5, label: 'Sembunyi' },
      { kind: 'attack', dmg: 7, label: 'Cakar' },
    ],
  },
  'ular-sawah': {
    name: 'Ular Sawah', hp: [26, 34], gold: [12, 18], art: 'ular',
    pattern: [
      { kind: 'poison', amt: 2, dmg: 3, label: 'Patukan Berbisa' },
      { kind: 'attack', dmg: 6, label: 'Lilitan' },
      { kind: 'block', amt: 6, label: 'Melingkar' },
      { kind: 'attack', dmg: 8, label: 'Patukan' },
    ],
  },
  tuyul: {
    name: 'Tuyul', hp: [22, 30], gold: [14, 20], art: 'tuyul',
    pattern: [
      { kind: 'attack', dmg: 2, hits: 3, label: 'Cakar Kecil' },
      { kind: 'buff', kuat: 1, label: 'Mencuri Tenaga' },
      { kind: 'attack', dmg: 3, hits: 3, label: 'Cakar Kecil' },
      { kind: 'attack', dmg: 6, label: 'Tendangan' },
    ],
  },
  kuntilanak: {
    name: 'Kuntilanak', hp: [52, 60], gold: [28, 38], art: 'kuntilanak', elite: true,
    pattern: [
      { kind: 'debuff', rapuh: 2, label: 'Jeritan' },
      { kind: 'attack', dmg: 9, label: 'Cakar Panjang' },
      { kind: 'attack', dmg: 4, hits: 2, label: 'Rambut Melilit' },
      { kind: 'block', amt: 9, label: 'Menghilang' },
      { kind: 'attack', dmg: 12, label: 'Terjangan' },
    ],
  },
  genderuwo: {
    name: 'Genderuwo', hp: [66, 76], gold: [30, 40], art: 'genderuwo', elite: true,
    pattern: [
      { kind: 'attack', dmg: 11, label: 'Pukulan Raksasa' },
      { kind: 'block', amt: 10, label: 'Bulu Tebal' },
      { kind: 'buff', kuat: 1, label: 'Mengamuk' },
      { kind: 'attack', dmg: 14, label: 'Pukulan Raksasa' },
      { kind: 'attack', dmg: 5, hits: 2, label: 'Dua Pukulan' },
    ],
  },
  'naga-kawah': {
    name: 'Naga Kawah', hp: [118, 128], gold: [60, 80], art: 'naga', boss: true,
    pattern: [
      { kind: 'attack', dmg: 4, hits: 3, label: 'Semburan Api' },
      { kind: 'block', amt: 14, label: 'Sisik Batu' },
      { kind: 'attack', dmg: 13, label: 'Gigitan Naga' },
      { kind: 'debuff', rapuh: 1, label: 'Raungan Kawah' },
      { kind: 'attack', dmg: 6, hits: 2, label: 'Ekor Membara' },
    ],
    enrage: { below: 0.4, kuat: 2 },
  },
};

export function spawnEnemy(id, rng) {
  const def = ENEMIES[id];
  const hp = rng.int(def.hp[0], def.hp[1]);
  return {
    id, name: def.name, art: def.art, elite: !!def.elite, boss: !!def.boss,
    hp, maxHp: hp, block: 0, rapuh: 0, racun: 0, kuat: 0,
    step: rng.int(0, def.pattern.length - 1), intent: null, enraged: false,
    gold: rng.int(def.gold[0], def.gold[1]),
  };
}

/** Roll the enemy's next intent from its pattern (with boss enrage). */
export function rollIntent(enemy, rng) {
  const def = ENEMIES[enemy.id];
  if (def.enrage && !enemy.enraged && enemy.hp <= enemy.maxHp * def.enrage.below) {
    enemy.enraged = true;
    enemy.kuat += def.enrage.kuat;
  }
  enemy.intent = def.pattern[enemy.step % def.pattern.length];
  enemy.step += 1;
  return enemy.intent;
}

export function intentText(intent, enemy) {
  if (!intent) return '';
  const bonus = enemy.kuat || 0;
  if (intent.kind === 'attack') {
    const dmg = intent.dmg + bonus;
    return intent.hits ? `⚔ ${dmg}×${intent.hits}` : `⚔ ${dmg}`;
  }
  if (intent.kind === 'poison') return `☠ ${intent.amt}`;
  if (intent.kind === 'block') return `🛡 ${intent.amt}`;
  if (intent.kind === 'buff') return `↑ Kuat +${intent.kuat}`;
  if (intent.kind === 'debuff') return `↓ Rapuh ${intent.rapuh}`;
  return '';
}

export function intentDetail(intent, enemy) {
  if (!intent) return '';
  const bonus = enemy.kuat || 0;
  if (intent.kind === 'attack') {
    const dmg = intent.dmg + bonus;
    return `${intent.label}: menyerang ${dmg}${intent.hits ? ` sebanyak ${intent.hits} kali` : ''}`;
  }
  if (intent.kind === 'poison') return `${intent.label}: menyerang ${intent.dmg + bonus} dan memberi Racun ${intent.amt}`;
  if (intent.kind === 'block') return `${intent.label}: mendapat ${intent.amt} Blok`;
  if (intent.kind === 'buff') return `${intent.label}: mendapat ${intent.kuat} Kuat`;
  if (intent.kind === 'debuff') return `${intent.label}: membuatmu Rapuh ${intent.rapuh} giliran`;
  return intent.label || '';
}
