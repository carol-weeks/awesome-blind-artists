// SPDX-License-Identifier: AGPL-3.0-or-later
// Awesome Blind Artists: tools for the big coloring book. Copyright (C) 2026 Carol and Josh (jhdrummer3).
// Every picture is original. A picture is made of named parts, each a closed outline, so it can be
// colored with the keyboard and described in words. These tools build outlines (ovals, thick lines,
// bumpy and spiky shapes), put a figure in its place on the page, and add finished pages to the book.
// Loaded after drawing.js and before animals.js, people.js, newbooks.js and scenes.js.

// The groups of the book, in the order they are shown.
var BOOK_GROUPS = ["Princesses", "Princes", "Cartoon friends", "Race car friends", "Party game friends", "Kind little friends",
  "Native American heritage", "Storybooks and movie classics", "Pets", "Farm animals", "Wild animals",
  "Birds", "Sea animals", "Bugs and crawly things", "Reptiles and frogs", "Dinosaurs", "Nature and scenes", "Things that go",
  "Food and treats", "Places", "Fun and play"];
var BOOK_GROUP_ABOUT = {
  "Princesses": "Princesses from fairy tales and new ones, in gowns and crowns, with castles, pets and coaches.",
  "Princes": "Princes with capes, crowns, horses, castles and a friendly dragon.",
  "Cartoon friends": "Cartoon characters made for Sona: Biscuit the Mystery Pup, Pip the Songbird, Jasper Jackrabbit, Patch and Button and more.",
  "Race car friends": "Eleven race cars with headlight eyes and bumper smiles, from Plum Dandy the buggy to Paige Shelby the library on wheels. They race, jump, climb and sleep, and drive around Pinwheel Town.",
  "Party game friends": "Lantern Lake, a make-believe party board game with a red panda, a badger, a wombat, a frog, a hedgehog, an owl, a grumbling goose and a firefly, and their silly games.",
  "Kind little friends": "Four small friends, Posy, Theo, Imani and Wren, being kind. Every page has a kind thought.",
  "Native American heritage": "Homes, canoes, gardens, crafts, music, games and animals from many Native American nations. Each page names the nation it comes from.",
  "Storybooks and movie classics": "Characters from old storybooks that are free for everyone and were made into many movies, like Peter Rabbit, Alice, Dorothy and Pinocchio, and a night at the movies.",
  "Pets": "Dogs, cats, bunnies, hamsters and other pets, each in different positions.",
  "Farm animals": "Horses, cows, pigs, sheep, goats and more, standing, running, eating and resting.",
  "Wild animals": "Animals from forests, jungles, grasslands, deserts and the cold north, each in different positions.",
  "Birds": "Birds perching, flying, standing and swimming.",
  "Sea animals": "Fish, whales, dolphins, octopuses, crabs and more, swimming in different ways.",
  "Bugs and crawly things": "Butterflies, bees, ladybugs, spiders, snails and more.",
  "Reptiles and frogs": "Snakes, lizards, turtles, crocodiles and frogs.",
  "Dinosaurs": "Dinosaurs and other animals from long ago.",
  "Nature and scenes": "Sunrises, sunsets, mountains, beaches, forests, waterfalls and other places outdoors.",
  "Things that go": "Boats, rockets, cars, trains and more.",
  "Food and treats": "Cakes, fruit, ice cream and other treats.",
  "Places": "Houses, castles and other places.",
  "Fun and play": "Toys, games and fun things."
};

