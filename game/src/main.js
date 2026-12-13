// GRAVEHOLD OF VESS entry: screens, input, progression, 7 modes.
import { MODES, campaignMap } from "./data.js";
import { deployBattle, reachableTiles, attackTargets, applyAttack, unitAt,
  useAbility, endPlayerTurn, startPlayerTurn, checkWinner } from "./engine.js";
import { runEnemyTurn } from "./ai.js";
import { drawTitle, drawCampaignMap, drawRoster, drawBattle, W, H } from "./render.js";
const canvas = document.getElementById("game");
canvas.width = W; canvas.height = H;
const ctx = canvas.getContext("2d");
const progress = JSON.parse(localStorage.getItem("gravehold-vess") ||
  '{"cleared":0,"relics":[],"wins":0}');
let screen = "title", battle = null, mapIndex = progress.cleared % 100;
function save() { localStorage.setItem("gravehold-vess", JSON.stringify(progress)); }
function startBattle(mode, index) {
  mapIndex = index;
  const map = campaignMap(index % 100);
  if (mode === "survival") { map.name = "Hundred Waves — wave " + (1 + index % 100); map.enemyCount = 6 + (index % 9); }
  if (mode === "siege") { map.name = "Siege of Vess — hold the gate"; map.enemyCount = 12; }
  if (mode === "escort") map.name = "Escort the Lantern";
  if (mode === "puzzle") { map.name = "Grave Puzzle " + (1 + index % 60); map.enemyCount = 4; }
  if (mode === "arena") { map.name = "Arena Ladder rung " + (1 + index % 30); map.enemyCount = 8; }
  if (mode === "skirmish") map.seed = (Date.now() % 100000) | 0;
  battle = deployBattle(map, mode);
  screen = "battle";
}
function selectUnit(unit) {
  battle.selected = unit;
  battle.reachable = unit && !unit.moved ? reachableTiles(battle, unit) : new Map();
  battle.targets = unit ? attackTargets(battle, unit) : [];
}
function onBattleClick(px, py) {
  if (!battle || battle.phase !== "player" || battle.winner) return;
  const tile = 62, x = Math.floor((px - 40) / tile), y = Math.floor((py - 92) / tile);
  if (x < 0 || y < 0 || x >= 12 || y >= 9) return;
  const clicked = unitAt(battle, x, y), sel = battle.selected;
  if (sel && clicked && clicked.side === "enemy" && battle.targets.includes(clicked)) {
    applyAttack(battle, sel, clicked); selectUnit(null); afterAction(); return;
  }
  if (sel && battle.reachable.has(x + "," + y) && !clicked) {
    sel.x = x; sel.y = y; sel.moved = true;
    battle.log.unshift(`${sel.cls} moves to ${x},${y}.`);
    selectUnit(sel); return;
  }
  if (clicked && clicked.side === "player" && !clicked.acted) selectUnit(clicked);
}
function afterAction() {
  checkWinner(battle);
  if (battle.winner === "player") {
    progress.wins++;
    if (battle.mode === "campaign" && mapIndex === progress.cleared && progress.cleared < 100)
      progress.cleared++;
    save();
  }
}
function finishTurn() {
  if (!battle || battle.winner) return;
  selectUnit(null); endPlayerTurn(battle);
  runEnemyTurn(battle);
  if (!battle.winner) startPlayerTurn(battle);
  afterAction();
}
canvas.addEventListener("click", (ev) => {
  const r = canvas.getBoundingClientRect();
  const px = (ev.clientX - r.left) * W / r.width, py = (ev.clientY - r.top) * H / r.height;
  if (screen === "battle") return onBattleClick(px, py);
  if (screen === "title") {
    MODES.forEach((m, i) => {
      const x = 90 + (i % 4) * 285, y = 270 + Math.floor(i / 4) * 150;
      if (px >= x && px <= x + 265 && py >= y && py <= y + 125) startBattle(m.id, progress.cleared);
    });
  }
  if (screen === "campaign") {
    const i = Math.floor((py - 110) / 56) * 10 + Math.floor((px - 70) / 118);
    if (i >= 0 && i < 100) startBattle("campaign", i);
  }
});
window.addEventListener("keydown", (ev) => {
  const k = ev.key.toLowerCase();
  if (k === "m") screen = "title";
  else if (k === "c") screen = "campaign";
  else if (k === "r") screen = "roster";
  else if (screen === "title" && k >= "1" && k <= "7") startBattle(MODES[Number(k) - 1].id, progress.cleared);
  else if (screen === "battle" && k === "e") finishTurn();
  else if (screen === "battle" && k === "a" && battle.selected) {
    if (useAbility(battle, battle.selected)) { selectUnit(null); afterAction(); }
  } else if (screen === "battle" && k === "enter" && battle.winner)
    startBattle(battle.mode, mapIndex + 1);
});
function frame() {
  if (screen === "title") drawTitle(ctx, progress);
  else if (screen === "campaign") drawCampaignMap(ctx, progress);
  else if (screen === "roster") drawRoster(ctx);
  else if (battle) drawBattle(ctx, battle);
  requestAnimationFrame(frame);
}
// Screenshot/demo hooks: ?screen=battle|map|roster|boss renders a posed state.
const params = new URLSearchParams(location.search);
const demo = params.get("screen");
if (demo === "map") screen = "campaign";
else if (demo === "roster") screen = "roster";
else if (demo === "battle" || demo === "boss") {
  startBattle("campaign", demo === "boss" ? 99 : 9);
  const necro = battle.units.find(u => u.side === "player" && u.cls === "Necromancer");
  battle.grid[4][5].grave = "player"; battle.grid[4][5].terrain = 6;
  battle.grid[3][6].grave = "enemy"; battle.grid[3][6].terrain = 6;
  battle.log.unshift("Necromancer stands on a friendly grave: +3 ATK.");
  if (necro) { necro.x = 5; necro.y = 4; selectUnit(necro); }
}
frame();
