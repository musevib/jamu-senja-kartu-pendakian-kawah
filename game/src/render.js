// DOM rendering for Jamu Senja. Every screen is a string built from the run
// state; main.js drops it into #app and listens for clicks on data-action
// elements. Cards are big and readable — the screenshots are the game's
// face, so the hand, the energy orb, the intents and the map all read at a
// glance.

import { eff, describe, cardDef, TYPE_LABEL } from './cards.js';
import { intentText, intentDetail } from './enemies.js';
import { NODE_LABEL, NODE_ICON, nodeById } from './map.js';
import { RELICS, MAX_ENERGY, reachableIds, livingEnemies, canPlay } from './game.js';
import { creatureSvg, cardIconSvg, backdropSvg } from './art.js';

export function cardHtml(entry, opts = {}) {
  const c = eff(entry);
  const def = cardDef(entry.id);
  const classes = ['card', `type-${def.type}`, `rarity-${def.rarity}`];
  if (entry.up) classes.push('upgraded');
  if (opts.unplayable) classes.push('unplayable');
  if (opts.selected) classes.push('selected');
  if (opts.mini) classes.push('mini');
  const action = opts.action ? `data-action="${opts.action}" data-idx="${opts.idx}"` : '';
  const key = opts.key ? `<span class="card-key">${opts.key}</span>` : '';
  const price = opts.price !== undefined ? `<span class="card-price">${opts.sold ? 'Terjual' : `◉ ${opts.price}`}</span>` : '';
  return `<button type="button" class="${classes.join(' ')}" ${action} ${opts.disabled ? 'disabled' : ''}>
    <span class="cost" title="Biaya energi">${c.cost}</span>
    <span class="card-name">${def.name}${entry.up ? '+' : ''}</span>
    <span class="card-art">${cardIconSvg(def.art)}</span>
    <span class="card-type">${TYPE_LABEL[def.type]}${def.rarity === 'langka' ? ' · Langka' : ''}</span>
    <span class="card-desc">${describe(entry)}</span>
    ${key}${price}
  </button>`;
}

function hpBar(hp, max, cls = '') {
  const pct = Math.max(0, Math.min(100, Math.round((hp / max) * 100)));
  return `<div class="hpbar ${cls}"><div class="hpfill" style="width:${pct}%"></div><span class="hptext">♥ ${hp}/${max}</span></div>`;
}

function chips(list) {
  const out = list.filter(Boolean).map((t) => `<span class="chip">${t}</span>`).join('');
  return out ? `<div class="chips">${out}</div>` : '';
}

function relicChips(run) {
  if (!run.relics.length) return '';
  return `<span class="relics">${run.relics.map((r) => `<span class="relic" title="${RELICS[r].name}: ${RELICS[r].desc}">✦ ${RELICS[r].name}</span>`).join('')}</span>`;
}

function topbar(run, extra = '') {
  const node = run.currentId === null ? null : nodeById(run.map, run.currentId);
  const where = node ? `Baris ${node.row + 1} · ${NODE_LABEL[node.type]}` : 'Kaki Kawah';
  return `<header class="topbar">
    <div class="tb-left">
      <span class="tb-title">Jamu Senja</span>
      <span class="tb-hp">${hpBar(run.hp, run.maxHp, 'small')}</span>
      <span class="tb-gold" title="Koin">◉ ${run.gold}</span>
      <span class="tb-where">${where}</span>
      ${relicChips(run)}
    </div>
    <div class="tb-right">${extra}
      <button type="button" class="btn ghost" data-action="open-deck">Deck (${run.deck.length})</button>
      <button type="button" class="btn ghost" data-action="open-help">Cara Main</button>
    </div>
  </header>`;
}

