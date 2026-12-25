// SPDX-License-Identifier: AGPL-3.0-or-later
// Awesome Blind Artists: the page, the pen, shapes, colors, what is where, and the words
// that describe a picture. Shared by the Linux app (GJS) and the phone, Windows and web app.
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
"use strict";
var VERSION = "1.1.0";
var SK = SonaSoundKit();
var PAGE = 100;            // the page is 100 by 100; 0,0 is the top left corner
var STEP = 2, BIG_STEP = 10;

var COLORS = [
  ["black", "Black", "#111111"], ["red", "Red", "#d0202a"], ["orange", "Orange", "#f07c16"], ["yellow", "Yellow", "#f5cc0f"],
  ["green", "Green", "#2a9d3a"], ["lightgreen", "Light green", "#8bd14f"], ["blue", "Blue", "#1f5fd1"], ["lightblue", "Light blue", "#7cc4f5"],
  ["purple", "Purple", "#7a3cc4"], ["pink", "Pink", "#f27ab8"], ["brown", "Brown", "#8a5a2b"], ["gray", "Gray", "#8a8f98"],
  ["white", "White", "#ffffff"]
];
var SHAPES = [
  ["circle", "Circle"], ["oval", "Oval"], ["square", "Square"], ["rectangle", "Rectangle"], ["triangle", "Triangle"],
  ["star", "Star"], ["heart", "Heart"], ["diamond", "Diamond"], ["line", "Line across"], ["upline", "Line up and down"]
];
var SIZES = [["small", "Small", 10], ["medium", "Medium", 20], ["big", "Big", 34], ["huge", "Huge", 60]];
var WIDTHS = [["thin", "Thin", 0.8], ["medium", "Medium", 1.6], ["thick", "Thick", 3.2]];
var PAGE_COLORS = ["white", "lightblue", "yellow", "pink", "lightgreen", "black"];
// Coloring: hold Shift and press a color's key. Then you are asked where the color goes.
var COLOR_KEYS = [["r", "red"], ["o", "orange"], ["y", "yellow"], ["g", "green"], ["l", "lightgreen"], ["b", "blue"], ["s", "lightblue"],
  ["p", "purple"], ["i", "pink"], ["n", "brown"], ["a", "gray"], ["k", "black"], ["w", "white"]];
function colorForKey(ch) { ch = String(ch || "").toLowerCase(); for (var i = 0; i < COLOR_KEYS.length; i++) if (COLOR_KEYS[i][0] === ch) return COLOR_KEYS[i][1]; return null; }
function keyForColor(id) { for (var i = 0; i < COLOR_KEYS.length; i++) if (COLOR_KEYS[i][1] === id) return COLOR_KEYS[i][0].toUpperCase(); return ""; }
function colorKeyWords() { return COLOR_KEYS.map(function (c) { return "Shift+" + c[0].toUpperCase() + " " + colorName(c[1]); }).join(", "); }

function colorOf(id) { for (var i = 0; i < COLORS.length; i++) if (COLORS[i][0] === id) return COLORS[i]; return COLORS[0]; }
function colorName(id) { return colorOf(id)[1].toLowerCase(); }
function colorHex(id) { return colorOf(id)[2]; }
function shapeName(id) { for (var i = 0; i < SHAPES.length; i++) if (SHAPES[i][0] === id) return SHAPES[i][1].toLowerCase(); return id; }
function sizeOf(id) { for (var i = 0; i < SIZES.length; i++) if (SIZES[i][0] === id) return SIZES[i][2]; return 20; }
function widthOf(id) { for (var i = 0; i < WIDTHS.length; i++) if (WIDTHS[i][0] === id) return WIDTHS[i][2]; return 1.6; }
function cycle(list, id, dir) { var i = 0; for (var k = 0; k < list.length; k++) if (list[k][0] === id) i = k; return list[(i + (dir || 1) + list.length) % list.length][0]; }

// ---- A picture -----------------------------------------------------------------------------------
function newPicture(title) { return { title: title || "", page: "white", items: [], made: Date.now(), changed: Date.now(), next: 1 }; }
function fixPicture(p) {
  p = p && typeof p === "object" ? p : newPicture();
  if (!Array.isArray(p.items)) p.items = [];
  if (!p.page) p.page = "white";
  if (!p.signature || typeof p.signature !== "object" || !p.signature.text) p.signature = null;
  if (!p.next) p.next = p.items.reduce(function (m, it) { return Math.max(m, (it.id || 0) + 1); }, 1);
  return p;
}
function clamp(v) { return Math.max(0, Math.min(PAGE, v)); }
// Shape sizes: a rectangle and an oval are wider than tall.
function shapeBox(kind, size) {
  if (kind === "rectangle") return [size * 1.6, size];
  if (kind === "oval") return [size * 1.5, size];
  if (kind === "line") return [size * 1.5, 0];
  if (kind === "upline") return [0, size * 1.5];
  return [size, size];
}
function addShape(p, kind, x, y, sizeId, color, fill, widthId) {
  var wh = shapeBox(kind, sizeOf(sizeId));
  var it = { id: p.next++, type: "shape", kind: kind, x: clamp(x), y: clamp(y), w: wh[0], h: wh[1], color: color, fill: !!fill && kind !== "line" && kind !== "upline", width: widthOf(widthId) };
  p.items.push(it); p.changed = Date.now(); return it;
}
// A shape of any width and height (used by Draw It).
function addBox(p, kind, x, y, w, h, color, fill, width) {
  var it = { id: p.next++, type: "shape", kind: kind, x: x, y: y, w: w, h: h, color: color, fill: !!fill, width: width || 1.6 };
  p.items.push(it); p.changed = Date.now(); return it;
}
// Words typed onto the page (Write words).
function addText(p, text, x, y, sizeId, color) {
  text = String(text || "").replace(/\s+/g, " ").trim().slice(0, 60);
  if (!text) return null;
  var it = { id: p.next++, type: "text", text: text, x: clamp(x), y: clamp(y), size: Math.max(4, sizeOf(sizeId) / 3), color: color, width: 1 };
  p.items.push(it); p.changed = Date.now(); return it;
}
function startStroke(p, x, y, color, widthId) {
  var it = { id: p.next++, type: "stroke", color: color, width: widthOf(widthId), points: [[clamp(x), clamp(y)]] };
  p.items.push(it); p.changed = Date.now(); return it;
}
function addPoint(stroke, x, y) {
  var last = stroke.points[stroke.points.length - 1];
  x = clamp(x); y = clamp(y);
  if (last && Math.abs(last[0] - x) < 0.3 && Math.abs(last[1] - y) < 0.3) return false;
  stroke.points.push([Math.round(x * 10) / 10, Math.round(y * 10) / 10]); return true;
}

// ---- Undo and redo --------------------------------------------------------------------------------
function History() { this.back = []; this.fwd = []; }
History.prototype.keep = function (p) { this.back.push(JSON.stringify(p)); if (this.back.length > 100) this.back.shift(); this.fwd = []; };
History.prototype.undo = function (p) { if (!this.back.length) return null; this.fwd.push(JSON.stringify(p)); return JSON.parse(this.back.pop()); };
History.prototype.redo = function (p) { if (!this.fwd.length) return null; this.back.push(JSON.stringify(p)); return JSON.parse(this.fwd.pop()); };

// ---- Where things are ------------------------------------------------------------------------------
function hPlace(x) { return x < 33.4 ? "left" : x > 66.6 ? "right" : "middle"; }
function vPlace(y) { return y < 33.4 ? "top" : y > 66.6 ? "bottom" : "middle"; }
function placeWords(x, y) {
  var h = hPlace(x), v = vPlace(y);
  if (h === "middle" && v === "middle") return "in the middle";
  if (h === "middle") return "at the " + v + " in the middle";
  if (v === "middle") return "on the " + h + " side";
  return "in the " + v + " " + h + " corner";
}
// The keyboard pen's place in plain words, with numbers too: "column 25 of 50, row 10 of 50".
function cursorWords(x, y) {
  return placeWords(x, y) + ", " + Math.round(x / STEP) + " across and " + Math.round(y / STEP) + " down, of " + (PAGE / STEP);
}
// The number keys jump like a phone keypad: 1 top left, 5 middle, 9 bottom right.
function keypadSpot(n) { n = parseInt(n, 10); if (!(n >= 1 && n <= 9)) return null; return [[16, 50, 84][(n - 1) % 3], [16, 50, 84][Math.floor((n - 1) / 3)]]; }

function textWidth(it) { return it.text.length * it.size * 0.58; }
function bounds(it) {
  if (it.type === "text") { var tw = textWidth(it); return { x0: it.x - tw / 2, y0: it.y - it.size / 2, x1: it.x + tw / 2, y1: it.y + it.size / 2 }; }
  if (it.type === "shape") return { x0: it.x - it.w / 2, y0: it.y - it.h / 2, x1: it.x + it.w / 2, y1: it.y + it.h / 2 };
  var b = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 };
  it.points.forEach(function (q) { b.x0 = Math.min(b.x0, q[0]); b.y0 = Math.min(b.y0, q[1]); b.x1 = Math.max(b.x1, q[0]); b.y1 = Math.max(b.y1, q[1]); });
  return b;
}
function center(it) { var b = bounds(it); return [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2]; }
function segDist(px, py, a, b) {
  var dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy;
  var t = l ? Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / l)) : 0;
  var x = a[0] + t * dx - px, y = a[1] + t * dy - py; return Math.sqrt(x * x + y * y);
}
// Points around a shape's outline (used to draw it, to find it, and to describe it).
function outline(it) {
  var x = it.x, y = it.y, w = it.w / 2, h = it.h / 2, pts = [], i, a;
  switch (it.kind) {
    case "circle": case "oval": for (i = 0; i <= 48; i++) { a = i / 48 * 2 * Math.PI; pts.push([x + w * Math.cos(a), y + h * Math.sin(a)]); } break;
    case "square": case "rectangle": pts = [[x - w, y - h], [x + w, y - h], [x + w, y + h], [x - w, y + h], [x - w, y - h]]; break;
    case "triangle": pts = [[x, y - h], [x + w, y + h], [x - w, y + h], [x, y - h]]; break;
    case "diamond": pts = [[x, y - h], [x + w, y], [x, y + h], [x - w, y], [x, y - h]]; break;
    case "star": for (i = 0; i <= 10; i++) { a = -Math.PI / 2 + i * Math.PI / 5; var r = i % 2 ? 0.4 : 1; pts.push([x + w * r * Math.cos(a), y + h * r * Math.sin(a)]); } break;
    case "heart": for (i = 0; i <= 48; i++) { a = i / 48 * 2 * Math.PI; var hx = 16 * Math.pow(Math.sin(a), 3), hy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)); pts.push([x + hx / 17 * w, y + (hy + 2) / 17 * h]); } break;
    case "line": pts = [[x - w, y], [x + w, y]]; break;
    case "upline": pts = [[x, y - h], [x, y + h]]; break;
    case "poly": pts = it.pts.concat([it.pts[0]]); break;
  }
  return pts;
}
function inside(pts, px, py) {
  var c = false;
  for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    if (((pts[i][1] > py) !== (pts[j][1] > py)) && (px < (pts[j][0] - pts[i][0]) * (py - pts[i][1]) / (pts[j][1] - pts[i][1]) + pts[i][0])) c = !c;
  }
  return c;
}
// What is at a spot, top-most first.
function itemsAt(p, px, py, reach) {
  reach = reach === undefined ? 2 : reach;
  var out = [];
  for (var k = p.items.length - 1; k >= 0; k--) {
    var it = p.items[k];
    if (it.type === "text") { var tb = bounds(it); if (px >= tb.x0 - reach && px <= tb.x1 + reach && py >= tb.y0 - reach && py <= tb.y1 + reach) out.push(it); continue; }
    var pts = it.type === "shape" ? outline(it) : it.points, hit = false;
    if (it.type === "shape" && it.fill && inside(pts, px, py)) hit = true;
    for (var i = 0; !hit && i < pts.length; i++) {
      var d = pts.length === 1 ? Math.hypot(px - pts[0][0], py - pts[0][1]) : (i ? segDist(px, py, pts[i - 1], pts[i]) : 1e9);
      if (d <= reach + it.width / 2) hit = true;
    }
    if (hit) out.push(it);
  }
  return out;
}
function hereWords(p, x, y) {
  var at = itemsAt(p, x, y);
  if (p.signature) { var sb = signatureBox(p.signature); if (x >= sb.x0 - 2 && x <= sb.x1 + 2 && y >= sb.y0 - 2 && y <= sb.y1 + 2) return "Here: your signature, \"" + p.signature.text + "\"." + (at.length ? " Also " + itemName(at[0], p) + "." : ""); }
  if (!at.length) return "Nothing here, just the " + colorName(p.page) + " page.";
  return "Here: " + at.slice(0, 3).map(function (it) { return itemName(it, p); }).join("; ") + ".";
}

