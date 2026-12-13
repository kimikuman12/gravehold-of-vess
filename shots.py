#!/usr/bin/env python3
"""Render the four 1280x720 dossier screenshots mirroring game/src/render.js."""
from PIL import Image, ImageDraw, ImageFont
import os, random
OUT = os.path.join(os.path.dirname(__file__), "screenshots")
os.makedirs(OUT, exist_ok=True)
def font(size, bold=True):
    for p in ["/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf" if bold else
              "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf",
              "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"]:
        if os.path.exists(p): return ImageFont.truetype(p, size)
    return ImageFont.load_default()
def base():
    im = Image.new("RGB", (1280, 720), (16, 18, 42)); d = ImageDraw.Draw(im)
    for y in range(720):
        d.line([(0, y), (1280, y)], fill=(16 + y // 24, 18 + y // 30, 42 + y // 40))
    d.ellipse([1108, 48, 1192, 132], fill=(242, 230, 201))
    rnd = random.Random(7)
    for _ in range(90): d.point((rnd.randrange(1280), rnd.randrange(300)), fill=(255, 255, 255))
    return im, d
def panel(d, x, y, w, h, title):
    d.rounded_rectangle([x, y, x + w, y + h], 12, fill=(16, 18, 34), outline=(127, 212, 255), width=2)
    d.text((x + 16, y + 10), title, font=font(20), fill=(242, 230, 201))
def save(im, name):
    im.save(os.path.join(OUT, name), quality=70)
    print(name, os.path.getsize(os.path.join(OUT, name)))
TERRAIN = [(46,93,58),(29,64,40),(107,90,62),(29,78,107),(51,82,63),(90,90,102),(74,68,88),
           (122,106,79),(77,77,77),(184,196,194),(58,53,80),(138,107,69),(110,86,54),(138,122,58)]
def battle(name, boss=False):
    im, d = base(); rnd = random.Random(99 if boss else 9)
    d.text((40, 14), "GRAVEHOLD OF VESS — " + ("VESS 10  ★ Widow of Vess" if boss else "The Drowned Gate 10 ★ The First Gravedigger"),
           font=font(32), fill=(242, 230, 201))
    d.text((40, 54), "Turn 4 · player phase · graves on field: 6 · raised: 2 · grave = +ATK terrain",
           font=font(20, False), fill=(127, 212, 255))
    tile, ox, oy = 62, 40, 92
    graves = {(5,4):"p",(3,6):"e",(6,2):"p",(7,5):"e",(4,3):"p",(8,4):"e"}
    reach = {(5,3),(5,5),(4,4),(6,4),(5,2),(3,4),(7,4)}
    for y in range(9):
        for x in range(12):
            t = 6 if (x, y) in graves else rnd.choice([0,0,0,1,2,3,4,5,7,8,10])
            if x < 2 or x > 9: t = 7 if x in (0, 11) else 0
            px, py = ox + x * tile, oy + y * tile
            d.rectangle([px, py, px + tile - 2, py + tile - 2], fill=TERRAIN[t])
            if (x, y) in reach: d.rectangle([px, py, px + tile - 2, py + tile - 2], fill=(70, 130, 170))
            if (x, y) in graves:
                c = (127,212,255) if graves[(x,y)] == "p" else (255,143,178)
                d.text((px + 22, py + 4), "†", font=font(30), fill=c)
                d.text((px + 4, py + tile - 18), "GRAVE +ATK", font=font(11), fill=c)
    units = [("W",1,2,34,34,"p"),("L",2,4,19,28,"p"),("A",0,3,22,22,"p"),("N",5,4,20,20,"p"),
             ("B",1,6,24,24,"p"),("H",3,5,14,20,"p"),("D",2,2,25,25,"p"),("C",0,7,23,23,"p"),
             ("P",10,4,30,30,"e"),("T",9,2,22,22,"e"),("O",10,6,26,26,"e"),("A",11,3,9,22,"e"),
             ("L",9,5,28,28,"e"),("★" if boss else "W",10,4,88,99,"e")]
    if boss: units = units[:-2] + [units[-1]]
    for glyph, x, y, hp, mx, side in units:
        px, py = ox + x * tile, oy + y * tile
        fill = (20, 80, 122) if side == "p" else (110, 31, 58)
        outline = (255, 215, 94) if glyph == "N" else (127, 212, 255) if side == "p" else (255, 143, 178)
        d.ellipse([px + 7, py + 3, px + 55, py + 51], fill=fill, outline=outline, width=4 if glyph == "N" else 2)
        d.text((px + 20, py + 12), glyph, font=font(24), fill=(255, 255, 255))
        d.rectangle([px + 6, py + tile - 14, px + tile - 8, py + tile - 7], fill=(17, 17, 17))
        d.rectangle([px + 6, py + tile - 14, px + 6 + (tile - 14) * hp / mx, py + tile - 7],
                    fill=(143, 227, 176) if hp > mx / 2 else (255, 143, 178))
        d.text((px + 8, py + 2), str(hp), font=font(13), fill=(255, 255, 255))
    panel(d, 820, 92, 420, 250, "TURN ORDER (initiative)")
    order = [("H Grave Hound SPD 12 HP 14/20","p"),("D Duelist SPD 11 HP 25/25","p"),
             ("B Bellringer SPD 10 HP 24/24","p"),("L Lancer SPD 9 HP 19/28 †+1","p"),
             ("A Archer SPD 8 HP 22/22","p"),("N Necromancer SPD 7 HP 20/20 †+3","p"),
             ("P Pyre Knight SPD 7 HP 30/30","e"),("W Warden SPD 6 HP 34/34","p"),
             ("★ Widow of Vess SPD 7 HP 88/99" if boss else "O Ossifier SPD 5 HP 26/26","e")]
    for i, (line, side) in enumerate(order):
        d.text((840, 132 + i * 24), f"{i+1}. {line}", font=font(19),
               fill=(127, 212, 255) if side == "p" else (255, 143, 178))
    panel(d, 820, 356, 420, 180, "NECROMANCER")
    for i, line in enumerate(["Vess Necromancer Lv3", "HP 20/20 · Move 4 · Range 3",
                              "ATK 8 (+3 graves) · DEF 2", "Ability: Raise Grave — press A"]):
        d.text((840, 402 + i * 30), line, font=font(20), fill=(255, 255, 255))
    panel(d, 820, 550, 420, 140, "LEDGER OF THE DEAD")
    for i, line in enumerate(["Necromancer stands on a friendly grave: +3 ATK.",
                              "Lancer falls — a player grave holds this ground.",
                              "Risen Grave Hound returns to the fight!",
                              "Pyre Knight hits Warden for 5 (grave-empowered)."]):
        d.text((840, 590 + i * 24), line[:46], font=font(16, False), fill=(207, 232, 255))
    d.text((40, 672), "E end turn · A ability · M modes · C campaign · R roster", font=font(20), fill=(242, 230, 201))
    save(im, name)
def title():
    im, d = base()
    d.text((640, 60), "GRAVEHOLD OF VESS", font=font(80), fill=(242, 230, 201), anchor="ma")
    d.text((640, 152), "Every fallen unit becomes the ground you fight on.", font=font(28, False),
           fill=(127, 212, 255), anchor="ma")
    d.text((640, 198), "7 MODES · 100 CAMPAIGN MAPS · 96 UNIT FORMS · 48 ABILITIES · 36 RELICS · 24 BOSSES",
           font=font(23), fill=(255, 255, 255), anchor="ma")
    modes = [("CAMPAIGN OF THE","HUNDRED GRAVES","100 maps, 10 chapters, 24 bosses"),
             ("SKIRMISH","","Seeded battle, 8 factions"), ("SIEGE OF VESS","","Hold the gate 20 turns"),
             ("ESCORT THE","","LANTERN — guide her home"), ("HUNDRED WAVES","","100 waves, graves feed you"),
             ("GRAVE PUZZLES","","60 exact-move puzzles"), ("ARENA LADDER","","30-rung mirror ladder")]
    for i, (a, b, desc) in enumerate(modes):
        x, y = 90 + (i % 4) * 285, 270 + (i // 4) * 150
        panel(d, x, y, 265, 125, a)
        if b: d.text((x + 16, y + 38), b, font=font(20), fill=(242, 230, 201))
        d.text((x + 16, y + 70), desc, font=font(17, False), fill=(207, 232, 255))
        d.text((x + 16, y + 96), f"press {i+1}", font=font(17), fill=(143, 227, 176))
    d.text((640, 612), "Campaign cleared: 37/100 · Relics: 14/36 · C campaign map · R roster of 96",
           font=font(22), fill=(242, 230, 201), anchor="ma")
    save(im, "3-modes.jpg")
def campaign():
    im, d = base()
    d.text((60, 24), "CAMPAIGN OF THE HUNDRED GRAVES", font=font(42), fill=(242, 230, 201))
    d.text((60, 74), "100 MAPS · 10 CHAPTERS · 24 BOSSES · ★ = boss map", font=font(22), fill=(127, 212, 255))
    for i in range(100):
        x, y = 70 + (i % 10) * 118, 118 + (i // 10) * 52
        fill = (46, 125, 79) if i < 37 else (184, 134, 11) if i == 37 else (38, 48, 77)
        d.rounded_rectangle([x, y, x + 104, y + 42], 8, fill=fill,
                            outline=(255, 143, 178) if i % 10 == 9 else (127, 212, 255), width=3 if i % 10 == 9 else 1)
        d.text((x + 10, y + 9), ("★ " if i % 10 == 9 else "") + str(i + 1), font=font(17), fill=(255, 255, 255))
    chapters = ["Drowned Gate","Ash Fields","Black Mere","Walls of Ribs","Nightjar","Gloam Court",
                "Salt Flats","Floodgate","100 Graves","VESS"]
    for i, c in enumerate(chapters):
        d.text((70 + i * 118, 652), c, font=font(15), fill=(207, 232, 255))
    save(im, "2-campaign.jpg")
def roster():
    im, d = base()
    d.text((60, 18), "ROSTER — 96 UNIT FORMS", font=font(42), fill=(242, 230, 201))
    d.text((60, 68), "8 FACTIONS × 12 CLASSES · 48 ABILITIES · 36 RELICS · 14 TERRAINS",
           font=font(22), fill=(127, 212, 255))
    factions = ["Vess","Threnody","Cindermark","Hollowmere","Ossuary","Nightjar","Gloam","Saltborn"]
    classes = [("W","Warden","Bulwark"),("L","Lancer","Charge"),("A","Archer","Volley"),
               ("N","Necromancer","Raise Grave"),("B","Bellringer","Toll"),("P","Pyre Knight","Cinderbrand"),
               ("T","Tidecaller","Undertow"),("H","Grave Hound","Dig Up"),("O","Ossifier","Bone Wall"),
               ("Y","Lanternist","Reveal"),("D","Duelist","Riposte"),("C","Cantor","Dirge")]
    colours = [(127,212,255),(195,155,255),(255,179,107),(143,227,176),(242,230,201),
               (255,143,178),(159,183,255),(168,255,243)]
    for ci, (g, cls, ab) in enumerate(classes):
        for fi, fac in enumerate(factions):
            x, y = 60 + fi * 150, 108 + ci * 50
            d.rounded_rectangle([x, y, x + 140, y + 42], 7, fill=(16, 18, 34), outline=colours[fi])
            d.text((x + 8, y + 3), f"{g} {fac} {cls}"[:20], font=font(14), fill=colours[fi])
            d.text((x + 8, y + 22), ab, font=font(13, False), fill=(255, 255, 255))
    save(im, "4-roster.jpg")
battle("1-battle.jpg"); campaign(); title(); roster()