function renderTitle(run, ui) {
  return `<div class="screen title-screen">
    <div class="backdrop">${backdropSvg()}</div>
    <div class="title-panel">
      <h1>JAMU SENJA</h1>
      <p class="subtitle">Kartu Pendakian Kawah</p>
      <p class="story">Senja turun di lereng kawah. Kamu Sari, murid penjual jamu, mendaki untuk memetik
      bunga edelweiss kawah sebelum gelap. Bertarunglah dengan kartu keris, batik, dan jamu —
      pilih jalanmu di peta ruangan, dan hadapi Naga Kawah di puncak. Menang atau kalah, pendakian berakhir di sana.</p>
      <div class="title-actions">
        <button type="button" class="btn big" data-action="start-run">Mulai Pendakian</button>
        <button type="button" class="btn big ghost" data-action="open-help">Cara Main</button>
      </div>
      <p class="title-meta">Seed pendakian: <strong>${run.seed}</strong>${ui.best ? ` · Skor terbaik: <strong>${ui.best}</strong>` : ''}</p>
      <p class="title-controls">Mouse: klik kartu, lalu klik musuh · Keyboard: 1–5 kartu, ←/→ pilih musuh, Enter mainkan, E akhiri giliran, D deck, M peta</p>
    </div>
  </div>`;
}

function mapSvg(run, interactive) {
  const reach = new Set(reachableIds(run));
  const W = 1000; const H = 680;
  const y = (row) => H - 56 - row * 72;
  let edges = '';
  let nodes = '';
  for (const node of run.map.nodes) {
    for (const toId of node.edges) {
      const to = nodeById(run.map, toId);
      const walked = node.visited && to.visited;
      const open = run.currentId === node.id && reach.has(toId);
      const cls = walked ? 'edge walked' : open ? 'edge open' : 'edge';
      edges += `<line class="${cls}" x1="${node.x * W}" y1="${y(node.row)}" x2="${to.x * W}" y2="${y(to.row)}"/>`;
    }
  }
  for (const node of run.map.nodes) {
    const isReach = reach.has(node.id);
    const isCurrent = run.currentId === node.id;
    const r = node.type === 'boss' ? 40 : 26;
    const cls = ['map-node', `node-${node.type}`, node.visited ? 'visited' : '', isReach ? 'reachable' : '', isCurrent ? 'current' : ''].join(' ');
    const action = interactive && isReach ? `data-action="enter-node" data-idx="${node.id}"` : '';
    const tag = interactive && isReach ? 'button' : 'g';
    nodes += `<g class="${cls}" ${action} transform="translate(${node.x * W},${y(node.row)})">
      <circle r="${r}" class="node-circle"/>
      <text class="node-icon" y="7">${NODE_ICON[node.type]}</text>
      <text class="node-label" y="${r + 20}">${NODE_LABEL[node.type]}</text>
      ${isCurrent ? '<text class="node-you" y="-40">KAMU</text>' : ''}
    </g>`;
  }
  return `<svg class="map-svg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Peta ruangan pendakian kawah">${edges}${nodes}</svg>`;
}

function renderMap(run) {
  const node = run.currentId === null ? null : nodeById(run.map, run.currentId);
  const hint = node === null
    ? 'Pilih ruangan pertamamu di kaki kawah. Setiap ruangan membuka jalan ke baris di atasnya — pendakian berakhir di Naga Kawah di puncak.'
    : 'Pilih ruangan berikutnya yang menyala. Jalan yang sudah dilewati ditandai emas.';
  return `<div class="screen">
    ${topbar(run)}
    <div class="map-layout">
      <div class="map-box">
        <h2>Peta Pendakian Kawah</h2>
        ${mapSvg(run, true)}
      </div>
      <aside class="side-panel">
        <h3>Pendakianmu</h3>
        <ul class="stats">
          <li><span>HP</span><strong>${run.hp}/${run.maxHp}</strong></li>
          <li><span>Koin</span><strong>◉ ${run.gold}</strong></li>
          <li><span>Kartu di deck</span><strong>${run.deck.length}</strong></li>
          <li><span>Pertarungan menang</span><strong>${run.battlesWon}</strong></li>
          <li><span>Seed</span><strong>${run.seed}</strong></li>
        </ul>
        <h3>Legenda</h3>
        <ul class="legend">
          <li><span class="lg node-battle">⚔</span> Bertarung — menang dapat kartu &amp; koin</li>
          <li><span class="lg node-elite">♜</span> Elite — musuh kuat, hadiah relic</li>
          <li><span class="lg node-pasar">◉</span> Pasar — beli kartu, sembuh, buang kartu</li>
          <li><span class="lg node-warung">♥</span> Warung — sembuh 30% atau tingkatkan kartu</li>
          <li><span class="lg node-event">?</span> Peristiwa — pilihan tak terduga</li>
          <li><span class="lg node-boss">☠</span> Naga Kawah — akhir pendakian</li>
        </ul>
        <p class="hint">${hint}</p>
        <button type="button" class="btn" data-action="open-deck">Lihat Deck (${run.deck.length} kartu)</button>
      </aside>
    </div>
  </div>`;
}