function bkR(v) { return Math.round(v * 10) / 10; }
function bkRot(x, y, deg) { var a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c]; }
// An oval turned by rot degrees (clockwise on the page).
function bkEll(cx, cy, rx, ry, rot, n) {
  var pts = [], k = n || 36;
  for (var i = 0; i < k; i++) { var a = i / k * 2 * Math.PI, q = bkRot(rx * Math.cos(a), ry * Math.sin(a), rot || 0); pts.push([cx + q[0], cy + q[1]]); }
  return pts;
}
// Part of an oval from a0 to a1 degrees (0 is right, 90 is down), closed by a straight edge.
function bkArc(cx, cy, rx, ry, a0, a1, rot, n) {
  var pts = [], k = n || 24;
  for (var i = 0; i <= k; i++) { var a = (a0 + (a1 - a0) * i / k) * Math.PI / 180, q = bkRot(rx * Math.cos(a), ry * Math.sin(a), rot || 0); pts.push([cx + q[0], cy + q[1]]); }
  return pts;
}
// A smooth line through the given points (Catmull-Rom).
function bkSmooth(ctrl, per) {
  if (ctrl.length < 3) return ctrl.slice();
  var out = [], k = per || 6;
  for (var i = 0; i < ctrl.length - 1; i++) {
    var p0 = ctrl[Math.max(0, i - 1)], p1 = ctrl[i], p2 = ctrl[i + 1], p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
    for (var j = 0; j < k; j++) {
      var t = j / k, t2 = t * t, t3 = t2 * t;
      out.push([0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
    }
  }
  out.push(ctrl[ctrl.length - 1].slice());
  return out;
}
// A thick line (a leg, a tail, a neck) as a closed outline: width w0 at the start, w1 at the end.
// With round set, the end is rounded.
function bkBand(ctrl, w0, w1, round) {
  var c = ctrl.length > 2 ? bkSmooth(ctrl, 5) : ctrl.slice(), n = c.length, left = [], right = [];
  if (w1 === undefined) w1 = w0;
  for (var i = 0; i < n; i++) {
    var a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.sqrt(dx * dx + dy * dy) || 1;
    var w = (w0 + (w1 - w0) * i / (n - 1)) / 2, nx = -dy / l * w, ny = dx / l * w;
    left.push([c[i][0] + nx, c[i][1] + ny]); right.push([c[i][0] - nx, c[i][1] - ny]);
  }
  var cap = [];
  if (round) {
    var e = c[n - 1], p = c[n - 2], ex = e[0] - p[0], ey = e[1] - p[1], el = Math.sqrt(ex * ex + ey * ey) || 1, r = w1 / 2, base = Math.atan2(ey, ex);
    for (var k = 1; k < 6; k++) { var t = base + Math.PI / 2 - k / 6 * Math.PI; cap.push([e[0] + r * Math.cos(t), e[1] + r * Math.sin(t)]); }
  }
  return left.concat(cap.reverse()).concat(right.reverse());
}
// A thick line with points sticking out of one side, like antlers or a dinosaur's back.
function bkSpikedBand(ctrl, w0, w1, spikes) {
  var c = bkSmooth(ctrl, 5), n = c.length, top = [], bot = [];
  for (var i = 0; i < n; i++) {
    var a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.sqrt(dx * dx + dy * dy) || 1;
    var w = (w0 + (w1 - w0) * i / (n - 1)) / 2, nx = -dy / l, ny = dx / l;
    top.push([c[i][0] + nx * w, c[i][1] + ny * w]); bot.push([c[i][0] - nx * w, c[i][1] - ny * w]);
    spikes.forEach(function (s) {
      if (Math.round(s[0] * (n - 1)) === i) {
        var ang = s[2] || 0, d = bkRot(-nx, -ny, ang), len = s[1];
        var tip = [c[i][0] - nx * w + d[0] * len, c[i][1] - ny * w + d[1] * len];
        bot.push(tip, [c[i][0] - nx * w + dx / l * w * 0.9, c[i][1] - ny * w + dy / l * w * 0.9]);
      }
    });
  }
  return top.concat(bot.reverse());
}
// An oval with bumps (wool, clouds, bushes) or spikes (a mane, a hedgehog, the sun's rays).
function bkBumpy(cx, cy, rx, ry, bumps, depth, rot) {
  var pts = [], k = bumps * 8;
  for (var i = 0; i < k; i++) {
    var a = i / k * 2 * Math.PI, f = 1 - depth + depth * Math.abs(Math.sin(a * bumps / 2)), q = bkRot(rx * f * Math.cos(a), ry * f * Math.sin(a), rot || 0);
    pts.push([cx + q[0], cy + q[1]]);
  }
  return pts;
}
function bkSpiky(cx, cy, r1, r2, n, rot, ry) {
  var pts = [], sy = ry ? ry / r2 : 1;
  for (var i = 0; i < n * 2; i++) { var a = (i / (n * 2)) * 2 * Math.PI + (rot || 0) * Math.PI / 180 - Math.PI / 2, r = i % 2 ? r1 : r2; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a) * sy]); }
  return pts;
}
function bkStar(cx, cy, r, n, inner) { return bkSpiky(cx, cy, r * (inner || 0.45), r, n || 5, 0); }
function bkRect(x0, y0, x1, y1) { return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; }
// A wavy strip across the page from x0 to x1, top edge at y with waves, down to y1 (hills, water, snow).
function bkWaves(x0, x1, y, amp, waves, y1, phase) {
  var pts = [], n = 40;
  for (var i = 0; i <= n; i++) { var x = x0 + (x1 - x0) * i / n; pts.push([x, y - amp * Math.sin((i / n) * waves * 2 * Math.PI + (phase || 0))]); }
  pts.push([x1, y1], [x0, y1]);
  return pts;
}
// A mountain range: peaks given as [x, height] pairs, from the left edge to the right edge, bottom at y1.
function bkPeaks(peaks, base, y1) {
  var pts = [[0, base]];
  peaks.forEach(function (p) { pts.push([p[0], p[1]]); });
  pts.push([100, base], [100, y1], [0, y1]);
  return pts;
}