// ---- Understanding a line drawn by hand ------------------------------------------------------------
function strokeKind(it) {
  var pts = it.points, n = pts.length, b = bounds(it), w = b.x1 - b.x0, h = b.y1 - b.y0, size = Math.max(w, h);
  if (n < 2 || size < 2.5) return { kind: "dot" };
  var len = 0, i;
  for (i = 1; i < n; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  var chord = Math.hypot(pts[n - 1][0] - pts[0][0], pts[n - 1][1] - pts[0][1]);
  // turning: total and sharp corners
  var turn = 0, sharp = 0, flips = 0, lastSign = 0, prev = null;
  var simp = [pts[0]];
  for (i = 1; i < n; i++) if (Math.hypot(pts[i][0] - simp[simp.length - 1][0], pts[i][1] - simp[simp.length - 1][1]) >= Math.max(1.5, size / 25)) simp.push(pts[i]);
  for (i = 1; i < simp.length; i++) {
    var a = Math.atan2(simp[i][1] - simp[i - 1][1], simp[i][0] - simp[i - 1][0]);
    if (prev !== null) {
      var d = a - prev; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
      turn += d;
      if (Math.abs(d) > 1.0) sharp++;
      var sg = d > 0.15 ? 1 : d < -0.15 ? -1 : 0;
      if (sg && lastSign && sg !== lastSign) flips++;
      if (sg) lastSign = sg;
    }
    prev = a;
  }
  // a closed shape also turns where the end meets the start
  var closedNow = simp.length > 3 && Math.hypot(simp[simp.length - 1][0] - simp[0][0], simp[simp.length - 1][1] - simp[0][1]) < Math.max(3, 0.25 * size);
  if (closedNow) {
    var a1 = Math.atan2(simp[1][1] - simp[0][1], simp[1][0] - simp[0][0]), dd = a1 - prev;
    while (dd > Math.PI) dd -= 2 * Math.PI; while (dd < -Math.PI) dd += 2 * Math.PI;
    if (Math.abs(dd) > 1.0) sharp++;
  }
  if (chord / len > 0.92) {
    var ang = Math.abs(Math.atan2(pts[n - 1][1] - pts[0][1], pts[n - 1][0] - pts[0][0]) * 180 / Math.PI);
    if (ang > 90) ang = 180 - ang;
    if (ang < 20) return { kind: "line", dir: "across" };
    if (ang > 70) return { kind: "line", dir: "up and down" };
    var goesUp = (pts[n - 1][0] - pts[0][0]) * (pts[n - 1][1] - pts[0][1]) < 0;
    return { kind: "line", dir: goesUp ? "slanting up to the right" : "slanting down to the right" };
  }
  var closed = chord < Math.max(3, 0.25 * size) && len > 2 * size;
  if (len > 7 * (w + h) / 2 && flips > 6) return { kind: "scribble" };
  if (Math.abs(turn) > 3 * Math.PI && !closed) return { kind: "spiral" };
  if (closed) {
    var c = [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2], rs = pts.map(function (q) { return Math.hypot((q[0] - c[0]) / Math.max(w, 1), (q[1] - c[1]) / Math.max(h, 1)); });
    var mean = rs.reduce(function (s, r) { return s + r; }, 0) / rs.length;
    var sd = Math.sqrt(rs.reduce(function (s, r) { return s + (r - mean) * (r - mean); }, 0) / rs.length);
    var corners = sharp;
    if (corners === 3 || corners === 2) return { kind: "triangle" };
    if (corners === 4 || corners === 5) return { kind: w / h > 1.3 || h / w > 1.3 ? "rectangle" : "square" };
    if (sd / mean < 0.12 && sharp <= 1) return { kind: w / h > 1.3 || h / w > 1.3 ? "oval" : "circle" };
    return { kind: "loop" };
  }
  if (sharp >= 3 && flips >= 2) return { kind: "zigzag" };
  if (flips >= 2) return { kind: "wavy line" };
  return { kind: "curve" };
}
function kindOf(it) { if (it.type === "text") return "words"; return it.type === "shape" ? { circle: "circle", oval: "oval", square: "square", rectangle: "rectangle", triangle: "triangle", star: "star", heart: "heart", diamond: "diamond", line: "line", upline: "line" }[it.kind] : strokeKind(it).kind; }
function sizeWords(it) {
  var b = bounds(it), area = Math.max(b.x1 - b.x0, 1) * Math.max(b.y1 - b.y0, 1), long = Math.max(b.x1 - b.x0, b.y1 - b.y0);
  if (kindOf(it) === "line" || kindOf(it) === "dot") return long < 3 ? "tiny" : long < 15 ? "short" : long < 45 ? "" : "long";
  return area < 50 ? "tiny" : area < 300 ? "small" : area < 1500 ? "" : area < 4000 ? "big" : "very big";
}
function itemName(it, p) {
  if (it.label) return it.label + (it.fill && it.fillColor ? ", colored " + colorName(it.fillColor) : ", not colored yet") + ", " + it.where;
  if (it.type === "text") { var tc = center(it); return "the words \"" + it.text + "\" in " + colorName(it.color) + " " + placeWords(tc[0], tc[1]); }
  var k = kindOf(it), words = [];
  var sz = sizeWords(it); if (sz) words.push(sz);
  words.push(colorName(it.color));
  var coloredIn = it.fill && it.fillColor && it.fillColor !== it.color;
  if (it.fill && !coloredIn) words.push("filled");
  var name = k;
  if (it.type === "stroke") {
    var sk = strokeKind(it);
    if (k === "line") name = "line " + sk.dir;
    else if (["circle", "oval", "square", "rectangle", "triangle"].indexOf(k) >= 0) name = k + " drawn by hand";
  } else if (it.kind === "line") name = "line across";
  else if (it.kind === "upline") name = "line up and down";
  var c = center(it);
  return article(words.concat([name]).join(" ")) + (coloredIn ? " colored in " + colorName(it.fillColor) : "") + " " + placeWords(c[0], c[1]);
}
// ---- The artist's signature: kept apart from the drawing, so erasing and coloring never touch it --
var SIGN_CORNERS = [["bottomright", "Bottom right"], ["bottomleft", "Bottom left"], ["topright", "Top right"], ["topleft", "Top left"]];
var SIGN_SIZE = 5;
function cornerWords(id) { return { bottomright: "the bottom right corner", bottomleft: "the bottom left corner", topright: "the top right corner", topleft: "the top left corner" }[id] || "the bottom right corner"; }
function signatureBox(sig) {
  var tw = sig.text.length * SIGN_SIZE * 0.56, right = sig.corner !== "bottomleft" && sig.corner !== "topleft", top = sig.corner === "topright" || sig.corner === "topleft";
  var x = right ? PAGE - 4 - tw / 2 : 4 + tw / 2, y = top ? 3 + SIGN_SIZE / 2 : PAGE - 3 - SIGN_SIZE / 2;
  return { x: x, y: y, x0: x - tw / 2, x1: x + tw / 2, y0: y - SIGN_SIZE / 2, y1: y + SIGN_SIZE / 2 };
}
// Signs the picture (an empty name takes the signature off). Returns the words to say.
function signPicture(p, text, corner, color) {
  text = String(text || "").replace(/\s+/g, " ").trim().slice(0, 40);
  if (!text) { var had = !!p.signature; p.signature = null; p.changed = Date.now(); return had ? "Your signature is off the picture." : "There is no signature to take off."; }
  if (!cornerWords(corner) || !SIGN_CORNERS.some(function (c) { return c[0] === corner; })) corner = "bottomright";
  p.signature = { text: text, corner: corner, color: color || "black" }; p.changed = Date.now();
  return "You signed your picture \"" + text + "\" in " + colorName(p.signature.color) + ", in " + cornerWords(corner) + ".";
}
function signatureWords(p) { return p.signature ? "It is signed \"" + p.signature.text + "\" in " + cornerWords(p.signature.corner) + "." : ""; }
// The color you see most: the inside of a colored-in thing, otherwise its line.
function mainColor(it) { return it.fill && it.fillColor ? it.fillColor : it.color; }
// Things that have an inside, so they can be colored in.
function canColorIn(it) {
  if (it.type === "shape") return it.kind !== "line" && it.kind !== "upline";
  if (it.type === "stroke") return ["circle", "oval", "square", "rectangle", "triangle", "loop"].indexOf(strokeKind(it).kind) >= 0;
  return false;
}
// Things the spot is inside of, the smallest first (the pen in the middle of a circle is inside it).
function itemsAround(p, px, py) {
  var out = p.items.filter(function (it) { return canColorIn(it) && inside(it.type === "shape" ? outline(it) : it.points, px, py); });
  function area(it) { var b = bounds(it); return (b.x1 - b.x0) * (b.y1 - b.y0); }
  return out.sort(function (a, b) { return area(a) - area(b); });
}
// Where a color can go, for the question "Where do you want red?".
// Each choice: { kind: "item", item, label } or { kind: "page" } or { kind: "pen" }.
function colorChoices(p, x, y, color) {
  var out = [], seen = {}, name = colorName(color);
  function addItem(it, near) {
    if (seen[it.id]) return; seen[it.id] = true;
    var verb = canColorIn(it) ? "Color in " : "Make ";
    var label = verb + itemName(it, p) + (canColorIn(it) ? "" : " " + name);
    out.push({ kind: "item", item: it, near: near, label: (near ? "At the pen: " : "") + label });
  }
  itemsAt(p, x, y).concat(itemsAround(p, x, y)).forEach(function (it) { addItem(it, true); });
  out.push({ kind: "page", label: "The whole page, behind everything" });
  out.push({ kind: "pen", label: "My pen and shapes: draw in " + name + " from now on" });
  for (var k = p.items.length - 1; k >= 0; k--) addItem(p.items[k], false);
  return out;
}
// Puts the color there. Returns the words to say.
function applyColor(p, choice, color) {
  var name = colorName(color);
  if (choice.kind === "page") { p.page = color; p.changed = Date.now(); return "The page is " + name + " now."; }
  if (choice.kind === "pen") return "Your pen and shapes are " + name + " now.";
  var it = choice.item;
  if (p.items.indexOf(it) < 0) { for (var i = 0; i < p.items.length; i++) if (p.items[i].id === it.id) it = p.items[i]; }
  if (canColorIn(it)) { it.fill = true; it.fillColor = color; }
  else it.color = color;
  p.changed = Date.now();
  return "Done: " + itemName(it, p) + ".";
}
function article(s) { return (/^[aeiou]/i.test(s) ? "an " : "a ") + s; }

// ---- What the picture shows -----------------------------------------------------------------------
var WARM = { yellow: 1, orange: 1 }, GREENS = { green: 1, lightgreen: 1 }, BLUES = { blue: 1, lightblue: 1 };
function roundish(k) { return k === "circle" || k === "oval" || k === "loop" || k === "scribble" || k === "star"; }
function boxy(k) { return k === "square" || k === "rectangle"; }
function overlapX(a, b) { return Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0); }
// Things that look like something: a house, a tree, a sun, a flower, a person, grass, the sky, water...
function findScenes(p) {
  var used = {}, scenes = [], items = p.items;
  var info = items.map(function (it) { return { it: it, k: kindOf(it), b: bounds(it), c: center(it) }; });
  function take(list, name, label) { list.forEach(function (x) { used[x.it.id] = label || name; }); scenes.push({ name: name, items: list.map(function (x) { return x.it; }), at: placeWords(list[0].c[0], list[0].c[1]) }); }
  // things Draw It made know what they are
  var groups = {};
  info.forEach(function (x) { if (x.it.group) (groups[x.it.group] = groups[x.it.group] || []).push(x); });
  Object.keys(groups).forEach(function (g) { var list = groups[g]; take(list, list[0].it.groupName || "a drawing"); });
  // a house: a box with a triangle on top
  info.forEach(function (box) {
    if (used[box.it.id] || !boxy(box.k)) return;
    var roof = info.find(function (t) { return !used[t.it.id] && t.k === "triangle" && Math.abs(t.b.y1 - box.b.y0) < 8 && overlapX(t.b, box.b) > 0.5 * (box.b.x1 - box.b.x0); });
    if (roof) {
      var inner = info.filter(function (d) { return !used[d.it.id] && d !== box && d !== roof && d.b.x0 >= box.b.x0 - 1 && d.b.x1 <= box.b.x1 + 1 && d.b.y0 >= box.b.y0 - 1 && d.b.y1 <= box.b.y1 + 1; });
      take([box, roof].concat(inner), "a house");
    }
  });
  // a tree: a brown trunk with something green and round on top
  info.forEach(function (tr) {
    if (used[tr.it.id] || mainColor(tr.it) !== "brown" || !(tr.k === "line" || boxy(tr.k)) || (tr.b.y1 - tr.b.y0) < (tr.b.x1 - tr.b.x0)) return;
    var top = info.find(function (g) { return !used[g.it.id] && GREENS[mainColor(g.it)] && roundish(g.k) && g.c[1] < tr.c[1] && Math.abs(g.b.y1 - tr.b.y0) < 10 && overlapX(g.b, tr.b) > -3; });
    if (top) take([tr, top], "a tree");
  });
  // a flower: a green stem with a colorful round thing on top
  info.forEach(function (st) {
    if (used[st.it.id] || !GREENS[mainColor(st.it)] || st.k !== "line" || (st.b.y1 - st.b.y0) < (st.b.x1 - st.b.x0)) return;
    var bloom = info.find(function (f) { return !used[f.it.id] && !GREENS[mainColor(f.it)] && (roundish(f.k) || f.k === "heart") && Math.abs(f.b.y1 - st.b.y0) < 6 && overlapX(f.b, st.b) > -3; });
    if (bloom) take([st, bloom], "a flower");
  });
  // a person: a round head above a body line
  info.forEach(function (head) {
    if (used[head.it.id] || !(head.k === "circle" || head.k === "oval") || (head.b.x1 - head.b.x0) > 30) return;
    var body = info.find(function (l) { return !used[l.it.id] && l.k === "line" && (l.b.y1 - l.b.y0) > (l.b.x1 - l.b.x0) && Math.abs(l.b.y0 - head.b.y1) < 5 && overlapX(l.b, head.b) > -2; });
    if (body) {
      var limbs = info.filter(function (l) { return !used[l.it.id] && l !== body && l.k === "line" && l.b.y0 >= head.b.y1 - 2 && l.b.y1 <= body.b.y1 + 25 && overlapX(l.b, body.b) > -3; });
      take([head, body].concat(limbs.slice(0, 4)), "a person");
    }
  });
  info.forEach(function (x) {
    if (used[x.it.id]) return;
    var col = mainColor(x.it), wide = (x.b.x1 - x.b.x0) > 55;
    if (WARM[col] && (roundish(x.k) || x.k === "star") && x.c[1] < 45) take([x], "a sun");
    else if (x.k === "star" && x.c[1] < 50) take([x], "a star in the sky");
    else if (x.k === "heart") take([x], "a heart");
    else if (GREENS[col] && wide && x.c[1] > 66) take([x], "grass");
    else if (col === "brown" && wide && x.c[1] > 66) take([x], "the ground");
    else if (BLUES[col] && wide && x.c[1] < 30) take([x], "the sky");
    else if (BLUES[col] && (x.k === "wavy line" || (wide && x.c[1] > 55))) take([x], "water");
    else if ((col === "white" || col === "gray") && x.k === "circle" && x.c[1] < 40) take([x], "a moon");
    else if ((col === "white" || col === "gray" || col === "lightblue") && (x.k === "oval" || x.k === "loop" || x.k === "scribble") && x.c[1] < 40) take([x], "a cloud");
  });
  return { scenes: scenes, used: used };
}
function joinWords(list) { return list.length < 2 ? list.join("") : list.slice(0, -1).join(", ") + " and " + list[list.length - 1]; }
// The description read to the person when they are done (and any time they ask).
function describePicture(p) {
  p = fixPicture(p);
  if (p.book) return describeBook(p);
  var n = p.items.length, out = [];
  if (!n) return { summary: "The page is empty. It is " + colorName(p.page) + ". Draw something, then ask again.", lines: [] };
  var f = findScenes(p), names = f.scenes.map(function (s) { return s.name; });
  var counts = {}; names.forEach(function (x) { counts[x] = (counts[x] || 0) + 1; });
  var nice = Object.keys(counts).map(function (x) { var c = counts[x]; if (c === 1) return x; var noun = x.replace(/^an? /, ""); return c + " " + (noun === "grass" || noun === "water" || noun === "the sky" || noun === "the ground" ? noun : noun.replace(/ in the sky$/, "") + "s"); });
  var title = p.title ? "Your picture, " + p.title + ", " : "Your picture ";
  out.push(title + "has " + n + (n === 1 ? " thing" : " things") + " on a " + colorName(p.page) + " page.");
  if (nice.length) out.push("It looks like " + (f.scenes.length === n ? "" : "it has ") + joinWords(nice) + ".");
  var lines = [];
  f.scenes.forEach(function (s) {
    var parts = s.items.map(function (it) { return itemName(it, p); });
    lines.push(cap(s.name) + " " + s.at + ": " + joinWords(parts) + ".");
  });
  p.items.forEach(function (it) { if (!f.used[it.id]) lines.push(cap(itemName(it, p)) + "."); });
  // where the drawing is, and the colors
  var all = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 };
  p.items.forEach(function (it) { var b = bounds(it); all.x0 = Math.min(all.x0, b.x0); all.y0 = Math.min(all.y0, b.y0); all.x1 = Math.max(all.x1, b.x1); all.y1 = Math.max(all.y1, b.y1); });
  var spread = (all.x1 - all.x0) * (all.y1 - all.y0) / (PAGE * PAGE);
  out.push(spread > 0.6 ? "Your drawing fills most of the page." : spread > 0.2 ? "Your drawing covers part of the page, mostly " + placeWords((all.x0 + all.x1) / 2, (all.y0 + all.y1) / 2) + "." : "Your drawing is small, " + placeWords((all.x0 + all.x1) / 2, (all.y0 + all.y1) / 2) + ".");
  var cols = []; p.items.forEach(function (it) { [it.color, it.fill ? it.fillColor : null].forEach(function (id) { if (!id) return; var c = colorName(id); if (cols.indexOf(c) < 0) cols.push(c); }); });
  out.push("Colors: " + joinWords(cols) + ".");
  if (p.signature) out.push(signatureWords(p));
  return { summary: out.join(" "), lines: lines };
}
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function describeText(p) { var d = describePicture(p); return d.summary + (d.lines.length ? " " + d.lines.join(" ") : ""); }

// ---- Saved drawings ------------------------------------------------------------------------------------
function newSave() { return { pictures: [], current: null }; }
function fixSave(s) { s = s && typeof s === "object" ? s : {}; if (!Array.isArray(s.pictures)) s.pictures = []; s.pictures = s.pictures.map(fixPicture); if (!("current" in s)) s.current = null; return s; }
function storePicture(save, pic) {
  pic.changed = Date.now();
  if (!pic.title) pic.title = "Drawing " + (save.pictures.length + 1);
  var i = save.pictures.findIndex(function (x) { return x.made === pic.made; });
  var copy = JSON.parse(JSON.stringify(pic));
  if (i >= 0) save.pictures[i] = copy; else save.pictures.unshift(copy);
  return copy;
}
function pictureLine(pic) { var n = pic.items.length; return pic.title + ": " + n + (n === 1 ? " thing" : " things") + ", changed " + new Date(pic.changed).toLocaleDateString(); }

