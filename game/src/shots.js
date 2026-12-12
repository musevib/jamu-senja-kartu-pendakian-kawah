// The screenshot scenes behind ?shot=title|combat|map|reward. Each scene is
// staged by playing the real rules forward — entering real rooms, playing
// real cards, ending real turns — so every frame is a state a player can
// actually reach, and the same seed always gives the same frame.

import { eff } from './cards.js';
import {
  enterNode, playCard, endTurn, goToMap, takeRewardCard, reachableIds, livingEnemies, canPlay,
} from './game.js';
import { nodeById } from './map.js';

/** Greedy pilot: hit the weakest enemy with the strongest affordable attack,
 *  block when the incoming intent is heavy, heal when hurt. Used to win the
 *  opening fight for the reward scene. */
function autopilotTurn(run) {
  const c = run.combat;
  let guard = 0;
  while (run.screen === 'combat' && guard < 12) {
    guard += 1;
    const foes = livingEnemies(run);
    if (!foes.length) break;
    const incoming = foes.reduce((s, e) => s + (e.intent && e.intent.kind === 'attack' ? (e.intent.dmg + e.kuat) * (e.intent.hits || 1) : 0), 0);
    let played = false;
    // Heal when low.
    if (run.hp <= 22) {
      const i = c.hand.findIndex((e, idx) => eff(e).heal && canPlay(run, idx));
      if (i >= 0) { playCard(run, i, 0); played = true; }
    }
    // Block against a heavy intent.
    if (!played && incoming >= 7 && c.block < incoming) {
      const i = c.hand.findIndex((e, idx) => eff(e).block && canPlay(run, idx));
      if (i >= 0) { playCard(run, i, 0); played = true; }
    }
    // Strongest attack on the weakest enemy.
    if (!played) {
      let best = -1; let bestDmg = -1;
      c.hand.forEach((e, idx) => {
        if (!canPlay(run, idx)) return;
        const card = eff(e);
        const dmg = (card.dmg || 0) * (card.hits || 1) + (card.aoe || 0) * foes.length;
        if (dmg > bestDmg && (card.dmg || card.aoe)) { bestDmg = dmg; best = idx; }
      });
      if (best >= 0) {
        const weakest = foes.reduce((bi, e, i) => (e.hp < foes[bi].hp ? i : bi), 0);
        playCard(run, best, weakest);
        played = true;
      }
    }
    // Any other free value: draw, energy, buffs.
    if (!played) {
      const i = c.hand.findIndex((e, idx) => canPlay(run, idx) && (eff(e).draw || eff(e).energy || eff(e).kuat || eff(e).rapuh || eff(e).powerId));
      if (i >= 0) { playCard(run, i, 0); played = true; }
    }
    if (!played) break;
  }
  if (run.screen === 'combat') endTurn(run);
}

function winCurrentFight(run) {
  let guard = 0;
  while (run.screen === 'combat' && guard < 40) {
    guard += 1;
    autopilotTurn(run);
  }
}

function resolveRoom(run) {
  // Finish whatever room the run is standing in, back to the map.
  if (run.screen === 'combat') {
    winCurrentFight(run);
    if (run.screen === 'reward') { takeRewardCard(run, 0); goToMap(run); }
  } else if (run.screen === 'warung') {
    run.hp = Math.min(run.maxHp, run.hp + Math.ceil(run.maxHp * 0.3));
    goToMap(run);
  } else if (run.screen === 'pasar' || run.screen === 'event') {
    goToMap(run);
  }
}

function walkToRow(run, targetRow) {
  // Walk upward, winning fights, until standing on the map at targetRow.
  let guard = 0;
  while (guard < 40) {
    guard += 1;
    const current = run.currentId === null ? null : nodeById(run.map, run.currentId);
    if (run.screen === 'map' && current && current.row >= targetRow) return current;
    if (run.screen === 'end') return current;
    if (run.screen === 'map' || run.screen === 'title') {
      const reach = reachableIds(run);
      const battle = reach.find((id) => nodeById(run.map, id).type === 'battle');
      enterNode(run, battle ?? reach[0]);
    }
    resolveRoom(run);
  }
  return run.currentId === null ? null : nodeById(run.map, run.currentId);
}

export function stageShot(name, run) {
  if (name === 'combat') {
    // A real mid-climb fight: walk to row 1 on the map, enter a battle
    // room above it, and play into the second turn so the frame shows a
    // damaged enemy, a fresh hand, the energy orb, both piles and intents.
    walkToRow(run, 1);
    let guard = 0;
    while (run.screen !== 'combat' && guard < 12) {
      guard += 1;
      const reach = reachableIds(run);
      const battleId = reach.find((id) => nodeById(run.map, id).type === 'battle');
      enterNode(run, battleId ?? reach[0]);
      if (run.screen !== 'combat') resolveRoom(run);
    }
    if (run.screen === 'combat') {
      autopilotTurn(run); // turn 1 played and ended
      if (run.screen === 'combat') {
        // Turn 2: land one solid attack, keep the rest of the hand in view.
        const c = run.combat;
        let best = -1; let bestDmg = -1;
        c.hand.forEach((e, idx) => {
          if (!canPlay(run, idx)) return;
          const card = eff(e);
          const dmg = (card.dmg || 0) * (card.hits || 1) + (card.aoe || 0);
          if ((card.dmg || card.aoe) && dmg > bestDmg) { bestDmg = dmg; best = idx; }
        });
        if (best >= 0) playCard(run, best, 0);
        else {
          const bi = c.hand.findIndex((e, idx) => eff(e).block && canPlay(run, idx));
          if (bi >= 0) playCard(run, bi, 0);
        }
      }
    }
    return;
  }
  if (name === 'map') {
    walkToRow(run, 2);
    return;
  }
  if (name === 'reward') {
    enterNode(run, reachableIds(run)[0]);
    winCurrentFight(run);
    return;
  }
  // title (default): the fresh title screen.
  run.screen = 'title';
}