// ---- A figure: parts drawn around (0, 0), later fitted into a place on the page ------------------------
// Words in "where" may hold {F} (the side the figure faces) and {B} (the other side); they become left or right.
function Fig() { this.p = []; }
Fig.prototype.add = function (label, where, pts, color) { this.p.push({ label: label, where: where, pts: pts, color: color }); return this; };
Fig.prototype.ell = function (label, where, cx, cy, rx, ry, rot, color) { return this.add(label, where, bkEll(cx, cy, rx, ry, rot), color); };
Fig.prototype.band = function (label, where, ctrl, w0, w1, color, round) { return this.add(label, where, bkBand(ctrl, w0, w1, round), color); };
Fig.prototype.box = function (label, where, x0, y0, x1, y1, color) { return this.add(label, where, bkRect(x0, y0, x1, y1), color); };
Fig.prototype.has = function (label) { return this.p.some(function (q) { return q.label === label; }); };
Fig.prototype.bbox = function () {
  var b = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 };
  this.p.forEach(function (q) { q.pts.forEach(function (v) { b.x0 = Math.min(b.x0, v[0]); b.y0 = Math.min(b.y0, v[1]); b.x1 = Math.max(b.x1, v[0]); b.y1 = Math.max(b.y1, v[1]); }); });
  return b;
};
// Mirror left to right (the figure then faces the other way).
Fig.prototype.flip = function () { this.p.forEach(function (q) { q.pts = q.pts.map(function (v) { return [-v[0], v[1]]; }); }); return this; };
Fig.prototype.turn = function (deg) { this.p.forEach(function (q) { q.pts = q.pts.map(function (v) { return bkRot(v[0], v[1], deg); }); }); return this; };
// Fit the figure into the box x0..x1, y0..y1 (keeping its shape), standing on the bottom edge
// (or centered up and down with middle set). Returns plain parts in page units.
Fig.prototype.place = function (x0, y0, x1, y1, middle, maxScale) {
  var b = this.bbox(), s = Math.min((x1 - x0) / Math.max(1, b.x1 - b.x0), (y1 - y0) / Math.max(1, b.y1 - b.y0));
  if (maxScale) s = Math.min(s, maxScale);
  var dx = (x0 + x1) / 2 - (b.x0 + b.x1) / 2 * s, dy = middle ? (y0 + y1) / 2 - (b.y0 + b.y1) / 2 * s : y1 - b.y1 * s;
  var faceLeft = this.facing !== "right";
  return this.p.map(function (q) {
    var where = q.where.replace(/\{F\}/g, faceLeft ? "left" : "right").replace(/\{B\}/g, faceLeft ? "right" : "left");
    return { label: q.label, where: where, color: q.color, pts: q.pts.map(function (v) { return [bkR(Math.max(0, Math.min(100, v[0] * s + dx))), bkR(Math.max(0, Math.min(100, v[1] * s + dy)))]; }) };
  });
};
Fig.prototype.faceRight = function () { this.flip(); this.facing = "right"; return this; };

