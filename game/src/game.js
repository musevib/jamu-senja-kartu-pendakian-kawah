// Run and combat rules for Jamu Senja. The state is one plain object the
// renderer reads; every change goes through the functions here, so the
// screenshot staging in shots.js plays by exactly the same rules as a
// person clicking cards.

import { makeRng } from './random.js';
import { STARTER_DECK, REWARD_POOL, eff, cardDef } from './cards.js';
import { spawnEnemy, rollIntent } from './enemies.js';
import { generateMap, nodeById, reachable } from './map.js';

export const MAX_ENERGY = 3;
export const HAND_SIZE = 5;

export const RELICS = {
  'lentera-kecil': { name: 'Lentera Kecil', desc: 'Giliran pertama tiap pertarungan: tarik 1 kartu ekstra.' },
  'koin-kuno': { name: 'Koin Kuno', desc: 'Langsung dapat 40 koin.' },
  'botol-jamu': { name: 'Botol Jamu', desc: 'HP maksimum +6, dan sembuh 6.' },
  'kendi-air': { name: 'Kendi Air', desc: 'Setelah tiap pertarungan: sembuh 2 HP.' },
};

export function newRun(seed) {
  const rng = makeRng(seed);
  const run = {
    seed, rng,
    screen: 'title',
    hp: 60, maxHp: 60, gold: 30,
    deck: STARTER_DECK.map((id) => ({ id, up: false })),
    relics: [],
    map: generateMap(rng),
    currentId: null,
    turnsTotal: 0, battlesWon: 0,
    combat: null,
    reward: null, shop: null, event: null, picker: null,
    log: [],
    over: null,
  };
  return run;
}

export function say(run, text) {
  run.log.push(text);
  if (run.log.length > 40) run.log.shift();
}

export function enterNode(run, nodeId) {
  const node = nodeById(run.map, nodeId);
  node.visited = true;
  run.currentId = nodeId;
  run.reward = null; run.shop = null; run.event = null; run.picker = null;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    startCombat(run, encounterFor(run, node));
    run.screen = 'combat';
  } else if (node.type === 'pasar') {
    run.shop = makeShop(run);
    run.screen = 'pasar';
  } else if (node.type === 'warung') {
    run.screen = 'warung';
  } else if (node.type === 'event') {
    run.event = makeEvent(run);
    run.screen = 'event';
  }
  return node;
}

function encounterFor(run, node) {
  const rng = run.rng;
  if (node.type === 'boss') return ['naga-kawah'];
  if (node.type === 'elite') {
    const elite = rng.pick(['kuntilanak', 'genderuwo']);
    return node.row >= 5 && rng.chance(0.5) ? [elite, 'tuyul'] : [elite];
  }
  const row = node.row;
  if (row === 0) return [rng.pick(['tikus-pasar', 'ular-sawah'])];
  if (row <= 2) return rng.chance(0.62) ? [rng.pick(['tikus-pasar', 'ular-sawah', 'tuyul'])] : [rng.pick(['tikus-pasar', 'ular-sawah']), 'tuyul'];
  if (row <= 5) return rng.shuffle(['tikus-pasar', 'ular-sawah', 'tuyul']).slice(0, rng.int(2, 3));
  return rng.shuffle(['ular-sawah', 'tuyul', 'tikus-pasar', 'tuyul']).slice(0, 3);
}

export function startCombat(run, enemyIds) {
  const rng = run.rng;
  const combat = {
    enemies: enemyIds.map((id) => spawnEnemy(id, rng)),
    drawPile: rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhausted: [],
    energy: MAX_ENERGY, energyNext: 0,
    block: 0, kuat: 0, rapuh: 0, racun: 0,
    powers: [], turn: 0,
    selected: null, targetIdx: 0,
    won: false,
  };
  combat.goldPool = combat.enemies.reduce((s, e) => s + e.gold, 0);
  run.combat = combat;
  for (const e of combat.enemies) rollIntent(e, rng);
  beginPlayerTurn(run, true);
  say(run, `Pertarungan dimulai: ${combat.enemies.map((e) => e.name).join(' & ')}.`);
}

