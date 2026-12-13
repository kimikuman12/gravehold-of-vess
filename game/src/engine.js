// Battle engine: grid, movement BFS, ranges, initiative turn order, graves.
import { TERRAINS, seededRandom, unitForm } from "./data.js";
export function makeGrid(map) {
  const rnd = seededRandom(map.seed), grid = [];
  for (let y = 0; y < map.height; y++) {
    const row = [];
    for (let x = 0; x < map.width; x++) {
      const r = rnd();
      let t = 0;
      if (r < 0.14) t = 1; else if (r < 0.22) t = 2; else if (r < 0.28) t = 3;
      else if (r < 0.34) t = 4; else if (r < 0.40) t = 5; else if (r < 0.44) t = 6;
      else if (r < 0.52) t = 7; else if (r < 0.56) t = 8; else if (r < 0.59) t = 10;
      if (x < 2 || x > map.width - 3) t = x === 0 || x === map.width - 1 ? 7 : 0;
      row.push({ x, y, terrain: t, grave: t === 6 ? "old" : null });
    }
    grid.push(row);
  }
  grid[Math.floor(map.height / 2)][map.width - 1].terrain = 12; // the gate
  grid[Math.floor(map.height / 2)][0].terrain = 13; // the lantern
  return grid;
}
let nextId = 1;
export function makeUnit(faction, cls, side, x, y, level = 1) {
  const f = unitForm(faction, cls);
  const hp = f.hp + (level - 1) * 3;
  return { id: nextId++, ...f, factionIdx: faction, clsIdx: cls, side, x, y,
    maxHp: hp, hp, level, acted: false, moved: false, cooldown: 0, status: [] };
}
export function deployBattle(map, mode) {
  const grid = makeGrid(map), units = [];
  const playerClasses = [0, 1, 2, 3, 4, 7, 10, 11];
  playerClasses.forEach((c, i) => units.push(makeUnit(0, c, "player", i % 2, 1 + i % 7, 1 + Math.floor(map.index / 20))));
  const enemyClasses = [0, 1, 2, 5, 6, 8, 9, 10, 3, 4, 11, 7, 0, 2];
  for (let i = 0; i < map.enemyCount; i++)
    units.push(makeUnit(map.enemyFaction, enemyClasses[i % enemyClasses.length], "enemy",
      map.width - 1 - (i % 2), 1 + (i % 7), 1 + Math.floor(map.index / 25)));
  if (map.boss) {
    const boss = makeUnit(map.enemyFaction, 5, "enemy", map.width - 2, 4, 6);
    boss.cls = map.boss; boss.glyph = "★"; boss.maxHp = boss.hp = 90 + map.index; boss.atk += 5;
    units.push(boss);
  }
  return { map, mode, grid, units, turn: 1, phase: "player", log: [`${map.name} — graves empower the living.`],
    selected: null, reachable: new Map(), targets: [], gravesRaised: 0, winner: null };
}
export function unitAt(state, x, y) { return state.units.find(u => u.hp > 0 && u.x === x && u.y === y); }
export function reachableTiles(state, unit) {
  const seen = new Map(), queue = [{ x: unit.x, y: unit.y, cost: 0 }];
  seen.set(unit.x + "," + unit.y, 0);
  while (queue.length) {
    const cur = queue.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = cur.x + dx, y = cur.y + dy;
      if (x < 0 || y < 0 || x >= state.map.width || y >= state.map.height) continue;
      const occ = unitAt(state, x, y);
      if (occ && occ.side !== unit.side) continue;
      const cost = cur.cost + TERRAINS[state.grid[y][x].terrain][1];
      if (cost > unit.move) continue;
      const key = x + "," + y;
      if (seen.has(key) && seen.get(key) <= cost) continue;
      seen.set(key, cost); queue.push({ x, y, cost });
    }
  }
  for (const key of [...seen.keys()]) {
    const [x, y] = key.split(",").map(Number), occ = unitAt(state, x, y);
    if (occ && occ !== unit) seen.delete(key);
  }
  return seen;
}
export function attackTargets(state, unit) {
  return state.units.filter(u => u.hp > 0 && u.side !== unit.side &&
    Math.abs(u.x - unit.x) + Math.abs(u.y - unit.y) <= unit.range &&
    Math.abs(u.x - unit.x) + Math.abs(u.y - unit.y) >= (unit.range > 1 ? 2 : 1));
}
export function graveBonus(state, unit) {
  let bonus = 0;
  for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const x = unit.x + dx, y = unit.y + dy;
    if (x < 0 || y < 0 || x >= state.map.width || y >= state.map.height) continue;
    const g = state.grid[y][x].grave;
    if (g === unit.side) bonus += dx === 0 && dy === 0 ? 3 : 1;
  }
  return bonus;
}
export function damagePreview(state, attacker, defender) {
  const terrainDef = TERRAINS[state.grid[defender.y][defender.x].terrain][2];
  const base = attacker.atk + graveBonus(state, attacker) - defender.def - terrainDef;
  return Math.max(1, base);
}
export function applyAttack(state, attacker, defender) {
  const dmg = damagePreview(state, attacker, defender);
  defender.hp -= dmg;
  state.log.unshift(`${attacker.cls} hits ${defender.cls} for ${dmg}${graveBonus(state, attacker) ? " (grave-empowered)" : ""}.`);
  if (defender.hp <= 0) killUnit(state, defender);
  else if (defender.cls === "Duelist" && Math.abs(defender.x - attacker.x) + Math.abs(defender.y - attacker.y) === 1) {
    attacker.hp -= 4; state.log.unshift(`Riposte! ${attacker.cls} takes 4.`);
    if (attacker.hp <= 0) killUnit(state, attacker);
  }
  attacker.acted = true;
  checkWinner(state);
  return dmg;
}
export function killUnit(state, unit) {
  unit.hp = 0;
  const tile = state.grid[unit.y][unit.x];
  tile.terrain = 6; tile.grave = unit.side; // the fallen become grave-terrain
  state.log.unshift(`${unit.cls} falls — a ${unit.side} grave now holds this ground.`);
}
export function useAbility(state, unit) {
  if (unit.cooldown > 0 || unit.acted) return false;
  if (unit.ability === "Raise Grave") {
    let best = null;
    for (const row of state.grid) for (const t of row)
      if (t.grave === unit.side && !unitAt(state, t.x, t.y) &&
          Math.abs(t.x - unit.x) + Math.abs(t.y - unit.y) <= 3) best = t;
    if (!best) { state.log.unshift("No friendly grave in reach to raise."); return false; }
    const risen = makeUnit(unit.factionIdx, 7, unit.side, best.x, best.y, unit.level);
    risen.cls = "Risen " + risen.cls; risen.acted = true;
    state.units.push(risen); best.grave = null; best.terrain = 0; state.gravesRaised++;
    state.log.unshift(`${unit.cls} raises a grave — ${risen.cls} returns to the fight!`);
  } else if (unit.ability === "Dirge" || unit.ability === "Toll") {
    for (const e of state.units.filter(u => u.hp > 0 && u.side !== unit.side &&
        Math.abs(u.x - unit.x) + Math.abs(u.y - unit.y) <= 3)) {
      e.hp -= 3; if (e.hp <= 0) killUnit(state, e);
    }
    state.log.unshift(`${unit.cls} uses ${unit.ability} — the bells toll for 3.`);
  } else if (unit.ability === "Bulwark" || unit.ability === "Reveal") {
    for (const a of state.units.filter(u => u.hp > 0 && u.side === unit.side &&
        Math.abs(u.x - unit.x) + Math.abs(u.y - unit.y) <= 2))
      a.hp = Math.min(a.maxHp, a.hp + 6);
    state.log.unshift(`${unit.cls} uses ${unit.ability} — allies mend 6.`);
  } else {
    const targets = attackTargets(state, unit);
    if (!targets.length) { state.log.unshift("No target in range for " + unit.ability + "."); return false; }
    targets[0].hp -= 6; state.log.unshift(`${unit.cls} uses ${unit.ability} for 6.`);
    if (targets[0].hp <= 0) killUnit(state, targets[0]);
  }
  unit.acted = true; unit.cooldown = 3; checkWinner(state);
  return true;
}
export function turnOrder(state) {
  return state.units.filter(u => u.hp > 0).sort((a, b) => b.spd - a.spd || a.id - b.id);
}
export function endPlayerTurn(state) {
  state.phase = "enemy";
  for (const u of state.units) if (u.cooldown > 0) u.cooldown--;
}
export function startPlayerTurn(state) {
  state.turn++; state.phase = "player";
  for (const u of state.units) { u.acted = false; u.moved = false; }
  state.log.unshift(`— Turn ${state.turn}: the graves hum. —`);
}
export function checkWinner(state) {
  const p = state.units.some(u => u.hp > 0 && u.side === "player");
  const e = state.units.some(u => u.hp > 0 && u.side === "enemy");
  if (!e) state.winner = "player";
  if (!p) state.winner = "enemy";
  return state.winner;
}
export function graveCount(state) {
  return state.grid.flat().filter(t => t.grave).length;
}
export function battleSummary(state) {
  return { turn: state.turn, graves: state.grid.flat().filter(t => t.grave).length,
    raised: state.gravesRaised, alive: state.units.filter(u => u.hp > 0).length, winner: state.winner };
}
