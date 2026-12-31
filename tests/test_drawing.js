// SPDX-License-Identifier: AGPL-3.0-or-later
// Awesome Blind Artists: tests for the shared drawing engine. Run: gjs tests/test_drawing.js
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
const { GLib } = imports.gi;
const HERE = GLib.path_get_dirname(imports.system.programPath || imports.system.programInvocationName);
const read = p => new TextDecoder().decode(GLib.file_get_contents(GLib.build_filenamev([HERE, p]))[1]);
const NS = (0, eval)(["../www/sounds.js", "../www/drawing.js", "../www/bookkit.js", "../www/animals.js", "../www/animals2.js", "../www/people.js", "../www/newbooks.js", "../www/scenes.js"].map(read).join("\n;\n") + "\n;({SK, COLORS, SHAPES, newPicture, fixPicture, addShape, addText, startStroke, addPoint, History, placeWords, cursorWords, keypadSpot, itemsAt, hereWords, strokeKind, itemName, describePicture, describeText, readWish, drawFromWords, drawItWords, newSave, fixSave, storePicture, pictureLine, outline, HELP_TEXT, DRAWABLE, COLOR_KEYS, colorForKey, keyForColor, colorKeyWords, canColorIn, itemsAround, colorChoices, applyColor, paintOps, colorHex, signPicture, signatureBox, signatureWords, SIGN_CORNERS, BOOK, bookPage, newBookPicture, bookParts, partWords, partAt, nextUncolored, colorPart, uncolorPart, describeBook, BOOK_GROUPS, bookGroup, legendWords, numberColor, colorOf, inside, findBookPages, bookGroupItems, bookSetPages, randomBookPage, BOOK_GROUP_ABOUT, bookAnimals, poseWords})");
let n = 0, bad = 0;
function ok(c, msg) { n++; if (!c) { bad++; print("FAILED: " + msg); } }
const P = NS.newPicture;
function stroke(p, pts, color) { const s = NS.startStroke(p, pts[0][0], pts[0][1], color || "black", "medium"); pts.slice(1).forEach(q => NS.addPoint(s, q[0], q[1])); return s; }
function circlePts(cx, cy, r, steps) { const out = []; for (let i = 0; i <= (steps || 40); i++) { const a = i / (steps || 40) * 2 * Math.PI; out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return out; }
// places
ok(NS.placeWords(10, 10) === "in the top left corner" && NS.placeWords(50, 50) === "in the middle" && NS.placeWords(50, 90) === "at the bottom in the middle" && NS.placeWords(90, 50) === "on the right side", "place words");
ok(NS.cursorWords(50, 20).startsWith("at the top in the middle, 25 across and 10 down, of 50"), NS.cursorWords(50, 20));
ok(JSON.stringify(NS.keypadSpot(1)) === "[16,16]" && JSON.stringify(NS.keypadSpot(9)) === "[84,84]" && NS.keypadSpot(0) === null, "keypad");
// hand-drawn strokes
let p = P();
ok(NS.strokeKind(stroke(p, [[10, 50], [30, 51], [60, 50]])).dir === "across", "line across");
ok(NS.strokeKind(stroke(p, [[50, 10], [51, 40], [50, 70]])).dir === "up and down", "line up and down");
ok(NS.strokeKind(stroke(p, [[10, 80], [40, 50], [70, 20]])).dir === "slanting up to the right", "slanting up");
ok(NS.strokeKind(stroke(p, circlePts(50, 50, 15))).kind === "circle", "hand circle: " + NS.strokeKind(stroke(p, circlePts(50, 50, 15))).kind);
ok(NS.strokeKind(stroke(p, [[20, 20], [60, 20], [60, 60], [20, 60], [20, 20]])).kind === "square", "hand square: " + NS.strokeKind(stroke(p, [[20, 20], [60, 20], [60, 60], [20, 60], [20, 20]])).kind);
ok(NS.strokeKind(stroke(p, [[50, 10], [80, 60], [20, 60], [50, 10]])).kind === "triangle", "hand triangle: " + NS.strokeKind(stroke(p, [[50, 10], [80, 60], [20, 60], [50, 10]])).kind);
ok(NS.strokeKind(stroke(p, [[10, 50], [20, 30], [30, 50], [40, 30], [50, 50], [60, 30]])).kind === "zigzag", "zigzag: " + NS.strokeKind(stroke(p, [[10, 50], [20, 30], [30, 50], [40, 30], [50, 50], [60, 30]])).kind);
const wave = []; for (let i = 0; i <= 60; i++) wave.push([10 + i, 50 + 5 * Math.sin(i / 6)]);
ok(NS.strokeKind(stroke(p, wave)).kind === "wavy line", "wavy: " + NS.strokeKind(stroke(p, wave)).kind);
ok(NS.strokeKind(stroke(p, [[40, 40]])).kind === "dot", "dot");
// hand-drawn scene: a house, a sun, grass
p = P();
NS.addShape(p, "square", 40, 60, "big", "red", true, "medium");
NS.addShape(p, "triangle", 40, 60 - 17 - 17, "big", "brown", true, "medium");
NS.addShape(p, "circle", 85, 15, "medium", "yellow", true, "medium");
stroke(p, [[0, 92], [50, 93], [100, 92]], "green");
let d = NS.describePicture(p);
ok(/It looks like/.test(d.summary) && /a house/.test(d.summary) && /a sun/.test(d.summary) && /grass/.test(d.summary), d.summary);
ok(/has 4 things on a white page/.test(d.summary), d.summary);
ok(d.lines.some(l => /^A sun in the top right corner: a yellow filled circle/.test(l)), d.lines.join(" | "));
ok(/Colors: red, brown, yellow and green\./.test(d.summary), d.summary);
// what is under the pen
ok(/Here: a .*yellow filled circle/.test(NS.hereWords(p, 85, 15)), NS.hereWords(p, 85, 15));
ok(NS.hereWords(p, 5, 50) === "Nothing here, just the white page.", NS.hereWords(p, 5, 50));
// words on the page
NS.addText(p, "  My   house ", 50, 10, "medium", "blue");
ok(/the words "My house" in blue at the top in the middle/i.test(NS.describeText(p)), NS.describeText(p));
// undo and redo
const h = new NS.History(); h.keep(p); const before = p.items.length; NS.addShape(p, "star", 20, 20, "small", "yellow", true, "thin");
let u = h.undo(p); ok(u.items.length === before, "undo"); let r = h.redo(u); ok(r.items.length === before + 1, "redo");
ok(NS.describePicture(P()).summary.startsWith("The page is empty"), "empty");
// Draw It
p = P();
let res = NS.drawFromWords(p, "A red house with a sun, two trees and green grass");
ok(NS.drawItWords(res) === "I drew grass, a red house, a sun and 2 trees." || /I drew grass/.test(NS.drawItWords(res)), NS.drawItWords(res));
d = NS.describePicture(p);
ok(/a red house/.test(d.summary) && /a sun/.test(d.summary) && /2 trees/.test(d.summary) && /grass/.test(d.summary), "Draw It is described back: " + d.summary);
ok(p.items.every(it => it.x === undefined || (it.x >= 0 && it.x <= 100)), "on the page");
p = P(); res = NS.drawFromWords(p, "two trees on green grass and three red flowers in front of a blue house");
ok(/2 trees/.test(NS.describeText(p)) && /grass/.test(NS.describeText(p)) && /3 red flowers/.test(NS.describeText(p)) && /a blue house/.test(NS.describeText(p)), "several things in one phrase: " + NS.describeText(p).slice(0, 200));
p = P(); res = NS.drawFromWords(p, "a snowman and three stars at night");
ok(p.page === "black" && /snowman/.test(NS.describeText(p)) && /3 stars/.test(NS.describeText(p)), NS.describeText(p));
p = P(); res = NS.drawFromWords(p, "a house with a blue roof and a purple door");
const roof = p.items.find(it => it.kind === "triangle"); ok(roof && roof.color === "blue", "part colors: roof");
ok(p.items.some(it => it.kind === "rectangle" && it.color === "purple"), "part colors: door");
p = P(); res = NS.drawFromWords(p, "a dragon and a castle");
ok(/I don't know how to draw: dragon and castle/.test(NS.drawItWords(res)), NS.drawItWords(res));
p = P(); res = NS.drawFromWords(p, "a hous and a tre");      // small typing mistakes
ok(/a house/.test(NS.describeText(p)) && /a tree/.test(NS.describeText(p)), "forgives typos: " + NS.describeText(p));
p = P(); res = NS.drawFromWords(p, "a big yellow star in the top left");
const star = p.items.find(it => it.kind === "star"); ok(star && star.x < 35 && star.y < 35 && star.w > 9, "place and size: " + JSON.stringify(star));
for (const t of NS.DRAWABLE) { p = P(); NS.drawFromWords(p, "a " + t); ok(p.items.length > 0, "draws " + t); ok(new RegExp(t === "face" ? "smiley" : t === "sky" ? "sky" : t).test(NS.describeText(p)), t + " described: " + NS.describeText(p).slice(0, 150)); }
p = P(); NS.drawFromWords(p, "a sunny day with a rainbow, a lake, a boat, two fish, a butterfly, a dog, a cat, a car on a road, a girl and a boy");
ok(p.items.length > 30 && p.items.every(it => it.type !== "shape" || (it.x >= 0 && it.x <= 100 && it.y >= 0 && it.y <= 100)), "big scene stays on the page");
// coloring: a key for each color, then "where do you want it?"
ok(NS.COLOR_KEYS.length === NS.COLORS.length && NS.COLORS.every(c => NS.keyForColor(c[0])), "every color has its own key");
ok(new Set(NS.COLOR_KEYS.map(c => c[0])).size === NS.COLOR_KEYS.length, "no two colors share a key");
ok(NS.colorForKey("R") === "red" && NS.colorForKey("k") === "black" && NS.colorForKey("s") === "lightblue" && NS.colorForKey("z") === null, "color keys");
ok(/Shift\+R red/.test(NS.colorKeyWords()) && /Shift\+S light blue/.test(NS.colorKeyWords()), NS.colorKeyWords());
p = P(); const circ = NS.addShape(p, "circle", 50, 50, "big", "black", false, "medium"); const ln = NS.addShape(p, "line", 20, 85, "medium", "black", false, "medium");
let ch = NS.colorChoices(p, 50, 50, "red");
ok(ch[0].kind === "item" && ch[0].item === circ && ch[0].near && /^At the pen: Color in a black circle in the middle$/.test(ch[0].label), "the thing around the pen comes first: " + ch[0].label);
ok(ch.some(c => c.kind === "page") && ch.some(c => c.kind === "pen") && ch.some(c => c.item === ln && !c.near && /^Make a .*line across.* red$/.test(c.label)), "page, pen and every other thing: " + ch.map(c => c.label).join(" | "));
let said = NS.applyColor(p, ch[0], "red");
ok(circ.fill && circ.fillColor === "red" && circ.color === "black", "colored in, outline kept");
ok(/colored in red/.test(said) && /colored in red/.test(NS.describeText(p)) && /red/.test(NS.describeText(p).split("Colors:")[1]), said + " / " + NS.describeText(p));
let op = NS.paintOps(p)[0]; ok(op.fill && op.color === NS.colorHex("red") && op.edge === NS.colorHex("black"), "painted red inside, black edge");
said = NS.applyColor(p, ch.find(c => c.item === ln), "blue"); ok(ln.color === "blue" && !ln.fill, "a line just changes color: " + said);
said = NS.applyColor(p, ch.find(c => c.kind === "page"), "lightblue"); ok(p.page === "lightblue" && /light blue/.test(said), said);
ok(/Your pen and shapes are green/.test(NS.applyColor(p, { kind: "pen" }, "green")), "pen choice");
ch = NS.colorChoices(p, 5, 5, "red"); ok(!ch[0].near && ch[0].kind === "page", "nothing at the pen: the page comes first");
// a circle drawn by hand can be colored in too, and a yellow colored-in circle up high is a sun
p = P(); let hs = NS.startStroke(p, 50, 10, "black", "medium"); for (let i = 1; i <= 40; i++) NS.addPoint(hs, 50 + 12 * Math.sin(i / 40 * 2 * Math.PI), 22 - 12 * Math.cos(i / 40 * 2 * Math.PI));
ok(NS.canColorIn(hs) && NS.itemsAround(p, 50, 22)[0] === hs, "hand-drawn circle has an inside");
NS.applyColor(p, NS.colorChoices(p, 50, 22, "yellow")[0], "yellow"); ok(NS.paintOps(p)[0].fill && /a sun/.test(NS.describeText(p)), NS.describeText(p));
// the artist's signature
p = P(); NS.addShape(p, "circle", 50, 50, "big", "black", false, "medium");
let sw = NS.signPicture(p, "  Amy   Lee ", "bottomright", "purple");
ok(p.signature.text === "Amy Lee" && /You signed your picture "Amy Lee" in purple, in the bottom right corner/.test(sw), sw);
ok(/It is signed "Amy Lee" in the bottom right corner\./.test(NS.describeText(p)), NS.describeText(p));
let sb = NS.signatureBox(p.signature); ok(sb.x1 <= 100 && sb.y1 <= 100 && sb.x0 > 50 && sb.y0 > 85, "bottom right, on the page: " + JSON.stringify(sb));
let sop = NS.paintOps(p).pop(); ok(sop.op === "text" && sop.font === "signature" && sop.text === "Amy Lee" && sop.color === NS.colorHex("purple"), "signature is painted");
ok(p.items.length === 1 && NS.itemsAt(p, sb.x, sb.y).length === 0, "the signature is not a thing to erase or color");
ok(/your signature, "Amy Lee"/.test(NS.hereWords(p, sb.x, sb.y)), NS.hereWords(p, sb.x, sb.y));
for (const c of NS.SIGN_CORNERS) { NS.signPicture(p, "A very long signature name here", c[0], "black"); const b = NS.signatureBox(p.signature); ok(b.x0 >= 0 && b.x1 <= 100 && b.y0 >= 0 && b.y1 <= 100, c[0] + " fits"); }
NS.signPicture(p, "Amy", "nowhere", "black"); ok(p.signature.corner === "bottomright", "unknown corner: bottom right");
p.page = "black"; ok(NS.paintOps(p).pop().color === NS.colorHex("white"), "black signature on a black page shows in white");
ok(/off the picture/.test(NS.signPicture(p, "", "bottomright", "black")) && p.signature === null && !/signed/.test(NS.describeText(p)), "take it off");
ok(NS.fixPicture({ items: [], signature: { text: "" } }).signature === null && NS.fixPicture({ items: [] }).signature === null, "old pictures have no signature");
// the coloring book
ok(NS.BOOK.length >= 700 && new Set(NS.BOOK.map(b => b.id)).size === NS.BOOK.length, "coloring book pages: " + NS.BOOK.length);
for (const bp of NS.BOOK) {
  const bk = NS.newBookPicture(bp.id), parts = NS.bookParts(bk);
  ok(bk.book === bp.id && bk.title === bp.title && parts.length <= bp.parts.length && parts.length >= Math.min(6, bp.parts.length) && parts.length >= bp.parts.length - 4, bp.id + " has its parts");
  ok(new Set(bp.parts.map(x => x[0])).size === bp.parts.length, bp.id + ": part names are all different");
  ok(bp.about.length > 40 && parts.every(x => x.where && x.where.length > 3 && !/[{}]/.test(x.where)), bp.id + " has descriptions");
  ok(parts.every(x => NS.outline(x).every(q => q[0] >= -0.5 && q[0] <= 100.5 && q[1] >= -0.5 && q[1] <= 100.5)), bp.id + ": on the page");
  ok(NS.paintOps(bk).length === parts.length && NS.paintOps(bk).every(o => !o.fill), bp.id + " starts as outlines");
  const cols = (bp.nums || "").split(/\s+/);
  ok(cols.length === bp.parts.length && cols.every(c => NS.colorOf(c)[0] === c), bp.id + ": a color for every part (" + cols.length + " for " + bp.parts.length + ")");
  ok(NS.BOOK_GROUPS.indexOf(bp.group) >= 0, bp.id + " is in a group");
  // color by number: every part can be touched at its number, which is printed inside it
  const bn = NS.newBookPicture(bp.id, true), bparts = NS.bookParts(bn);
  ok(bn.byNumber && bn.legend.length >= 2 && bn.legend.length <= 9 && bparts.every(x => x.num >= 1 && x.num <= bn.legend.length && NS.numberColor(bn, x.num) === x.target), bp.id + ": numbers 1 to " + bn.legend.length);
  ok(bparts.every((x, k) => NS.partAt(bn, x.spot[0], x.spot[1]) === k), bp.id + ": each number is printed inside its own part, so every part can be touched");
  ok(NS.paintOps(bn).filter(o => o.op === "text").length === bparts.length, bp.id + ": every number is printed");
}
ok(NS.BOOK_GROUPS.every(g => NS.bookGroup(g).length >= 3 && NS.BOOK_GROUP_ABOUT[g]), "groups: " + NS.BOOK_GROUPS.map(g => g + " " + NS.bookGroup(g).length).join(", "));
ok(NS.bookGroup("Princesses").length >= 20 && NS.bookGroup("Nature and scenes").length >= 30 && NS.bookGroup("Wild animals").length >= 150, "big groups");
for (const set of ["Beagle", "Fox Lab Mix", "Horse", "Elephant"]) { const g = NS.BOOK.find(b => b.set === set).group; ok(NS.bookSetPages(g, set).length >= 3, set + " in different positions"); }
for (const c of ["Plum Dandy", "Marigold Dash", "Minty Scoop", "Boomer Bluff", "Pebble", "Paige Shelby", "Flurry", "Whisk", "Tamarind", "Dozy Loaf", "Halo"]) ok(NS.bookSetPages("Race car friends", c).length === 8, c + " in eight positions");
ok(NS.bookGroup("Party game friends").length >= 40 && NS.bookSetPages("Race car friends", "Pinwheel Town").length === 6 && NS.bookGroup("Kind little friends").every(b => /The kind thought: /.test(b.about)) && NS.bookGroup("Native American heritage").length >= 25, "the four new books");
ok(NS.findBookPages("horse running").map(b => b.id).indexOf("horse-running") === 0 && NS.findBookPages("sunset").length >= 2 && NS.findBookPages("zzzz").length === 0, "finding pictures");
ok(NS.bookGroupItems("Pets").some(x => x.set === "Beagle" && x.pages.length === 4), "sets in a group");
ok(NS.BOOK.indexOf(NS.randomBookPage("Dinosaurs")) >= 0 && NS.randomBookPage("Dinosaurs").group === "Dinosaurs", "surprise me");
const ba = NS.bookAnimals(); ok(ba.length >= 200 && ba.some(a => a.set === "Fox Lab Mix" && a.pages.length === 4) && NS.poseWords(NS.bookPage("beagle-sitting")) === "Sitting" && NS.poseWords(NS.bookPage("horse-grazing")) === "Eating Grass", "animals and positions: " + ba.length);
ok(/sitting/.test(NS.bookPage("beagle-sitting").about) && /facing/.test(NS.bookPage("beagle-sitting").about), "an animal's position is described");
let bn = NS.newBookPicture("house", true);
ok(bn.title === "A House by number" && NS.legendWords(bn) === "1 is light blue, 2 is green, 3 is yellow, 4 is brown, 5 is red, 6 is orange", NS.legendWords(bn));
ok(NS.partWords(bn, 4) === "Part 5 of 9: the roof, a big triangle on top of the house. Number 5, red. Not colored yet.", NS.partWords(bn, 4));
ok(NS.colorPart(bn, 4, "red") === "The roof is red now. That's the right color for number 5!", "right color");
ok(/Colored red, the right color\.$/.test(NS.partWords(bn, 4)), NS.partWords(bn, 4));
ok(NS.colorPart(bn, 0, "purple") === "The sky is purple now. Number 1 is light blue, but you can keep your color.", "wrong color is allowed");
ok(NS.paintOps(bn).filter(o => o.op === "text").length === 7, "numbers go away when colored");
let bnd = NS.describeText(bn);
ok(/Color by number: 1 is light blue, 2 is green.*\. 1 of 9 parts have their number's color\./.test(bnd), bnd.slice(0, 400));
NS.bookParts(bn).forEach((x, i) => NS.colorPart(bn, i, x.target)); ok(/Every number is right!/.test(NS.describeText(bn)), "all right");
ok(!/Number/.test(NS.partWords(NS.newBookPicture("house"), 4)), "no numbers in the plain coloring book");

let bk = NS.newBookPicture("house");
ok(NS.partWords(bk, 4) === "Part 5 of 9: the roof, a big triangle on top of the house. Not colored yet.", NS.partWords(bk, 4));
ok(NS.bookParts(bk)[NS.partAt(bk, 45, 40)].label === "the roof" && NS.bookParts(bk)[NS.partAt(bk, 45, 72)].label === "the door" && NS.bookParts(bk)[NS.partAt(bk, 10, 10)].label === "the sky", "touching finds the part");
ok(NS.colorPart(bk, 4, "red") === "The roof is red now." && /Part 5 of 9: the roof.*Red\./.test(NS.partWords(bk, 4)), NS.partWords(bk, 4));
ok(NS.paintOps(bk)[4].fill && NS.paintOps(bk)[4].color === NS.colorHex("red") && NS.paintOps(bk)[4].edge === NS.colorHex("black"), "roof painted red with a black outline");
ok(NS.nextUncolored(bk, 3) === 5 && NS.nextUncolored(bk, 0) === 1, "next part not colored yet");
let bd = NS.describeText(bk);
ok(/^Your coloring page, A House\. A little house/.test(bd) && /You colored 1 of 9 parts\./.test(bd) && /Colors: red\./.test(bd) && /The roof, a big triangle on top of the house: red\./.test(bd) && /The door, .*: not colored yet\./.test(bd), bd);
ok(/^The color is off the roof/.test(NS.uncolorPart(bk, 4)) && !NS.bookParts(bk)[4].fill, "color off");
NS.bookParts(bk).forEach((x, i) => NS.colorPart(bk, i, i % 2 ? "blue" : "green"));
ok(/You colored all 9 parts\. Colors: green and blue\./.test(NS.describeText(bk)), NS.describeText(bk).slice(0, 220));
ok(/Every part is colored/.test(NS.colorPart(bk, 0, "lightblue")) && NS.nextUncolored(bk, 0) === -1, "all colored");
ok(/the roof, colored green, a big triangle/.test(NS.hereWords(bk, 45, 40)), NS.hereWords(bk, 45, 40));
NS.signPicture(bk, "Amy", "bottomright", "black"); ok(/signed "Amy"/.test(NS.describeText(bk)), "signed coloring page");
const svb = NS.fixSave({}); NS.storePicture(svb, bk); const back = NS.fixPicture(JSON.parse(JSON.stringify(svb.pictures[0])));
ok(back.book === "house" && NS.bookParts(back).length === 9 && /Your coloring page/.test(NS.describeText(back)), "a coloring page is kept and opens again");
// saved drawings
const sv = NS.fixSave({}); p = P(); NS.addShape(p, "heart", 50, 50, "big", "red", true, "thin");
const kept = NS.storePicture(sv, p); ok(sv.pictures.length === 1 && kept.title === "Drawing 1", "stored");
NS.storePicture(sv, p); ok(sv.pictures.length === 1, "stored again, not twice");
ok(/^Drawing 1: 1 thing, changed /.test(NS.pictureLine(sv.pictures[0])), NS.pictureLine(sv.pictures[0]));
// sounds
const wav = NS.SK.wavBytes(NS.SK.makeSound(NS.SK.posSound(0, 0))); const dv = new DataView(wav.buffer);
ok(dv.getUint32(24, true) === 48000 && dv.getUint16(22, true) === 2 && dv.getUint16(34, true) === 24, "sounds are 24-bit 48 kHz stereo");
ok(NS.SK.posSound(0, 0) === "pos_0_0" && NS.SK.posSound(100, 100) === "pos_12_4" && NS.SK.SOUND_NAMES.length > 80, "pen tones");
print((bad ? "FAILED " + bad + " of " : "ALL PASSED: ") + n + " checks");
if (bad) imports.system.exit(1);