function enemyHtml(run, enemy, idx, targeting) {
  const c = run.combat;
  const isTarget = targeting && c.targetIdx === idx;
  const fx = run.fx && run.fx.enemy === enemy ? ' hit' : '';
  return `<div class="enemy${enemy.boss ? ' boss' : ''}${enemy.elite ? ' elite' : ''}${isTarget ? ' targeted' : ''}${fx}" ${targeting ? `data-action="target-enemy" data-idx="${idx}" role="button" tabindex="0"` : ''} title="${intentDetail(enemy.intent, enemy)}">
    <div class="intent" title="${intentDetail(enemy.intent, enemy)}"><span class="intent-label">${enemy.intent ? enemy.intent.label : ''}</span><span class="intent-value">${intentText(enemy.intent, enemy)}</span></div>
    <div class="creature">${creatureSvg(enemy.art)}</div>
    <div class="enemy-name">${enemy.name}${enemy.elite ? ' <span class="badge">ELITE</span>' : ''}${enemy.boss ? ' <span class="badge boss-badge">BOSS</span>' : ''}</div>
    ${hpBar(enemy.hp, enemy.maxHp)}
    ${chips([
      enemy.block > 0 ? `🛡 Blok ${enemy.block}` : '',
      enemy.rapuh > 0 ? `↓ Rapuh ${enemy.rapuh}` : '',
      enemy.racun > 0 ? `☠ Racun ${enemy.racun}` : '',
      enemy.kuat > 0 ? `↑ Kuat +${enemy.kuat}` : '',
    ])}
  </div>`;
}

function renderCombat(run) {
  const c = run.combat;
  const foes = livingEnemies(run);
  const selectedEntry = c.selected !== null ? c.hand[c.selected] : null;
  const targeting = !!(selectedEntry && eff(selectedEntry).target === 'enemy');
  const incoming = foes.reduce((s, e) => {
    if (!e.intent) return s;
    if (e.intent.kind === 'attack') return s + (e.intent.dmg + e.kuat) * (e.intent.hits || 1);
    if (e.intent.kind === 'poison') return s + e.intent.dmg + e.kuat;
    return s;
  }, 0);
  const hint = targeting
    ? `Pilih musuh untuk ${cardDef(selectedEntry.id).name} (klik musuh, atau ←/→ lalu Enter). Esc untuk batal.`
    : c.hand.some((_, i) => canPlay(run, i))
      ? `Giliran ${c.turn}. Klik kartu untuk memainkannya. Serangan masuk berikutnya: ${incoming}.`
      : `Giliran ${c.turn}. Tidak ada kartu yang bisa dimainkan — akhiri giliran (E). Serangan masuk: ${incoming}.`;
  const hand = c.hand.map((entry, i) => cardHtml(entry, {
    action: 'card', idx: i, key: i + 1,
    unplayable: !canPlay(run, i), selected: c.selected === i,
  })).join('');
  const log = run.log.slice(-3).map((l) => `<div>${l}</div>`).join('');
  return `<div class="screen combat-screen">
    ${topbar(run, '<button type="button" class="btn ghost" data-action="open-map">Peta (M)</button>')}
    <div class="field">
      <div class="field-bg">${backdropSvg()}</div>
      <div class="player-side">
        <div class="creature player-art">${creatureSvg('player')}</div>
        <div class="enemy-name">Sari · Penjual Jamu</div>
        ${hpBar(run.hp, run.maxHp)}
        ${chips([
          c.block > 0 ? `🛡 Blok ${c.block}` : '',
          c.kuat > 0 ? `↑ Kuat +${c.kuat}` : '',
          c.rapuh > 0 ? `↓ Rapuh ${c.rapuh}` : '',
          c.racun > 0 ? `☠ Racun ${c.racun}` : '',
          ...c.powers.map((p) => `✦ ${p.replace('-plus', '+')}`),
        ])}
      </div>
      <div class="enemies">${foes.map((e, i) => enemyHtml(run, e, i, targeting)).join('')}</div>
    </div>
    <div class="combat-log">${log}</div>
    <p class="hint combat-hint">${hint}</p>
    <div class="handbar">
      <div class="pile-col">
        <div class="energy-orb" title="Energi tersisa"><span class="energy-num">${c.energy}</span><span class="energy-max">/ ${MAX_ENERGY}</span><span class="energy-label">Energi</span></div>
        <button type="button" class="pile" data-action="open-draw" title="Lihat tumpukan tarik (deck)">🂠<span>Tarik<br>${c.drawPile.length}</span></button>
      </div>
      <div class="hand">${hand || '<p class="empty-hand">Tangan kosong</p>'}</div>
      <div class="pile-col">
        <button type="button" class="btn end-turn" data-action="end-turn">Akhiri<br>Giliran</button>
        <button type="button" class="pile" data-action="open-discard" title="Lihat tumpukan buangan">🂡<span>Buang<br>${c.discard.length}</span></button>
      </div>
    </div>
  </div>`;
}

