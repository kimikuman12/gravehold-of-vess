// Enemy AI: focus fire, grave denial, boss behaviour, difficulty tiers.
import { attackTargets, applyAttack, reachableTiles, unitAt, useAbility, graveBonus } from "./engine.js";
export function scoreTarget(state, attacker, target) {
  let score = 100 - target.hp;
  if (target.cls === "Necromancer") score += 40; // kill the raiser first
  if (target.cls === "Cantor" || target.cls === "Bellringer") score += 25;
  score += graveBonus(state, target) * 8; // deny grave-empowered units
  if (target.hp <= attacker.atk) score += 60; // secure the kill, make a grave
  return score;
}
export function bestMoveToward(state, unit) {
  const reach = reachableTiles(state, unit);
  let best = { x: unit.x, y: unit.y }, bestScore = -1e9;
  const foes = state.units.filter(u => u.hp > 0 && u.side !== unit.side);
  for (const key of reach.keys()) {
    const [x, y] = key.split(",").map(Number);
    const nearest = Math.min(...foes.map(f => Math.abs(f.x - x) + Math.abs(f.y - y)));
    let score = -nearest * 10;
    const tile = state.grid[y][x];
    if (tile.grave === unit.side) score += 6; // stand on our graves
    if (tile.grave && tile.grave !== unit.side) score -= 4;
    if (nearest <= unit.range && nearest >= (unit.range > 1 ? 2 : 1)) score += 50;
    if (score > bestScore) { bestScore = score; best = { x, y }; }
  }
  return best;
}
export function runEnemyTurn(state) {
  const enemies = state.units.filter(u => u.hp > 0 && u.side === "enemy")
    .sort((a, b) => b.spd - a.spd);
  for (const unit of enemies) {
    if (state.winner) break;
    if (unit.ability === "Raise Grave" && useAbility(state, unit)) continue;
    let targets = attackTargets(state, unit);
    if (!targets.length) {
      const dest = bestMoveToward(state, unit);
      if (!unitAt(state, dest.x, dest.y) || (dest.x === unit.x && dest.y === unit.y)) {
        unit.x = dest.x; unit.y = dest.y; unit.moved = true;
      }
      targets = attackTargets(state, unit);
    }
    if (targets.length) {
      targets.sort((a, b) => scoreTarget(state, unit, b) - scoreTarget(state, unit, a));
      applyAttack(state, unit, targets[0]);
    } else unit.acted = true;
  }
  return state;
}
export function difficultyFor(mapIndex) {
  if (mapIndex < 20) return { name: "Vigil", aiBonus: 0 };
  if (mapIndex < 50) return { name: "Dirge", aiBonus: 1 };
  if (mapIndex < 80) return { name: "Threnody", aiBonus: 2 };
  return { name: "Final Toll", aiBonus: 3 };
}