// ---- Backgrounds -------------------------------------------------------------------------------------------
// Each returns { parts, ground } where ground is how far down the page the figure stands.
function bkScene(kind, side) {
  var P = [], add = function (label, where, pts, color) { P.push({ label: label, where: where, pts: pts, color: color }); };
  var far = side === "right" ? "left" : "right";     // the corner away from where the figure looks
  var sx = side === "right" ? 16 : 84;
  var sky = function (c) { add("the sky", "behind everything at the top of the page", bkRect(0, 0, 100, 100), c || "lightblue"); };
  var sun = function () { add("the sun", "in the top " + far + " corner of the sky", bkEll(sx, 12, 7, 7), "yellow"); };
  var cloud = function () { add("the cloud", "in the sky, near the top", bkBumpy(100 - sx, 12, 11, 5, 5, 0.25), "white"); };
  var ground = function (label, c, y) { add(label, "along the bottom of the page", bkWaves(0, 100, y || 76, 1.2, 1.5, 100), c); };
  switch (kind) {
    case "farm": sky(); sun(); add("the barn", "far away on the " + far + " side", bkRect(sx - 9, 52, sx + 9, 74), "red"); add("the barn roof", "on top of the barn", [[sx - 11, 53], [sx, 42], [sx + 11, 53]], "brown"); ground("the grass", "green"); break;
    case "meadow": sky(); sun(); cloud(); ground("the grass", "green"); add("the flower", "growing in the grass on the " + far + " side", bkSpiky(sx, 86, 2.5, 4, 6, 0), "pink"); break;
    case "home": add("the wall", "behind everything", bkRect(0, 0, 100, 72), "yellow"); add("the window", "on the wall, on the " + far + " side", bkRect(sx - 10, 12, sx + 10, 34), "lightblue");
      add("the floor", "along the bottom of the page", bkRect(0, 72, 100, 100), "brown"); add("the rug", "on the floor, under the animal", bkEll(50, 88, 40, 7), "red"); break;
    case "grassland": sky("lightblue"); add("the sun", "low in the sky on the " + far + " side", bkEll(sx, 18, 8, 8), "orange"); add("the tree's trunk", "far away on the " + far + " side", bkBand([[sx, 74], [sx - 1, 58], [sx + 2, 48]], 3, 2), "brown");
      add("the treetop", "a flat top on the tree", bkBumpy(sx + 1, 46, 13, 4, 7, 0.2), "green"); ground("the dry grass", "yellow"); break;
    case "forest": sky(); add("the tree's trunk", "a tall tree on the " + far + " side", bkRect(sx - 3, 30, sx + 3, 78), "brown"); add("the treetop", "the leaves on top of the tree", bkBumpy(sx, 26, 14, 14, 7, 0.15), "green");
      cloud(); ground("the grass", "green"); break;
    case "jungle": add("the jungle", "the leaves behind everything", bkRect(0, 0, 100, 100), "lightgreen"); add("the big leaf", "hanging down at the top on the " + far + " side", bkEll(sx, 14, 12, 6, side === "right" ? -30 : 30), "green");
      add("the vine", "hanging from the top of the page", bkBand([[100 - sx, 0], [100 - sx + 2, 14], [100 - sx - 1, 28]], 1.6, 1.2), "green"); ground("the ground", "brown"); break;
    case "snow": sky(); sun(); add("the iceberg", "far away on the " + far + " side", [[sx - 14, 76], [sx - 8, 52], [sx - 2, 58], [sx + 4, 46], [sx + 12, 76]], "lightblue"); ground("the snow", "white"); break;
    case "desert": sky(); add("the sun", "hot in the top " + far + " corner", bkEll(sx, 13, 8, 8), "orange"); add("the cactus", "growing in the sand on the " + far + " side", bkBand([[sx, 78], [sx, 50]], 6, 5, "", true), "green");
      add("the cactus arm", "sticking up from the side of the cactus", bkBand([[sx, 64], [sx + 6, 64], [sx + 6, 54]], 3, 3, "", true), "green"); ground("the sand", "yellow"); break;
    case "mountain": sky(); add("the mountain", "far away behind the animal", [[0, 76], [30, 30], [52, 58], [74, 24], [100, 76]], "gray"); add("the snow on the mountain", "on the tallest peak", [[66, 36], [74, 24], [82, 36], [77, 34], [74, 38], [70, 34]], "white"); ground("the grass", "green"); break;
    case "pond": sky(); sun(); add("the pond", "the water across the bottom of the page", bkRect(0, 62, 100, 100), "blue"); add("the lily pad", "floating on the water on the " + far + " side", bkArc(sx, 88, 8, 3, 20, 340, 0), "green"); break;
    case "sea": sky(); sun(); cloud(); add("the sea", "the water across the bottom of the page", bkWaves(0, 100, 62, 1.5, 4, 100), "blue"); break;
    case "underwater": add("the water", "the whole sea behind everything", bkRect(0, 0, 100, 100), "lightblue"); add("the sand", "along the bottom of the sea", bkWaves(0, 100, 88, 1.5, 2, 100), "yellow");
      add("the seaweed", "growing up from the sand on the " + far + " side", bkBand([[sx, 92], [sx - 3, 80], [sx + 2, 70], [sx - 2, 60]], 3, 1.6), "green");
      add("the big bubble", "floating up near the top", bkEll(100 - sx, 12, 3, 3), "white"); add("the small bubble", "just above the big bubble", bkEll(100 - sx + 3, 5, 1.8, 1.8), "white"); break;
    case "night": add("the night sky", "behind everything", bkRect(0, 0, 100, 100), "blue"); add("the moon", "in the top " + far + " corner", bkArc(sx, 13, 7, 7, 60, 300, 0), "yellow");
      add("the star", "a little star in the sky", bkStar(100 - sx, 10, 3.2), "yellow"); ground("the ground", "green"); break;
    case "garden": sky(); sun(); add("the flower's stem", "a tall stem on the " + far + " side", bkBand([[sx, 78], [sx + 1, 50], [sx, 36]], 1.6, 1.4), "green"); add("the flower", "on top of the stem", bkSpiky(sx, 32, 4, 7, 7, 0), "pink");
      add("the flower's middle", "the round middle of the flower", bkEll(sx, 32, 2.6, 2.6), "yellow"); ground("the grass", "green"); break;
    case "branch": sky(); sun(); add("the leaves", "a bunch of leaves at the end of the branch", bkBumpy(100 - sx, 70, 10, 6, 6, 0.2), "green");
      add("the branch", "the branch across the page", [[0, 74], [100, 70], [100, 76], [0, 80]], "brown"); break;
    case "sky": sky(); sun(); cloud(); add("the low cloud", "low in the sky", bkBumpy(sx > 50 ? 24 : 76, 70, 14, 5, 5, 0.25), "white"); add("the hills", "far below, along the bottom", bkWaves(0, 100, 92, 2, 1.2, 100), "green"); break;
    case "leaf": sky("lightgreen"); add("the big leaf", "the big leaf under the bug", bkEll(50, 70, 46, 18, side === "right" ? 6 : -6), "green"); add("the leaf's middle line", "down the middle of the leaf", bkBand([[8, 72], [92, 68]], 1, 0.6), "lightgreen"); break;
    case "beach": sky(); sun(); add("the sea", "the water in the middle of the page", bkWaves(0, 100, 52, 1, 4, 70), "blue"); add("the sand", "the beach at the bottom of the page", bkWaves(0, 100, 70, 1.2, 1.3, 100), "yellow"); break;
    case "rock": sky(); add("the sea", "the water behind the rock", bkWaves(0, 100, 56, 1.2, 4, 100), "blue"); add("the rock", "the big rock at the bottom", bkBumpy(50, 92, 48, 16, 4, 0.08), "gray"); break;
    case "plain": add("the background", "the whole page behind the picture", bkRect(0, 0, 100, 100), "lightblue"); break;
  }
  var groundY = { home: 90, pond: 76, sea: 66, underwater: 90, branch: 74, sky: 80, leaf: 68, beach: 84, rock: 82, plain: 86 }[kind] || 86;
  return { parts: P, ground: groundY };
}