function renderReward(run) {
  const r = run.reward;
  const choices = r.choices.map((entry, i) => cardHtml(entry, {
    action: r.taken ? '' : 'take-reward', idx: i, disabled: r.taken,
  })).join('');
  const relic = r.relic ? `<div class="relic-banner">
      <strong>Relic elite: ✦ ${RELICS[r.relic].name}</strong> — ${RELICS[r.relic].desc}
      <button type="button" class="btn small" data-action="claim-relic">Ambil Relic</button>
    </div>` : '';
  return `<div class="screen">
    ${topbar(run)}
    <div class="panel center-panel">
      <h2>Menang! ◉ +${r.gold} koin</h2>
      ${relic}
      <p>${r.taken ? 'Kartu sudah masuk deck-mu. Lanjutkan pendakian.' : 'Pilih 1 kartu untuk deck-mu:'}</p>
      <div class="card-row">${choices}</div>
      <div class="panel-actions">
        ${r.taken ? '<button type="button" class="btn big" data-action="to-map">Lanjut ke Peta</button>'
          : '<button type="button" class="btn ghost" data-action="skip-reward">Lewati Kartu</button>'}
      </div>
    </div>
  </div>`;
}

function renderShop(run) {
  const s = run.shop;
  const cards = s.cards.map((item, i) => cardHtml({ id: item.id, up: false }, {
    action: 'buy-card', idx: i, price: item.price, sold: item.sold,
    disabled: item.sold || run.gold < item.price,
  })).join('');
  return `<div class="screen">
    ${topbar(run)}
    <div class="panel center-panel">
      <h2>Pasar Lereng Kawah</h2>
      <p>“Kartu bagus untuk pendaki berani, Nak. Koinmu: <strong>◉ ${run.gold}</strong>.”</p>
      <div class="card-row">${cards}</div>
      <div class="panel-actions">
        <button type="button" class="btn" data-action="buy-heal" ${run.gold < s.healPrice || run.hp >= run.maxHp ? 'disabled' : ''}>Jamu Sembuh +15 HP (◉ ${s.healPrice})</button>
        <button type="button" class="btn" data-action="open-remove" ${run.gold < s.removePrice || run.deck.length <= 5 ? 'disabled' : ''}>Buang 1 Kartu dari Deck (◉ ${s.removePrice})</button>
        <button type="button" class="btn big" data-action="to-map">Pergi ke Peta</button>
      </div>
    </div>
  </div>`;
}

function renderWarung(run) {
  const healAmt = Math.ceil(run.maxHp * 0.3);
  return `<div class="screen">
    ${topbar(run)}
    <div class="panel center-panel">
      <h2>Warung Senja</h2>
      <p>Uap jamu mengepul dari tungku. Pemilik warung tersenyum: “Istirahat dulu, Nak. Pilih satu:”</p>
      <div class="choice-row">
        <button type="button" class="choice-card" data-action="rest-heal">
          <span class="choice-icon">♥</span><strong>Sembuh</strong>
          <span>Pulihkan ${healAmt} HP (30% HP maksimum).</span>
        </button>
        <button type="button" class="choice-card" data-action="open-upgrade">
          <span class="choice-icon">✦</span><strong>Tingkatkan Kartu</strong>
          <span>Satu kartu di deck menjadi versi + yang lebih kuat.</span>
        </button>
      </div>
    </div>
  </div>`;
}