var HELP_TEXT = [
  "Awesome Blind Artists lets blind and sighted people draw with a keyboard or a touch screen, and tells you what you drew.",
  "The pen: arrow keys move the pen a little; hold Shift to move it further. Home, End, Page Up and Page Down move it slanting. As it moves you hear a tone: higher near the top of the page, lower near the bottom, and in your left or right ear for the sides. A bump means the edge of the page, and a click means the pen crossed something you drew.",
  "Space puts the pen down to draw, or lifts it up to move without drawing. The number keys 1 to 9 jump around the page like a phone keypad: 1 top left, 5 the middle, 9 bottom right.",
  "Shapes: Enter puts the chosen shape where the pen is. S chooses the next shape, C the next color, plus and minus the size, F fills shapes or not, T the thickness of the pen.",
  "W says where the pen is and what is there. Delete erases the thing under the pen. Control+Z undoes and Control+Y redoes. D describes your picture.",
  "With a touch screen: in Draw mode your finger draws. In Explore mode your finger tells you what is under it. The buttons around the page move the pen too, so you can draw with a screen reader.",
  "When you are done, press I'm done. You hear a description of your picture: what is in it, where, and the colors. Then you can save it, keep drawing, or save it as a picture file.",
  "More keys on the drawing page: the number pad moves the pen too. B changes the page color. P picks the pen, S the shapes. E turns on erasing, and X exploring. The square brackets jump from one thing you drew to the next. G goes to Draw It. Insert or slash starts writing words: type them, then Enter writes them where the pen is. Zero jumps to the middle. Escape lifts the pen, or goes back.",
  "Draw It: type what you want, like \"a red house with a sun and two trees on green grass\", or \"a snowman and three stars at night\", then press Draw It. It knows houses, trees, flowers, people, dogs, cats, cars, snowmen, mountains, the sun and moon, clouds, stars, birds, kites, balloons, rainbows, hearts, balls, apples, boats, fish, butterflies, smiley faces, shapes, grass, sky, water and roads, with colors, sizes like big and small, numbers, and places like top left.",
  "Coloring: every color has its own key. Hold Shift and press it: Shift+R red, Shift+O orange, Shift+Y yellow, Shift+G green, Shift+L light green, Shift+B blue, Shift+S light blue, like the sky, Shift+P purple, Shift+I pink, Shift+N brown, Shift+A gray, Shift+K black, Shift+W white. Then you are asked where you want the color: the thing at the pen first, then the whole page, your pen, and every other thing in your picture. Up and down arrows go through the choices, Enter picks one, or press its number. A shape or a closed shape you drew is colored in and keeps its outline; a line or words change color. The Color in button does the same with a touch or a mouse.",
  "Your signature: N signs your drawing, or press Sign my drawing. Type your signature, choose a corner and a color, then press Sign it. You can also choose to sign every drawing for you when you press I'm done. Erasing and coloring never touch your signature, and the description says it is signed.",
  "The coloring book: on the home page, press Coloring book. There are hundreds of pictures in groups: princesses, princes, cartoon friends, storybooks and movie classics, pets, farm animals, wild animals, birds, sea animals, bugs, reptiles and frogs, dinosaurs, nature and scenes like sunsets and mountains, things that go, food, places, and fun things. Most animals come in different positions, like standing, running, sitting and sleeping: choose the animal, then the position. You can also type a word in Find a picture, like horse running or sunset, or press Surprise me. Each picture is made of parts, like the roof, the door and the sun, and you hear a description of the picture first. The arrow keys go from part to part, and each part says where it is and its color. Then just press a letter to color that part: R red, O orange, Y yellow, G green, L light green, B blue, S light blue, P purple, I pink, N brown, A gray, K black, W white. U goes to the next part that is not colored yet. Space says the part again. Backspace takes the color off. C says the color keys. D describes your picture. Control+Z undoes. With a touch screen, touch a part, then a color button. Your coloring pages are kept in My drawings, and you can sign them too.",
  "Color by number: in the coloring book, tick Color by number before you choose a picture. Every part then has a number, and every number stands for a color, like 1 is light blue and 2 is green. Each part tells you its number and color. Press the number to color the part with that color, or a letter for any color you like. C says the numbers and the color keys. The numbers are printed on the parts that are not colored yet, and the description tells you how many parts have their number's color. Every picture in the book can be colored by number.",
  "Sending a picture: when you are done, or in My drawings, press Send, or press Send a picture on the home page. Type an email address or a phone number, and your message. You can add the description of the picture, so someone who cannot see it can hear it too. Then press Send by email or Send by text message. On a phone, your email app or messages app opens with the picture attached. On a Linux computer, the app sends the email itself, with the picture inside the message: the first time, it asks which email address to send from (Settings, Email for sending pictures). On Windows, your email program opens. Text messages from a Linux computer are free and need no phone for Verizon and Google Fi phones: choose their phone company, and the app sends a picture text through your email. For other phone companies, send it by email, or pair your own phone with KDE Connect over Wi-Fi.",
  "Wallpaper and screen saver: when you are done, or in My drawings, Use as my wallpaper puts your picture on your desktop or phone, and Use in my screen saver adds it to your screen saver's pictures. In a web browser or on an iPhone, Save as a picture file, then choose it in your wallpaper settings.",
  "Your drawings are kept in My drawings, for each person."
].join("\n\n");


// ---- Draw It: draw what you describe in words -------------------------------------------------------
// Each thing is drawn from shapes and lines. They are kept together (a group), so the description
// can say "a house" again. Sizes are about how tall the thing is, on the 100 by 100 page.
var STOP_WORDS = /^(a|an|the|of|in|on|at|to|is|are|please|draw|make|me|my|some|picture|drawing|i|want|like|would|and|it|that|there|very|by|for|page|background|night|dark|time|sunny|day|happy|nice|pretty|cute|can|you|who|has|have|its|it's|out|up|down|front|behind|top|bottom|left|right|middle|center|centre|sky|ground|this|these|those|we|our|lots)$/;
var NUMBERS = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, some: 3, few: 3, many: 5, lots: 5 };
var SIZE_WORDS = { tiny: 0.45, little: 0.65, small: 0.65, big: 1.4, large: 1.4, huge: 1.8, giant: 1.8, enormous: 1.8 };
var COLOR_WORDS = { black: "black", red: "red", orange: "orange", yellow: "yellow", gold: "yellow", golden: "yellow", green: "green", "light green": "lightgreen",
  blue: "blue", "light blue": "lightblue", "sky blue": "lightblue", navy: "blue", purple: "purple", violet: "purple", pink: "pink", brown: "brown", gray: "gray", grey: "gray",
  silver: "gray", white: "white" };
// where things go when you do not say: [x, y]; "ground" things stand on the grass in a row
var THINGS = {
  house: { zone: "ground", size: 30, parts: { roof: "red", walls: "orange", door: "brown", window: "lightblue" } },
  tree: { zone: "ground", size: 34, parts: { trunk: "brown", leaves: "green" } },
  flower: { zone: "ground", size: 16, parts: { stem: "green", petals: "pink" } },
  person: { zone: "ground", size: 26, parts: { body: "black" }, words: ["people", "man", "woman", "boy", "girl", "kid", "child", "children", "me", "friend", "friends", "stick figure"] },
  dog: { zone: "ground", size: 16, parts: { body: "brown" }, words: ["puppy", "dogs"] },
  cat: { zone: "ground", size: 15, parts: { body: "orange" }, words: ["kitten", "kitty", "cats"] },
  car: { zone: "ground", size: 16, parts: { body: "red", wheels: "black" }, words: ["truck", "cars"] },
  snowman: { zone: "ground", size: 32, parts: { body: "white", hat: "black" }, words: ["snowmen"] },
  mountain: { zone: "back", size: 45, parts: { body: "gray", snow: "white" }, words: ["mountains", "hill", "hills"] },
  sun: { at: [80, 16], size: 18, parts: { body: "yellow" } },
  moon: { at: [80, 16], size: 14, parts: { body: "gray" } },
  cloud: { zone: "sky", size: 12, parts: { body: "gray" }, words: ["clouds"] },
  star: { zone: "sky", size: 8, parts: { body: "yellow" }, words: ["stars"] },
  bird: { zone: "sky", size: 8, parts: { body: "black" }, words: ["birds"] },
  kite: { zone: "sky", size: 14, parts: { body: "red", string: "black" } },
  balloon: { zone: "sky", size: 12, parts: { body: "red", string: "black" }, words: ["balloons"] },
  rainbow: { at: [50, 36], size: 40, parts: {} },
  heart: { zone: "free", size: 18, parts: { body: "red" }, words: ["hearts"] },
  ball: { zone: "ground", size: 8, parts: { body: "red" }, words: ["balls"] },
  apple: { zone: "free", size: 12, parts: { body: "red", stem: "brown" }, words: ["apples"] },
  boat: { zone: "water", size: 16, parts: { body: "brown", sail: "white" }, words: ["ship", "boats"] },
  fish: { zone: "water", size: 10, parts: { body: "orange" }, words: ["fishes"] },
  butterfly: { zone: "sky", size: 12, parts: { wings: "purple", body: "black" }, words: ["butterflies"] },
  face: { zone: "free", size: 30, parts: { body: "yellow" }, words: ["smiley", "smiley face", "happy face", "smile"] },
  circle: { zone: "free", size: 18, parts: { body: "blue" }, words: ["circles"] },
  square: { zone: "free", size: 18, parts: { body: "blue" }, words: ["squares", "box"] },
  triangle: { zone: "free", size: 18, parts: { body: "blue" }, words: ["triangles"] },
  diamond: { zone: "free", size: 18, parts: { body: "blue" }, words: ["diamonds"] },
  grass: { layer: "grass", parts: { body: "green" }, words: ["lawn", "field", "meadow", "ground"] },
  sky: { layer: "sky", parts: { body: "lightblue" } },
  water: { layer: "water", parts: { body: "blue" }, words: ["sea", "ocean", "lake", "river", "pond", "waves"] },
  road: { layer: "road", parts: { body: "gray" }, words: ["street", "path"] }
};
var WORD_TO_THING = {};
Object.keys(THINGS).forEach(function (k) { WORD_TO_THING[k] = k; WORD_TO_THING[k + "s"] = k; (THINGS[k].words || []).forEach(function (w) { WORD_TO_THING[w] = k; }); });
var PART_WORDS = { roof: "roof", walls: "walls", wall: "walls", door: "door", window: "window", windows: "window", trunk: "trunk", leaves: "leaves", petals: "petals", petal: "petals",
  stem: "stem", wheels: "wheels", wheel: "wheels", hat: "hat", snow: "snow", wings: "wings", sail: "sail", string: "string", shirt: "body", body: "body" };
var PLACE_WORDS = [["top left", [20, 18]], ["top right", [80, 18]], ["bottom left", [20, 78]], ["bottom right", [80, 78]], ["upper left", [20, 18]], ["upper right", [80, 18]],
  ["lower left", [20, 78]], ["lower right", [80, 78]], ["in the sky", [50, 20]], ["at the top", [50, 18]], ["on top", [50, 18]], ["at the bottom", [50, 80]], ["on the left", [20, 55]],
  ["on the right", [80, 55]], ["in the middle", [50, 50]], ["in the center", [50, 50]], ["in the centre", [50, 50]]];

