// Jamu Senja bootstrap: parse the seed, build a run, render, and wire
// mouse and keyboard to the rules in game.js. In shot mode (?shot=…) the
// scene is staged by shots.js and input is ignored, so screenshots are
// stable frames of real play.

import { newRun, enterNode, playCard, endTurn, takeRewardCard, skipRewardCard, claimRelic, buyCard, buyHeal, buyRemove, restHeal, restUpgrade, chooseEvent, goToMap, canPlay, livingEnemies } from './game.js';
import { eff } from './cards.js';
import { render, statusText } from './render.js';
import { stageShot } from './shots.js';
import { seedFromText } from './random.js';
import { sfx } from './audio.js';

const app = document.getElementById('app');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seedParam = params.get('seed');
const seed = seedParam !== null ? seedFromText(seedParam) : (Math.floor(Math.random() * 1e9) >>> 0);

const ui = { overlay: null, best: 0 };
try { ui.best = Number(localStorage.getItem('jamu-senja-best') || 0) || 0; } catch { ui.best = 0; }

let run = newRun(seed);
if (shot) {
  stageShot(shot, run);
} else {
  run.screen = 'title';
}

function draw() {
  app.innerHTML = render(run, ui);
  status.textContent = statusText(run);
  if (run.screen === 'end' && run.over && !shot) {
    try {
      if (run.over.score > ui.best) {
        ui.best = run.over.score;
        localStorage.setItem('jamu-senja-best', String(ui.best));
      }
    } catch { /* storage unavailable: the run still ends fine */ }
  }
}

function flash(enemy) {
  run.fx = { enemy };
  draw();
  setTimeout(() => { run.fx = null; draw(); }, 450);
}

function playFromHand(idx) {
  const c = run.combat;
  if (!c || !canPlay(run, idx)) return;
  const card = eff(c.hand[idx]);
  if (card.target === 'enemy' && livingEnemies(run).length > 1) {
    c.selected = idx;
    c.targetIdx = 0;
    draw();
    return;
  }
  const target = card.target === 'enemy' ? 0 : 0;
  const foe = livingEnemies(run)[target];
  playCard(run, idx, target);
  sfx.play();
  if (card.dmg || card.aoe) { sfx.hit(); if (foe) flash(foe); else draw(); }
  else if (card.block) { sfx.block(); draw(); }
  else draw();
  if (run.screen === 'reward') sfx.coin();
  if (run.screen === 'end') (run.over.win ? sfx.win : sfx.lose)();
}

function confirmTarget(idx) {
  const c = run.combat;
  if (!c || c.selected === null) return;
  const card = eff(c.hand[c.selected]);
  const foe = livingEnemies(run)[idx];
  playCard(run, c.selected, idx);
  sfx.play();
  if (card.dmg || card.aoe) { sfx.hit(); if (foe) flash(foe); else draw(); }
  else draw();
  if (run.screen === 'reward') sfx.coin();
  if (run.screen === 'end') (run.over.win ? sfx.win : sfx.lose)();
}

const actions = {
  'start-run': () => {
    run = newRun((Math.floor(Math.random() * 1e9) >>> 0));
    run.screen = 'map';
    ui.overlay = null;
    sfx.turn();
    draw();
  },
  'enter-node': (el) => { enterNode(run, Number(el.dataset.idx)); sfx.turn(); draw(); },
  card: (el) => playFromHand(Number(el.dataset.idx)),
  'target-enemy': (el) => confirmTarget(Number(el.dataset.idx)),
  'end-turn': () => {
    const hpBefore = run.hp;
    endTurn(run);
    if (run.hp < hpBefore) sfx.hurt(); else sfx.turn();
    if (run.screen === 'end') sfx.lose();
    draw();
  },
  'take-reward': (el) => { takeRewardCard(run, Number(el.dataset.idx)); sfx.coin(); draw(); },
  'skip-reward': () => { skipRewardCard(run); draw(); },
  'claim-relic': () => { claimRelic(run); sfx.coin(); draw(); },
  'to-map': () => { goToMap(run); draw(); },
  'buy-card': (el) => { if (buyCard(run, Number(el.dataset.idx))) sfx.coin(); draw(); },
  'buy-heal': () => { if (buyHeal(run)) sfx.coin(); draw(); },
  'open-remove': () => { run.picker = { kind: 'remove' }; ui.overlay = 'picker'; draw(); },
  'open-upgrade': () => { run.picker = { kind: 'upgrade' }; ui.overlay = 'picker'; draw(); },
  'pick-card': (el) => {
    const idx = Number(el.dataset.idx);
    if (run.picker && run.picker.kind === 'upgrade') { restUpgrade(run, idx); sfx.coin(); }
    else if (run.picker && run.picker.kind === 'remove') { buyRemove(run, idx); sfx.coin(); }
    ui.overlay = null;
    draw();
  },
  'rest-heal': () => { restHeal(run); sfx.coin(); draw(); },
  'event-choice': (el) => { chooseEvent(run, Number(el.dataset.idx)); draw(); },
  'open-deck': () => { ui.overlay = 'deck'; draw(); },
  'open-draw': () => { ui.overlay = 'draw'; draw(); },
  'open-discard': () => { ui.overlay = 'discard'; draw(); },
  'open-map': () => { ui.overlay = 'map'; draw(); },
  'open-help': () => { ui.overlay = 'help'; draw(); },
  'close-overlay': (el, ev) => {
    if (el.classList.contains('overlay') && ev.target !== el) return;
    ui.overlay = null;
    run.picker = null;
    draw();
  },
};

if (!shot) {
  app.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-action]');
    if (!el || el.disabled) return;
    const fn = actions[el.dataset.action];
    if (fn) fn(el, ev);
  });

  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      if (ui.overlay) { ui.overlay = null; run.picker = null; draw(); }
      else if (run.combat && run.combat.selected !== null) { run.combat.selected = null; draw(); }
      return;
    }
    if (ui.overlay) return;
    const c = run.combat;
    if (run.screen === 'combat' && c) {
      if (c.selected !== null) {
        const foes = livingEnemies(run);
        if (ev.key === 'ArrowRight') { c.targetIdx = (c.targetIdx + 1) % foes.length; draw(); return; }
        if (ev.key === 'ArrowLeft') { c.targetIdx = (c.targetIdx + foes.length - 1) % foes.length; draw(); return; }
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); confirmTarget(c.targetIdx); return; }
      }
      const n = Number(ev.key);
      if (n >= 1 && n <= 9 && c.hand[n - 1]) { playFromHand(n - 1); return; }
      if (ev.key === 'e' || ev.key === 'E') { actions['end-turn'](); return; }
      if (ev.key === 'm' || ev.key === 'M') { ui.overlay = 'map'; draw(); return; }
    }
    if (ev.key === 'd' || ev.key === 'D') { ui.overlay = 'deck'; draw(); }
    if (ev.key === 'h' || ev.key === 'H') { ui.overlay = 'help'; draw(); }
  });
}

draw();