function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i += 1) {
    if (c.drawPile.length === 0) {
      if (c.discard.length === 0) return;
      c.drawPile = run.rng.shuffle(c.discard);
      c.discard = [];
      say(run, 'Tumpukan buangan dikocok jadi tumpukan tarik.');
    }
    c.hand.push(c.drawPile.pop());
  }
}

function beginPlayerTurn(run, first = false) {
  const c = run.combat;
  c.turn += 1;
  run.turnsTotal += 1;
  // Racun on enemies ticks before anything else.
  for (const e of c.enemies) {
    if (e.hp > 0 && e.racun > 0) {
      e.hp -= e.racun;
      say(run, `Racun melukai ${e.name} ${e.racun}.`);
      e.racun = Math.max(0, e.racun - 1);
    }
  }
  c.enemies = c.enemies.filter((e) => e.hp > 0);
  if (checkWin(run)) return;
  // Racun on the player.
  if (c.racun > 0) {
    run.hp -= c.racun;
    say(run, `Racun melukaimu ${c.racun}.`);
    c.racun = Math.max(0, c.racun - 1);
    if (run.hp <= 0) return defeat(run);
  }
  c.block = 0;
  c.energy = MAX_ENERGY + c.energyNext;
  c.energyNext = 0;
  for (const p of c.powers) {
    if ((p === 'tungku' && c.turn % 3 === 0) || (p === 'tungku-plus' && c.turn % 2 === 0)) c.energy += 1;
    if (p === 'doa') run.hp = Math.min(run.maxHp, run.hp + 1);
    if (p === 'doa-plus') run.hp = Math.min(run.maxHp, run.hp + 2);
    if (p === 'anyaman') c.block += 2;
    if (p === 'anyaman-plus') c.block += 3;
  }
  let draw = HAND_SIZE;
  if (first && run.relics.includes('lentera-kecil')) draw += 1;
  drawCards(run, draw);
  c.selected = null;
}

export function livingEnemies(run) {
  return run.combat.enemies.filter((e) => e.hp > 0);
}