// ---- Making a page -----------------------------------------------------------------------------------------
// o: { id, title, about, group, set, parts: [ {label, where, pts, color} ... ] } in drawing order.
// Labels must be different; a second part with the same label gets a number.
var BK_BY_AREA = false;     // set by newbooks.js: the color covering the least of the page is the one that changes
function bkArea(pts) { var a = 0; for (var i = 0; i < pts.length; i++) { var p = pts[i], q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; } return Math.abs(a / 2); }
function bkColorGap(a, b) { var x = colorHex(a), y = colorHex(b), d = 0; for (var i = 1; i < 7; i += 2) d += Math.pow(parseInt(x.substr(i, 2), 16) - parseInt(y.substr(i, 2), 16), 2); return d; }
function bkMake(o) {
  var seen = {}, parts = [], nums = [];
  o.parts.forEach(function (q) {
    if (!q.pts || q.pts.length < 3) return;
    var l = q.label; if (seen[l]) { seen[l]++; l = l + " " + seen[l]; } else seen[l] = 1;
    parts.push([l, q.where, "poly", q.pts.map(function (v) { return [bkR(Math.max(0, Math.min(100, v[0]))), bkR(Math.max(0, Math.min(100, v[1])))]; })]);
    nums.push(q.color || "white");
  });
  // color by number uses the keys 1 to 9, so a page has at most nine colors: the least used colors
  // are changed to a close color that is already on the page
  var near = { lightgreen: "green", lightblue: "blue", pink: "red", purple: "blue", orange: "yellow", gray: "white", brown: "orange", white: "gray", black: "gray", yellow: "orange", red: "pink", green: "lightgreen", blue: "lightblue" };
  for (var g2 = 0; BK_BY_AREA && g2 < 14; g2++) {
    var area = {}; nums.forEach(function (c, i) { area[c] = (area[c] || 0) + bkArea(parts[i][3]); });
    var have = Object.keys(area); if (have.length <= 9) break;
    have.sort(function (a, b) { return area[a] - area[b]; });
    var small = have[0], close = have.slice(1).sort(function (a, b) { return bkColorGap(small, a) - bkColorGap(small, b); })[0];
    nums = nums.map(function (c) { return c === small ? close : c; });
  }
  for (var guard = 0; guard < 20; guard++) {
    var count = {}; nums.forEach(function (c) { count[c] = (count[c] || 0) + 1; });
    var used = Object.keys(count); if (used.length <= 9) break;
    used.sort(function (a, b) { return count[a] - count[b]; });
    var from = used[0], to = near[from], hops = 0;
    delete count[from];
    while (!count[to] && hops++ < 13) to = near[to] || "white";
    if (!count[to]) to = used[used.length - 1];
    nums = nums.map(function (c) { return c === from ? to : c; });
  }
  return { id: o.id, title: o.title, about: o.about, group: o.group, set: o.set || "", parts: parts, nums: nums.join(" ") };
}
var BOOK_MORE = [];
function bkAdd(bp) { BOOK_MORE.push(bp); return bp; }
function bkId(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
function bkArticle(s) { return /^[aeiou]/i.test(s) ? "An " + s : "A " + s; }

// The pages that were in the book before get groups and set names, so they sit with the new ones.
(function () {
  var moved = { dog: ["Pets", "Dog"], cat: ["Pets", "Cat"], bunny: ["Pets", "Rabbit"], fish: ["Sea animals", "Fish"], butterfly: ["Bugs and crawly things", "Butterfly"],
    bird: ["Birds", ""], owl: ["Birds", "Owl"], turtle: ["Reptiles and frogs", "Turtle"], frog: ["Reptiles and frogs", "Frog"], elephant: ["Wild animals", "Elephant"],
    lion: ["Wild animals", "Lion"], pig: ["Farm animals", "Pig"], appletree: ["Nature and scenes", ""], flower: ["Nature and scenes", ""], rainbow: ["Nature and scenes", ""] };
  BOOK.forEach(function (bp) {
    var m = moved[bp.id]; if (m) { bp.group = m[0]; bp.set = m[1]; return; }
    if (bp.group === "Nature") bp.group = "Nature and scenes";
    if (bp.group === "Animals") {
      var t = bp.title.replace(/^(A|An) /, "");
      bp.group = /Duck|Hen|Chick|Penguin|Parrot|Swan|Bird/.test(t) ? "Birds" : /Whale|Octopus|Crab|Dolphin|Shark|Starfish|Jelly|Seahorse/.test(t) ? "Sea animals"
        : /Bee|Ladybug|Snail|Spider|Caterpillar|Butterfly/.test(t) ? "Bugs and crawly things" : /Snake|Turtle|Frog|Crocodile|Lizard/.test(t) ? "Reptiles and frogs"
        : /Cow|Sheep|Horse|Goat|Pig|Chicken/.test(t) ? "Farm animals" : /Dog|Cat|Puppy|Kitten|Hamster|Mouse/.test(t) ? "Pets" : "Wild animals";
      bp.set = t.replace(/ in .*| on .*/, "");
    }
  });
})();
// Called at the very end (scenes.js): the new pages join the book.
function bkFinish() {
  BOOK_MORE.forEach(function (bp) { if (!bookPage(bp.id)) BOOK.push(bp); });
  BOOK_MORE = [];
}

// ---- Finding pages: sets (one animal in many positions), groups, and a search -------------------------------
// The things in a group: single pages, and sets of pages that share a set name, in book order.
function bookGroupItems(name) {
  var out = [], bySet = {};
  bookGroup(name).forEach(function (bp) {
    if (!bp.set) { out.push({ page: bp }); return; }
    if (!bySet[bp.set]) { bySet[bp.set] = { set: bp.set, pages: [] }; out.push(bySet[bp.set]); }
    bySet[bp.set].pages.push(bp);
  });
  return out.map(function (x) { return x.pages && x.pages.length === 1 ? { page: x.pages[0] } : x; });
}
function bookSetPages(group, set) { return bookGroup(group).filter(function (bp) { return bp.set === set; }); }
function bookItemWords(x) { return x.page ? x.page.title : x.set + ", " + x.pages.length + " pictures"; }
function bookGroupWords(name) { var n = bookGroup(name).length; return name + ", " + n + (n === 1 ? " picture" : " pictures"); }
// Pages whose title, set or group has every word typed (a forgiving search: "horse running", "princess").
function findBookPages(text) {
  var words = String(text || "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ").split(/\s+/).filter(function (w) { return w && !/^(a|an|the|of|and|with|picture|pictures|page|coloring|color)$/.test(w); });
  if (!words.length) return [];
  var stem = function (w) { return w.replace(/(ies)$/, "y").replace(/(es|s)$/, ""); };
  return BOOK.filter(function (bp) {
    var hay = (bp.title + " " + (bp.set || "") + " " + bp.group + " " + bp.about).toLowerCase();
    var t = hay.replace(/[^a-z0-9 ]+/g, " ").split(/\s+/).map(stem);
    return words.every(function (w) { var s = stem(w); return t.some(function (x) { return x === s || (s.length > 3 && x.indexOf(s) === 0); }); });
  }).sort(function (a, b) {
    var ta = a.title.toLowerCase().indexOf(words[0]) >= 0 ? 0 : 1, tb = b.title.toLowerCase().indexOf(words[0]) >= 0 ? 0 : 1;
    return ta - tb;
  });
}
function randomBookPage(group) { var list = group ? bookGroup(group) : BOOK; return list[Math.floor(Math.random() * list.length)]; }

// Every animal (or character) that comes in more than one position, A to Z, for the "Choose an animal
// and position" page; and a page's position in words ("Sitting" from "A Beagle Sitting").
function bookAnimals() {
  var bySet = {}, out = [];
  BOOK.forEach(function (bp) { if (!bp.set) return; var k = bp.group + "|" + bp.set; if (!bySet[k]) { bySet[k] = { set: bp.set, group: bp.group, pages: [] }; out.push(bySet[k]); } bySet[k].pages.push(bp); });
  return out.filter(function (x) { return x.pages.length > 1; }).sort(function (a, b) { return a.set.localeCompare(b.set); });
}
function poseWords(bp) {
  var t = bp.title, s = bp.set || "";
  var i = t.toLowerCase().indexOf(s.toLowerCase());
  var rest = i >= 0 ? t.slice(i + s.length).trim() : t;
  return rest ? rest.charAt(0).toUpperCase() + rest.slice(1) : "The first picture";
}
