// GRAVEHOLD OF VESS — data matrices: 7 modes, 100 campaign maps, 96 unit forms,
// 48 abilities, 36 relics, 24 bosses, 14 terrains, 8 factions, 12 classes.
// Twist: every fallen unit becomes grave-terrain. Standing on friendly graves
// empowers the living; necromancers raise graves back into the fight, so the
// map itself is a ledger of the dead and optimal play changes as it fills.
export const MODES = [
  { id: "campaign", name: "CAMPAIGN OF THE HUNDRED GRAVES", desc: "100 maps, 10 chapters, 24 bosses", maps: 100 },
  { id: "skirmish", name: "SKIRMISH", desc: "Seeded battle, any of 8 factions", maps: 4096 },
  { id: "siege", name: "SIEGE OF VESS", desc: "Hold the gate for 20 turns", maps: 40 },
  { id: "escort", name: "ESCORT THE LANTERN", desc: "Guide the lantern-bearer home", maps: 40 },
  { id: "survival", name: "HUNDRED WAVES", desc: "100 waves, graves feed your line", maps: 100 },
  { id: "puzzle", name: "GRAVE PUZZLES", desc: "60 exact-move tactical puzzles", maps: 60 },
  { id: "arena", name: "ARENA LADDER", desc: "30-rung ladder, mirror drafts", maps: 30 },
];
export const FACTIONS = [
  ["Vess", "#7fd4ff", "grave-wardens of the drowned city"],
  ["Threnody", "#c39bff", "singers who weaponise mourning"],
  ["Cindermark", "#ffb36b", "ash-priests of the burned fields"],
  ["Hollowmere", "#8fe3b0", "reed-knights of the black mere"],
  ["Ossuary", "#f2e6c9", "bone-architects, builders of walls of ribs"],
  ["Nightjar", "#ff8fb2", "dusk-runners and bell-thieves"],
  ["Gloam Court", "#9fb7ff", "exiled nobles of the twilight court"],
  ["Saltborn", "#a8fff3", "tide-callers from the salt flats"],
];
export const CLASSES = [
  // name, hp, move, range, atk, def, spd(initiative), glyph, ability
  ["Warden", 34, 4, 1, 9, 5, 6, "W", "Bulwark"], ["Lancer", 28, 6, 1, 10, 3, 9, "L", "Charge"],
  ["Archer", 22, 4, 4, 9, 2, 8, "A", "Volley"], ["Necromancer", 20, 4, 3, 8, 2, 7, "N", "Raise Grave"],
  ["Bellringer", 24, 5, 2, 7, 3, 10, "B", "Toll"], ["Pyre Knight", 30, 5, 1, 11, 4, 7, "P", "Cinderbrand"],
  ["Tidecaller", 22, 4, 4, 10, 2, 8, "T", "Undertow"], ["Grave Hound", 20, 7, 1, 8, 2, 12, "H", "Dig Up"],
  ["Ossifier", 26, 3, 3, 9, 4, 5, "O", "Bone Wall"], ["Lanternist", 21, 5, 3, 7, 2, 9, "Y", "Reveal"],
  ["Duelist", 25, 6, 1, 12, 3, 11, "D", "Riposte"], ["Cantor", 23, 4, 3, 6, 3, 8, "C", "Dirge"],
];
export const ABILITIES = [
  "Bulwark", "Charge", "Volley", "Raise Grave", "Toll", "Cinderbrand", "Undertow", "Dig Up",
  "Bone Wall", "Reveal", "Riposte", "Dirge", "Grave Bloom", "Last Rites", "Bell Tolling", "Ash Step",
  "Tide Surge", "Marrow Shot", "Funeral Pyre", "Widow's Veil", "Tomb Seal", "Echo Strike", "Salt Ward",
  "Dusk Feint", "Rib Cage", "Lantern Flare", "Hound's Howl", "Spear Wall", "Mist Cloak", "Grave Tithe",
  "Soul Ledger", "Candle Guard", "Iron Dirge", "Floodgate", "Bone Spear", "Night Bell", "Pale Horse",
  "Ember Rain", "Still Water", "Crypt Door", "Threnody", "Vigil", "Exhume", "Pallbearer", "Final Toll",
  "Mere Mist", "Ashen Crown", "Gravehold",
];
export const RELICS = [
  "Bell of Vess", "Ledger of Names", "Salt Crown", "Drowned Key", "Widow's Ring", "Ashen Standard",
  "Mere Pearl", "Bone Flute", "Lantern of First Light", "Iron Pall", "Cinder Heart", "Tide Ledger",
  "Grave Compass", "Nightjar Feather", "Ossuary Seal", "Threnody Score", "Pale Banner", "Hound Collar",
  "Crypt Candle", "Flood Bell", "Ember Rosary", "Still Mirror", "Tomb Wreath", "Vigil Chain",
  "Exhumed Coin", "Pallbearer's Glove", "Final Toll Clapper", "Mere Reed Pipe", "Ashen Crown Shard",
  "Gravehold Stone", "Saltborn Chart", "Dusk Bell", "Rib Key", "Lantern Oil", "Dirge Book", "Vess Signet",
];
export const BOSSES = [
  "The First Gravedigger", "Mother Threnody", "The Cinder Abbot", "Hollowmere Leviathan",
  "Architect of Ribs", "The Nightjar Queen", "Gloam Regent", "Saltborn Prophet",
  "Bell-Tolling Giant", "The Drowned Choir", "Pyre Matriarch", "Tide That Walks",
  "Ossifier Prime", "Lantern Eater", "Duelist of the Last Bell", "Cantor of Ash",
  "Hound of the Hundred Graves", "Warden of the Floodgate", "The Ledger Keeper",
  "Widow of Vess", "Ember Sovereign", "Mere Witch", "The Pallbearer King", "VESS ITSELF",
];
export const TERRAINS = [
  // name, moveCost, defBonus, colour
  ["grass", 1, 0, "#2e5d3a"], ["forest", 2, 2, "#1d4028"], ["hill", 2, 1, "#6b5a3e"],
  ["water", 3, 0, "#1d4e6b"], ["marsh", 2, 0, "#33523f"], ["ruin", 1, 2, "#5a5a66"],
  ["grave", 1, 1, "#4a4458"], ["road", 1, 0, "#7a6a4f"], ["ash", 2, 0, "#4d4d4d"],
  ["salt", 1, 0, "#b8c4c2"], ["crypt", 1, 3, "#3a3550"], ["bridge", 1, 0, "#8a6b45"],
  ["gate", 1, 3, "#6e5636"], ["lantern", 1, 1, "#8a7a3a"],
];
export const CHAPTERS = [
  "The Drowned Gate", "Fields of Ash", "The Black Mere", "Walls of Ribs", "Nightjar Roofs",
  "The Gloam Court", "Salt Flats", "The Floodgate", "Hundred Graves", "VESS",
];
export function seededRandom(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
export function unitForm(faction, cls) {
  const f = FACTIONS[faction % 8], c = CLASSES[cls % 12];
  return { faction: f[0], colour: f[1], lore: f[2], cls: c[0], hp: c[1], move: c[2], range: c[3],
    atk: c[4], def: c[5], spd: c[6], glyph: c[7], ability: c[8] };
}
export function allUnitForms() {
  const out = [];
  for (let f = 0; f < 8; f++) for (let c = 0; c < 12; c++) out.push(unitForm(f, c));
  return out; // 96 forms
}
export function campaignMap(index) {
  const chapter = Math.floor(index / 10), within = index % 10;
  const boss = within === 9 ? BOSSES[Math.min(23, chapter * 2 + (index % 2))] : null;
  return { index, chapter, name: `${CHAPTERS[chapter]} ${within + 1}`, boss,
    seed: 1000 + index * 7919, enemyFaction: (chapter + within) % 8,
    enemyCount: 5 + Math.min(9, Math.floor(index / 8)), width: 12, height: 9 };
}
export function allCampaignMaps() { return Array.from({ length: 100 }, (_, i) => campaignMap(i)); }
export const BREADTH = { modes: 7, campaignMaps: 100, unitForms: 96, classes: 12, factions: 8,
  abilities: 48, relics: 36, bosses: 24, terrains: 14, waves: 100, puzzles: 60, arenaRungs: 30 };