function renderEvent(run) {
  const ev = run.event;
  const body = ev.done === null
    ? `<div class="choice-row">${ev.choices.map((ch, i) => `<button type="button" class="choice-card" data-action="event-choice" data-idx="${i}"><span>${ch.label}</span></button>`).join('')}</div>`
    : `<p class="event-result">${ev.done}</p><div class="panel-actions"><button type="button" class="btn big" data-action="to-map">Lanjut ke Peta</button></div>`;
  return `<div class="screen">
    ${topbar(run)}
    <div class="panel center-panel">
      <h2>${ev.title}</h2>
      <p>${ev.text}</p>
      ${body}
    </div>
  </div>`;
}

function renderEnd(run) {
  const win = run.over && run.over.win;
  const node = run.currentId === null ? null : nodeById(run.map, run.currentId);
  const row = node ? node.row + 1 : 0;
  return `<div class="screen">
    <div class="backdrop">${backdropSvg()}</div>
    <div class="panel center-panel end-panel">
      <h2>${win ? '🌼 Bunga Edelweiss Kawah!' : 'Pendakian Berakhir'}</h2>
      <p>${win
        ? 'Naga Kawah tumbang dan bunga edelweiss mekar di tanganmu saat senja terakhir. Jamu Sari akan jadi legenda di pasar bawah.'
        : `Kamu tumbang di baris ${row}. Kawah tidak ke mana-mana — coba lagi dengan seed baru, deck yang lebih ramping, dan jalan yang berbeda.`}</p>
      <ul class="stats end-stats">
        <li><span>Skor akhir</span><strong>${run.over.score}</strong></li>
        <li><span>HP tersisa</span><strong>${run.hp}/${run.maxHp}</strong></li>
        <li><span>Koin</span><strong>◉ ${run.gold}</strong></li>
        <li><span>Ukuran deck</span><strong>${run.deck.length} kartu</strong></li>
        <li><span>Pertarungan menang</span><strong>${run.battlesWon}</strong></li>
        <li><span>Baris tercapai</span><strong>${row} dari 9</strong></li>
        <li><span>Total giliran</span><strong>${run.turnsTotal}</strong></li>
        <li><span>Seed</span><strong>${run.seed}</strong></li>
      </ul>
      <div class="panel-actions">
        <button type="button" class="btn big" data-action="start-run">Pendakian Baru</button>
        <button type="button" class="btn ghost" data-action="open-deck">Lihat Deck Terakhir</button>
      </div>
    </div>
  </div>`;
}

function deckGrid(entries, action) {
  const groups = new Map();
  entries.forEach((entry, i) => {
    const key = `${entry.id}|${entry.up ? 1 : 0}`;
    if (!groups.has(key)) groups.set(key, { entry, count: 0, firstIdx: i });
    groups.get(key).count += 1;
  });
  return [...groups.values()].map(({ entry, count, firstIdx }) => `<div class="deck-cell">
    ${cardHtml(entry, { mini: true, action: action || '', idx: firstIdx })}
    <span class="deck-count">×${count}</span>
  </div>`).join('');
}

