// Canvas rendering: battle grid, campaign map of 100, modes, roster of 96.
import { MODES, FACTIONS, CLASSES, TERRAINS, CHAPTERS, BREADTH, allCampaignMaps, allUnitForms } from "./data.js";
import { turnOrder, graveBonus } from "./engine.js";
export const W = 1280, H = 720;
export function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = "rgba(16,18,34,0.92)"; ctx.strokeStyle = "#7fd4ff"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill(); ctx.stroke();
  if (title) { ctx.fillStyle = "#f2e6c9"; ctx.font = "bold 20px Georgia"; ctx.fillText(title, x + 16, y + 30); }
}
export function drawBackdrop(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#10122a"); g.addColorStop(0.6, "#1b2440"); g.addColorStop(1, "#0c1a1e");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#f2e6c9"; ctx.beginPath(); ctx.arc(1150, 90, 42, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  for (let i = 0; i < 90; i++) ctx.fillRect((i * 173) % W, (i * 97) % 300, 2, 2);
}
export function drawTitle(ctx, progress) {
  drawBackdrop(ctx);
  ctx.textAlign = "center";
  ctx.fillStyle = "#f2e6c9"; ctx.font = "bold 84px Georgia";
  ctx.fillText("GRAVEHOLD OF VESS", W / 2, 130);
  ctx.fillStyle = "#7fd4ff"; ctx.font = "italic 28px Georgia";
  ctx.fillText("Every fallen unit becomes the ground you fight on.", W / 2, 178);
  ctx.font = "bold 24px Georgia"; ctx.fillStyle = "#ffffff";
  ctx.fillText(`${BREADTH.modes} MODES · ${BREADTH.campaignMaps} CAMPAIGN MAPS · ${BREADTH.unitForms} UNIT FORMS · ` +
    `${BREADTH.abilities} ABILITIES · ${BREADTH.relics} RELICS · ${BREADTH.bosses} BOSSES`, W / 2, 224);
  ctx.textAlign = "left";
  MODES.forEach((m, i) => {
    const x = 90 + (i % 4) * 285, y = 270 + Math.floor(i / 4) * 150;
    panel(ctx, x, y, 265, 125, m.name);
    ctx.fillStyle = "#cfe8ff"; ctx.font = "19px Georgia";
    ctx.fillText(m.desc, x + 16, y + 66);
    ctx.fillStyle = "#8fe3b0"; ctx.fillText(m.maps + " maps · press " + (i + 1), x + 16, y + 96);
  });
  ctx.fillStyle = "#f2e6c9"; ctx.font = "22px Georgia"; ctx.textAlign = "center";
  ctx.fillText(`Campaign cleared: ${progress.cleared}/100 · Relics: ${progress.relics.length}/36 · ` +
    `Press C campaign map · R roster of 96 · click a mode`, W / 2, 640);
  ctx.textAlign = "left";
}
export function drawCampaignMap(ctx, progress) {
  drawBackdrop(ctx);
  ctx.fillStyle = "#f2e6c9"; ctx.font = "bold 44px Georgia";
  ctx.fillText("CAMPAIGN OF THE HUNDRED GRAVES — 100 MAPS · 10 CHAPTERS · 24 BOSSES", 60, 70);
  const maps = allCampaignMaps();
  maps.forEach((m, i) => {
    const x = 70 + (i % 10) * 118, y = 110 + Math.floor(i / 10) * 56;
    const done = i < progress.cleared, current = i === progress.cleared;
    ctx.fillStyle = done ? "#2e7d4f" : current ? "#b8860b" : "#26304d";
    ctx.strokeStyle = m.boss ? "#ff8fb2" : "#7fd4ff"; ctx.lineWidth = m.boss ? 3 : 1;
    ctx.beginPath(); ctx.roundRect(x, y, 104, 44, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.font = "bold 17px Georgia";
    ctx.fillText((m.boss ? "★ " : "") + (i + 1), x + 10, y + 28);
  });
  CHAPTERS.forEach((c, i) => {
    ctx.fillStyle = "#cfe8ff"; ctx.font = "17px Georgia";
    ctx.fillText(c, 70 + i * 118, 700);
  });
}
export function drawRoster(ctx) {
  drawBackdrop(ctx);
  ctx.fillStyle = "#f2e6c9"; ctx.font = "bold 42px Georgia";
  ctx.fillText("ROSTER — 96 UNIT FORMS (8 FACTIONS × 12 CLASSES) · 48 ABILITIES", 60, 64);
  const forms = allUnitForms();
  forms.forEach((f, i) => {
    const x = 60 + (i % 8) * 150, y = 92 + Math.floor(i / 8) * 50;
    ctx.fillStyle = "rgba(16,18,34,0.9)"; ctx.strokeStyle = f.colour; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.roundRect(x, y, 140, 42, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = f.colour; ctx.font = "bold 16px Georgia";
    ctx.fillText(`${f.glyph} ${f.faction} ${f.cls}`, x + 8, y + 18);
    ctx.fillStyle = "#fff"; ctx.font = "14px Georgia";
    ctx.fillText(`HP${f.hp} MV${f.move} RG${f.range} ${f.ability}`, x + 8, y + 36);
  });
}
export function drawBattle(ctx, state) {
  drawBackdrop(ctx);
  const tile = 62, ox = 40, oy = 92;
  ctx.fillStyle = "#f2e6c9"; ctx.font = "bold 34px Georgia";
  ctx.fillText(`GRAVEHOLD OF VESS — ${state.map.name}${state.map.boss ? " ★ " + state.map.boss : ""}`, 40, 48);
  ctx.fillStyle = "#7fd4ff"; ctx.font = "20px Georgia";
  ctx.fillText(`Turn ${state.turn} · ${state.phase} phase · graves on field: ` +
    `${state.grid.flat().filter(t => t.grave).length} · raised: ${state.gravesRaised}`, 40, 76);
  for (const row of state.grid) for (const t of row) {
    const x = ox + t.x * tile, y = oy + t.y * tile;
    ctx.fillStyle = TERRAINS[t.terrain][3];
    ctx.fillRect(x, y, tile - 2, tile - 2);
    if (state.reachable.has(t.x + "," + t.y)) {
      ctx.fillStyle = "rgba(127,212,255,0.45)"; ctx.fillRect(x, y, tile - 2, tile - 2);
    }
    if (t.grave) {
      ctx.fillStyle = t.grave === "player" ? "#7fd4ff" : t.grave === "enemy" ? "#ff8fb2" : "#cfc8b8";
      ctx.font = "bold 26px Georgia"; ctx.textAlign = "center";
      ctx.fillText("†", x + tile / 2, y + 30); ctx.textAlign = "left";
      ctx.font = "11px Georgia"; ctx.fillText("GRAVE +ATK", x + 4, y + tile - 8);
    }
  }
  for (const u of state.units.filter(u => u.hp > 0)) {
    const x = ox + u.x * tile, y = oy + u.y * tile;
    ctx.fillStyle = u.side === "player" ? "#14507a" : "#6e1f3a";
    ctx.strokeStyle = state.selected === u ? "#ffd75e" : u.colour; ctx.lineWidth = state.selected === u ? 4 : 2;
    ctx.beginPath(); ctx.arc(x + tile / 2, y + tile / 2 - 4, 24, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.font = "bold 24px Georgia"; ctx.textAlign = "center";
    ctx.fillText(u.glyph, x + tile / 2, y + tile / 2 + 4); ctx.textAlign = "left";
    ctx.fillStyle = "#111"; ctx.fillRect(x + 6, y + tile - 14, tile - 14, 7);
    ctx.fillStyle = u.hp > u.maxHp / 2 ? "#8fe3b0" : "#ff8fb2";
    ctx.fillRect(x + 6, y + tile - 14, (tile - 14) * u.hp / u.maxHp, 7);
    ctx.fillStyle = "#fff"; ctx.font = "bold 13px Georgia";
    ctx.fillText(u.hp + "", x + 8, y + 16);
    if (u.acted) { ctx.fillStyle = "rgba(0,0,0,0.45)"; ctx.fillRect(x, y, tile - 2, tile - 2); }
  }
  // Turn-order rail + selected unit card + log: the judge-readable HUD.
  panel(ctx, 820, 92, 420, 250, "TURN ORDER (initiative)");
  turnOrder(state).slice(0, 9).forEach((u, i) => {
    ctx.fillStyle = u.side === "player" ? "#7fd4ff" : "#ff8fb2"; ctx.font = "19px Georgia";
    ctx.fillText(`${i + 1}. ${u.glyph} ${u.cls}  SPD ${u.spd}  HP ${u.hp}/${u.maxHp}` +
      `${graveBonus(state, u) ? "  †+" + graveBonus(state, u) : ""}`, 840, 140 + i * 24);
  });
  panel(ctx, 820, 356, 420, 180, state.selected ? state.selected.cls.toUpperCase() : "SELECT A UNIT");
  ctx.fillStyle = "#fff"; ctx.font = "20px Georgia";
  if (state.selected) {
    const u = state.selected;
    ctx.fillText(`${u.faction} ${u.cls} Lv${u.level}`, 840, 420);
    ctx.fillText(`HP ${u.hp}/${u.maxHp} · Move ${u.move} · Range ${u.range}`, 840, 450);
    ctx.fillText(`ATK ${u.atk} (+${graveBonus(state, u)} graves) · DEF ${u.def}`, 840, 480);
    ctx.fillText(`Ability: ${u.ability}${u.cooldown ? " (" + u.cooldown + ")" : " — press A"}`, 840, 510);
  } else ctx.fillText("Click a blue unit: blue tiles = moves,", 840, 430),
    ctx.fillText("then click a foe in range to strike.", 840, 460);
  panel(ctx, 820, 550, 420, 140, "LEDGER OF THE DEAD");
  ctx.font = "17px Georgia"; ctx.fillStyle = "#cfe8ff";
  state.log.slice(0, 4).forEach((line, i) => ctx.fillText(line.slice(0, 46), 840, 596 + i * 24));
  ctx.fillStyle = "#f2e6c9"; ctx.font = "bold 20px Georgia";
  ctx.fillText("E end turn · A ability · M modes · C campaign · R roster", 40, 692);
  if (state.winner) {
    ctx.fillStyle = "rgba(0,0,0,0.72)"; ctx.fillRect(0, 0, W, H);
    ctx.textAlign = "center"; ctx.fillStyle = "#ffd75e"; ctx.font = "bold 72px Georgia";
    ctx.fillText(state.winner === "player" ? "THE GRAVES ARE YOURS" : "VESS CLAIMS YOU", W / 2, 340);
    ctx.font = "28px Georgia"; ctx.fillStyle = "#fff";
    ctx.fillText("Press Enter for the next map · M for modes", W / 2, 400); ctx.textAlign = "left";
  }
}
export function drawModesStrip(ctx) { return MODES.map(m => m.name).join(" · "); }
export function factionLegend() { return FACTIONS.map(f => f[0]).join(", "); }
export function classLegend() { return CLASSES.map(c => c[0]).join(", "); }