function nearWord(w, list) {     // forgive a small typing mistake: "hous" is house, "tre" is tree
  if (list[w]) return list[w];
  if (w.length < 3 || STOP_WORDS.test(w)) return null;
  for (var k in list) { if (Math.abs(k.length - w.length) <= 1 && editDistance(k, w) <= 1) return list[k]; }
  return null;
}
function editDistance(a, b) {
  var d = []; for (var i = 0; i <= a.length; i++) { d[i] = [i]; for (var j = 1; j <= b.length; j++) d[i][j] = i ? Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) : j; }
  return d[a.length][b.length];
}
// Read a description into a list of things: { thing, count, scale, color, parts, at }.
function readWish(text) {
  var t = " " + String(text || "").toLowerCase().replace(/[^a-z0-9' ,.;!?-]+/g, " ").replace(/-/g, " ") + " ";
  var page = null, unknown = [];
  if (/\b(at night|night time|nighttime|in the dark|dark sky)\b/.test(t)) page = "black";
  var bg = t.match(/\b(?:on an? |with an? )?([a-z ]+?) (?:page|background)\b/);
  if (bg) { var bgc = COLOR_WORDS[bg[1].trim()] || COLOR_WORDS[bg[1].trim().split(" ").pop()]; if (bgc) page = bgc; }
  var pieces = t.split(/,|;|\.|!|\?| and | with | next to | beside | near | under | above | below | on top of | then | plus | also /);
  var out = [], last = null;
  pieces.forEach(function (raw) {
    var piece = " " + raw.trim() + " ";
    if (!raw.trim()) return;
    var at = null;
    PLACE_WORDS.forEach(function (pw) { if (!at && piece.indexOf(" " + pw[0] + " ") >= 0) { at = pw[1]; piece = piece.replace(" " + pw[0] + " ", " "); } });
    var words = piece.trim().split(/\s+/), count = 1, scale = 1, color = null, part = null, found = false, leftover = [];
    for (var i = 0; i < words.length; i++) {
      var w = words[i], two = i + 1 < words.length ? w + " " + words[i + 1] : "";
      if (two && COLOR_WORDS[two]) { color = COLOR_WORDS[two]; i++; continue; }
      var thing = null;
      if (two && WORD_TO_THING[two]) { thing = WORD_TO_THING[two]; i++; }
      else if (/^\d+$/.test(w)) { count = Math.min(10, parseInt(w, 10)); continue; }
      else if (NUMBERS[w] !== undefined) { count = NUMBERS[w]; continue; }
      else if (SIZE_WORDS[w]) { scale = SIZE_WORDS[w]; continue; }
      else if (COLOR_WORDS[w]) { color = COLOR_WORDS[w]; continue; }
      else if (PART_WORDS[w]) { part = PART_WORDS[w]; if (last && color) { last.parts[part] = color; color = null; } continue; }
      else thing = nearWord(w, WORD_TO_THING);
      if (thing) {
        // "grass" or "sky" with "page" or "background" is the page color, not a thing
        if (!((thing === "grass" || thing === "sky") && /\b(page|background)\b/.test(piece))) {
          var wish = { thing: thing, count: count, scale: scale, color: color, parts: {}, at: at };
          out.push(wish); last = wish; found = true;
        }
        count = 1; scale = 1; color = null;
        continue;
      }
      if (!STOP_WORDS.test(w)) leftover.push(w);
    }
    if (leftover.length && !found) unknown.push(leftover.join(" "));
    else if (leftover.length) unknown.push(leftover.join(" "));
  });
  return { things: out, page: page, unknown: unknown };
}

// Drawing each thing from shapes. g = group id, x/y = where it stands (its bottom middle for ground things).
function drawThing(p, wish, x, y, s, g) {
  var name = wish.thing, col = function (part) { return wish.parts[part] || (part === "body" && wish.color) || (Object.keys(THINGS[name].parts)[0] === part && wish.color) || THINGS[name].parts[part]; };
  var made = [];
  function box(kind, cx, cy, w, h, color, fill, width) { var it = addBox(p, kind, cx, cy, w, h, color, fill, width); made.push(it); return it; }
  function line(points, color, width) { var it = { id: p.next++, type: "stroke", color: color, width: width || 1.6, points: points.map(function (q) { return [Math.round(clamp(q[0]) * 10) / 10, Math.round(clamp(q[1]) * 10) / 10]; }) }; p.items.push(it); made.push(it); return it; }
  switch (name) {
    case "house":
      box("square", x, y - s / 2, s, s, col("walls"), true);
      box("triangle", x, y - s - s * 0.35, s * 1.2, s * 0.7, col("roof"), true);
      box("rectangle", x, y - s * 0.18, s * 0.25, s * 0.36, col("door"), true);
      box("square", x - s * 0.28, y - s * 0.68, s * 0.2, s * 0.2, col("window"), true);
      box("square", x + s * 0.28, y - s * 0.68, s * 0.2, s * 0.2, col("window"), true);
      break;
    case "tree":
      box("upline", x, y - s * 0.3, 0, s * 0.6, col("trunk"), false, 3.2);
      box("circle", x, y - s * 0.6 - s * 0.25, s * 0.5, s * 0.5, col("leaves"), true);
      break;
    case "flower":
      box("upline", x, y - s * 0.35, 0, s * 0.7, col("stem"), false, 1.6);
      box("circle", x, y - s * 0.7 - s * 0.15, s * 0.3, s * 0.3, col("petals"), true);
      box("circle", x, y - s * 0.85, s * 0.1, s * 0.1, "yellow", true);
      break;
    case "person":
      var c = col("body"), hr = s * 0.15;
      box("circle", x, y - s + hr, hr * 2, hr * 2, c, false, 1.6);
      line([[x, y - s + hr * 2], [x, y - s * 0.35]], c);
      line([[x, y - s * 0.62], [x - s * 0.22, y - s * 0.48]], c); line([[x, y - s * 0.62], [x + s * 0.22, y - s * 0.48]], c);
      line([[x, y - s * 0.35], [x - s * 0.15, y]], c); line([[x, y - s * 0.35], [x + s * 0.15, y]], c);
      break;
    case "dog": case "cat":
      var bc = col("body");
      box("oval", x, y - s * 0.35, s, s * 0.45, bc, true);
      box("circle", x + s * 0.5, y - s * 0.7, s * 0.4, s * 0.4, bc, true);
      box("triangle", x + s * (name === "cat" ? 0.42 : 0.38), y - s * 0.95, s * 0.14, s * 0.18, bc, true);
      box("triangle", x + s * (name === "cat" ? 0.6 : 0.64), y - s * 0.95, s * 0.14, s * 0.18, bc, true);
      line([[x - s * 0.3, y - s * 0.2], [x - s * 0.3, y]], bc, 1.6); line([[x + s * 0.3, y - s * 0.2], [x + s * 0.3, y]], bc, 1.6);
      line([[x - s * 0.5, y - s * 0.4], [x - s * 0.75, y - s * (name === "cat" ? 0.8 : 0.6)]], bc, 1.6);
      break;
    case "car":
      box("rectangle", x, y - s * 0.4, s * 1.6, s * 0.4, col("body"), true);
      box("rectangle", x, y - s * 0.72, s * 0.9, s * 0.3, col("body"), true);
      box("circle", x - s * 0.5, y - s * 0.15, s * 0.3, s * 0.3, col("wheels"), true);
      box("circle", x + s * 0.5, y - s * 0.15, s * 0.3, s * 0.3, col("wheels"), true);
      break;
    case "snowman":
      var sb = col("body");
      box("circle", x, y - s * 0.22, s * 0.44, s * 0.44, sb, true, 1.6);
      box("circle", x, y - s * 0.6, s * 0.32, s * 0.32, sb, true, 1.6);
      box("circle", x, y - s * 0.86, s * 0.22, s * 0.22, sb, true, 1.6);
      box("rectangle", x, y - s * 1.02, s * 0.2, s * 0.12, col("hat"), true);
      break;
    case "mountain":
      box("triangle", x, y - s / 2, s * 1.4, s, col("body"), true);
      box("triangle", x, y - s * 0.86, s * 0.4, s * 0.28, col("snow"), true);
      break;
    case "sun":
      box("circle", x, y, s, s, col("body"), true);
      for (var k = 0; k < 8; k++) { var a = k * Math.PI / 4; line([[x + Math.cos(a) * s * 0.65, y + Math.sin(a) * s * 0.65], [x + Math.cos(a) * s * 0.95, y + Math.sin(a) * s * 0.95]], col("body"), 1.6); }
      break;
    case "moon": box("circle", x, y, s, s, col("body"), true); break;
    case "cloud":
      box("oval", x, y, s * 1.6, s * 0.8, col("body"), true); box("oval", x + s * 0.5, y - s * 0.3, s * 1.1, s * 0.7, col("body"), true);
      break;
    case "star": box("star", x, y, s, s, col("body"), true); break;
    case "bird": line([[x - s / 2, y - s * 0.2], [x - s * 0.2, y], [x, y - s * 0.1], [x + s * 0.2, y], [x + s / 2, y - s * 0.2]], col("body"), 1.6); break;
    case "kite":
      box("diamond", x, y, s * 0.7, s, col("body"), true);
      line([[x, y + s / 2], [x - s * 0.2, y + s], [x + s * 0.1, y + s * 1.5], [x - s * 0.1, y + s * 2]], col("string"), 0.8);
      break;
    case "balloon":
      box("oval", x, y, s * 0.8, s, col("body"), true);
      line([[x, y + s / 2], [x + s * 0.1, y + s], [x - s * 0.1, y + s * 1.5]], col("string"), 0.8);
      break;
    case "rainbow":
      ["red", "orange", "yellow", "green", "blue", "purple"].forEach(function (rc, i) {
        var r = s - i * 3.2, pts = [];
        for (var j = 0; j <= 24; j++) { var an = Math.PI + j / 24 * Math.PI; pts.push([x + r * Math.cos(an), y + 8 + r * 0.8 * Math.sin(an)]); }
        line(pts, rc, 3.2);
      });
      break;
    case "heart": box("heart", x, y, s, s, col("body"), true); break;
    case "ball": box("circle", x, y - s / 2, s, s, col("body"), true); break;
    case "apple": box("circle", x, y, s, s, col("body"), true); line([[x, y - s / 2], [x + s * 0.1, y - s * 0.8]], col("stem"), 1.6); break;
    case "boat":
      box("rectangle", x, y - s * 0.1, s * 1.4, s * 0.3, col("body"), true);
      box("upline", x, y - s * 0.6, 0, s * 0.8, "black", false, 1.6);
      box("triangle", x + s * 0.22, y - s * 0.6, s * 0.4, s * 0.6, col("sail"), true);
      break;
    case "fish":
      box("oval", x, y, s, s * 0.55, col("body"), true);
      box("triangle", x - s * 0.62, y, s * 0.35, s * 0.4, col("body"), true);
      break;
    case "butterfly":
      box("oval", x - s * 0.3, y, s * 0.55, s * 0.75, col("wings"), true); box("oval", x + s * 0.3, y, s * 0.55, s * 0.75, col("wings"), true);
      box("upline", x, y, 0, s * 0.8, col("body"), false, 1.6);
      break;
    case "face":
      box("circle", x, y, s, s, col("body"), true);
      box("circle", x - s * 0.18, y - s * 0.12, s * 0.1, s * 0.1, "black", true); box("circle", x + s * 0.18, y - s * 0.12, s * 0.1, s * 0.1, "black", true);
      var sm = []; for (var q = 0; q <= 12; q++) { var aq = Math.PI * 0.15 + q / 12 * Math.PI * 0.7; sm.push([x + Math.cos(aq) * s * 0.28, y + Math.sin(aq) * s * 0.28]); }
      line(sm, "black", 1.6);
      break;
    case "circle": case "square": case "triangle": case "diamond":
      box(name, x, y, s, s, col("body"), true); break;
  }
  made.forEach(function (it) { it.group = g; it.groupName = article(((wish.color && name !== "rainbow") ? colorName(wish.color) + " " : "") + (name === "face" ? "smiley face" : name)); });
  return made;
}
function drawLayer(p, wish, g) {
  var c = wish.color || THINGS[wish.thing].parts.body, made = [];
  if (wish.thing === "grass") made.push(addBox(p, "rectangle", 50, 90, 100, 20, c, true));
  else if (wish.thing === "sky") made.push(addBox(p, "rectangle", 50, 15, 100, 30, c, true));
  else if (wish.thing === "road") made.push(addBox(p, "rectangle", 50, 92, 100, 12, c, true));
  else if (wish.thing === "water") {
    made.push(addBox(p, "rectangle", 50, 90, 100, 20, c, true));
    for (var r = 0; r < 2; r++) { var pts = []; for (var i = 0; i <= 40; i++) pts.push([i * 2.5, 84 + r * 7 + Math.sin(i * 0.9) * 1.5]); var st = { id: p.next++, type: "stroke", color: "white", width: 0.8, points: pts }; p.items.push(st); made.push(st); }
  }
  made.forEach(function (it) { it.group = g; it.groupName = wish.thing === "grass" ? "grass" : wish.thing === "sky" ? "the sky" : wish.thing === "road" ? "a road" : "water"; });
  return made;
}
// Draw what the words describe on the picture. Returns what was drawn and what was not understood.
function drawFromWords(p, text) {
  var wish = readWish(text), drawn = [];
  if (wish.page) p.page = wish.page;
  var layers = wish.things.filter(function (w) { return THINGS[w.thing].layer; });
  var rest = wish.things.filter(function (w) { return !THINGS[w.thing].layer; });
  var hasWater = layers.some(function (w) { return w.thing === "water"; });
  var groundY = layers.some(function (w) { return w.thing === "grass" || w.thing === "road"; }) || hasWater ? 82 : 86;
  layers.forEach(function (w) { var g = "g" + p.next; drawLayer(p, w, g); drawn.push(THINGS[w.thing].layer === "sky" ? "the sky" : w.thing); });
  // things that stand on the ground go in a row, left to right, in the order you said them
  var ground = [], sky = [], water = [], free = [], back = [];
  rest.forEach(function (w) { for (var i = 0; i < w.count; i++) { var z = THINGS[w.thing].zone || "fixed"; ({ ground: ground, sky: sky, water: water, free: free, back: back })[z] ? ({ ground: ground, sky: sky, water: water, free: free, back: back })[z].push(w) : free.push(w); } });
  function spread(list, y0, from, to) { return list.map(function (w, i) { return [from + (to - from) * (i + 0.5) / list.length, y0]; }); }
  var spots = new Map();
  spread(back, groundY, 10, 90).forEach(function (s, i) { spots.set(back[i], spots.get(back[i]) || []); spots.get(back[i]).push(s); });
  spread(ground, groundY, 8, 92).forEach(function (s, i) { spots.set(ground[i], spots.get(ground[i]) || []); spots.get(ground[i]).push(s); });
  spread(sky, 14, 8, 70).forEach(function (s, i) { s[1] = 12 + (i % 2) * 10; spots.set(sky[i], spots.get(sky[i]) || []); spots.get(sky[i]).push(s); });
  spread(water, 90, 15, 85).forEach(function (s, i) { s[1] = water[i].thing === "boat" ? 83 : 92; spots.set(water[i], spots.get(water[i]) || []); spots.get(water[i]).push(s); });
  spread(free, 50, 15, 85).forEach(function (s, i) { spots.set(free[i], spots.get(free[i]) || []); spots.get(free[i]).push(s); });
  var order = back.concat(rest.filter(function (w) { return back.indexOf(w) < 0; }));
  var seen = new Set();
  order.forEach(function (w) {
    if (seen.has(w)) return; seen.add(w);
    var list = spots.get(w) || [], fixed = THINGS[w.thing].at;
    for (var i = 0; i < w.count; i++) {
      var pos = w.at ? [w.at[0] + (i - (w.count - 1) / 2) * 14, w.at[1] + (THINGS[w.thing].zone === "ground" ? 15 : 0)] : fixed ? [fixed[0] - i * 15, fixed[1]] : (list[i] || [50, 50]);
      var s = (THINGS[w.thing].size || 20) * w.scale * (THINGS[w.thing].zone === "ground" && ground.length > 4 ? 0.8 : 1);
      drawThing(p, w, clamp(pos[0]), clamp(pos[1]), s, "g" + p.next);
    }
    drawn.push((w.count > 1 ? w.count + " " : "") + (w.color ? colorName(w.color) + " " : "") + (w.thing === "face" ? "smiley face" : w.thing) + (w.count > 1 && !/s$/.test(w.thing) ? (w.thing === "fish" ? "" : w.thing === "butterfly" ? "" : "s") : ""));
  });
  drawn = drawn.map(function (d) { return d.replace(/^1 /, "").replace(/butterfly$/, "butterfly").replace(/(\d+ .*?)butterfly$/, "$1butterflies"); });
  p.changed = Date.now();
  return { drawn: drawn, unknown: wish.unknown, page: wish.page };
}
function drawItWords(res) {
  var out = res.drawn.length ? "I drew " + joinWords(res.drawn) + "." : "I could not find anything to draw in those words.";
  if (res.page) out += " The page is " + colorName(res.page) + ".";
  if (res.unknown.length) out += " I don't know how to draw: " + joinWords(res.unknown) + ". Try words like house, tree, sun, flower, person, dog, cat, car, star, heart, rainbow, grass, sky or water.";
  return out;
}
var DRAWABLE = Object.keys(THINGS);

// ---- Painting: the same steps for the screen, picture files and wallpapers -------------------------
// Returns a list of { op: "path", pts, color, fill, width, closed } and { op: "text", ... } in page units.
function paintOps(p) {
  var ops = [];
  p.items.forEach(function (it) {
    if (it.type === "text") { ops.push({ op: "text", text: it.text, x: it.x, y: it.y, size: it.size, color: colorHex(it.color) }); return; }
    if (it.type === "stroke") {
      if (it.points.length === 1) ops.push({ op: "dot", x: it.points[0][0], y: it.points[0][1], r: Math.max(0.8, it.width), color: colorHex(it.color) });
      else if (it.fill && canColorIn(it)) ops.push({ op: "path", pts: it.points, color: colorHex(it.fillColor || it.color), edge: colorHex(it.color), fill: true, width: it.width, closed: true });
      else ops.push({ op: "path", pts: it.points, color: colorHex(it.color), fill: false, width: it.width, closed: false });
      return;
    }
    var pts = outline(it), closed = it.kind !== "line" && it.kind !== "upline";
    // a white thing on a white page still shows its edge
    var inner = it.fill && it.fillColor ? it.fillColor : it.color;
    var edge = it.fill && inner === it.color && (it.color === p.page || it.color === "white") ? "#8a8f98" : colorHex(it.color);
    ops.push({ op: "path", pts: pts, color: colorHex(inner), edge: edge, fill: it.fill && closed, width: it.width, closed: closed });
  });
  if (p.byNumber) p.items.forEach(function (it) {
    if (!it.label || !it.num || it.fill || !it.spot) return;
    ops.push({ op: "text", text: String(it.num), x: it.spot[0], y: it.spot[1], size: Math.max(2.2, Math.min(5, Math.min(it.w || 5, it.h || 5) * 0.45)), color: "#555555" });
  });
  if (p.signature) {
    var sb = signatureBox(p.signature), sc = p.signature.color === p.page ? (p.page === "black" ? "white" : "black") : p.signature.color;
    var light = { white: 1, yellow: 1, lightgreen: 1, lightblue: 1, pink: 1 }[sc];
    ops.push({ op: "text", text: p.signature.text, x: sb.x, y: sb.y, size: SIGN_SIZE, color: colorHex(sc), font: "signature", halo: light ? "#222222" : "#ffffff" });
  }
  return ops;
}
// Where the page goes in a picture of w by h pixels: the page is square and centered.
function fitPage(w, h) { var s = Math.min(w, h) / PAGE; return { scale: s, x: (w - PAGE * s) / 2, y: (h - PAGE * s) / 2 }; }

// ---- The coloring book -----------------------------------------------------------------------------
// Original line pictures, each made of named parts. Each part: [name, where it is, kind, x, y, w, h]
// for a shape, or [name, where it is, "poly", [[x, y], ...]] for any outline. Parts listed first lie
// behind later ones. In the coloring book the letter keys color the part you are on (COLOR_KEYS).
function arcBand(cx, cy, r1, r2) {
  var pts = [], i, a;
  for (i = 0; i <= 24; i++) { a = Math.PI + i / 24 * Math.PI; pts.push([cx + r2 * Math.cos(a), cy + r2 * Math.sin(a)]); }
  for (i = 24; i >= 0; i--) { a = Math.PI + i / 24 * Math.PI; pts.push([cx + r1 * Math.cos(a), cy + r1 * Math.sin(a)]); }
  return pts.map(function (q) { return [Math.round(q[0] * 10) / 10, Math.round(q[1] * 10) / 10]; });
}
var BOOK = [
  { id: "house", title: "A House", about: "A little house with a pointed roof, a chimney, a door and two windows. It stands on the grass, with the sun in the sky.", parts: [
    ["the sky", "behind everything at the top of the page", "rectangle", 50, 35, 100, 70],
    ["the grass", "along the bottom of the page", "rectangle", 50, 85, 100, 30],
    ["the sun", "in the top right corner of the sky", "circle", 85, 15, 16, 16],
    ["the chimney", "sticking up from the right side of the roof", "rectangle", 58, 33, 6, 12],
    ["the roof", "a big triangle on top of the house", "triangle", 45, 36, 50, 20],
    ["the walls", "the big square part of the house, in the middle", "rectangle", 45, 62, 40, 32],
    ["the door", "in the middle of the walls, at the bottom", "rectangle", 45, 70, 10, 16],
    ["the left window", "on the walls, left of the door", "square", 33, 56, 8, 8],
    ["the right window", "on the walls, right of the door", "square", 57, 56, 8, 8]] },
  { id: "cat", title: "A Cat", about: "A cat sitting down and looking at you, with two pointed ears, round eyes, a little nose and a long curly tail.", parts: [
    ["the background", "the whole page behind the cat", "rectangle", 50, 50, 100, 100],
    ["the tail", "curling up on the right side of the cat", "poly", [[68, 76], [80, 70], [88, 58], [88, 46], [83, 46], [83, 57], [77, 66], [66, 71]]],
    ["the body", "the big oval at the bottom", "oval", 50, 70, 40, 30],
    ["the left ear", "a pointed ear on the top left of the head", "poly", [[37, 33], [39, 16], [48, 27]]],
    ["the right ear", "a pointed ear on the top right of the head", "poly", [[63, 33], [61, 16], [52, 27]]],
    ["the head", "the circle on top of the body", "circle", 50, 39, 30, 28],
    ["the left eye", "on the left side of the face", "circle", 44, 36, 5, 5],
    ["the right eye", "on the right side of the face", "circle", 56, 36, 5, 5],
    ["the nose", "a little triangle between the eyes, a bit lower", "poly", [[48, 42], [52, 42], [50, 45]]]] },
  { id: "fish", title: "A Fish in the Sea", about: "A fish swimming to the left in the sea, with a tail, a fin on its back and one big eye. Bubbles float up, and seaweed grows from the sand.", parts: [
    ["the water", "the whole sea behind everything", "rectangle", 50, 50, 100, 100],
    ["the sand", "along the bottom of the page", "rectangle", 50, 93, 100, 14],
    ["the seaweed", "growing up from the sand on the right", "poly", [[80, 88], [78, 76], [83, 66], [80, 56], [84, 56], [87, 66], [82, 76], [85, 88]]],
    ["the tail", "a triangle on the right end of the fish", "poly", [[64, 50], [80, 38], [80, 62]]],
    ["the top fin", "on the fish's back", "poly", [[36, 41], [46, 30], [54, 41]]],
    ["the fish's body", "the big oval in the middle", "oval", 44, 50, 42, 24],
    ["the eye", "near the front of the fish, on the left", "circle", 32, 47, 5, 5],
    ["the big bubble", "above the fish's mouth", "circle", 18, 30, 7, 7],
    ["the small bubble", "higher up, above the big bubble", "circle", 22, 18, 4, 4]] },
  { id: "flower", title: "A Flower", about: "One big flower with six round petals around its middle. It has a tall stem with a leaf, growing in the grass.", parts: [
    ["the sky", "behind the flower", "rectangle", 50, 40, 100, 80],
    ["the grass", "along the bottom of the page", "rectangle", 50, 90, 100, 20],
    ["the stem", "the tall thin part going down to the grass", "rectangle", 50, 66, 4, 48],
    ["the leaf", "on the right side of the stem", "poly", [[52, 70], [62, 60], [72, 62], [64, 70], [52, 74]]],
    ["the top petal", "above the middle of the flower", "circle", 50, 20, 14, 14],
    ["the top right petal", "up and to the right of the middle", "circle", 60, 26, 14, 14],
    ["the bottom right petal", "down and to the right of the middle", "circle", 60, 38, 14, 14],
    ["the bottom petal", "below the middle of the flower", "circle", 50, 44, 14, 14],
    ["the bottom left petal", "down and to the left of the middle", "circle", 40, 38, 14, 14],
    ["the top left petal", "up and to the left of the middle", "circle", 40, 26, 14, 14],
    ["the middle of the flower", "the round center with the petals around it", "circle", 50, 32, 12, 12]] },
  { id: "butterfly", title: "A Butterfly", about: "A butterfly with its four wings open, two big ones on top and two smaller ones below, a long body, a round head and two feelers.", parts: [
    ["the background", "the whole page behind the butterfly", "rectangle", 50, 50, 100, 100],
    ["the top left wing", "the big wing on the upper left", "oval", 34, 38, 30, 24],
    ["the top right wing", "the big wing on the upper right", "oval", 66, 38, 30, 24],
    ["the bottom left wing", "the smaller wing on the lower left", "oval", 38, 62, 22, 18],
    ["the bottom right wing", "the smaller wing on the lower right", "oval", 62, 62, 22, 18],
    ["the spot on the top left wing", "in the middle of the top left wing", "circle", 32, 38, 8, 8],
    ["the spot on the top right wing", "in the middle of the top right wing", "circle", 68, 38, 8, 8],
    ["the body", "the long thin part down the middle", "oval", 50, 52, 7, 42],
    ["the head", "the circle on top of the body", "circle", 50, 28, 9, 9],
    ["the left feeler", "going up and left from the head", "poly", [[48, 25], [40, 12], [42, 11], [49, 24]]],
    ["the right feeler", "going up and right from the head", "poly", [[52, 25], [60, 12], [58, 11], [51, 24]]]] },
  { id: "snowman", title: "A Snowman", about: "A snowman made of three snowballs, with a tall hat, two eyes, a pointed carrot nose and two buttons, standing in the snow.", parts: [
    ["the sky", "behind the snowman", "rectangle", 50, 40, 100, 80],
    ["the snowy ground", "along the bottom of the page", "rectangle", 50, 90, 100, 20],
    ["the bottom snowball", "the biggest ball, at the bottom", "circle", 50, 72, 34, 34],
    ["the middle snowball", "on top of the bottom snowball", "circle", 50, 48, 26, 26],
    ["the head", "the smallest ball, on top", "circle", 50, 28, 18, 18],
    ["the hat's brim", "the flat part of the hat, on the head", "rectangle", 50, 19, 24, 3],
    ["the top of the hat", "the tall part of the hat", "rectangle", 50, 11, 13, 13],
    ["the left eye", "on the left of the face", "circle", 46, 26, 3, 3],
    ["the right eye", "on the right of the face", "circle", 54, 26, 3, 3],
    ["the carrot nose", "pointing to the right from the middle of the face", "poly", [[50, 29], [61, 31], [50, 32]]],
    ["the top button", "on the middle snowball, near the top", "circle", 50, 44, 4, 4],
    ["the bottom button", "on the middle snowball, lower down", "circle", 50, 53, 4, 4]] },
  { id: "sailboat", title: "A Sailboat", about: "A sailboat on the sea with two sails on a tall mast and a little flag on top. The sun and a cloud are in the sky.", parts: [
    ["the sky", "behind everything at the top", "rectangle", 50, 32, 100, 64],
    ["the sea", "the water across the bottom of the page", "rectangle", 50, 82, 100, 36],
    ["the sun", "in the top left corner", "circle", 15, 15, 14, 14],
    ["the cloud", "in the top right of the sky", "oval", 78, 16, 22, 9],
    ["the mast", "the tall pole in the middle of the boat", "rectangle", 50, 42, 2, 48],
    ["the flag", "at the very top of the mast", "poly", [[51, 12], [60, 15], [51, 18]]],
    ["the big sail", "the triangle on the right of the mast", "poly", [[52, 22], [52, 62], [74, 62]]],
    ["the small sail", "the triangle on the left of the mast", "poly", [[48, 28], [48, 62], [32, 62]]],
    ["the boat", "the bottom of the boat, floating on the sea", "poly", [[24, 66], [76, 66], [66, 78], [34, 78]]]] },
  { id: "appletree", title: "An Apple Tree", about: "A big round tree with five apples, a strong trunk, standing on the grass under the sky.", parts: [
    ["the sky", "behind the tree", "rectangle", 50, 40, 100, 80],
    ["the grass", "along the bottom of the page", "rectangle", 50, 90, 100, 20],
    ["the trunk", "the tall part going down to the grass", "rectangle", 50, 72, 12, 32],
    ["the treetop", "the big round leafy part on top of the trunk", "circle", 50, 38, 54, 50],
    ["the top apple", "near the top of the tree", "circle", 50, 22, 7, 7],
    ["the left apple", "on the left of the tree", "circle", 34, 36, 7, 7],
    ["the right apple", "on the right of the tree", "circle", 66, 36, 7, 7],
    ["the low left apple", "low on the left of the tree", "circle", 40, 52, 7, 7],
    ["the low right apple", "low on the right of the tree", "circle", 60, 52, 7, 7]] },
  { id: "rocket", title: "A Rocket", about: "A rocket flying up into space, with a pointed top, a round window, two fins and a flame at the bottom. There are stars and a planet around it.", parts: [
    ["space", "the whole sky behind the rocket", "rectangle", 50, 50, 100, 100],
    ["the planet", "in the bottom right corner", "circle", 84, 82, 22, 22],
    ["the big star", "in the top left corner", "star", 15, 15, 10, 10],
    ["the small star", "on the right, near the top", "star", 82, 22, 7, 7],
    ["the low star", "on the left, lower down", "star", 20, 64, 7, 7],
    ["the flame", "coming out of the bottom of the rocket", "poly", [[44, 74], [56, 74], [50, 92]]],
    ["the left fin", "on the bottom left of the rocket", "poly", [[41, 60], [30, 78], [41, 74]]],
    ["the right fin", "on the bottom right of the rocket", "poly", [[59, 60], [70, 78], [59, 74]]],
    ["the rocket's body", "the long middle part of the rocket", "rectangle", 50, 52, 18, 44],
    ["the nose cone", "the pointed top of the rocket", "triangle", 50, 22, 18, 16],
    ["the window", "the round window on the rocket's body", "circle", 50, 44, 10, 10]] },
  { id: "cake", title: "A Birthday Cake", about: "A birthday cake with two layers on a plate, three candles with little flames, and a heart on the front. It sits on a table.", parts: [
    ["the wall", "the background behind the cake", "rectangle", 50, 40, 100, 80],
    ["the table", "along the bottom of the page", "rectangle", 50, 90, 100, 20],
    ["the plate", "the flat oval under the cake", "oval", 50, 80, 72, 8],
    ["the bottom layer", "the big part of the cake", "rectangle", 50, 68, 56, 20],
    ["the top layer", "the smaller part on top", "rectangle", 50, 50, 40, 16],
    ["the heart", "on the front of the bottom layer", "heart", 50, 68, 10, 10],
    ["the left candle", "on the left of the top layer", "rectangle", 40, 36, 4, 12],
    ["the middle candle", "in the middle of the top layer", "rectangle", 50, 36, 4, 12],
    ["the right candle", "on the right of the top layer", "rectangle", 60, 36, 4, 12],
    ["the left flame", "on top of the left candle", "oval", 40, 27, 4, 6],
    ["the middle flame", "on top of the middle candle", "oval", 50, 27, 4, 6],
    ["the right flame", "on top of the right candle", "oval", 60, 27, 4, 6]] },
  { id: "rainbow", title: "A Rainbow", about: "A big rainbow with five stripes curving across the sky, a cloud at each end, the sun above, and green hills below.", parts: [
    ["the sky", "behind everything", "rectangle", 50, 40, 100, 80],
    ["the hills", "along the bottom of the page", "rectangle", 50, 90, 100, 20],
    ["the sun", "in the top right corner", "circle", 86, 12, 14, 14],
    ["the outside stripe", "the biggest curve of the rainbow, on the outside", "poly", arcBand(50, 74, 36, 42)],
    ["the second stripe", "just inside the outside stripe", "poly", arcBand(50, 74, 30, 36)],
    ["the middle stripe", "in the middle of the rainbow", "poly", arcBand(50, 74, 24, 30)],
    ["the fourth stripe", "just inside the middle stripe", "poly", arcBand(50, 74, 18, 24)],
    ["the inside stripe", "the smallest curve, on the inside", "poly", arcBand(50, 74, 12, 18)],
    ["the left cloud", "at the left end of the rainbow", "oval", 14, 74, 22, 10],
    ["the right cloud", "at the right end of the rainbow", "oval", 86, 74, 22, 10]] },
  { id: "bear", title: "A Teddy Bear", about: "A teddy bear sitting down, with round ears, a round face with a muzzle and nose, two arms, two legs and a round tummy.", parts: [
    ["the background", "the whole page behind the bear", "rectangle", 50, 50, 100, 100],
    ["the left ear", "on the top left of the head", "circle", 37, 16, 12, 12],
    ["the right ear", "on the top right of the head", "circle", 63, 16, 12, 12],
    ["the left leg", "at the bottom left", "oval", 36, 84, 18, 14],
    ["the right leg", "at the bottom right", "oval", 64, 84, 18, 14],
    ["the left arm", "on the left side of the body", "oval", 28, 58, 12, 22],
    ["the right arm", "on the right side of the body", "oval", 72, 58, 12, 22],
    ["the body", "the big oval in the middle", "oval", 50, 64, 36, 38],
    ["the tummy", "the round patch on the front of the body", "circle", 50, 66, 18, 18],
    ["the head", "the big circle on top", "circle", 50, 30, 32, 28],
    ["the muzzle", "the oval at the bottom of the face", "oval", 50, 36, 14, 10],
    ["the nose", "on top of the muzzle", "oval", 50, 33, 5, 3],
    ["the left eye", "on the left of the face", "circle", 44, 26, 4, 4],
    ["the right eye", "on the right of the face", "circle", 56, 26, 4, 4]] }
];
function bookPage(id) { for (var i = 0; i < BOOK.length; i++) if (BOOK[i].id === id) return BOOK[i]; return null; }
// A new coloring page: every part is a black outline, not colored yet.
function newBookPicture(id, byNumber) {
  var bp = bookPage(id) || BOOK[0], p = newPicture(bp.title);
  p.book = bp.id; if (byNumber) { p.byNumber = true; p.title = bp.title + " by number"; }
  bp.parts.forEach(function (sp) {
    var it;
    if (sp[2] === "poly") {
      var pts = sp[3].map(function (q) { return [q[0], q[1]]; }), xs = pts.map(function (q) { return q[0]; }), ys = pts.map(function (q) { return q[1]; });
      var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
      it = { id: p.next++, type: "shape", kind: "poly", pts: pts, x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0, color: "black", fill: false, width: 0.7 };
      p.items.push(it);
    } else it = addBox(p, sp[2], sp[3], sp[4], sp[5], sp[6], "black", false, 0.7);
    it.label = sp[0]; it.where = sp[1];
  });
  // Find what shows at every spot on a fine grid: parts hidden behind others are left out (they could
  // not be touched or seen), and each part gets the spot nearest its middle to print its number on.
  var all = bookParts(p), targets = bp.nums ? bp.nums.split(/\s+/) : [];
  all.forEach(function (it, k) { it.target = targets[k] || null; });
  var outs = all.map(function (it) { var o = outline(it), b = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 }; o.forEach(function (q) { b.x0 = Math.min(b.x0, q[0]); b.y0 = Math.min(b.y0, q[1]); b.x1 = Math.max(b.x1, q[0]); b.y1 = Math.max(b.y1, q[1]); }); return { o: o, b: b }; });
  var seen = all.map(function () { return 0; }), best = all.map(function () { return null; });
  for (var gx = 0.25; gx < 100; gx += 0.5) for (var gy = 0.25; gy < 100; gy += 0.5) {
    for (var k = all.length - 1; k >= 0; k--) {
      var b = outs[k].b; if (gx < b.x0 || gx > b.x1 || gy < b.y0 || gy > b.y1 || !inside(outs[k].o, gx, gy)) continue;
      seen[k]++; var it = all[k], d = Math.hypot(gx - it.x, gy - it.y);
      if (!best[k] || d < best[k][2]) best[k] = [gx, gy, d];
      break;
    }
  }
  var keep = {}; all.forEach(function (it, k) { if (seen[k] >= 3) { keep[it.id] = 1; it.spot = [best[k][0], best[k][1]]; } });
  p.items = p.items.filter(function (it) { return !it.label || keep[it.id]; });
  var legend = [];
  bookParts(p).forEach(function (it) {
    var c = it.target; if (!c) { delete it.target; return; }
    if (legend.indexOf(c) < 0) legend.push(c);
    it.num = legend.indexOf(c) + 1;
  });
  p.legend = legend;
  return p;
}
function legendWords(p) { return (p.legend || []).map(function (c, i) { return (i + 1) + " is " + colorName(c); }).join(", "); }
function numberColor(p, n) { return (p.legend || [])[n - 1] || null; }
function bookParts(p) { return p.items.filter(function (it) { return it.label; }); }
function partColorWords(it) { return it.fill && it.fillColor ? colorName(it.fillColor) : "not colored yet"; }
// What a part is, where, and its color: "Part 5 of 9: the roof, a big triangle on top of the house. Not colored yet."
function partWords(p, i) {
  var parts = bookParts(p), it = parts[i]; if (!it) return "";
  var num = p.byNumber && it.num ? "Number " + it.num + ", " + colorName(it.target) + ". " : "";
  var now = cap(partColorWords(it)) + ".";
  if (p.byNumber && it.fill && it.fillColor && it.target) now = it.fillColor === it.target ? "Colored " + colorName(it.fillColor) + ", the right color." : "Colored " + colorName(it.fillColor) + ".";
  return "Part " + (i + 1) + " of " + parts.length + ": " + it.label + ", " + it.where + ". " + num + now;
}
// The part under a spot: the top-most part whose outline holds it.
function partAt(p, x, y) {
  var parts = bookParts(p);
  for (var k = parts.length - 1; k >= 0; k--) if (inside(outline(parts[k]), x, y)) return k;
  return -1;
}
function nextUncolored(p, from) {
  var parts = bookParts(p);
  for (var d = 1; d <= parts.length; d++) { var k = (from + d) % parts.length; if (!parts[k].fill) return k; }
  return -1;
}
function colorPart(p, i, color) {
  var it = bookParts(p)[i]; if (!it) return "";
  it.fill = true; it.fillColor = color; p.changed = Date.now();
  var left = bookParts(p).filter(function (x) { return !x.fill; }).length;
  var check = "";
  if (p.byNumber && it.target) check = color === it.target ? " That's the right color for number " + it.num + "!" : " Number " + it.num + " is " + colorName(it.target) + ", but you can keep your color.";
  return cap(it.label) + " is " + colorName(color) + " now." + check + (left ? "" : " Every part is colored. Press D to hear your picture, or I'm done.");
}
function uncolorPart(p, i) {
  var it = bookParts(p)[i]; if (!it) return "";
  if (!it.fill) return cap(it.label) + " is not colored yet.";
  it.fill = false; delete it.fillColor; p.changed = Date.now();
  return "The color is off " + it.label + ".";
}
// The description of a coloring page, said when you press D or I'm done.
function describeBook(p) {
  var bp = bookPage(p.book), parts = bookParts(p), done = parts.filter(function (it) { return it.fill; });
  var out = ["Your coloring page, " + (p.title || (bp ? bp.title : "")) + ". " + (bp ? bp.about : "")];
  if (!done.length) out.push("Nothing is colored yet. There are " + parts.length + " parts to color.");
  else if (done.length === parts.length) out.push("You colored all " + parts.length + " parts.");
  else out.push("You colored " + done.length + " of " + parts.length + " parts.");
  // the colors, most used first
  var count = {}; done.forEach(function (it) { var c = colorName(it.fillColor); count[c] = (count[c] || 0) + 1; });
  var cols = Object.keys(count).sort(function (a, b) { return count[b] - count[a]; });
  if (cols.length) out.push("Colors: " + joinWords(cols) + ".");
  if (p.byNumber) {
    var right = parts.filter(function (it) { return it.fill && it.fillColor === it.target; }).length;
    out.push("Color by number: " + legendWords(p) + ". " + right + " of " + parts.length + " parts have their number's color" + (right === parts.length ? ". Every number is right!" : "."));
  }
  if (p.signature) out.push(signatureWords(p));
  var lines = parts.map(function (it) { return cap(it.label) + ", " + it.where + ": " + partColorWords(it) + "."; });
  return { summary: out.join(" "), lines: lines };
}

// ---- More coloring book pages, groups, and color by number ------------------------------------------
// Points around part of an oval, from angle a0 to a1 in degrees (0 is right, 90 is down).
// With center, it makes a slice like a pie piece.
function arcPts(cx, cy, rx, ry, a0, a1, center) {
  var pts = center ? [[cx, cy]] : [], n = Math.max(6, Math.round(Math.abs(a1 - a0) / 7.5)), i, a;
  for (i = 0; i <= n; i++) { a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; pts.push([Math.round((cx + rx * Math.cos(a)) * 10) / 10, Math.round((cy + ry * Math.sin(a)) * 10) / 10]); }
  return pts;
}
var MORE_BOOK = [
  { id: "dog", group: "Animals", title: "A Dog", about: "A friendly dog standing on the ground and facing left, with a floppy ear, a collar, four legs and a wagging tail.",
    nums: "lightblue green brown brown brown brown brown brown red brown brown black black", parts: [
    ["the background", "the whole page behind the dog", "rectangle", 50, 50, 100, 100],
    ["the ground", "along the bottom of the page", "rectangle", 50, 94, 100, 12],
    ["the tail", "sticking up from the dog's back, on the right", "poly", [[70, 58], [82, 42], [86, 45], [73, 62]]],
    ["the back right leg", "the leg at the far right", "rectangle", 68, 80, 6, 14],
    ["the back left leg", "next to the far right leg", "rectangle", 60, 80, 6, 14],
    ["the front right leg", "under the front of the body", "rectangle", 46, 80, 6, 14],
    ["the front left leg", "the leg at the front, on the left", "rectangle", 38, 80, 6, 14],
    ["the body", "the long oval in the middle", "oval", 54, 66, 40, 24],
    ["the collar", "around the neck, between the head and the body", "rectangle", 38, 56, 6, 10],
    ["the head", "the circle on the left, above the front legs", "circle", 30, 46, 24, 22],
    ["the ear", "a long floppy ear on the side of the head", "oval", 37, 47, 8, 16],
    ["the eye", "on the head, near the front", "circle", 26, 42, 4, 4],
    ["the nose", "at the very front of the head, on the left", "oval", 19, 49, 6, 4]] },
  { id: "bird", group: "Animals", title: "A Bird", about: "A little round bird sitting on a branch and facing left, with a pointed beak, a wing, a tail and two thin legs. The sun shines in the corner.",
    nums: "lightblue yellow brown blue orange blue blue orange orange black", parts: [
    ["the sky", "the whole page behind the bird", "rectangle", 50, 50, 100, 100],
    ["the sun", "in the top right corner", "circle", 85, 15, 12, 12],
    ["the branch", "the long branch the bird sits on, below it", "rectangle", 50, 73, 84, 4],
    ["the tail", "pointing out to the right of the body", "poly", [[62, 54], [80, 48], [78, 62]]],
    ["the body", "the round body in the middle", "oval", 50, 56, 30, 22],
    ["the wing", "on the side of the body", "oval", 55, 56, 16, 10],
    ["the head", "the circle on the top left of the body", "circle", 36, 44, 16, 16],
    ["the left leg", "a thin leg standing on the branch", "rectangle", 46, 69, 2, 5],
    ["the beak", "pointing to the left from the head", "poly", [[29, 42], [20, 45], [29, 48]]],
    ["the eye", "on the head", "circle", 34, 42, 3, 3]] },
  { id: "owl", group: "Animals", title: "An Owl", about: "A round owl sitting on a branch at night, with two pointed ear tufts, two big round eyes, a little beak, two wings and a light belly. The moon is in the sky.",
    nums: "blue yellow brown brown brown brown brown brown yellow white white black black orange orange orange", parts: [
    ["the night sky", "the whole page behind the owl", "rectangle", 50, 50, 100, 100],
    ["the moon", "in the top right corner", "circle", 84, 15, 14, 14],
    ["the branch", "under the owl, across the page", "rectangle", 50, 84, 90, 5],
    ["the left ear tuft", "pointing up on the top left of the owl", "poly", [[35, 40], [37, 24], [45, 36]]],
    ["the right ear tuft", "pointing up on the top right of the owl", "poly", [[65, 40], [63, 24], [55, 36]]],
    ["the body", "the big oval that is the owl", "oval", 50, 56, 36, 46],
    ["the left wing", "on the left side of the body", "oval", 33, 60, 10, 28],
    ["the right wing", "on the right side of the body", "oval", 67, 60, 10, 28],
    ["the belly", "the light oval on the front of the body", "oval", 50, 66, 20, 22],
    ["the left eye", "a big circle on the left of the face", "circle", 43, 44, 11, 11],
    ["the right eye", "a big circle on the right of the face", "circle", 57, 44, 11, 11],
    ["the left pupil", "in the middle of the left eye", "circle", 43, 44, 4, 4],
    ["the right pupil", "in the middle of the right eye", "circle", 57, 44, 4, 4],
    ["the beak", "a little triangle between the eyes", "poly", [[47, 50], [53, 50], [50, 55]]],
    ["the left foot", "holding on to the branch, on the left", "oval", 44, 82, 7, 4],
    ["the right foot", "holding on to the branch, on the right", "oval", 56, 82, 7, 4]] },
  { id: "turtle", group: "Animals", title: "A Turtle", about: "A turtle walking to the right on the ground, with a round shell with three spots, a head with an eye, two legs and a little tail.",
    nums: "lightblue brown lightgreen lightgreen lightgreen lightgreen green brown brown brown black", parts: [
    ["the background", "the whole page behind the turtle", "rectangle", 50, 50, 100, 100],
    ["the ground", "along the bottom of the page", "rectangle", 50, 92, 100, 16],
    ["the back leg", "under the shell on the left", "oval", 34, 74, 9, 12],
    ["the front leg", "under the shell on the right", "oval", 66, 74, 9, 12],
    ["the tail", "a little point on the left end", "poly", [[24, 62], [14, 67], [24, 68]]],
    ["the head", "on the right, peeking out of the shell", "circle", 82, 60, 14, 14],
    ["the shell", "the big round shell on the turtle's back", "oval", 50, 58, 46, 32],
    ["the left spot", "on the shell, up on the left", "circle", 41, 52, 9, 9],
    ["the right spot", "on the shell, up on the right", "circle", 59, 52, 9, 9],
    ["the middle spot", "on the shell, lower down in the middle", "circle", 50, 64, 9, 9],
    ["the eye", "on the turtle's head", "circle", 85, 57, 3, 3]] },
  { id: "elephant", group: "Animals", title: "An Elephant", about: "A big elephant facing left, with a long trunk curling down, a large ear, three strong legs you can see, and a thin tail.",
    nums: "lightblue green gray gray gray gray gray gray gray pink black", parts: [
    ["the background", "the whole page behind the elephant", "rectangle", 50, 50, 100, 100],
    ["the ground", "along the bottom of the page", "rectangle", 50, 94, 100, 12],
    ["the tail", "hanging down on the right end", "poly", [[77, 54], [86, 66], [84, 68], [75, 57]]],
    ["the back leg", "the leg on the right", "rectangle", 68, 80, 9, 16],
    ["the middle leg", "the leg in the middle", "rectangle", 55, 80, 9, 16],
    ["the front leg", "the leg on the left, under the head", "rectangle", 42, 80, 9, 16],
    ["the body", "the big oval in the middle", "oval", 57, 58, 44, 32],
    ["the head", "the big circle on the left", "circle", 32, 46, 28, 26],
    ["the trunk", "hanging down from the front of the head", "poly", [[20, 50], [26, 52], [25, 70], [21, 80], [15, 78], [19, 70]]],
    ["the ear", "the large floppy ear on the side of the head", "oval", 42, 47, 16, 22],
    ["the eye", "on the head, near the trunk", "circle", 27, 42, 3, 3]] },
  { id: "pig", group: "Animals", title: "A Pig", about: "A happy pig facing left, with pointed ears, a round snout with two nostrils, four short legs and a curly tail, standing in mud.",
    nums: "lightblue brown pink pink pink pink pink pink pink pink pink pink black black black", parts: [
    ["the background", "the whole page behind the pig", "rectangle", 50, 50, 100, 100],
    ["the mud", "along the bottom of the page", "rectangle", 50, 93, 100, 14],
    ["the curly tail", "on the right end of the pig", "poly", [[72, 52], [80, 45], [85, 49], [81, 53], [77, 51], [75, 56]]],
    ["the back right leg", "the leg at the far right", "rectangle", 66, 77, 7, 12],
    ["the back left leg", "next to the far right leg", "rectangle", 57, 77, 7, 12],
    ["the front right leg", "under the front of the body", "rectangle", 44, 77, 7, 12],
    ["the front left leg", "the leg at the front, on the left", "rectangle", 35, 77, 7, 12],
    ["the body", "the big round body in the middle", "oval", 52, 58, 46, 30],
    ["the left ear", "a pointed ear on top of the head, on the left", "poly", [[19, 40], [21, 28], [28, 37]]],
    ["the right ear", "a pointed ear on top of the head, on the right", "poly", [[31, 37], [37, 28], [39, 40]]],
    ["the head", "the circle on the left", "circle", 29, 48, 26, 24],
    ["the snout", "the round nose at the front of the face", "oval", 21, 53, 11, 8],
    ["the left nostril", "on the snout, on the left", "circle", 19, 53, 2.5, 2.5],
    ["the right nostril", "on the snout, on the right", "circle", 23, 53, 2.5, 2.5],
    ["the eye", "on the head, above the snout", "circle", 28, 44, 3, 3]] },
  { id: "bunny", group: "Animals", title: "A Bunny", about: "A bunny sitting in the grass and looking at you, with two long ears, a round head, a pink nose, big feet and a fluffy tail.",
    nums: "lightblue green white pink white pink white white white white white black black pink", parts: [
    ["the sky", "behind the bunny", "rectangle", 50, 40, 100, 80],
    ["the grass", "along the bottom of the page", "rectangle", 50, 90, 100, 20],
    ["the left ear", "a long ear standing up on the left", "oval", 42, 22, 9, 28],
    ["the inside of the left ear", "the middle of the left ear", "oval", 42, 22, 4, 18],
    ["the right ear", "a long ear standing up on the right", "oval", 56, 22, 9, 28],
    ["the inside of the right ear", "the middle of the right ear", "oval", 56, 22, 4, 18],
    ["the body", "the round body under the head", "oval", 50, 66, 32, 30],
    ["the fluffy tail", "a little round tail on the right side", "circle", 67, 74, 9, 9],
    ["the left foot", "a big foot at the bottom left", "oval", 40, 82, 13, 6],
    ["the right foot", "a big foot at the bottom right", "oval", 60, 82, 13, 6],
    ["the head", "the round head on top of the body", "circle", 49, 40, 24, 22],
    ["the left eye", "on the left of the face", "circle", 45, 38, 3, 3],
    ["the right eye", "on the right of the face", "circle", 53, 38, 3, 3],
    ["the nose", "a little triangle in the middle of the face", "poly", [[47, 43], [51, 43], [49, 46]]]] },
  { id: "frog", group: "Animals", title: "A Frog", about: "A frog sitting on a big lily pad in a pond, with two bulging eyes on top of its head, strong back legs and two front feet.",
    nums: "blue green lightgreen lightgreen lightgreen lightgreen lightgreen lightgreen lightgreen black black", parts: [
    ["the pond", "the water behind everything", "rectangle", 50, 50, 100, 100],
    ["the lily pad", "the big flat leaf the frog sits on", "oval", 50, 74, 64, 22],
    ["the left back leg", "folded on the left side", "oval", 32, 68, 16, 10],
    ["the right back leg", "folded on the right side", "oval", 68, 68, 16, 10],
    ["the body", "the frog's wide body in the middle", "oval", 50, 62, 34, 24],
    ["the left front foot", "at the front, on the left", "oval", 42, 75, 7, 6],
    ["the right front foot", "at the front, on the right", "oval", 58, 75, 7, 6],
    ["the left eye", "a round bump on top of the head, on the left", "circle", 41, 48, 12, 12],
    ["the right eye", "a round bump on top of the head, on the right", "circle", 59, 48, 12, 12],
    ["the left pupil", "in the middle of the left eye", "circle", 41, 48, 5, 5],
    ["the right pupil", "in the middle of the right eye", "circle", 59, 48, 5, 5]] },
  { id: "lion", group: "Animals", title: "A Lion", about: "A lion sitting and looking at you, with a big fluffy mane around its face, round ears, a muzzle and nose, two paws and a tail with a tuft on the end.",
    nums: "lightblue yellow orange yellow orange brown yellow yellow white brown black black yellow yellow", parts: [
    ["the background", "the whole page behind the lion", "rectangle", 50, 50, 100, 100],
    ["the tail", "curving out to the right of the body", "poly", [[66, 80], [82, 70], [84, 73], [68, 84]]],
    ["the tail's tuft", "the fluffy end of the tail", "circle", 85, 70, 7, 7],
    ["the body", "the lion's body, under the mane", "oval", 50, 76, 36, 26],
    ["the mane", "the big fluffy circle around the face", "circle", 50, 40, 46, 44],
    ["the left ear", "a round ear on the mane, on the left", "circle", 38, 26, 8, 8],
    ["the right ear", "a round ear on the mane, on the right", "circle", 62, 26, 8, 8],
    ["the face", "the circle in the middle of the mane", "circle", 50, 40, 28, 28],
    ["the muzzle", "the oval at the bottom of the face", "oval", 50, 48, 14, 8],
    ["the nose", "a triangle on top of the muzzle", "poly", [[47, 42], [53, 42], [50, 46]]],
    ["the left eye", "on the left of the face", "circle", 45, 36, 3, 3],
    ["the right eye", "on the right of the face", "circle", 55, 36, 3, 3],
    ["the left paw", "at the bottom, on the left", "oval", 42, 88, 10, 6],
    ["the right paw", "at the bottom, on the right", "oval", 58, 88, 10, 6]] },
  { id: "ladybug", group: "Animals", title: "A Ladybug", about: "A ladybug crawling on a big green leaf, with two round wing covers, five spots, a black head and two feelers.",
    nums: "lightblue green black black black red red black black black black black", parts: [
    ["the background", "the whole page behind the leaf", "rectangle", 50, 50, 100, 100],
    ["the leaf", "the big leaf under the ladybug", "oval", 50, 56, 84, 64],
    ["the left feeler", "going up and left from the head", "poly", [[47, 28], [40, 17], [42, 16], [49, 27]]],
    ["the right feeler", "going up and right from the head", "poly", [[53, 28], [60, 17], [58, 16], [51, 27]]],
    ["the head", "the round head at the top", "circle", 50, 34, 16, 14],
    ["the left wing cover", "the left half of the ladybug's round back", "poly", arcPts(50, 58, 20, 20, 90, 270)],
    ["the right wing cover", "the right half of the ladybug's round back", "poly", arcPts(50, 58, 20, 20, 270, 450)],
    ["the top left spot", "on the left wing cover, near the top", "circle", 42, 52, 7, 7],
    ["the top right spot", "on the right wing cover, near the top", "circle", 58, 52, 7, 7],
    ["the bottom left spot", "on the left wing cover, lower down", "circle", 41, 65, 7, 7],
    ["the bottom right spot", "on the right wing cover, lower down", "circle", 59, 65, 7, 7],
    ["the bottom spot", "at the bottom, where the wing covers meet", "circle", 50, 73, 5, 5]] },
  { id: "duck", group: "Animals", title: "A Duck", about: "A duck swimming on a pond and facing left, with an orange beak, a round head, a wing on its side and a pointed tail. The sun is out.",
    nums: "lightblue blue yellow yellow yellow yellow yellow orange black", parts: [
    ["the sky", "behind everything at the top", "rectangle", 50, 32, 100, 64],
    ["the pond", "the water across the bottom of the page", "rectangle", 50, 82, 100, 36],
    ["the sun", "in the top right corner", "circle", 86, 14, 12, 12],
    ["the tail", "pointing up on the right end of the duck", "poly", [[68, 60], [80, 52], [77, 64]]],
    ["the body", "the big oval floating on the water", "oval", 52, 64, 40, 22],
    ["the wing", "on the side of the body", "oval", 58, 62, 18, 10],
    ["the head", "the circle above the front of the body", "circle", 34, 46, 16, 16],
    ["the beak", "pointing to the left from the head", "poly", [[27, 45], [16, 48], [27, 51]]],
    ["the eye", "on the head", "circle", 33, 43, 3, 3]] },
  { id: "snail", group: "Animals", title: "A Snail", about: "A snail sliding along the ground to the left, carrying a round swirly shell on its back. It has two feelers with little eyes on the ends.",
    nums: "lightblue brown gray gray gray black black orange yellow orange gray", parts: [
    ["the background", "the whole page behind the snail", "rectangle", 50, 50, 100, 100],
    ["the ground", "along the bottom of the page", "rectangle", 50, 92, 100, 16],
    ["the left feeler", "going up from the head, on the left", "poly", [[15, 66], [11, 54], [13, 53], [17, 65]]],
    ["the right feeler", "going up from the head, on the right", "poly", [[19, 65], [21, 53], [23, 54], [21, 66]]],
    ["the snail's body", "the long body along the ground", "oval", 48, 79, 64, 10],
    ["the left eye", "on the end of the left feeler", "circle", 12, 52, 4, 4],
    ["the right eye", "on the end of the right feeler", "circle", 22, 52, 4, 4],
    ["the shell", "the big round shell on the snail's back", "circle", 54, 58, 38, 36],
    ["the shell's middle ring", "inside the shell", "circle", 54, 58, 20, 20],
    ["the center of the shell", "the very middle of the swirl", "circle", 54, 58, 8, 8],
    ["the head", "at the left end of the body", "circle", 18, 71, 12, 12]] },
  { id: "penguin", group: "Animals", title: "A Penguin", about: "A penguin standing on the ice and looking at you, with a white belly, two flippers, an orange beak and two orange feet.",
    nums: "lightblue white black white black black black black orange orange orange", parts: [
    ["the sky", "behind the penguin", "rectangle", 50, 42, 100, 84],
    ["the ice", "along the bottom of the page", "rectangle", 50, 92, 100, 16],
    ["the body", "the big oval that is the penguin", "oval", 50, 56, 34, 52],
    ["the belly", "the white oval on the front", "oval", 50, 62, 22, 38],
    ["the left flipper", "on the left side of the body", "oval", 33, 60, 8, 26],
    ["the right flipper", "on the right side of the body", "oval", 67, 60, 8, 26],
    ["the left eye", "on the left of the face", "circle", 45, 38, 4, 4],
    ["the right eye", "on the right of the face", "circle", 55, 38, 4, 4],
    ["the beak", "a triangle between the eyes, pointing down", "poly", [[47, 43], [53, 43], [50, 48]]],
    ["the left foot", "at the bottom, on the left", "oval", 44, 84, 11, 4],
    ["the right foot", "at the bottom, on the right", "oval", 56, 84, 11, 4]] },
  { id: "whale", group: "Animals", title: "A Whale", about: "A big whale swimming to the left in the sea, blowing a spout of water out of the top of its head. It has a tail, a flipper and a light belly.",
    nums: "blue lightblue lightblue yellow blue blue lightblue blue black", parts: [
    ["the sea", "the whole page behind the whale", "rectangle", 50, 50, 100, 100],
    ["the water spout", "spraying up from the top of the whale's head", "poly", [[29, 46], [24, 30], [29, 35], [32, 26], [35, 35], [40, 30], [35, 46]]],
    ["the sky", "a strip of sky across the top of the page", "rectangle", 50, 8, 100, 16],
    ["the sun", "in the sky, at the top right", "circle", 86, 9, 10, 10],
    ["the tail", "the big tail on the right end", "poly", [[70, 58], [88, 44], [85, 59], [90, 74], [72, 64]]],
    ["the whale's body", "the long oval in the middle", "oval", 46, 60, 56, 30],
    ["the belly", "the light part along the bottom of the whale", "oval", 44, 69, 40, 10],
    ["the flipper", "under the body, near the middle", "poly", [[44, 70], [54, 80], [40, 76]]],
    ["the eye", "near the front of the whale", "circle", 28, 57, 4, 4]] },
  { id: "bee", group: "Animals", title: "A Bee", about: "A buzzing bee flying to the left, with a round striped body, two see-through wings, a round head with an eye, two feelers and a stinger.",
    nums: "lightblue white white black yellow black black black yellow black black", parts: [
    ["the sky", "the whole page behind the bee", "rectangle", 50, 50, 100, 100],
    ["the left wing", "on top of the body, on the left", "oval", 46, 40, 14, 18],
    ["the right wing", "on top of the body, on the right", "oval", 59, 40, 14, 18],
    ["the stinger", "a point on the right end of the body", "poly", [[69, 54], [78, 56], [69, 58]]],
    ["the body", "the round body in the middle", "oval", 52, 56, 36, 22],
    ["the first stripe", "across the body, near the middle", "oval", 48, 56, 5, 20],
    ["the second stripe", "across the body, on the right", "oval", 58, 56, 5, 18],
    ["the left feeler", "going up from the head", "poly", [[29, 50], [24, 38], [26, 37], [31, 49]]],
    ["the head", "the circle on the left end of the body", "circle", 32, 56, 14, 14],
    ["the right feeler", "the second feeler going up from the head", "poly", [[33, 50], [36, 38], [38, 39], [35, 50]]],
    ["the eye", "on the bee's head", "circle", 29, 55, 3, 3]] },
  // things that go
  { id: "car", group: "Things that go", title: "A Car", about: "A little car driving to the right along a road, with a roof, two windows, two wheels with hubcaps and a headlight.",
    nums: "lightblue gray red red lightblue lightblue black black white white yellow", parts: [
    ["the sky", "behind the car", "rectangle", 50, 38, 100, 76],
    ["the road", "along the bottom of the page", "rectangle", 50, 88, 100, 24],
    ["the roof", "the top of the car, above the body", "poly", [[30, 56], [37, 42], [63, 42], [72, 56]]],
    ["the car's body", "the long bottom part of the car", "rectangle", 50, 64, 64, 18],
    ["the back window", "in the roof, on the left", "poly", [[35, 55], [40, 45], [49, 45], [49, 55]]],
    ["the front window", "in the roof, on the right", "poly", [[51, 55], [51, 45], [61, 45], [67, 55]]],
    ["the back wheel", "under the car on the left", "circle", 32, 74, 14, 14],
    ["the front wheel", "under the car on the right", "circle", 68, 74, 14, 14],
    ["the back hubcap", "in the middle of the back wheel", "circle", 32, 74, 6, 6],
    ["the front hubcap", "in the middle of the front wheel", "circle", 68, 74, 6, 6],
    ["the headlight", "at the front of the car, on the right", "circle", 79, 61, 4, 4]] },
  { id: "train", group: "Things that go", title: "A Train", about: "A steam train going to the left along the track, with a chimney puffing two clouds of smoke, a cab with a window, three wheels and a pointed front.",
    nums: "lightblue green brown red blue lightblue black gray white white black black black", parts: [
    ["the sky", "behind the train", "rectangle", 50, 40, 100, 80],
    ["the grass", "along the bottom of the page", "rectangle", 50, 90, 100, 20],
    ["the track", "the rail the train runs on", "rectangle", 50, 83, 100, 3],
    ["the cab", "the tall part at the back of the train, on the right", "rectangle", 64, 56, 18, 32],
    ["the boiler", "the long round part at the front", "rectangle", 38, 62, 32, 20],
    ["the cab's window", "near the top of the cab", "square", 64, 49, 8, 8],
    ["the chimney", "sticking up from the front of the boiler", "rectangle", 30, 46, 6, 12],
    ["the cowcatcher", "the pointed part at the very front, on the left", "poly", [[22, 66], [22, 75], [13, 75]]],
    ["the small smoke cloud", "just above the chimney", "oval", 30, 33, 12, 8],
    ["the big smoke cloud", "higher up, above the small one", "oval", 39, 21, 15, 9],
    ["the front wheel", "under the boiler, on the left", "circle", 30, 76, 12, 12],
    ["the middle wheel", "under the boiler, on the right", "circle", 46, 76, 12, 12],
    ["the back wheel", "under the cab", "circle", 64, 76, 12, 12]] },
  { id: "airplane", group: "Things that go", title: "An Airplane", about: "An airplane flying to the left through the sky, with two wings, a tail fin, three round windows, and two clouds below it.",
    nums: "lightblue white white red red white red lightblue lightblue lightblue", parts: [
    ["the sky", "the whole page behind the airplane", "rectangle", 50, 50, 100, 100],
    ["the left cloud", "low down on the left", "oval", 22, 82, 26, 10],
    ["the right cloud", "low down on the right", "oval", 76, 88, 24, 9],
    ["the top wing", "sticking up from the middle of the airplane", "poly", [[44, 49], [58, 49], [48, 24], [40, 24]]],
    ["the tail fin", "sticking up at the back, on the right", "poly", [[74, 46], [80, 30], [86, 30], [85, 48]]],
    ["the airplane's body", "the long oval in the middle", "oval", 50, 50, 66, 14],
    ["the bottom wing", "sticking down from the middle of the airplane", "poly", [[44, 52], [58, 52], [48, 76], [40, 76]]],
    ["the front window", "on the body, near the front", "circle", 32, 48, 4, 4],
    ["the middle window", "on the body, in the middle", "circle", 62, 48, 4, 4],
    ["the back window", "on the body, near the back", "circle", 70, 48, 4, 4]] },
  { id: "hotairballoon", group: "Things that go", title: "A Hot Air Balloon", about: "A big striped hot air balloon floating in the sky, with a basket hanging under it on two ropes, over green hills, with a cloud and the sun.",
    nums: "lightblue green yellow white red yellow brown brown brown", parts: [
    ["the sky", "behind everything", "rectangle", 50, 42, 100, 84],
    ["the hills", "along the bottom of the page", "rectangle", 50, 92, 100, 16],
    ["the sun", "in the top left corner", "circle", 14, 14, 12, 12],
    ["the cloud", "on the right of the sky", "oval", 82, 30, 22, 9],
    ["the balloon", "the big round balloon", "oval", 50, 34, 44, 46],
    ["the stripe", "the stripe down the middle of the balloon", "oval", 50, 34, 16, 46],
    ["the left rope", "from the balloon down to the basket, on the left", "poly", [[37, 53], [44, 76], [46, 76], [39.5, 52]]],
    ["the right rope", "from the balloon down to the basket, on the right", "poly", [[63, 53], [56, 76], [54, 76], [60.5, 52]]],
    ["the basket", "hanging under the balloon", "rectangle", 50, 81, 16, 10]] },
  // food and treats
  { id: "icecream", group: "Food and treats", title: "An Ice Cream Cone", about: "An ice cream cone with two round scoops on top, a drip running down, and a cherry on the very top.",
    nums: "lightblue orange pink brown pink yellow blue green red", parts: [
    ["the background", "the whole page behind the ice cream", "rectangle", 50, 50, 100, 100],
    ["the cone", "the pointed cone at the bottom", "poly", [[35, 54], [65, 54], [50, 94]]],
    ["the bottom scoop", "the big scoop sitting on the cone", "circle", 50, 46, 32, 26],
    ["the top scoop", "the smaller scoop on top", "circle", 50, 27, 26, 22],
    ["the drip", "running down the cone from the bottom scoop", "poly", [[56, 56], [60, 56], [59, 66], [57, 66]]],
    ["the top sprinkle", "on the top scoop, on the left", "oval", 44, 24, 3, 5],
    ["the middle sprinkle", "on the top scoop, on the right", "oval", 56, 30, 3, 5],
    ["the bottom sprinkle", "on the bottom scoop, on the left", "oval", 41, 47, 3, 5],
    ["the cherry", "on the very top", "circle", 50, 13, 8, 8]] },
  { id: "cupcake", group: "Food and treats", title: "A Cupcake", about: "A cupcake in a paper wrapper, with a big swirl of frosting, a smaller swirl on top and a cherry, sitting on a plate.",
    nums: "yellow brown white purple pink yellow blue pink red", parts: [
    ["the background", "the whole page behind the cupcake", "rectangle", 50, 50, 100, 100],
    ["the table", "along the bottom of the page", "rectangle", 50, 94, 100, 12],
    ["the plate", "the flat oval under the cupcake", "oval", 50, 87, 64, 7],
    ["the wrapper", "the paper cup at the bottom", "poly", [[31, 58], [69, 58], [63, 86], [37, 86]]],
    ["the frosting", "the big swirl on top of the wrapper", "oval", 50, 52, 44, 22],
    ["the left sprinkle", "on the frosting, on the left", "oval", 36, 54, 3, 5],
    ["the right sprinkle", "on the frosting, on the right", "oval", 64, 54, 3, 5],
    ["the top swirl", "the smaller swirl of frosting on top", "oval", 50, 39, 26, 14],
    ["the cherry", "on the very top", "circle", 50, 29, 8, 8]] },
  // nature
  { id: "mushroom", group: "Nature", title: "A Mushroom", about: "A big mushroom growing in the grass, with a round cap covered in four spots and a thick stem.",
    nums: "lightblue green white red white white white white", parts: [
    ["the sky", "behind the mushroom", "rectangle", 50, 42, 100, 84],
    ["the grass", "along the bottom of the page", "rectangle", 50, 92, 100, 16],
    ["the stem", "the thick stem under the cap", "rectangle", 50, 70, 20, 30],
    ["the cap", "the big rounded top of the mushroom", "poly", arcPts(50, 56, 38, 30, 180, 360)],
    ["the left spot", "on the cap, on the left", "circle", 32, 46, 8, 8],
    ["the middle spot", "on the cap, near the top", "circle", 50, 38, 10, 10],
    ["the right spot", "on the cap, on the right", "circle", 68, 46, 8, 8],
    ["the low spot", "on the cap, lower down in the middle", "circle", 50, 51, 6, 6]] },
  { id: "umbrella", group: "Nature", title: "An Umbrella in the Rain", about: "An open umbrella with four colored panels and a long handle, standing in a puddle while raindrops fall around it.",
    nums: "gray red yellow red yellow brown blue lightblue lightblue lightblue lightblue", parts: [
    ["the sky", "the whole page behind the umbrella", "rectangle", 50, 50, 100, 100],
    ["the left panel", "the panel on the far left of the umbrella", "poly", arcPts(50, 50, 38, 34, 180, 225, true)],
    ["the left middle panel", "the panel next to it, toward the top", "poly", arcPts(50, 50, 38, 34, 225, 270, true)],
    ["the right middle panel", "the panel on the right, toward the top", "poly", arcPts(50, 50, 38, 34, 270, 315, true)],
    ["the right panel", "the panel on the far right of the umbrella", "poly", arcPts(50, 50, 38, 34, 315, 360, true)],
    ["the handle", "the long handle going down from the umbrella", "rectangle", 50, 69, 3, 38],
    ["the puddle", "the water on the ground, under the umbrella", "oval", 50, 91, 44, 7],
    ["the top left raindrop", "falling on the top left", "oval", 12, 14, 4, 6],
    ["the top right raindrop", "falling on the top right", "oval", 88, 12, 4, 6],
    ["the bottom left raindrop", "falling on the bottom left", "oval", 18, 70, 4, 6],
    ["the bottom right raindrop", "falling on the bottom right", "oval", 82, 72, 4, 6]] },
  { id: "kite", group: "Nature", title: "A Kite", about: "A diamond kite flying high in the sky, made of four triangles, with a long string down to the grass and two bows on its string.",
    nums: "lightblue green yellow red blue yellow red white purple purple", parts: [
    ["the sky", "behind everything", "rectangle", 50, 44, 100, 88],
    ["the grass", "along the bottom of the page", "rectangle", 50, 94, 100, 12],
    ["the sun", "in the top right corner", "circle", 86, 14, 12, 12],
    ["the top left piece", "the triangle at the top left of the kite", "poly", [[50, 10], [36, 32], [50, 32]]],
    ["the top right piece", "the triangle at the top right of the kite", "poly", [[50, 10], [64, 32], [50, 32]]],
    ["the bottom left piece", "the triangle at the bottom left of the kite", "poly", [[36, 32], [50, 58], [50, 32]]],
    ["the bottom right piece", "the triangle at the bottom right of the kite", "poly", [[64, 32], [50, 58], [50, 32]]],
    ["the string", "going down from the kite to the grass", "poly", [[49, 58], [18, 88], [21, 88], [51, 59]]],
    ["the top bow", "a little bow on the string, near the kite", "diamond", 42, 67, 7, 7],
    ["the bottom bow", "a little bow lower on the string", "diamond", 31, 78, 7, 7]] },
  // places
  { id: "castle", group: "Places", title: "A Castle", about: "A castle with two tall towers with pointed roofs, a wall between them with three blocks on top, a door, and a window in each tower.",
    nums: "lightblue green gray gray gray blue blue gray gray gray brown black black", parts: [
    ["the sky", "behind the castle", "rectangle", 50, 42, 100, 84],
    ["the grass", "along the bottom of the page", "rectangle", 50, 92, 100, 16],
    ["the left tower", "the tall tower on the left", "rectangle", 26, 56, 16, 44],
    ["the right tower", "the tall tower on the right", "rectangle", 74, 56, 16, 44],
    ["the wall", "the wall between the towers", "rectangle", 50, 62, 32, 32],
    ["the left roof", "the pointed roof on the left tower", "triangle", 26, 26, 20, 16],
    ["the right roof", "the pointed roof on the right tower", "triangle", 74, 26, 20, 16],
    ["the left block", "on top of the wall, on the left", "square", 40, 43, 6, 6],
    ["the middle block", "on top of the wall, in the middle", "square", 50, 43, 6, 6],
    ["the right block", "on top of the wall, on the right", "square", 60, 43, 6, 6],
    ["the door", "in the middle of the wall, at the bottom", "rectangle", 50, 70, 12, 16],
    ["the left window", "on the left tower", "square", 26, 46, 6, 6],
    ["the right window", "on the right tower", "square", 74, 46, 6, 6]] },
  { id: "lighthouse", group: "Places", title: "A Lighthouse", about: "A tall striped lighthouse standing on a rock in the sea, with a lamp room and a pointed roof on top, shining a beam of light to the right.",
    nums: "lightblue blue gray white yellow red yellow red red brown", parts: [
    ["the sky", "behind everything", "rectangle", 50, 40, 100, 80],
    ["the sea", "the water across the bottom of the page", "rectangle", 50, 90, 100, 20],
    ["the rock", "the rock the lighthouse stands on", "poly", [[28, 92], [72, 92], [64, 78], [36, 78]]],
    ["the tower", "the tall tower of the lighthouse", "poly", [[40, 78], [60, 78], [56, 30], [44, 30]]],
    ["the light beam", "shining out to the right from the lamp", "poly", [[58, 22], [92, 12], [92, 34]]],
    ["the stripe", "a band around the middle of the tower", "poly", [[41.5, 60], [58.5, 60], [57.7, 50], [42.3, 50]]],
    ["the lamp room", "the room with the light, on top of the tower", "rectangle", 50, 24, 16, 12],
    ["the roof", "the pointed roof on top", "triangle", 50, 12, 20, 12],
    ["the top stripe", "a band near the top of the tower", "poly", [[43.2, 40], [56.8, 40], [56.4, 34], [43.6, 34]]],
    ["the door", "at the bottom of the tower", "rectangle", 50, 72, 6, 10]] },
  // fun things
  { id: "balloons", group: "Fun and play", title: "Three Balloons", about: "Three balloons floating up into the sky, tied with three strings to a little present at the bottom.",
    nums: "lightblue red yellow blue gray gray gray green", parts: [
    ["the sky", "the whole page behind the balloons", "rectangle", 50, 50, 100, 100],
    ["the left balloon", "on the left", "oval", 32, 30, 20, 26],
    ["the middle balloon", "in the middle, the highest one", "oval", 51, 23, 20, 26],
    ["the right balloon", "on the right", "oval", 69, 34, 20, 26],
    ["the left string", "from the left balloon down to the present", "poly", [[31, 43], [48, 82], [50, 82], [33.5, 43]]],
    ["the middle string", "from the middle balloon straight down", "poly", [[50, 36], [49.2, 82], [51.2, 82], [52, 36]]],
    ["the right string", "from the right balloon down to the present", "poly", [[68, 47], [51, 82], [53, 82], [70.5, 47]]],
    ["the present", "the little box at the bottom holding the strings", "rectangle", 50, 88, 16, 12]] },
  { id: "robot", group: "Fun and play", title: "A Robot", about: "A friendly robot standing and looking at you, with a square head, an antenna, round eyes, a mouth, two buttons and a heart on its chest, two arms and two legs.",
    nums: "lightblue gray red gray gray gray gray gray blue blue yellow yellow red", parts: [
    ["the background", "the whole page behind the robot", "rectangle", 50, 50, 100, 100],
    ["the antenna", "a thin pole on top of the head", "rectangle", 50, 14, 2, 8],
    ["the antenna ball", "the ball on top of the antenna", "circle", 50, 9, 5, 5],
    ["the left arm", "on the left side of the body", "rectangle", 24, 56, 8, 24],
    ["the right arm", "on the right side of the body", "rectangle", 76, 56, 8, 24],
    ["the left leg", "at the bottom, on the left", "rectangle", 42, 82, 8, 16],
    ["the right leg", "at the bottom, on the right", "rectangle", 58, 82, 8, 16],
    ["the neck", "between the head and the body", "rectangle", 50, 40, 8, 4],
    ["the head", "the square head at the top", "rectangle", 50, 28, 28, 20],
    ["the body", "the big square body in the middle", "rectangle", 50, 58, 40, 32],
    ["the left eye", "on the head, on the left", "circle", 43, 26, 6, 6],
    ["the right eye", "on the head, on the right", "circle", 57, 26, 6, 6],
    ["the heart", "on the robot's chest", "heart", 50, 64, 10, 10]] },
  { id: "tent", group: "Fun and play", title: "A Tent at Night", about: "A camping tent on the grass at night, with an open door, a campfire burning in front of it, the moon and two stars.",
    nums: "blue green white yellow yellow orange black brown red", parts: [
    ["the night sky", "behind everything", "rectangle", 50, 40, 100, 80],
    ["the grass", "along the bottom of the page", "rectangle", 50, 90, 100, 20],
    ["the moon", "in the top left corner", "circle", 15, 15, 12, 12],
    ["the big star", "near the top right", "star", 80, 14, 9, 9],
    ["the small star", "near the top, in the middle", "star", 55, 10, 6, 6],
    ["the tent", "the big triangle tent", "triangle", 42, 62, 52, 40],
    ["the tent door", "the dark opening in the middle of the tent", "triangle", 42, 70, 16, 24],
    ["the logs", "the wood of the campfire, in front of the tent on the right", "rectangle", 80, 80, 14, 4],
    ["the fire", "the flames on top of the logs", "poly", [[74, 78], [86, 78], [84, 70], [82, 74], [80, 64], [78, 74], [76, 70]]]] },
  { id: "present", group: "Fun and play", title: "A Present", about: "A wrapped present with a lid, a ribbon going down and across, and a bow with two loops on top.",
    nums: "lightblue blue blue red red pink pink red", parts: [
    ["the background", "the whole page behind the present", "rectangle", 50, 50, 100, 100],
    ["the box", "the big box", "rectangle", 50, 66, 52, 40],
    ["the lid", "the top of the box", "rectangle", 50, 42, 58, 10],
    ["the ribbon going down", "the ribbon going down the middle of the box", "rectangle", 50, 66, 8, 40],
    ["the ribbon going across", "the ribbon going across the box", "rectangle", 50, 66, 52, 7],
    ["the left loop", "the left loop of the bow, on top", "oval", 40, 31, 16, 10],
    ["the right loop", "the right loop of the bow, on top", "oval", 60, 31, 16, 10],
    ["the knot", "the middle of the bow", "circle", 50, 32, 7, 7]] },
  { id: "crown", group: "Fun and play", title: "A Crown", about: "A royal crown with five points, a jewel on each of the three tallest points, and a band with three jewels along the bottom.",
    nums: "purple yellow yellow red blue red green red green", parts: [
    ["the background", "the whole page behind the crown", "rectangle", 50, 50, 100, 100],
    ["the crown", "the crown with its five points", "poly", [[20, 70], [20, 34], [32, 50], [41, 28], [50, 48], [59, 28], [68, 50], [80, 34], [80, 70]]],
    ["the band", "along the bottom of the crown", "rectangle", 50, 72, 64, 10],
    ["the left jewel", "on the top of the left point", "circle", 20, 32, 6, 6],
    ["the middle jewel", "between the two tall points, in the middle", "diamond", 50, 54, 7, 9],
    ["the right jewel", "on the top of the right point", "circle", 80, 32, 6, 6],
    ["the band's left jewel", "on the band, on the left", "circle", 34, 72, 6, 6],
    ["the band's middle jewel", "on the band, in the middle", "circle", 50, 72, 6, 6],
    ["the band's right jewel", "on the band, on the right", "circle", 66, 72, 6, 6]] }
];
// groups and colors for the first twelve pages
(function () {
  var extra = {
    house: ["Places", "lightblue green yellow brown red orange brown lightblue lightblue"],
    cat: ["Animals", "lightblue orange orange orange orange orange green green pink"],
    fish: ["Animals", "blue yellow green orange orange orange black white white"],
    flower: ["Nature", "lightblue green green green pink pink pink pink pink pink yellow"],
    butterfly: ["Animals", "lightblue purple purple pink pink yellow yellow black black black black"],
    snowman: ["Fun and play", "lightblue white white white white black black black black orange black black"],
    sailboat: ["Things that go", "lightblue blue yellow white brown red white yellow red"],
    appletree: ["Nature", "lightblue green brown green red red red red red"],
    rocket: ["Things that go", "black blue yellow yellow yellow orange red red white red lightblue"],
    cake: ["Food and treats", "lightblue brown white pink white red blue blue blue orange orange orange"],
    rainbow: ["Nature", "lightblue green yellow red orange yellow green blue white white"],
    bear: ["Fun and play", "lightblue brown brown brown brown brown brown brown orange brown orange black black black"]
  };
  BOOK.forEach(function (bp) { var e = extra[bp.id]; if (e) { bp.group = e[0]; bp.nums = e[1]; } });
  MORE_BOOK.forEach(function (bp) { BOOK.push(bp); });
})();
var BOOK_GROUPS = ["Animals", "Things that go", "Food and treats", "Nature", "Places", "Fun and play"];
function bookGroup(name) { return BOOK.filter(function (bp) { return bp.group === name; }); }