function dealDamage(run, enemy, raw) {
  let dmg = raw;
  if (enemy.rapuh > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  enemy.hp -= dmg - blocked;
  return dmg - blocked;
}

function hurtPlayer(run, raw) {
  const c = run.combat;
  let dmg = raw;
  if (c.rapuh > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(c.block, dmg);
  c.block -= blocked;
  run.hp -= dmg - blocked;
  return dmg - blocked;
}

export function canPlay(run, handIdx) {
  const c = run.combat;
  if (!c || run.screen !== 'combat') return false;
  const entry = c.hand[handIdx];
  if (!entry) return false;
  return eff(entry).cost <= c.energy;
}

/** Play the hand card at handIdx; targetIdx indexes living enemies for single-target cards. */
export function playCard(run, handIdx, targetIdx = 0) {
  const c = run.combat;
  if (!canPlay(run, handIdx)) return false;
  const entry = c.hand[handIdx];
  const card = eff(entry);
  const def = cardDef(entry.id);
  c.energy -= card.cost;
  c.hand.splice(handIdx, 1);
  c.selected = null;

  const foes = livingEnemies(run);
  const target = foes[Math.min(targetIdx, foes.length - 1)];
  if (card.dmg && target) {
    const hits = card.hits || 1;
    for (let h = 0; h < hits && target.hp > 0; h += 1) dealDamage(run, target, card.dmg + c.kuat);
    say(run, `${def.name} menghantam ${target.name}.`);
  }
  if (card.aoe) {
    for (const e of foes) if (e.hp > 0) dealDamage(run, e, card.aoe + c.kuat);
    say(run, `${def.name} menyapu semua musuh.`);
  }
  if (card.rapuh && target) { target.rapuh += card.rapuh; say(run, `${target.name} menjadi Rapuh.`); }
  if (card.racun && target) { target.racun += card.racun; say(run, `${target.name} kena Racun ${card.racun}.`); }
  if (card.block) c.block += card.block;
  if (card.heal) run.hp = Math.min(run.maxHp, run.hp + card.heal);
  if (card.draw) drawCards(run, card.draw);
  if (card.energy) c.energy += card.energy;
  if (card.energyNext) c.energyNext += card.energyNext;
  if (card.kuat) c.kuat += card.kuat;
  if (card.selfDmg) run.hp -= card.selfDmg;
  if (card.powerId) { c.powers.push(card.powerId); say(run, `${def.name} menyala untuk sisa pertarungan.`); }

  if (card.powerId) { /* powers stay in play, not discarded */ }
  else if (card.exhaust) c.exhausted.push(entry);
  else c.discard.push(entry);

  c.enemies = c.enemies.filter((e) => e.hp > 0);
  if (run.hp <= 0) { defeat(run); return true; }
  checkWin(run);
  return true;
}

export function endTurn(run) {
  const c = run.combat;
  if (!c || run.screen !== 'combat') return;
  c.discard.push(...c.hand);
  c.hand = [];
  c.selected = null;
  // Enemies act on their intents.
  for (const e of c.enemies) {
    if (e.hp <= 0) continue;
    const it = e.intent;
    if (!it) continue;
    if (it.kind === 'attack' || it.kind === 'poison') {
      const hits = it.hits || 1;
      for (let h = 0; h < hits; h += 1) hurtPlayer(run, it.dmg + e.kuat);
      if (it.kind === 'poison') c.racun += it.amt;
      say(run, `${e.name}: ${it.label}.`);
    } else if (it.kind === 'block') {
      e.block += it.amt;
      say(run, `${e.name}: ${it.label} (+${it.amt} Blok).`);
    } else if (it.kind === 'buff') {
      e.kuat += it.kuat;
      say(run, `${e.name}: ${it.label} (Kuat +${it.kuat}).`);
    } else if (it.kind === 'debuff') {
      c.rapuh += it.rapuh;
      say(run, `${e.name}: ${it.label} — kamu Rapuh.`);
    }
    if (run.hp <= 0) return defeat(run);
  }
  // Durations tick down.
  for (const e of c.enemies) if (e.rapuh > 0) e.rapuh -= 1;
  if (c.rapuh > 0) c.rapuh -= 1;
  for (const e of c.enemies) rollIntent(e, run.rng);
  beginPlayerTurn(run);
}

function checkWin(run) {
  const c = run.combat;
  if (!c || c.enemies.length > 0) return false;
  c.won = true;
  run.battlesWon += 1;
  const node = nodeById(run.map, run.currentId);
  const isBoss = node && node.type === 'boss';
  if (run.relics.includes('kendi-air')) run.hp = Math.min(run.maxHp, run.hp + 2);
  if (isBoss) {
    run.over = { win: true, score: score(run) };
    run.screen = 'end';
    say(run, 'Naga Kawah tumbang. Bunga edelweiss kawah ada di tanganmu!');
    return true;
  }
  const gold = run.combat.enemies.length === 0 ? pendingGold(run) : 0;
  run.gold += gold;
  const choices = run.rng.shuffle(REWARD_POOL).slice(0, 3).map((id) => ({ id, up: false }));
  let relic = null;
  if (node && node.type === 'elite') {
    const owned = new Set(run.relics);
    const fresh = Object.keys(RELICS).filter((r) => !owned.has(r));
    if (fresh.length) relic = run.rng.pick(fresh);
  }
  run.reward = { gold, choices, relic, taken: false };
  run.screen = 'reward';
  say(run, `Menang! Dapat ${gold} koin.`);
  return true;
}

// Gold is tallied from the fallen before they are filtered out; keep it simple
// and deterministic: sum stored on the combat at spawn time.
function pendingGold(run) {
  return run.combat.goldPool || 0;
}

export function takeRewardCard(run, idx) {
  if (!run.reward || run.reward.taken) return;
  const card = run.reward.choices[idx];
  if (card) run.deck.push({ ...card });
  run.reward.taken = true;
}

export function skipRewardCard(run) {
  if (run.reward) run.reward.taken = true;
}

export function claimRelic(run) {
  if (!run.reward || !run.reward.relic) return;
  const id = run.reward.relic;
  run.relics.push(id);
  if (id === 'koin-kuno') run.gold += 40;
  if (id === 'botol-jamu') { run.maxHp += 6; run.hp = Math.min(run.maxHp, run.hp + 6); }
  run.reward.relic = null;
  say(run, `Relic didapat: ${RELICS[id].name}.`);
}

function defeat(run) {
  run.hp = Math.max(0, run.hp);
  run.over = { win: false, score: score(run) };
  run.screen = 'end';
  say(run, 'Pendakian berakhir di tengah jalan. Kawah masih menunggu.');
}

export function score(run) {
  const row = run.currentId === null ? 0 : nodeById(run.map, run.currentId).row;
  return Math.max(0, run.hp * 10 + run.gold + run.deck.length * 5 + run.battlesWon * 25 + row * 40 - run.turnsTotal * 2 + (run.over && run.over.win ? 300 : 0));
}

function makeShop(run) {
  const cards = run.rng.shuffle(REWARD_POOL).slice(0, 3).map((id) => ({
    id, up: false, price: run.rng.int(45, 75), sold: false,
  }));
  return { cards, healPrice: 40, removePrice: 60 };
}

export function buyCard(run, idx) {
  const item = run.shop.cards[idx];
  if (!item || item.sold || run.gold < item.price) return false;
  run.gold -= item.price;
  item.sold = true;
  run.deck.push({ id: item.id, up: false });
  return true;
}

export function buyHeal(run) {
  if (run.gold < run.shop.healPrice || run.hp >= run.maxHp) return false;
  run.gold -= run.shop.healPrice;
  run.hp = Math.min(run.maxHp, run.hp + 15);
  return true;
}

export function buyRemove(run, deckIdx) {
  if (run.gold < run.shop.removePrice || run.deck.length <= 5) return false;
  run.gold -= run.shop.removePrice;
  run.deck.splice(deckIdx, 1);
  run.picker = null;
  return true;
}

export function restHeal(run) {
  run.hp = Math.min(run.maxHp, run.hp + Math.ceil(run.maxHp * 0.3));
  run.screen = 'map';
}

export function restUpgrade(run, deckIdx) {
  const entry = run.deck[deckIdx];
  if (!entry || entry.up) return false;
  entry.up = true;
  run.picker = null;
  run.screen = 'map';
  return true;
}

const EVENTS = [
  {
    id: 'sumur', title: 'Sumur Tua di Persimpangan',
    text: 'Air sumur tua berkilau kena cahaya senja. Baunya segar, tapi dasarnya gelap.',
    choices: [
      { label: 'Minum airnya (sembuh 10 HP)', apply(run) { run.hp = Math.min(run.maxHp, run.hp + 10); return 'Airnya dingin dan manis. Badanmu segar lagi.'; } },
      { label: 'Ambil koin di tepinya (+35 koin)', apply(run) { run.gold += 35; return 'Koin-koin lama peninggalan pendaki sebelumnya.'; } },
    ],
  },
  {
    id: 'pedagang', title: 'Pedagang Misterius',
    text: 'Seorang pedagang berkerudung menawarkan kartu langka dari kotak kayu. Harganya bukan koin.',
    choices: [
      { label: 'Tukar 6 HP untuk kartu acak', apply(run) { run.hp = Math.max(1, run.hp - 6); const id = run.rng.pick(REWARD_POOL); run.deck.push({ id, up: false }); return `Kamu menerima kartu ${cardDef(id).name}.`; } },
      { label: 'Pergi saja', apply() { return 'Pedagang itu menghilang di balik kabut.'; } },
    ],
  },
  {
    id: 'bunga', title: 'Rumpun Bunga Liar',
    text: 'Bunga-bunga kecil tumbuh di tanah vulkanik yang hangat. Petik untuk jamu, atau biarkan?',
    choices: [
      { label: 'Petik untuk jamu (sembuh 6 HP, +15 koin)', apply(run) { run.hp = Math.min(run.maxHp, run.hp + 6); run.gold += 15; return 'Jamu bunga liar memang mujarab.'; } },
      { label: 'Biarkan tumbuh (HP maks +3)', apply(run) { run.maxHp += 3; run.hp += 3; return 'Kebaikan kecil di jalan kawah terasa menenangkan.'; } },
    ],
  },
];

function makeEvent(run) {
  const ev = run.rng.pick(EVENTS);
  return { ...ev, done: null };
}

export function chooseEvent(run, idx) {
  if (!run.event || run.event.done !== null) return;
  run.event.done = run.event.choices[idx].apply(run);
}

export function goToMap(run) {
  run.combat = null;
  run.reward = null;
  run.shop = null;
  run.event = null;
  run.picker = null;
  run.screen = 'map';
}

export function reachableIds(run) {
  return reachable(run.map, run.currentId);
}