function overlayHtml(run, ui) {
  if (!ui.overlay) return '';
  let title = '';
  let body = '';
  if (ui.overlay === 'deck') {
    title = `Deck-mu (${run.deck.length} kartu)`;
    body = `<div class="deck-grid">${deckGrid(run.deck)}</div>`;
  } else if (ui.overlay === 'draw' && run.combat) {
    title = `Tumpukan Tarik (${run.combat.drawPile.length} kartu)`;
    body = `<div class="deck-grid">${deckGrid(run.combat.drawPile)}</div><p class="hint">Urutan tarik berikutnya tidak ditampilkan — seperti pendaki sungguhan, kamu tidak tahu kartu apa yang datang.</p>`;
  } else if (ui.overlay === 'discard' && run.combat) {
    title = `Tumpukan Buangan (${run.combat.discard.length} kartu)`;
    body = `<div class="deck-grid">${deckGrid(run.combat.discard)}</div>`;
  } else if (ui.overlay === 'map') {
    title = 'Peta Pendakian Kawah';
    body = mapSvg(run, false);
  } else if (ui.overlay === 'picker') {
    const kind = run.picker && run.picker.kind;
    title = kind === 'upgrade' ? 'Pilih kartu untuk ditingkatkan' : 'Pilih kartu untuk dibuang dari deck';
    const entries = run.deck.map((entry, i) => ({ entry, i })).filter(({ entry }) => kind !== 'upgrade' || !entry.up);
    body = `<div class="deck-grid">${entries.map(({ entry, i }) => `<div class="deck-cell">${cardHtml(entry, { mini: true, action: 'pick-card', idx: i })}</div>`).join('')}</div>`;
  } else if (ui.overlay === 'help') {
    title = 'Cara Main';
    body = `<div class="help-text">
      <p><strong>Tujuan:</strong> daki 8 baris ruangan di peta kawah, bangun deck-mu dari hadiah pertarungan, lalu kalahkan Naga Kawah di puncak. HP habis = pendakian berakhir.</p>
      <p><strong>Pertarungan:</strong> tiap giliran kamu dapat 3 Energi dan menarik 5 kartu. Kartu serangan perlu target: klik kartu, lalu klik musuh. Sisa kartu di tangan dibuang di akhir giliran; tumpukan buangan dikocok ulang saat tumpukan tarik habis.</p>
      <p><strong>Intent musuh:</strong> gelembung di atas kepala musuh menunjukkan gerakannya berikutnya — ⚔ menyerang, 🛡 blok, ☠ racun, ↑ menguat, ↓ membuatmu rapuh. Rencanakan blokmu dari situ.</p>
      <p><strong>Status:</strong> Blok menyerap serangan sebelum HP. Rapuh: serangan yang masuk +50%. Racun: luka tiap awal giliran, berkurang 1. Kuat: +serangan di setiap pukulan.</p>
      <p><strong>Ruangan:</strong> ⚔ bertarung (hadiah kartu + koin) · ♜ elite (relic) · ◉ pasar (beli/sembuh/buang kartu) · ♥ warung (sembuh 30% atau tingkatkan kartu) · ? peristiwa · ☠ Naga Kawah mengakhiri pendakian.</p>
      <p><strong>Kontrol:</strong> klik kartu lalu musuh, atau keyboard 1–5 memilih kartu, ←/→ memilih musuh, Enter memainkan, E akhiri giliran, D lihat deck, M lihat peta, Esc tutup/batal.</p>
    </div>`;
  }
  return `<div class="overlay" data-action="close-overlay">
    <div class="overlay-panel">
      <div class="overlay-head"><h3>${title}</h3><button type="button" class="btn ghost" data-action="close-overlay">Tutup (Esc)</button></div>
      ${body}
    </div>
  </div>`;
}

export function render(run, ui) {
  let html = '';
  if (run.screen === 'title') html = renderTitle(run, ui);
  else if (run.screen === 'map') html = renderMap(run);
  else if (run.screen === 'combat') html = renderCombat(run);
  else if (run.screen === 'reward') html = renderReward(run);
  else if (run.screen === 'pasar') html = renderShop(run);
  else if (run.screen === 'warung') html = renderWarung(run);
  else if (run.screen === 'event') html = renderEvent(run);
  else if (run.screen === 'end') html = renderEnd(run);
  return html + overlayHtml(run, ui);
}

export function statusText(run) {
  if (run.screen === 'combat' && run.combat) {
    const foes = livingEnemies(run).map((e) => `${e.name} HP ${e.hp}, niat ${intentText(e.intent, e)}`).join('; ');
    return `Giliran ${run.combat.turn}. HP kamu ${run.hp}. Energi ${run.combat.energy}. Musuh: ${foes}.`;
  }
  if (run.screen === 'map') return `Peta pendakian. HP ${run.hp}, koin ${run.gold}, deck ${run.deck.length} kartu. Pilih ruangan berikutnya.`;
  if (run.screen === 'end') return run.over.win ? `Menang. Skor ${run.over.score}.` : `Kalah. Skor ${run.over.score}.`;
  return `Jamu Senja. HP ${run.hp}, koin ${run.gold}.`;
}
