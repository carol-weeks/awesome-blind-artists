// SPDX-License-Identifier: AGPL-3.0-or-later
// Awesome Blind Artists: animal coloring pages, part 1 (animals with four legs, and animals that sit up
// like monkeys and bears). Copyright (C) 2026 Carol and Josh (jhdrummer3).
// Every animal is drawn from a few measurements (body, legs, neck, head, ears, tail...) and then posed:
// standing, running, walking, eating grass, sitting, lying down or sleeping. All pictures are original.

var POSES = {
  standing: { title: "Standing", phrase: "standing" },
  running: { title: "Running", phrase: "running fast" },
  walking: { title: "Walking", phrase: "walking along" },
  grazing: { title: "Eating Grass", phrase: "bending down to eat grass" },
  sniffing: { title: "Sniffing the Ground", phrase: "sniffing the ground" },
  sitting: { title: "Sitting", phrase: "sitting down" },
  lying: { title: "Lying Down", phrase: "lying down to rest" },
  sleeping: { title: "Sleeping", phrase: "lying down, fast asleep with its eyes closed" },
  howling: { title: "Howling", phrase: "sitting and howling up at the sky" },
  trunkup: { title: "Lifting Its Trunk", phrase: "standing and lifting its trunk high" },
  waving: { title: "Waving", phrase: "standing up and waving one arm" },
  hanging: { title: "Hanging From a Branch", phrase: "hanging from a branch by its arms" },
  eating: { title: "Eating", phrase: "sitting and holding its food up to eat" },
  hugging: { title: "Hugging a Tree", phrase: "hugging a tree trunk" },
  hopping: { title: "Hopping", phrase: "hopping" },
  baby: { title: "With a Baby", phrase: "standing with a baby peeking out of its pouch" }
};
var HABITAT_WORDS = { farm: "on a farm", meadow: "in the grass", home: "at home on a rug", grassland: "on the grassland", forest: "in the forest", jungle: "in the jungle",
  snow: "in the snow", desert: "in the desert", mountain: "in the mountains", pond: "by a pond", night: "outside at night", garden: "in a garden", branch: "on a branch",
  sky: "up in the sky", sea: "on the sea", underwater: "under the sea", leaf: "on a leaf", beach: "on the beach", rock: "on a rock by the sea", plain: "" };

function animalPage(sp, pose, fig, habitat, i) {
  var right = i % 2 === 1;
  if (right) fig.faceRight();
  var hab = bkScene(habitat, right ? "right" : "left");
  var g = hab.ground, box = sp.box || [10, 16, 90, g];
  var placed = fig.place(box[0], box[1], box[2], box[3], !!sp.middle);
  var name = sp.name, P = POSES[pose] || { title: cap(pose), phrase: pose };
  var where = HABITAT_WORDS[habitat] ? " " + HABITAT_WORDS[habitat] : "";
  var facing = sp.front ? "" : ", facing " + (right ? "right" : "left");
  var about = bkArticle(name.toLowerCase()) + " " + P.phrase + where + facing + ". " + (sp.looks ? "It has " + sp.looks + "." : "");
  return bkAdd(bkMake({ id: bkId(name + "-" + pose), title: bkArticle(name) + " " + P.title, about: about, group: sp.group, set: name, parts: hab.parts.concat(placed) }));
}

// ---- Animals with four legs, seen from the side ------------------------------------------------------------
var QUAD_BASE = { bw: 36, bh: 18, leg: 16, legW: 4.4, neck: 0, neckW: 8, neckAng: 55, hw: 13, hh: 10, headDown: 0, snout: null, eye: 0,
  ears: "pointed", tail: "long", horns: "", hooves: false, style: "smooth", x: {} };
function quadFig(s0, pose) {
  var s = {}, k; for (k in QUAD_BASE) s[k] = QUAD_BASE[k]; for (k in s0) s[k] = s0[k];
  var C = s.colors || {}, body = C.body || "brown", f = new Fig(), x = s.x || {};
  var bw = s.bw, bh = s.bh, L = s.leg, lw = s.legW, hw = s.hw, hh = s.hh;
  var base = { walking: "running", sleeping: "lying", trunkup: "standing", howling: "sitting", sniffing: "grazing" }[pose] || pose;
  var fr;
  if (base === "sitting") fr = { cx: bw * 0.05, cy: -(bh * 0.42 + bw * 0.33), a: bw * 0.42, b: bh * 0.52, rot: 58 };
  else if (base === "lying") fr = { cx: 0, cy: -bh * 0.42, a: bw / 2, b: bh * 0.42, rot: 0 };
  else fr = { cx: 0, cy: -(L + bh * 0.32) - (base === "running" ? L * 0.1 : 0), a: bw / 2, b: bh / 2, rot: base === "running" && pose === "running" ? -4 : 0 };
  var B = function (u, v) { var q = bkRot(u * fr.a, v * fr.b, fr.rot); return [fr.cx + q[0], fr.cy + q[1]]; };
  var plus = function (p, dx, dy) { return [p[0] + dx, p[1] + dy]; };
  var bodyPts = s.style === "wool" ? bkBumpy(fr.cx, fr.cy, fr.a * 1.06, fr.b * 1.12, 9, 0.13, fr.rot) : s.style === "shaggy" ? bkBumpy(fr.cx, fr.cy, fr.a * 1.03, fr.b * 1.06, 14, 0.07, fr.rot)
    : s.style === "spiky" ? spikyBack(fr) : bkEll(fr.cx, fr.cy, fr.a, fr.b, fr.rot, 40);
  // the legs
  var legs = [], hipY = fr.cy + bh * 0.2, len = (-hipY) + 0.2;
  var leg = function (u, a1, a2) {
    var hip = [B(u, 0.4)[0], hipY], r1 = a1 * Math.PI / 180, r2 = a2 * Math.PI / 180;
    var knee = [hip[0] - Math.sin(r1) * len * 0.5, hip[1] + Math.cos(r1) * len * 0.5];
    return [hip, knee, [knee[0] - Math.sin(r2) * len * 0.5, knee[1] + Math.cos(r2) * len * 0.5]];
  };
  var A = { standing: [[-0.62, 2, -2], [-0.42, -3, 3], [0.62, -10, 8], [0.42, -4, 4]], grazing: [[-0.62, 6, 0], [-0.42, -4, 2], [0.62, -10, 8], [0.42, -2, 4]],
    running: pose === "walking" ? [[-0.62, 16, 4], [-0.42, -12, -4], [0.62, -20, 2], [0.42, 8, 10]] : [[-0.62, 48, 75], [-0.42, 12, -45], [0.62, -55, -25], [0.42, 22, -25]] }[base];
  var names = [["the near front leg", "under the front of the body, the front leg closest to you"], ["the far front leg", "just behind the near front leg, partly hidden"],
    ["the near back leg", "under the back of the body, the back leg closest to you"], ["the far back leg", "just behind the near back leg, partly hidden"]];
  if (A) A.forEach(function (a, i) { legs[i] = leg(a[0], a[1], a[2]); });
  var hoofParts = [];
  var drawLeg = function (i) {
    var c = legs[i]; f.band(names[i][0], names[i][1], c, lw, lw * 0.78, C.leg || body);
    if (s.hooves) {
      var e = c[2], d = c[1], dx = e[0] - d[0], dy = e[1] - d[1], l = Math.sqrt(dx * dx + dy * dy) || 1, h = lw * 0.55;
      hoofParts.push([names[i][0].replace("leg", "hoof"), "at the bottom of " + names[i][0], bkBand([[e[0] - dx / l * h, e[1] - dy / l * h], [e[0] + dx / l * 0.3, e[1] + dy / l * 0.3]], lw * 0.95, lw * 1.05), C.hoof || "black"]);
    }
  };
  // the tail
  var tailAt = base === "sitting" ? B(0.62, 0.95) : base === "lying" ? B(0.96, 0.15) : B(0.96, -0.35);
  if (base === "sitting") tailAt[1] = Math.min(tailAt[1], -1.5);
  var tailMode = base === "running" ? "back" : base === "sitting" || base === "lying" ? "ground" : "hang";
  // the head and neck
  var hc, tilt = s.headDown, neck = null;
  if (s.neck) {
    var nb = base === "sitting" ? B(-0.75, -0.2) : B(-0.74, -0.32), ang = s.neckAng, nl = s.neck;
    if (base === "running") ang -= 14;
    if (base === "lying") { ang = Math.max(25, ang - 10); nl *= 0.9; }
    if (base === "sitting") ang = Math.min(80, ang + 8);
    if (base === "grazing") { var drop = -nb[1] - hh * 0.55; nl = Math.max(nl, drop * 1.02); ang = -Math.asin(Math.min(0.98, drop / nl)) * 180 / Math.PI; tilt = 70; }
    var ra = ang * Math.PI / 180, end = [nb[0] - Math.cos(ra) * nl, nb[1] - Math.sin(ra) * nl];
    neck = [plus(nb, 1.5, 1.5), [(nb[0] + end[0]) / 2, (nb[1] + end[1]) / 2], end];
    hc = plus(end, -hw * 0.22 * (base === "grazing" ? 0.3 : 1), base === "grazing" ? hh * 0.2 : -hh * 0.05);
  } else if (base === "sitting") hc = plus(B(-0.98, 0.05), -hw * 0.12, -hh * 0.4);
  else if (base === "lying") { hc = [fr.cx - bw * 0.5 - hw * 0.12, -bh * 0.32 - hh * 0.5]; if (pose === "sleeping") hc[1] = -hh * 0.5 - 0.5; }
  else if (base === "grazing") { hc = plus(B(-1, 0.3), -hw * 0.25, hh * 0.25); hc[1] = Math.min(hc[1], -hh * 0.5); tilt = 35; }
  else hc = plus(B(-0.92, -0.55), -hw * 0.25, -hh * (s.headUp === undefined ? 0.15 : s.headUp));
  if (base === "running") tilt += 8;
  if (pose === "howling") tilt = -40;
  if (pose === "sleeping") tilt = Math.max(tilt, 8);
  var H = function (lx, ly) { var q = bkRot(lx, ly, -tilt); return [hc[0] + q[0], hc[1] + q[1]]; };

  // ---- draw, back to front
  if (A) { drawLeg(1); drawLeg(3); }
  if (base === "sitting") f.band("the far front leg", "just behind the near front leg, partly hidden", [plus(B(-0.7, 0.3), 2.5, 0), [B(-0.7, 0.3)[0] + 2, -0.2]], lw, lw * 0.85, C.leg || body);
  if (base === "lying") f.band("the far front leg", "stretched out on the ground, behind the near front leg", [B(-0.55, 0.45), [fr.cx - bw * 0.6, -lw * 0.9], [fr.cx - bw * (s.hooves ? 0.4 : 0.8), -lw * 0.9]], lw, lw * 0.85, C.leg || body);
  if (x.hump) humps(f, B, s, C);
  if (x.plates) plates(f, B, fr, C);
  if (x.sail) f.add("the sail", "the tall sail on its back", bkArc(B(-0.05, -0.6)[0], B(0, -0.6)[1], fr.a * 0.62, bh * 0.85, 180, 360, fr.rot), C.sail || "orange");
  tail(f, s, tailAt, tailMode, C.tail || body, C);
  if (A) { drawLeg(0); drawLeg(2); }
  if (neck) {
    f.band("the neck", "joining the head to the front of the body", neck, s.neckW, s.neckW * 0.72, C.neck || body);
    if (x.mane === "neck") f.band("the mane", "the long hair along the top of the neck", neck.map(function (q, i) { return [q[0] + 1.2 + (2 - i) * 0.6, q[1] - s.neckW * 0.32]; }).concat([plus(hc, hw * 0.1, -hh * 0.45)]), s.neckW * 0.5, s.neckW * 0.35, C.mane || "black");
  }
  f.add("the body", s.bodyWhere || "the big part in the middle of the animal", bodyPts, body);
  if (x.belly) f.add("the belly", "the lighter patch under the body", bkEll(B(0, 0.5)[0], B(0, 0.5)[1], fr.a * 0.62, fr.b * 0.38, fr.rot), C.belly || "white");
  if (x.spots) spots(f, B, fr, x.spots, x.spotKind, C.spot || "black");
  if (x.stripes) stripes(f, B, fr, x.stripes, C.stripe || "black");
  if (x.shellBands) stripes(f, B, fr, x.shellBands, C.stripe || "gray", true);
  if (x.udder && base !== "lying") f.ell("the udder", "under the back of the body", B(0.45, 0.95)[0], B(0.45, 0.95)[1], bw * 0.07, bh * 0.12, 0, "pink");
  if (x.pouch) f.ell("the pouch", "on the belly", B(-0.2, 0.45)[0], B(-0.2, 0.45)[1], fr.a * 0.35, fr.b * 0.3, fr.rot, C.belly || body);
  hoofParts.forEach(function (h) { f.add(h[0], h[1], h[2], h[3]); });
  if (base === "sitting") {
    var chest = B(-0.72, 0.32);
    f.ell("the back leg", "the big round back leg, folded on the ground", fr.cx + bw * 0.14, -bh * 0.52, bh * 0.6, bh * 0.5, -10, C.thigh || body);
    f.band("the near front leg", "standing straight under the chest", [chest, [chest[0] - 0.6, -0.2]], lw, lw * 0.85, C.leg || body);
    f.ell("the back paw", "on the ground in front of the back leg", fr.cx - bw * 0.05, -lw * 0.55, lw * 1.5, lw * 0.6, 0, C.leg || body);
  }
  if (base === "lying") {
    f.ell("the back leg", "folded against the back of the body", B(0.5, 0.05)[0], B(0.5, 0.05)[1], bh * 0.45, bh * 0.38, 0, C.thigh || body);
    f.band("the near front leg", "stretched out on the ground in front of the body", [B(-0.5, 0.5), [fr.cx - bw * 0.62, -lw * 0.5], [fr.cx - bw * (s.hooves ? 0.42 : 0.88), -lw * 0.5]], lw, lw * 0.85, C.leg || body);
  }
  if (x.collar) {
    var cp = neck ? neck[1] : plus(hc, hw * 0.3, hh * 0.42);
    f.band("the collar", "around the neck", [plus(cp, -s.neckW * 0.15 - 1, -s.neckW * 0.5), plus(cp, s.neckW * 0.15 + 1, s.neckW * 0.5)], 2.2, 2.2, C.collar || "red");
    f.ell("the tag", "hanging from the collar", cp[0] + s.neckW * 0.2 + 1, cp[1] + s.neckW * 0.55 + 1.2, 1.3, 1.3, 0, "yellow");
  }
  if (x.bell) { var bp = neck ? neck[1] : plus(hc, hw * 0.3, hh * 0.5); f.ell("the bell", "hanging from the neck", bp[0], bp[1] + s.neckW * 0.6 + 1.2, 2, 2.2, 0, "yellow"); }
  // the head
  var ears = s.ears, er = hh;
  if (x.mane === "lion") f.add("the mane", "the big fluffy mane around the head", bkBumpy(hc[0] + hw * 0.12, hc[1] + hh * 0.05, hw * 0.78, hh * 0.95, 11, 0.16, -tilt), C.mane || "orange");
  if (ears !== "floppy" && ears !== "big") earParts(f, ears, H, hw, hh, C, false);
  if (s.horns) hornParts(f, s.horns, H, hw, hh, C, false);
  if (x.frill) f.add("the frill", "the wide bony frill behind the head", bkBumpy(H(hw * 0.45, -hh * 0.35)[0], H(hw * 0.45, -hh * 0.35)[1], hw * 0.42, hh * 0.85, 7, 0.1, -tilt - 20), C.frill || "orange");
  f.add("the head", s.headWhere || "at the front of the body, on the {F}", bkEll(hc[0], hc[1], hw / 2, hh / 2, -tilt, 32), C.head || body);
  if (s.snout) {
    var sl = s.snout[0], sh = s.snout[1], sc = H(-hw * 0.4 - sl * 0.25, hh * 0.12);
    f.add(s.snoutName || "the snout", "at the front of the head, pointing {F}", bkEll(sc[0], sc[1], sl / 2, sh / 2, -tilt, 24), C.snout || C.head || body);
    if (s.nose !== false) { var nc = H(-hw * 0.4 - sl * 0.68, hh * 0.12 - sh * 0.2); f.ell("the nose", "at the tip of the snout", nc[0], nc[1], Math.max(1.1, sh * 0.2), Math.max(0.9, sh * 0.16), -tilt, C.nose || "black"); }
  } else if (s.nose !== false) { var nn = H(-hw * 0.46, -hh * 0.02); f.ell("the nose", "at the front of the face", nn[0], nn[1], Math.max(1, hh * 0.11), Math.max(0.8, hh * 0.09), -tilt, C.nose || "black"); }
  if (x.mask) f.band("the mask", "the dark band across the eyes", [H(-hw * 0.36, -hh * 0.1), H(hw * 0.05, -hh * 0.22)], hh * 0.32, hh * 0.28, C.maskColor || "black");
  if (x.cheeks) f.ell("the cheek", "the light patch on the side of the face", H(-hw * 0.05, hh * 0.2)[0], H(-hw * 0.05, hh * 0.2)[1], hw * 0.22, hh * 0.2, -tilt, C.cheek || "white");
  var ec = H(-hw * (ears === "big" ? 0.24 : 0.14), -hh * 0.18), r = s.eye || Math.max(1, hh * 0.1);
  if (pose === "sleeping") f.add("the closed eye", "on the head, shut tight", bkArc(ec[0], ec[1], r * 1.3, r * 0.75, 0, 180, -tilt, 10), C.eye || "black");
  else f.ell("the eye", "on the head, near the front", ec[0], ec[1], r, r, 0, C.eye || "black");
  if (ears === "floppy" || ears === "big") earParts(f, ears, H, hw, hh, C, true);
  if (x.beard) f.add("the beard", "the little beard under the chin", [H(-hw * 0.3, hh * 0.35), H(-hw * 0.12, hh * 0.38), H(-hw * 0.25, hh * 0.95)], C.beard || body);
  if (x.trunk) trunk(f, H, hw, hh, pose === "trunkup", C.trunk || body);
  if (x.tusks) f.band("the tusk", "a long curved tusk beside the trunk", [H(-hw * 0.32, hh * 0.32), H(-hw * 0.55, hh * 0.62), H(-hw * (x.tusks === "big" ? 0.95 : 0.75), hh * (x.tusks === "big" ? 0.3 : 0.48))], hh * 0.16, hh * 0.08, "white");
  if (x.rhinoHorn) { f.add("the big horn", "on the end of the nose", [H(-hw * 0.62, -hh * 0.05), H(-hw * 0.78, -hh * 0.75), H(-hw * 0.4, -hh * 0.15)], C.horn || "gray"); f.add("the small horn", "behind the big horn", [H(-hw * 0.3, -hh * 0.3), H(-hw * 0.32, -hh * 0.62), H(-hw * 0.15, -hh * 0.35)], C.horn || "gray"); }
  if (x.triHorns) { f.add("the nose horn", "a short horn on the nose", [H(-hw * 0.55, -hh * 0.1), H(-hw * 0.68, -hh * 0.55), H(-hw * 0.4, -hh * 0.2)], "white"); f.band("the brow horn", "a long horn above the eye", [H(-hw * 0.05, -hh * 0.4), H(-hw * 0.35, -hh * 0.95), H(-hw * 0.6, -hh * 1.25)], hh * 0.2, hh * 0.06, "white"); }
  if (s.horns) hornParts(f, s.horns, H, hw, hh, C, true);
  if (x.spray && pose === "trunkup") { var tp = H(-hw * 0.7, -hh * 1.9); f.add("the water", "spraying up out of the trunk", bkSpiky(tp[0], tp[1] - 3, 2, 5, 7, 0), "lightblue"); }
  return f;
}
function spikyBack(fr) {
  var pts = [], n = 60;
  for (var i = 0; i < n; i++) {
    var a = i / n * 2 * Math.PI, up = Math.sin(a) < 0.1, r = up ? (i % 2 ? 1.0 : 1.22) : 1;
    var q = bkRot(fr.a * r * Math.cos(a), fr.b * r * Math.sin(a), fr.rot); pts.push([fr.cx + q[0], fr.cy + q[1]]);
  }
  return pts;
}
function humps(f, B, s, C) {
  var list = s.x.hump === 2 ? [[-0.35, "the front hump", "the hump nearer the head"], [0.3, "the back hump", "the hump nearer the tail"]] : [[0, "the hump", "the big hump on the back"]];
  list.forEach(function (h) { var c = B(h[0], -0.75); f.ell(h[1], h[2], c[0], c[1], s.bw * 0.17, s.bh * 0.42, 0, C.body || "brown"); });
}
function plates(f, B, fr, C) {
  [-0.55, -0.25, 0.05, 0.35, 0.62].forEach(function (u, i) {
    var c = B(u, -0.85), h = fr.b * (i === 2 ? 0.95 : i === 1 || i === 3 ? 0.8 : 0.6);
    f.add(["the first plate", "the second plate", "the middle plate", "the fourth plate", "the last plate"][i], "standing up along its back", [[c[0] - h * 0.45, c[1] + h * 0.4], [c[0], c[1] - h], [c[0] + h * 0.45, c[1] + h * 0.4]], C.plate || "orange");
  });
}
function spots(f, B, fr, n, kind, color) {
  var at = [[-0.45, -0.25], [0.12, -0.4], [0.5, -0.05], [-0.1, 0.25], [0.32, 0.38], [-0.6, 0.25], [0.65, -0.4], [-0.25, -0.55]];
  var nm = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth"];
  for (var i = 0; i < Math.min(n, at.length); i++) {
    var c = B(at[i][0], at[i][1]), r = kind === "patch" ? fr.b * 0.36 : kind === "big" ? fr.b * 0.25 : fr.b * 0.14;
    var pts = kind === "patch" ? bkBumpy(c[0], c[1], r * 1.2, r, 5, 0.12, i * 30) : kind === "big" ? bkBumpy(c[0], c[1], r * 1.1, r * 0.9, 6, 0.1, i * 25) : bkEll(c[0], c[1], r, r * 0.9, 0, 16);
    f.add("the " + nm[i] + " spot", "on the body", pts, color);
  }
}
function stripes(f, B, fr, n, color, bands) {
  var nm = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth"];
  for (var i = 0; i < Math.min(n, 8); i++) {
    var u = -0.62 + 1.24 * i / Math.max(1, n - 1), h = Math.sqrt(Math.max(0, 1 - u * u));
    var ctrl = bands ? [B(u, -h * 0.92), B(u, 0), B(u, h * 0.6)] : [B(u - 0.04, -h * 0.94), B(u + 0.05, -h * 0.35), B(u - 0.02, h * 0.2)];
    f.band("the " + nm[i] + " stripe", bands ? "a band across the back" : "on the body", ctrl, fr.a * (bands ? 0.09 : 0.075), fr.a * (bands ? 0.09 : 0.03), color);
  }
}
function earParts(f, kind, H, hw, hh, C, front) {
  var ec = C.ear || C.head || C.body || "brown", inner = C.innerEar;
  var tri = function (bx, w, tip) { return [H(bx - w, -hh * 0.3), H(bx + tip[0], tip[1]), H(bx + w, -hh * 0.3)]; };
  switch (kind) {
    case "pointed":
      f.add("the far ear", "a pointed ear behind the near ear", tri(hw * 0.32, hw * 0.13, [hw * 0.05, -hh * 0.95]), ec);
      f.add("the near ear", "a pointed ear on top of the head", tri(hw * 0.12, hw * 0.14, [0, -hh * 1.0]), ec);
      if (inner) f.add("the inside of the near ear", "inside the near ear", tri(hw * 0.12, hw * 0.07, [0, -hh * 0.82]), inner); break;
    case "round": case "small": case "mouse":
      var rr = kind === "small" ? hh * 0.2 : kind === "mouse" ? hh * 0.42 : hh * 0.28, up = kind === "mouse" ? 0.6 : 0.45;
      var a = H(hw * 0.38, -hh * up), b = H(hw * 0.14, -hh * (up + 0.05));
      f.ell("the far ear", "a round ear behind the near ear", a[0], a[1], rr, rr, 0, ec);
      f.ell("the near ear", "a round ear on top of the head", b[0], b[1], rr, rr, 0, ec);
      if (inner) f.ell("the inside of the near ear", "inside the near ear", b[0], b[1], rr * 0.55, rr * 0.55, 0, inner); break;
    case "long":
      var la = H(hw * 0.38, -hh * 1.1), lb = H(hw * 0.18, -hh * 1.2);
      f.ell("the far ear", "a long ear behind the near ear", la[0], la[1], hh * 0.2, hh * 0.78, 22, ec);
      f.ell("the near ear", "a long ear standing up on the head", lb[0], lb[1], hh * 0.22, hh * 0.82, 12, ec);
      if (inner) f.ell("the inside of the near ear", "inside the near ear", lb[0], lb[1], hh * 0.1, hh * 0.6, 12, inner); break;
    case "horse":
      var ha = H(hw * 0.36, -hh * 0.62), hb = H(hw * 0.2, -hh * 0.68);
      f.ell("the far ear", "a pointed ear behind the near ear", ha[0], ha[1], hh * 0.14, hh * 0.36, 14, ec);
      f.ell("the near ear", "a pointed ear on top of the head", hb[0], hb[1], hh * 0.15, hh * 0.38, 6, ec); break;
    case "floppy":
      var fc = H(hw * 0.16, hh * 0.08);
      f.add("the ear", "a soft floppy ear hanging down the side of the head", bkEll(fc[0], fc[1], hh * 0.24, hh * 0.55, -8, 20), ec); break;
    case "big":
      var bc = H(hw * 0.4, hh * 0.1);
      f.add("the big ear", "the large flappy ear on the side of the head", bkBumpy(bc[0], bc[1], hw * 0.3, hh * 0.7, 5, 0.06, 0), ec); break;
  }
}
function hornParts(f, kind, H, hw, hh, C, front) {
  var hc = C.horn || (kind === "antlers" || kind === "moose" ? "brown" : "white"), nm = front ? "the near " : "the far ", dx = front ? 0 : hw * 0.18;
  var horn = (kind === "antlers" || kind === "moose") ? "antler" : "horn";
  var label = nm + horn, where = front ? "on top of the head" : "behind the near " + horn;
  switch (kind) {
    case "antlers":
      f.add(label, where + ", with points", bkSpikedBand([H(hw * 0.12 + dx, -hh * 0.4), H(hw * 0.28 + dx, -hh * 1.3), H(hw * 0.65 + dx, -hh * 1.9), H(hw * 1.05 + dx, -hh * 2.1)], hh * 0.16, hh * 0.1,
        [[0.3, hh * 0.6, 50], [0.6, hh * 0.6, 40], [0.85, hh * 0.45, 30]]), hc); break;
    case "moose":
      f.add(label, where + ", wide and flat", bkSpiky(H(hw * 0.7 + dx, -hh * 0.9)[0], H(hw * 0.7 + dx, -hh * 0.9)[1], hh * 0.45, hh * 0.62, 7, 0, hh * 0.45).map(function (q, i) { return q; }), hc); break;
    case "ram":
      var c0 = H(hw * 0.2 + dx * 0.4, -hh * 0.15), sp = [];
      for (var i = 0; i <= 10; i++) { var t = i / 10, a = -Math.PI * 0.6 + t * Math.PI * 1.7, rr = hh * (0.55 - 0.32 * t); sp.push([c0[0] + rr * Math.cos(a), c0[1] + rr * Math.sin(a)]); }
      f.band(label, where + ", curled round", sp, hh * 0.3, hh * 0.12, hc); break;
    case "bull":
      f.band(label, where + ", curving up", [H(hw * 0.12 + dx, -hh * 0.35), H(hw * 0.0 + dx, -hh * 0.85), H(-hw * 0.18 + dx, -hh * 1.15)], hh * 0.22, hh * 0.05, hc); break;
    case "goat":
      f.band(label, where + ", curving back", [H(hw * 0.05 + dx, -hh * 0.38), H(hw * 0.22 + dx, -hh * 1.1), H(hw * 0.55 + dx, -hh * 1.55)], hh * 0.2, hh * 0.05, hc); break;
    case "straight":
      f.band(label, where + ", long and straight", [H(hw * 0.05 + dx, -hh * 0.38), H(hw * 0.25 + dx, -hh * 1.4), H(hw * 0.4 + dx, -hh * 2.2)], hh * 0.2, hh * 0.05, hc); break;
    case "giraffe":
      f.band(label, where + ", with a round knob on top", [H(hw * 0.12 + dx, -hh * 0.35), H(hw * 0.14 + dx, -hh * 0.95)], hh * 0.16, hh * 0.26, hc, true); break;
    case "unicorn":
      if (front) f.add("the horn", "a long pointed horn on the forehead", [H(-hw * 0.12, -hh * 0.42), H(-hw * 0.3, -hh * 1.9), H(hw * 0.05, -hh * 0.38)], C.horn || "yellow"); break;
  }
}
function tail(f, s, A, mode, color, C) {
  var t = s.tail, P = function (pts) { return pts.map(function (q) { return [A[0] + q[0], A[1] + q[1]]; }); };
  var m = function (hang, back, ground) { return mode === "back" ? back : mode === "ground" ? ground : hang; };
  var where = mode === "ground" ? "lying on the ground behind the body" : mode === "back" ? "streaming out behind the body" : "at the back end of the body, on the {B}";
  switch (t) {
    case "long": f.band("the tail", where, P(m([[0, 0], [5, 4], [8, 11], [13, 14]], [[0, 0], [7, -2], [14, -5], [18, -9]], [[0, 0], [7, 1], [13, 0], [16, -4]])), 2.6, 1.6, color, true); break;
    case "dog": f.band("the tail", where, P(m([[0, 0], [4, -4], [6, -10]], [[0, 0], [6, -3], [12, -4]], [[0, 0], [6, 0.5], [11, -1]])), 3, 1.4, color, true); break;
    case "bushy": var bc = P(m([[8, 6]], [[10, -1]], [[9, -2.5]]))[0];
      f.ell("the tail", "the big bushy tail, " + where, bc[0], bc[1], 10, 4, m(35, -5, -8), color);
      var tc = P(m([[15.5, 11]], [[19, -1.8]], [[17.5, -3.6]]))[0]; f.ell("the tip of the tail", "the end of the bushy tail", tc[0], tc[1], 3, 2.6, 0, C.tailTip || "white"); break;
    case "squirrel": var sc = P([[5, -12]])[0]; f.add("the tail", "the big bushy tail curling up behind the back", bkEll(sc[0], sc[1], 13, 5.5, -70, 30), color); break;
    case "short": var hc = P([[1.4, -0.8]])[0]; f.ell("the tail", "a short tail at the back end", hc[0], hc[1], 2.6, 1.8, -20, color); break;
    case "stub": var st = P([[0.8, -0.5]])[0]; f.ell("the tail", "a little round tail at the back end", st[0], st[1], 2, 2, 0, color); break;
    case "fluffy": var fc = P([[1, -0.5]])[0]; f.ell("the fluffy tail", "a round fluffy tail at the back end", fc[0], fc[1], 3.2, 3.2, 0, C.tailColor || "white"); break;
    case "tuft": var tp = P(m([[0, 0], [3, 7], [4, 15]], [[0, 0], [7, 0], [14, 3]], [[0, 0], [6, 1], [12, 0.5]]));
      f.band("the tail", where, tp, 1.3, 1.1, color); var e = tp[tp.length - 1]; f.ell("the tuft at the end of the tail", "the bushy end of the tail", e[0] + 0.5, e[1] + (mode === "hang" ? 1.6 : 0), 2, mode === "hang" ? 3 : 2.2, 0, C.tuft || C.mane || "brown"); break;
    case "horse": f.band("the tail", "the long flowing tail, " + where, P(m([[0, 0], [5, 3], [7, 12], [6, 19]], [[0, 0], [8, -1], [15, 3], [20, 6]], [[0, 0], [6, 1], [12, 1], [17, -1]])), 4.6, 3, C.mane || color); break;
    case "curly": var sp = []; for (var i = 0; i <= 14; i++) { var a = Math.PI + i / 14 * Math.PI * 2.4, rr = 3.2 - i * 0.12; sp.push([A[0] + 3 + rr * Math.cos(a), A[1] - 2 + rr * Math.sin(a)]); }
      f.band("the curly tail", "a little curly tail at the back end", [A].concat(sp), 1.3, 1, color); break;
    case "thin": f.band("the tail", "a long thin tail, " + where, P(m([[0, 0], [6, 4], [12, 3], [16, -2]], [[0, 0], [8, -1], [14, 1], [19, -1]], [[0, 0], [7, 1], [13, 0], [17, -3]])), 1.3, 0.8, color); break;
    case "flat": var fl = P([[7, 1.5]])[0]; f.ell("the flat tail", "the wide flat tail behind the body", fl[0], fl[1], 7, 2.6, 12, color); break;
    case "ringed": var rp = P(m([[0, 0], [6, 4], [12, 7], [17, 5]], [[0, 0], [7, -1], [14, -2], [19, -4]], [[0, 0], [7, 1], [13, 1], [18, -2]]));
      f.band("the tail", "the striped tail, " + where, rp, 5, 3.6, color, true);
      var sm = bkSmooth(rp, 5); [0.3, 0.55, 0.8].forEach(function (t, i) { var k = Math.round(t * (sm.length - 1)); f.band(["the first ring", "the second ring", "the third ring"][i], "a dark ring around the tail", [sm[k - 1], sm[k + 1]], 5.4 - i * 0.5, 5.2 - i * 0.5, C.ring || "black"); }); break;
    case "dino": f.band("the tail", "the long strong tail, " + where, P(m([[0, 0], [10, 3], [20, 8], [28, 9]], [[0, 0], [10, 1], [20, 2], [28, 1]], [[0, 0], [10, 3], [20, 4], [28, 2]])), s.bh * 0.55, 1.2, color); break;
    case "club": var cp = P(m([[0, 0], [9, 2], [18, 5], [24, 5]], [[0, 0], [9, 0], [18, 0], [24, -1]], [[0, 0], [9, 2], [18, 3], [24, 2]]));
      f.band("the tail", "the long tail, " + where, cp, s.bh * 0.45, 2, color); var ce = cp[cp.length - 1]; f.ell("the tail club", "the heavy bony club on the end of the tail", ce[0] + 1.5, ce[1], 3.6, 2.8, 0, C.club || "gray"); break;
  }
}
function trunk(f, H, hw, hh, up, color) {
  var pts = up ? [[-0.42, 0.05], [-0.7, -0.4], [-0.78, -1.1], [-0.62, -1.6]] : [[-0.42, 0.05], [-0.6, 0.55], [-0.56, 1.25], [-0.42, 1.7]];
  f.band("the trunk", up ? "lifted high in the air from the front of the head" : "hanging down from the front of the head", pts.map(function (q) { return H(q[0] * hw, q[1] * hh); }), hh * 0.34, hh * 0.2, color, true);
}

// ---- Animals that sit or stand up and face you (monkeys, bears, koalas, kangaroos...) ------------------------
function uprightFig(s, pose) {
  var f = new Fig(), C = s.colors || {}, body = C.body || "brown", W = s.bodyW, Hh = s.bodyH, R = s.headR, LL = s.legL, LW = s.legW, AL = s.armL, AW = s.armW;
  var limb = C.limb || body, sitting = pose === "sitting" || pose === "eating";
  var by = sitting ? -Hh * 0.5 - LW * 0.4 : -LL - Hh * 0.42, top = by - Hh / 2, hy = top - R * 0.72;
  if (pose === "hanging") { f.band("the branch", "the branch it is holding on to, across the top", [[-W * 1.4, top - AL - 1], [W * 1.4, top - AL + 1]], 3.2, 3, "brown"); }
  if (pose === "hugging") f.box("the tree trunk", "the tree trunk behind it", -W * 0.32, top - R * 2.6, W * 0.32, 0, "brown");
  // the tail, behind everything
  if (s.tail === "curl") f.band("the tail", "the long curly tail on the right side", [[W * 0.25, by + Hh * 0.35], [W * 0.75, by + Hh * 0.5], [W * 1.05, by], [W * 0.95, by - Hh * 0.5], [W * 0.75, by - Hh * 0.45]], AW * 0.7, AW * 0.5, C.tail || body);
  if (s.tail === "ringed") {
    var rp = [[W * 0.25, by + Hh * 0.35], [W * 0.8, by + Hh * 0.3], [W * 1.1, by - Hh * 0.2], [W * 1.05, by - Hh * 0.9]];
    f.band("the tail", "the long striped tail on the right side", rp, AW * 1.1, AW * 0.9, C.tail || body, true);
    var sm = bkSmooth(rp, 5); [0.3, 0.55, 0.8].forEach(function (t, i) { var k = Math.round(t * (sm.length - 1)); f.band(["the first ring", "the second ring", "the third ring"][i], "a dark ring around the tail", [sm[k - 1], sm[k + 1]], AW * 1.2, AW * 1.1, C.ring || "black"); });
  }
  if (s.tail === "thick") f.band("the tail", "the thick strong tail behind it, resting on the ground", [[W * 0.2, by + Hh * 0.2], [W * 0.7, by + Hh * 0.55], [W * 1.15, -1.2]], LW * 1.1, LW * 0.55, C.tail || body);
  if (s.tail === "stub" && !sitting) f.ell("the tail", "a little round tail peeking out on the right side", W * 0.5, by + Hh * 0.3, 2, 2, 0, C.tail || body);
  // the legs
  if (!sitting) {
    var hang = pose === "hanging", hop = pose === "hopping";
    [[-1, "the left leg", "the leg on the left"], [1, "the right leg", "the leg on the right"]].forEach(function (l) {
      var hx = l[0] * W * 0.22, fx = l[0] * W * (hang ? 0.18 : 0.26);
      f.band(l[1], l[2], [[hx, by + Hh * 0.25], [hx + l[0] * (hang ? -1 : 0.5), -LL * 0.5], [fx, -LW * 0.6]], LW, LW * 0.85, limb);
    });
    [[-1, "the left foot", "at the bottom of the left leg"], [1, "the right foot", "at the bottom of the right leg"]].forEach(function (l) {
      f.ell(l[1], l[2], l[0] * W * (pose === "hanging" ? 0.2 : 0.3), -LW * 0.45, LW * (s.bigFeet ? 1.6 : 0.95), LW * 0.5, 0, C.foot || limb);
    });
  } else {
    [[-1, "the left leg", "the left leg, folded in front"], [1, "the right leg", "the right leg, folded in front"]].forEach(function (l) {
      f.ell(l[1], l[2], l[0] * W * 0.3, -Hh * 0.18, W * 0.24, Hh * 0.2, l[0] * -15, limb);
    });
  }
  f.ell("the body", "the big round body in the middle", 0, by, W / 2, Hh / 2, 0, body);
  if (s.belly) f.ell("the belly", "the light patch on the front of the body", 0, by + Hh * 0.08, W * 0.3, Hh * 0.33, 0, C.belly || "white");
  if (s.pouch) f.add("the pouch", "the pouch on the belly", bkArc(0, by + Hh * 0.12, W * 0.26, Hh * 0.22, 0, 180), C.belly || body);
  if (pose === "baby") { f.ell("the baby's head", "the baby's little head, peeking out of the pouch", 0, by + Hh * 0.02, W * 0.16, W * 0.15, 0, body); f.ell("the baby's ear", "a little ear on the baby's head", W * 0.08, by - W * 0.15, W * 0.05, W * 0.12, 15, body); f.ell("the baby's eye", "on the baby's face", -W * 0.05, by, 0.9, 0.9, 0, "black"); }
  if (sitting) [[-1, "the left foot", "at the end of the left leg"], [1, "the right foot", "at the end of the right leg"]].forEach(function (l) { f.ell(l[1], l[2], l[0] * W * 0.38, -LW * 0.5, LW * 1.0, LW * 0.55, 0, C.foot || limb); });
  // the arms
  var sh = top + Hh * 0.2, arm = function (side, ctrl, label, where) { f.band(label, where, ctrl, AW, AW * 0.85, limb); var e = ctrl[ctrl.length - 1]; f.ell(label.replace("arm", "hand"), "at the end of " + label, e[0], e[1], AW * 0.62, AW * 0.62, 0, C.hand || limb); };
  var L = function (sx) { return [sx * W * 0.4, sh]; };
  var poses = {
    down: function (sx) { return [L(sx), [sx * W * 0.58, sh + AL * 0.5], [sx * W * 0.6, sh + AL]]; },
    up: function (sx) { return [L(sx), [sx * W * 0.62, sh - AL * 0.45], [sx * W * 0.45, sh - AL * 0.95]]; },
    hang: function (sx) { return [L(sx), [sx * W * 0.45, sh - AL * 0.5], [sx * W * 0.34, top - AL + 0.5]]; },
    mouth: function (sx) { return [L(sx), [sx * W * 0.55, sh + AL * 0.3], [sx * R * 0.35, hy + R * 0.75]]; },
    hug: function (sx) { return [L(sx), [sx * W * 0.5, sh + AL * 0.35], [sx * W * 0.05, sh + AL * 0.45]]; },
    hop: function (sx) { return [L(sx), [sx * W * 0.5, sh + AL * 0.35], [sx * W * 0.3, sh + AL * 0.6]]; }
  };
  var lp = pose === "waving" ? "up" : pose === "hanging" ? "hang" : pose === "eating" ? "mouth" : pose === "hugging" ? "hug" : pose === "hopping" ? "hop" : "down";
  var rp2 = pose === "waving" ? "down" : lp;
  arm(-1, poses[lp](-1), "the left arm", pose === "waving" ? "raised up high, waving" : pose === "hanging" ? "reaching up to hold the branch" : pose === "eating" ? "holding the food up to the mouth" : pose === "hugging" ? "wrapped around the tree" : "the arm on the left side");
  arm(1, poses[rp2](1), "the right arm", pose === "hanging" ? "reaching up to hold the branch" : pose === "eating" ? "holding the food up to the mouth" : pose === "hugging" ? "wrapped around the tree" : "the arm on the right side");
  // the head
  var er = R * (s.ears === "big" ? 0.55 : s.ears === "small" ? 0.22 : 0.33);
  if (s.ears === "long") { f.ell("the left ear", "a long ear on the top left of the head", -R * 0.45, hy - R * 1.2, R * 0.26, R * 0.8, -12, C.ear || body); f.ell("the right ear", "a long ear on the top right of the head", R * 0.45, hy - R * 1.2, R * 0.26, R * 0.8, 12, C.ear || body); }
  else if (s.ears === "pointed") { f.add("the left ear", "a pointed ear on the top left of the head", [[-R * 0.75, hy - R * 0.4], [-R * 0.6, hy - R * 1.3], [-R * 0.2, hy - R * 0.75]], C.ear || body); f.add("the right ear", "a pointed ear on the top right of the head", [[R * 0.75, hy - R * 0.4], [R * 0.6, hy - R * 1.3], [R * 0.2, hy - R * 0.75]], C.ear || body); }
  else if (s.ears !== "none") {
    var ey = hy - R * (s.ears === "side" ? 0 : 0.6), ex = R * (s.ears === "side" ? 1.0 : 0.72);
    f.ell("the left ear", s.ears === "side" ? "on the left side of the head" : "a round ear on the top left of the head", -ex, ey, er, er, 0, C.ear || body);
    f.ell("the right ear", s.ears === "side" ? "on the right side of the head" : "a round ear on the top right of the head", ex, ey, er, er, 0, C.ear || body);
    if (C.innerEar) { f.ell("the inside of the left ear", "inside the left ear", -ex, ey, er * 0.55, er * 0.55, 0, C.innerEar); f.ell("the inside of the right ear", "inside the right ear", ex, ey, er * 0.55, er * 0.55, 0, C.innerEar); }
  }
  f.ell("the head", "the round head on top of the body", 0, hy, R, R * (s.headSquash || 0.95), 0, C.head || body);
  if (s.face) f.ell("the face", "the light part of the face", 0, hy + R * 0.12, R * 0.66, R * 0.62, 0, C.face || "white");
  if (s.eyePatches) { f.ell("the left eye patch", "the dark patch around the left eye", -R * 0.36, hy - R * 0.05, R * 0.26, R * 0.32, 25, C.patch || "black"); f.ell("the right eye patch", "the dark patch around the right eye", R * 0.36, hy - R * 0.05, R * 0.26, R * 0.32, -25, C.patch || "black"); }
  if (s.muzzle) f.ell("the muzzle", "the round part around the nose and mouth", 0, hy + R * 0.4, R * 0.42, R * 0.3, 0, C.muzzle || "white");
  var eyeC = s.eyePatches ? "white" : C.eye || "black";
  f.ell("the left eye", "on the left side of the face", -R * 0.32, hy - R * 0.08, R * 0.11, R * 0.12, 0, eyeC);
  f.ell("the right eye", "on the right side of the face", R * 0.32, hy - R * 0.08, R * 0.11, R * 0.12, 0, eyeC);
  f.ell("the nose", "in the middle of the face", 0, hy + R * (s.muzzle ? 0.3 : 0.22), R * (s.bigNose ? 0.26 : 0.14), R * (s.bigNose ? 0.2 : 0.1), 0, C.nose || "black");
  f.add("the mouth", "a happy smile under the nose", bkArc(0, hy + R * (s.muzzle ? 0.48 : 0.42), R * 0.2, R * 0.12, 0, 180, 0, 10), C.mouth || "red");
  if (pose === "eating" && s.food) { var fy = hy + R * 0.85; f.add(s.food[0], "held up in both hands, by the mouth", s.food[2] === "long" ? bkBand([[-R * 0.15, fy + R * 0.4], [R * 0.25, fy - R * 0.9]], R * 0.22, R * 0.2) : s.food[2] === "banana" ? bkBand([[-R * 0.45, fy - R * 0.1], [0, fy + R * 0.2], [R * 0.45, fy - R * 0.25]], R * 0.24, R * 0.1) : bkEll(0, fy, R * 0.28, R * 0.24, 0), s.food[1]); }
  return f;
}

// ---- The animals -------------------------------------------------------------------------------------------
// q: four legs, from the side. u: sits or stands up and faces you.
var GRAZE = ["standing", "running", "grazing", "lying"], HUNT = ["standing", "running", "sitting", "sleeping"], BIG = ["standing", "walking", "lying"], SMALL = ["standing", "running", "sitting"];
var ANIMALS_Q = [
  // pets
  { name: "Puppy", group: "Pets", hab: "meadow", poses: HUNT, looks: "floppy ears, a collar with a tag, four legs and a wagging tail", bw: 30, bh: 16, leg: 12, neck: 6, neckW: 8, neckAng: 65, hw: 13, hh: 11, snout: [7, 6], ears: "floppy", tail: "dog", x: { collar: 1 }, colors: { body: "brown", ear: "brown", snout: "white" } },
  { name: "Dalmatian", group: "Pets", hab: "meadow", poses: HUNT, looks: "black spots all over, floppy ears, a red collar and a long tail", bw: 34, bh: 16, leg: 17, neck: 8, neckW: 8, neckAng: 60, hw: 12, hh: 10, snout: [7, 5.5], ears: "floppy", tail: "long", x: { spots: 6, collar: 1 }, colors: { body: "white", ear: "black", spot: "black" } },
  { name: "Beagle", group: "Pets", hab: "meadow", poses: HUNT, looks: "long floppy ears, a white muzzle and chest, brown and black patches, and a white-tipped tail that sticks up", bw: 32, bh: 16, leg: 13, neck: 6, neckW: 8, neckAng: 62, hw: 13, hh: 10.5, snout: [7, 6], ears: "floppy", tail: "dog", x: { spots: 2, spotKind: "patch", belly: 1, collar: 1 }, colors: { body: "brown", spot: "black", ear: "brown", snout: "white", belly: "white", tail: "white" } },
  { name: "Fox Lab Mix", group: "Pets", hab: "meadow", poses: HUNT, looks: "a reddish fox-colored coat, soft floppy ears, a strong Labrador body, a lighter chest and a long otter-like tail", bw: 36, bh: 18, leg: 15, neck: 7, neckW: 9, neckAng: 58, hw: 14, hh: 11, snout: [7, 6.5], ears: "floppy", tail: "long", x: { belly: 1, collar: 1 }, colors: { body: "orange", ear: "brown", snout: "orange", belly: "yellow", collar: "blue" } },
  { name: "Poodle", group: "Pets", hab: "home", poses: ["standing", "running", "sitting"], looks: "fluffy curly fur, floppy ears, thin legs and a pompom tail", bw: 28, bh: 17, leg: 16, legW: 3, neck: 8, neckW: 7, neckAng: 70, hw: 11, hh: 10, snout: [7, 4.5], ears: "floppy", tail: "fluffy", style: "wool", colors: { body: "pink", ear: "pink", tailColor: "pink" } },
  { name: "Dachshund", group: "Pets", hab: "meadow", poses: HUNT, looks: "a long body, very short legs, long floppy ears and a thin tail", bw: 44, bh: 13, leg: 6, legW: 4, neck: 6, neckW: 7, neckAng: 55, hw: 12, hh: 9, snout: [8, 5], ears: "floppy", tail: "long", x: { collar: 1 }, colors: { body: "brown", ear: "brown" } },
  { name: "Sheepdog", group: "Pets", hab: "farm", poses: HUNT, looks: "a thick shaggy coat, floppy ears and a bushy tail", bw: 34, bh: 19, leg: 13, neck: 6, neckW: 9, neckAng: 60, hw: 14, hh: 12, snout: [6, 6], ears: "floppy", tail: "short", style: "shaggy", colors: { body: "gray", ear: "white", head: "white", snout: "white" } },
  { name: "Cat", group: "Pets", hab: "home", poses: HUNT, looks: "pointed ears, whiskery cheeks, four legs and a long curvy tail", bw: 30, bh: 15, leg: 12, legW: 3.6, neck: 5, neckW: 7, neckAng: 70, hw: 12, hh: 10, snout: [3, 4], ears: "pointed", tail: "long", x: { cheeks: 1 }, colors: { body: "orange", innerEar: "pink", nose: "pink", cheek: "white" } },
  { name: "Kitten", group: "Pets", hab: "home", poses: ["standing", "running", "sitting", "sleeping"], looks: "big pointed ears, a round head, stripes and a little tail", bw: 24, bh: 14, leg: 9, legW: 3.6, neck: 4, neckW: 7, neckAng: 70, hw: 13, hh: 11, snout: [3, 4], ears: "pointed", tail: "long", x: { stripes: 4 }, colors: { body: "gray", innerEar: "pink", nose: "pink", stripe: "black" } },
  { name: "Rabbit", group: "Pets", hab: "meadow", poses: ["standing", "hopping", "sitting", "sleeping"], looks: "two long ears, a twitchy nose, strong back legs and a fluffy round tail", bw: 26, bh: 16, leg: 8, legW: 4.4, neck: 4, neckW: 8, neckAng: 70, hw: 12, hh: 10, ears: "long", tail: "fluffy", colors: { body: "white", innerEar: "pink", nose: "pink" } },
  { name: "Hamster", group: "Pets", hab: "home", poses: SMALL, looks: "round puffy cheeks, little round ears, short legs and a tiny tail", bw: 26, bh: 18, leg: 4, legW: 3.6, hw: 14, hh: 13, headUp: 0.05, ears: "round", tail: "stub", x: { cheeks: 1, belly: 1 }, colors: { body: "orange", innerEar: "pink", nose: "pink", cheek: "white", belly: "white" } },
  { name: "Guinea Pig", group: "Pets", hab: "home", poses: ["standing", "running", "sleeping"], looks: "a round chubby body, little round ears and patches of color", bw: 32, bh: 18, leg: 4, legW: 3.6, hw: 14, hh: 12, headUp: 0, ears: "round", tail: "", x: { spots: 2, spotKind: "patch" }, colors: { body: "white", spot: "brown", innerEar: "pink", nose: "pink" } },
  { name: "Mouse", group: "Pets", hab: "home", poses: SMALL, looks: "big round ears, a pointed nose, whiskers and a long thin tail", bw: 24, bh: 13, leg: 5, legW: 2.8, hw: 12, hh: 9, headUp: 0.1, snout: [6, 4], ears: "mouse", tail: "thin", colors: { body: "gray", innerEar: "pink", nose: "pink", tail: "pink" } },
  { name: "Ferret", group: "Pets", hab: "home", poses: ["standing", "running", "sleeping"], looks: "a long thin body, a dark mask over its eyes, short legs and a fluffy tail", bw: 40, bh: 11, leg: 7, legW: 3.4, neck: 6, neckW: 7, neckAng: 40, hw: 11, hh: 8, snout: [5, 4], ears: "round", tail: "long", x: { mask: 1 }, colors: { body: "brown", head: "white", snout: "white", maskColor: "brown" } },
  // farm
  { name: "Horse", group: "Farm animals", hab: "farm", poses: GRAZE, looks: "a long neck, a flowing mane, pointed ears, four long legs with hooves and a long swishy tail", bw: 42, bh: 20, leg: 26, legW: 4.6, neck: 18, neckW: 9, neckAng: 58, hw: 16, hh: 8, headDown: 30, snout: [6, 7], snoutName: "the muzzle", nose: false, ears: "horse", tail: "horse", hooves: true, x: { mane: "neck" }, colors: { body: "brown", mane: "black" } },
  { name: "Pony", group: "Farm animals", hab: "farm", poses: GRAZE, looks: "a short strong body, a thick mane, short legs with hooves and a long tail", bw: 36, bh: 19, leg: 17, legW: 4.8, neck: 13, neckW: 9, neckAng: 55, hw: 14, hh: 8, headDown: 28, snout: [5, 6.5], snoutName: "the muzzle", nose: false, ears: "horse", tail: "horse", hooves: true, x: { mane: "neck", spots: 3, spotKind: "patch" }, colors: { body: "white", spot: "brown", mane: "yellow" } },
  { name: "Donkey", group: "Farm animals", hab: "farm", poses: GRAZE, looks: "very long ears, a short mane, a light nose, hooves and a tail with a tuft", bw: 38, bh: 20, leg: 20, legW: 4.8, neck: 13, neckW: 9, neckAng: 50, hw: 15, hh: 8.5, headDown: 25, snout: [5, 7], snoutName: "the muzzle", nose: false, ears: "long", tail: "tuft", hooves: true, x: { mane: "neck", belly: 1 }, colors: { body: "gray", snout: "white", mane: "black", tuft: "black", innerEar: "white" } },
  { name: "Cow", group: "Farm animals", hab: "farm", poses: GRAZE, looks: "big patches, short horns, a pink nose, a bell on its neck, an udder and a tail with a tuft", bw: 44, bh: 24, leg: 18, legW: 5.5, neck: 8, neckW: 11, neckAng: 35, hw: 15, hh: 10, headDown: 25, snout: [5, 8], snoutName: "the muzzle", nose: false, ears: "round", horns: "bull", tail: "tuft", hooves: true, x: { spots: 4, spotKind: "patch", udder: 1, bell: 1 }, colors: { body: "white", spot: "black", snout: "pink", ear: "black", tuft: "black" } },
  { name: "Calf", group: "Farm animals", hab: "farm", poses: GRAZE, looks: "big eyes, soft ears, long wobbly legs and a little tail", bw: 32, bh: 17, leg: 17, legW: 4.2, neck: 8, neckW: 9, neckAng: 45, hw: 13, hh: 9.5, headDown: 15, snout: [4, 7], snoutName: "the muzzle", nose: false, ears: "round", tail: "tuft", hooves: true, x: { spots: 3, spotKind: "patch" }, colors: { body: "brown", spot: "white", snout: "pink", tuft: "brown" } },
  { name: "Bull", group: "Farm animals", hab: "farm", poses: ["standing", "running", "grazing"], looks: "big curved horns, a strong wide chest, a ring in its nose and a tail with a tuft", bw: 46, bh: 26, leg: 16, legW: 6.5, neck: 6, neckW: 14, neckAng: 25, hw: 15, hh: 11, headDown: 25, snout: [5, 8], snoutName: "the muzzle", nose: false, ears: "round", horns: "bull", tail: "tuft", hooves: true, colors: { body: "brown", snout: "pink", tuft: "black" } },
  { name: "Pig", group: "Farm animals", hab: "farm", poses: ["standing", "running", "sniffing", "sleeping"], looks: "a round snout, pointed ears, short legs with hooves and a curly tail", bw: 40, bh: 24, leg: 9, legW: 5, hw: 15, hh: 13, headUp: -0.1, snout: [4, 7], nose: false, ears: "pointed", tail: "curly", hooves: true, colors: { body: "pink", hoof: "brown" } },
  { name: "Piglet", group: "Farm animals", hab: "farm", poses: ["standing", "running", "sleeping"], looks: "a little round snout, floppy ears, spots and a curly tail", bw: 30, bh: 19, leg: 7, legW: 4.4, hw: 14, hh: 12, headUp: 0, snout: [4, 6], nose: false, ears: "floppy", tail: "curly", hooves: true, x: { spots: 3 }, colors: { body: "pink", spot: "black", hoof: "black" } },
  { name: "Sheep", group: "Farm animals", hab: "farm", poses: GRAZE, looks: "a thick woolly coat, a dark face, thin legs with hooves and a short tail", bw: 38, bh: 24, leg: 13, legW: 3.4, neck: 5, neckW: 9, neckAng: 40, hw: 12, hh: 9, headDown: 25, ears: "floppy", tail: "short", style: "wool", hooves: true, colors: { body: "white", head: "black", leg: "black", ear: "black", tail: "white", nose: "gray" } },
  { name: "Lamb", group: "Farm animals", hab: "meadow", poses: ["standing", "running", "lying", "sleeping"], looks: "soft curly wool, floppy ears, long thin legs and a little tail", bw: 30, bh: 19, leg: 13, legW: 3.2, neck: 5, neckW: 8, neckAng: 50, hw: 12, hh: 9, headDown: 15, ears: "floppy", tail: "short", style: "wool", hooves: true, colors: { body: "white", head: "white", leg: "white", ear: "pink", nose: "pink" } },
  { name: "Ram", group: "Farm animals", hab: "mountain", poses: ["standing", "running", "grazing"], looks: "big curled horns, thick wool, strong legs with hooves", bw: 40, bh: 24, leg: 14, legW: 4, neck: 6, neckW: 10, neckAng: 40, hw: 13, hh: 9.5, headDown: 25, ears: "small", horns: "ram", tail: "short", style: "wool", hooves: true, colors: { body: "white", head: "gray", leg: "gray", horn: "yellow" } },
  { name: "Goat", group: "Farm animals", hab: "farm", poses: GRAZE, looks: "horns curving back, a little beard, pointed ears, hooves and a short tail that sticks up", bw: 34, bh: 18, leg: 17, legW: 3.8, neck: 10, neckW: 7, neckAng: 60, hw: 13, hh: 8, headDown: 25, snout: [4, 5.5], snoutName: "the muzzle", nose: false, ears: "horse", horns: "goat", tail: "short", hooves: true, x: { beard: 1 }, colors: { body: "white", horn: "gray", snout: "pink" } },
  { name: "Llama", group: "Farm animals", hab: "mountain", poses: GRAZE, looks: "a very long neck, tall banana-shaped ears, a woolly coat and a short tail", bw: 34, bh: 18, leg: 22, legW: 4, neck: 24, neckW: 7, neckAng: 80, hw: 12, hh: 7.5, headDown: 15, snout: [4, 5.5], snoutName: "the muzzle", nose: false, ears: "horse", tail: "short", style: "shaggy", hooves: true, colors: { body: "white", snout: "brown", hoof: "gray" } },
  { name: "Alpaca", group: "Farm animals", hab: "mountain", poses: GRAZE, looks: "a fluffy woolly body and neck, a fluffy top on its head, little ears and short legs", bw: 32, bh: 19, leg: 16, legW: 4, neck: 18, neckW: 9, neckAng: 80, hw: 11, hh: 8, headDown: 10, ears: "horse", tail: "short", style: "wool", hooves: true, colors: { body: "brown", head: "white", ear: "white" } },
  // wild
  { name: "Lion", group: "Wild animals", hab: "grassland", poses: ["standing", "running", "sitting", "sleeping"], looks: "a big fluffy mane, round ears, strong legs and a long tail with a tuft", bw: 40, bh: 20, leg: 17, legW: 5.5, neck: 4, neckW: 11, neckAng: 60, hw: 14, hh: 12, snout: [5, 6.5], ears: "round", tail: "tuft", x: { mane: "lion" }, colors: { body: "yellow", mane: "orange", tuft: "orange", snout: "white", nose: "brown" } },
  { name: "Lioness", group: "Wild animals", hab: "grassland", poses: ["standing", "running", "sitting", "lying"], looks: "a smooth golden coat, round ears, a white chin, strong legs and a tail with a tuft", bw: 40, bh: 17, leg: 17, legW: 5, neck: 6, neckW: 9, neckAng: 55, hw: 13, hh: 10, snout: [5, 5.5], ears: "round", tail: "tuft", x: { belly: 1 }, colors: { body: "yellow", snout: "white", tuft: "brown", nose: "brown", belly: "white" } },
  { name: "Tiger", group: "Wild animals", hab: "jungle", poses: HUNT, looks: "bold black stripes, round ears, a white muzzle, big paws and a long tail", bw: 42, bh: 18, leg: 16, legW: 5.5, neck: 5, neckW: 10, neckAng: 55, hw: 14, hh: 11, snout: [5, 6], ears: "round", tail: "long", x: { stripes: 7 }, colors: { body: "orange", stripe: "black", snout: "white", nose: "pink", innerEar: "white" } },
  { name: "Leopard", group: "Wild animals", hab: "grassland", poses: HUNT, looks: "dark spots all over, round ears, a long body and a long tail", bw: 40, bh: 16, leg: 16, legW: 4.8, neck: 5, neckW: 9, neckAng: 55, hw: 12, hh: 10, snout: [4, 5], ears: "round", tail: "long", x: { spots: 8, spotKind: "big" }, colors: { body: "yellow", spot: "brown", snout: "white", nose: "pink" } },
  { name: "Cheetah", group: "Wild animals", hab: "grassland", poses: ["standing", "running", "sitting", "lying"], looks: "a thin fast body, small black spots, a small head, long legs and a long tail", bw: 40, bh: 14, leg: 20, legW: 3.8, neck: 6, neckW: 8, neckAng: 55, hw: 11, hh: 9, snout: [4, 5], ears: "round", tail: "long", x: { spots: 8 }, colors: { body: "yellow", spot: "black", snout: "white" } },
  { name: "Jaguar", group: "Wild animals", hab: "jungle", poses: HUNT, looks: "big rosette spots, a strong wide head, thick legs and a long tail", bw: 42, bh: 19, leg: 14, legW: 6, neck: 4, neckW: 11, neckAng: 55, hw: 15, hh: 12, snout: [5, 6], ears: "round", tail: "long", x: { spots: 8, spotKind: "big" }, colors: { body: "orange", spot: "black", snout: "white" } },
  { name: "Panther", group: "Wild animals", hab: "night", poses: HUNT, looks: "sleek dark fur, shining eyes, round ears and a long tail", bw: 42, bh: 17, leg: 16, legW: 5, neck: 5, neckW: 9, neckAng: 55, hw: 13, hh: 10, snout: [4, 5.5], ears: "round", tail: "long", colors: { body: "black", eye: "yellow", nose: "gray" } },
  { name: "Elephant", group: "Wild animals", hab: "grassland", poses: ["standing", "walking", "trunkup", "lying"], looks: "huge flappy ears, a long trunk, white tusks, thick legs and a thin tail with a tuft", bw: 46, bh: 32, leg: 18, legW: 9, hw: 20, hh: 20, headUp: 0.25, nose: false, ears: "big", tail: "tuft", x: { trunk: 1, tusks: 1, spray: 1 }, colors: { body: "gray", tuft: "black" } },
  { name: "Giraffe", group: "Wild animals", hab: "grassland", poses: ["standing", "running", "grazing", "lying"], looks: "a very long neck, big patches, two little horns with knobs, long legs and a tail with a tuft", bw: 30, bh: 18, leg: 30, legW: 3.8, neck: 34, neckW: 7, neckAng: 72, hw: 12, hh: 7, headDown: 20, snout: [4, 5.5], snoutName: "the muzzle", nose: false, ears: "horse", horns: "giraffe", tail: "tuft", hooves: true, x: { spots: 6, spotKind: "patch", mane: "neck" }, colors: { body: "yellow", spot: "brown", mane: "brown", horn: "brown", tuft: "black", hoof: "brown" } },
  { name: "Zebra", group: "Wild animals", hab: "grassland", poses: GRAZE, looks: "black and white stripes, a short stiff mane, hooves and a tail with a tuft", bw: 40, bh: 20, leg: 22, legW: 4.4, neck: 15, neckW: 9, neckAng: 55, hw: 15, hh: 8, headDown: 30, snout: [5, 6.5], snoutName: "the muzzle", nose: false, ears: "horse", tail: "tuft", hooves: true, x: { stripes: 7, mane: "neck" }, colors: { body: "white", stripe: "black", mane: "black", snout: "black", tuft: "black" } },
  { name: "Rhinoceros", group: "Wild animals", hab: "grassland", poses: BIG, looks: "two horns on its nose, thick gray skin, small ears, short strong legs and a little tail", bw: 46, bh: 26, leg: 12, legW: 8, hw: 20, hh: 13, headUp: -0.1, headDown: 15, nose: false, ears: "horse", tail: "tuft", x: { rhinoHorn: 1 }, colors: { body: "gray", horn: "white", tuft: "black" } },
  { name: "Hippopotamus", group: "Wild animals", hab: "pond", poses: BIG, looks: "a huge round body, a wide mouth, tiny ears, short legs and a little tail", bw: 46, bh: 28, leg: 9, legW: 8, hw: 20, hh: 15, headUp: -0.1, snout: [8, 12], snoutName: "the big mouth", nose: false, ears: "small", tail: "short", colors: { body: "purple", snout: "pink" } },
  { name: "Camel", group: "Wild animals", hab: "desert", poses: GRAZE, looks: "two humps on its back, a long curved neck, long legs and a short tail with a tuft", bw: 38, bh: 18, leg: 26, legW: 4.4, neck: 18, neckW: 7, neckAng: 25, hw: 13, hh: 7.5, headDown: -5, snout: [4, 5.5], snoutName: "the muzzle", nose: false, ears: "small", tail: "tuft", x: { hump: 2 }, colors: { body: "yellow", tuft: "brown" } },
  { name: "Deer", group: "Wild animals", hab: "forest", poses: GRAZE, looks: "branching antlers, big ears, white spots, long thin legs with hooves and a short tail", bw: 34, bh: 17, leg: 24, legW: 3.4, neck: 14, neckW: 7, neckAng: 62, hw: 12, hh: 7.5, headDown: 25, snout: [4, 5], snoutName: "the muzzle", ears: "horse", horns: "antlers", tail: "short", hooves: true, x: { belly: 1 }, colors: { body: "brown", belly: "white", tail: "white" } },
  { name: "Fawn", group: "Wild animals", hab: "forest", poses: ["standing", "running", "lying", "sleeping"], looks: "white spots on its back, big ears, big eyes and long wobbly legs", bw: 28, bh: 14, leg: 19, legW: 3, neck: 10, neckW: 6, neckAng: 62, hw: 11, hh: 7.5, headDown: 15, snout: [3, 4.5], ears: "horse", tail: "short", hooves: true, x: { spots: 6 }, colors: { body: "brown", spot: "white" } },
  { name: "Moose", group: "Wild animals", hab: "forest", poses: GRAZE, looks: "huge flat antlers, a big droopy nose, a hump on its shoulders and long legs", bw: 42, bh: 24, leg: 26, legW: 5, neck: 10, neckW: 11, neckAng: 35, hw: 17, hh: 9, headDown: 35, snout: [7, 8], snoutName: "the big nose", nose: false, ears: "horse", horns: "moose", tail: "short", hooves: true, colors: { body: "brown", horn: "yellow", hoof: "gray" } },
  { name: "Reindeer", group: "Wild animals", hab: "snow", poses: GRAZE, looks: "tall branching antlers, a thick coat with a white neck, wide hooves and a short tail", bw: 38, bh: 19, leg: 20, legW: 4.4, neck: 12, neckW: 9, neckAng: 55, hw: 13, hh: 8, headDown: 25, snout: [4, 5.5], ears: "horse", horns: "antlers", tail: "short", hooves: true, x: { belly: 1 }, colors: { body: "brown", neck: "white", horn: "yellow", nose: "black" } },
  { name: "Bison", group: "Wild animals", hab: "grassland", poses: GRAZE, looks: "a big shaggy hump, short curved horns, a big head with a beard and short legs", bw: 44, bh: 26, leg: 14, legW: 6, hw: 15, hh: 14, headUp: -0.45, headDown: 30, ears: "small", horns: "bull", tail: "tuft", style: "shaggy", hooves: true, x: { hump: 1, beard: 1 }, colors: { body: "brown", head: "brown", horn: "black", tuft: "black" } },
  { name: "Antelope", group: "Wild animals", hab: "grassland", poses: GRAZE, looks: "long straight horns, a white belly, long thin legs and a short tail", bw: 34, bh: 16, leg: 22, legW: 3.2, neck: 12, neckW: 6.5, neckAng: 62, hw: 12, hh: 7, headDown: 25, snout: [4, 4.5], ears: "horse", horns: "straight", tail: "short", hooves: true, x: { belly: 1 }, colors: { body: "orange", horn: "black" } },
  { name: "Mountain Goat", group: "Wild animals", hab: "mountain", poses: GRAZE, looks: "shaggy white fur, short black horns, a beard and strong legs for climbing", bw: 34, bh: 20, leg: 15, legW: 4.4, neck: 6, neckW: 9, neckAng: 55, hw: 13, hh: 8.5, headDown: 25, ears: "horse", horns: "goat", tail: "short", style: "shaggy", hooves: true, x: { beard: 1 }, colors: { body: "white", horn: "black" } },
  { name: "Fox", group: "Wild animals", hab: "forest", poses: HUNT, looks: "pointed ears, a long pointed nose, a white chest and a big bushy tail with a white tip", bw: 32, bh: 14, leg: 13, legW: 3.4, neck: 5, neckW: 7, neckAng: 55, hw: 12, hh: 9, snout: [8, 4.5], ears: "pointed", tail: "bushy", x: { belly: 1 }, colors: { body: "orange", snout: "white", leg: "black", innerEar: "white" } },
  { name: "Wolf", group: "Wild animals", hab: "snow", poses: ["standing", "running", "howling", "sleeping"], looks: "thick gray fur, pointed ears, a long nose, strong legs and a bushy tail", bw: 38, bh: 17, leg: 17, legW: 4.2, neck: 6, neckW: 9, neckAng: 55, hw: 13, hh: 10, snout: [8, 5], ears: "pointed", tail: "bushy", x: { belly: 1 }, colors: { body: "gray", snout: "white", tailTip: "black" } },
  { name: "Bear", group: "Wild animals", hab: "forest", poses: ["standing", "walking", "sitting", "sleeping"], looks: "thick brown fur, small round ears, a big snout, strong legs and a little tail", bw: 44, bh: 26, leg: 14, legW: 8, hw: 16, hh: 13, headUp: -0.1, snout: [6, 6], ears: "round", tail: "stub", colors: { body: "brown", snout: "orange" } },
  { name: "Polar Bear", group: "Wild animals", hab: "snow", poses: ["standing", "walking", "sitting", "sleeping"], looks: "thick white fur, a long neck, small round ears, a black nose and big paws", bw: 46, bh: 24, leg: 15, legW: 8, neck: 8, neckW: 12, neckAng: 30, hw: 15, hh: 11, snout: [6, 6], ears: "small", tail: "stub", colors: { body: "white" } },
  { name: "Raccoon", group: "Wild animals", hab: "forest", poses: ["standing", "walking", "sitting", "sleeping"], looks: "a black mask around its eyes, pointed ears, little hands and a striped tail", bw: 32, bh: 18, leg: 9, legW: 4, hw: 13, hh: 10, headUp: 0.05, snout: [5, 4.5], ears: "pointed", tail: "ringed", x: { mask: 1 }, colors: { body: "gray", snout: "white", innerEar: "white" } },
  { name: "Skunk", group: "Wild animals", hab: "forest", poses: ["standing", "walking", "sitting"], looks: "black fur with a white stripe, a pointed nose and a big fluffy tail", bw: 32, bh: 16, leg: 7, legW: 4, hw: 12, hh: 10, headUp: 0, snout: [5, 4.5], ears: "small", tail: "squirrel", x: { stripes: 1 }, colors: { body: "black", stripe: "white", tail: "black", nose: "pink" } },
  { name: "Squirrel", group: "Wild animals", hab: "forest", poses: SMALL, looks: "a big bushy tail curling over its back, little pointed ears and small paws", bw: 24, bh: 14, leg: 7, legW: 3.6, hw: 11, hh: 9, headUp: 0.3, snout: [3, 4], ears: "pointed", tail: "squirrel", x: { belly: 1 }, colors: { body: "brown", tail: "brown" } },
  { name: "Chipmunk", group: "Wild animals", hab: "forest", poses: SMALL, looks: "stripes down its back, round cheeks, little ears and a bushy tail", bw: 22, bh: 13, leg: 6, legW: 3.2, hw: 11, hh: 9, headUp: 0.25, snout: [3, 4], ears: "round", tail: "squirrel", x: { stripes: 3, cheeks: 1 }, colors: { body: "orange", stripe: "brown", tail: "brown", cheek: "white" } },
  { name: "Beaver", group: "Wild animals", hab: "pond", poses: ["standing", "walking", "sitting"], looks: "big front teeth, small round ears, brown fur and a wide flat tail", bw: 34, bh: 20, leg: 6, legW: 4.4, hw: 14, hh: 11, headUp: 0, snout: [4, 6], ears: "small", tail: "flat", colors: { body: "brown", tail: "gray", snout: "orange" } },
  { name: "Otter", group: "Wild animals", hab: "pond", poses: ["standing", "running", "sleeping"], looks: "a long sleek body, small round ears, whiskers, webbed feet and a long tail", bw: 40, bh: 13, leg: 6, legW: 4, neck: 6, neckW: 8, neckAng: 40, hw: 12, hh: 9, snout: [4, 5], ears: "small", tail: "long", x: { belly: 1 }, colors: { body: "brown", snout: "white", belly: "orange" } },
  { name: "Badger", group: "Wild animals", hab: "forest", poses: ["standing", "walking", "sleeping"], looks: "a black and white striped face, a low wide body, short legs and long claws", bw: 38, bh: 17, leg: 6, legW: 5, hw: 14, hh: 10, headUp: -0.1, snout: [6, 5], ears: "small", tail: "short", x: { mask: 1 }, colors: { body: "gray", head: "white", maskColor: "black", snout: "white" } },
  { name: "Opossum", group: "Wild animals", hab: "night", poses: ["standing", "walking", "sleeping"], looks: "a white face, a pink pointed nose, round ears and a long bare tail", bw: 30, bh: 16, leg: 7, legW: 3.6, hw: 12, hh: 9, headUp: 0.05, snout: [7, 4.5], ears: "round", tail: "thin", colors: { body: "gray", head: "white", snout: "white", nose: "pink", tail: "pink", ear: "black" } },
  { name: "Armadillo", group: "Wild animals", hab: "desert", poses: ["standing", "walking", "sniffing"], looks: "a hard shell with bands across it, a pointed nose, tall ears and a pointy tail", bw: 34, bh: 18, leg: 5, legW: 4, hw: 11, hh: 8, headUp: -0.3, snout: [6, 4], ears: "horse", tail: "thin", x: { shellBands: 5 }, colors: { body: "gray", stripe: "brown", head: "pink", snout: "pink", tail: "gray" } },
  { name: "Anteater", group: "Wild animals", hab: "jungle", poses: ["standing", "walking", "sniffing"], looks: "a very long thin nose, a dark stripe, big front claws and a huge bushy tail", bw: 38, bh: 20, leg: 13, legW: 5, hw: 22, hh: 7, headUp: -0.2, headDown: 10, ears: "small", tail: "bushy", x: { stripes: 1 }, colors: { body: "gray", stripe: "black", tailTip: "gray" } },
  { name: "Hyena", group: "Wild animals", hab: "grassland", poses: ["standing", "running", "sitting"], looks: "spots, big round ears, strong front legs and a short bushy tail", bw: 36, bh: 18, leg: 17, legW: 4.6, neck: 7, neckW: 10, neckAng: 35, hw: 13, hh: 10, snout: [6, 6], ears: "round", tail: "short", x: { spots: 6 }, colors: { body: "yellow", spot: "brown", snout: "black" } },
  { name: "Warthog", group: "Wild animals", hab: "grassland", poses: ["standing", "running", "sniffing"], looks: "curved tusks, a long face, a stiff mane and a thin tail that sticks up when it runs", bw: 36, bh: 19, leg: 12, legW: 4.4, hw: 16, hh: 11, headUp: -0.2, headDown: 15, snout: [4, 7], nose: false, ears: "pointed", tail: "tuft", hooves: true, x: { tusks: "big" }, colors: { body: "gray", snout: "gray", tuft: "black" } },
  { name: "Wild Boar", group: "Wild animals", hab: "forest", poses: ["standing", "running", "sniffing"], looks: "bristly fur, little tusks, a long snout and short legs", bw: 38, bh: 21, leg: 11, legW: 4.6, hw: 16, hh: 12, headUp: -0.15, headDown: 15, snout: [4, 6.5], nose: false, ears: "pointed", tail: "tuft", style: "shaggy", hooves: true, x: { tusks: 1 }, colors: { body: "brown", snout: "pink", tuft: "black" } },
  { name: "Tapir", group: "Wild animals", hab: "jungle", poses: BIG, looks: "a short trunk-like nose, round ears, a black front and back with a white middle", bw: 40, bh: 22, leg: 12, legW: 5, hw: 14, hh: 11, headUp: -0.1, snout: [7, 5], nose: false, ears: "round", tail: "stub", x: { belly: 1 }, colors: { body: "black", belly: "white", innerEar: "white" } },
  { name: "Hedgehog", group: "Wild animals", hab: "garden", poses: ["standing", "walking", "sleeping"], looks: "a back covered in prickly spines, a pointed nose, tiny ears and little feet", bw: 30, bh: 18, leg: 3, legW: 3, hw: 11, hh: 9, headUp: -0.25, snout: [6, 4], ears: "small", tail: "", style: "spiky", colors: { body: "brown", head: "yellow", snout: "yellow" } },
  { name: "Porcupine", group: "Wild animals", hab: "forest", poses: ["standing", "walking", "sleeping"], looks: "long sharp quills, a round face, little round ears and short legs", bw: 34, bh: 21, leg: 5, legW: 4, hw: 12, hh: 10, headUp: -0.2, snout: [4, 5], ears: "small", tail: "short", style: "spiky", colors: { body: "gray", head: "brown", snout: "brown" } },
  { name: "Lynx", group: "Wild animals", hab: "snow", poses: HUNT, looks: "tufts on the tips of its pointed ears, a fluffy face, big paws and a short tail", bw: 34, bh: 17, leg: 16, legW: 5, neck: 5, neckW: 9, neckAng: 60, hw: 13, hh: 11, snout: [4, 5], ears: "pointed", tail: "short", x: { spots: 5, cheeks: 1 }, colors: { body: "gray", spot: "black", tail: "black" } },
  { name: "Cougar", group: "Wild animals", hab: "mountain", poses: HUNT, looks: "a smooth tan coat, a small round head, strong legs and a long tail", bw: 40, bh: 16, leg: 17, legW: 4.8, neck: 6, neckW: 9, neckAng: 55, hw: 12, hh: 10, snout: [4, 5], ears: "round", tail: "long", x: { belly: 1 }, colors: { body: "orange", snout: "white", nose: "pink" } },
  { name: "Red Panda", group: "Wild animals", hab: "forest", poses: ["standing", "walking", "sitting", "sleeping"], looks: "red fur, a white face, pointed ears, dark legs and a big striped tail", bw: 32, bh: 15, leg: 8, legW: 4, hw: 13, hh: 11, headUp: 0.05, snout: [3, 4.5], ears: "pointed", tail: "ringed", colors: { body: "red", head: "white", leg: "black", innerEar: "white", ring: "brown" } },
  { name: "Okapi", group: "Wild animals", hab: "jungle", poses: GRAZE, looks: "stripes on its legs and back end, a long neck, big ears and a long tongue", bw: 36, bh: 18, leg: 22, legW: 4, neck: 14, neckW: 8, neckAng: 60, hw: 13, hh: 8, headDown: 25, snout: [4, 5], ears: "horse", tail: "tuft", hooves: true, x: { stripes: 3 }, colors: { body: "brown", stripe: "white", snout: "white" } },
  { name: "Yak", group: "Wild animals", hab: "mountain", poses: GRAZE, looks: "long shaggy hair down to the ground, curved horns and a big bushy tail", bw: 44, bh: 26, leg: 12, legW: 6, hw: 15, hh: 12, headUp: -0.3, headDown: 25, ears: "small", horns: "bull", tail: "horse", style: "shaggy", hooves: true, colors: { body: "black", mane: "black", horn: "white" } },
  { name: "Kangaroo Mouse", group: "Wild animals", hab: "desert", poses: SMALL, looks: "big eyes, round ears, big back feet and a long tail with a tuft", bw: 20, bh: 13, leg: 6, legW: 3, hw: 11, hh: 9, headUp: 0.1, snout: [3, 4], ears: "mouse", tail: "tuft", colors: { body: "yellow", innerEar: "pink", tuft: "white" } },
  // long ago
  { name: "Woolly Mammoth", group: "Dinosaurs", hab: "snow", poses: ["standing", "walking", "trunkup"], looks: "long shaggy fur, a hump on its head, a long trunk and huge curving tusks", bw: 46, bh: 32, leg: 18, legW: 9, hw: 20, hh: 22, headUp: 0.3, nose: false, ears: "small", tail: "short", style: "shaggy", x: { trunk: 1, tusks: "big", hump: 1 }, colors: { body: "brown" } },
  { name: "Saber-Toothed Cat", group: "Dinosaurs", hab: "snow", poses: ["standing", "running", "sitting"], looks: "two very long front teeth, strong shoulders, spots and a short tail", bw: 40, bh: 19, leg: 15, legW: 6, neck: 5, neckW: 11, neckAng: 50, hw: 14, hh: 11, snout: [5, 6], ears: "round", tail: "short", x: { spots: 4, tusks: 1 }, colors: { body: "yellow", spot: "brown", snout: "white" } },
  { name: "Triceratops", group: "Dinosaurs", hab: "grassland", poses: ["standing", "walking", "grazing"], looks: "a big bony frill, three horns on its face, a beak-like mouth, thick legs and a long tail", bw: 46, bh: 26, leg: 13, legW: 8, hw: 20, hh: 13, headUp: -0.3, headDown: 15, nose: false, ears: "none", tail: "dino", x: { frill: 1, triHorns: 1 }, colors: { body: "green", frill: "orange" } },
  { name: "Stegosaurus", group: "Dinosaurs", hab: "forest", poses: ["standing", "walking", "grazing"], looks: "big plates standing up along its back, a small head, thick legs and a spiky tail", bw: 46, bh: 24, leg: 14, legW: 7, hw: 12, hh: 8, headUp: -0.6, headDown: 20, nose: false, ears: "none", tail: "dino", x: { plates: 1 }, colors: { body: "green", plate: "orange" } },
  { name: "Brontosaurus", group: "Dinosaurs", hab: "forest", poses: ["standing", "walking", "grazing"], looks: "a very long neck, a tiny head, a huge round body, legs like tree trunks and a very long tail", bw: 46, bh: 26, leg: 18, legW: 8, neck: 40, neckW: 9, neckAng: 60, hw: 11, hh: 7, headDown: 10, nose: false, ears: "none", tail: "dino", colors: { body: "blue" } },
  { name: "Ankylosaurus", group: "Dinosaurs", hab: "desert", poses: ["standing", "walking"], looks: "a body covered in bony armor and spikes, short legs and a heavy club on the end of its tail", bw: 46, bh: 20, leg: 9, legW: 7, hw: 14, hh: 9, headUp: -0.5, nose: false, ears: "none", tail: "club", style: "spiky", colors: { body: "brown" } },
  { name: "Dimetrodon", group: "Dinosaurs", hab: "desert", poses: ["standing", "walking"], looks: "a tall sail on its back, a big head with sharp teeth, short legs that stick out and a long tail", bw: 42, bh: 14, leg: 8, legW: 5, hw: 16, hh: 9, headUp: -0.3, nose: false, ears: "none", tail: "dino", x: { sail: 1 }, colors: { body: "purple", sail: "orange" } },
  // fantasy
  { name: "Unicorn", group: "Fun and play", hab: "meadow", poses: GRAZE, looks: "a long spiral horn on its forehead, a flowing mane, hooves and a long tail", bw: 40, bh: 19, leg: 24, legW: 4.4, neck: 17, neckW: 9, neckAng: 58, hw: 15, hh: 8, headDown: 30, snout: [6, 7], snoutName: "the muzzle", nose: false, ears: "horse", horns: "unicorn", tail: "horse", hooves: true, x: { mane: "neck" }, colors: { body: "white", mane: "purple", horn: "yellow", hoof: "pink" } }
];
var ANIMALS_U = [
  { name: "Monkey", group: "Wild animals", hab: "jungle", poses: ["standing", "waving", "hanging", "eating"], looks: "a light face, round ears, long arms and a long curly tail", bodyW: 16, bodyH: 20, headR: 9, legL: 12, legW: 3.4, armL: 16, armW: 3.2, ears: "side", tail: "curl", face: 1, belly: 1, food: ["the banana", "yellow", "banana"], colors: { body: "brown", face: "orange", belly: "orange", innerEar: "orange" } },
  { name: "Chimpanzee", group: "Wild animals", hab: "jungle", poses: ["standing", "waving", "hanging", "eating"], looks: "big ears, a wrinkly light face, very long arms and no tail", bodyW: 20, bodyH: 24, headR: 10, legL: 12, legW: 4.4, armL: 22, armW: 4.4, ears: "side", tail: "", face: 1, food: ["the banana", "yellow", "banana"], colors: { body: "black", face: "pink" } },
  { name: "Gorilla", group: "Wild animals", hab: "jungle", poses: ["standing", "sitting", "eating"], looks: "huge strong arms, a big wide chest, a dark face and short legs", bodyW: 30, bodyH: 28, headR: 11, legL: 10, legW: 6, armL: 26, armW: 7, ears: "small", tail: "", face: 1, belly: 1, food: ["the leafy branch", "green", "long"], colors: { body: "black", face: "gray", belly: "gray" } },
  { name: "Orangutan", group: "Wild animals", hab: "jungle", poses: ["standing", "hanging", "eating"], looks: "long orange hair, very long arms, a wide face and short legs", bodyW: 22, bodyH: 24, headR: 10, legL: 10, legW: 4.4, armL: 26, armW: 4.4, ears: "none", tail: "", face: 1, food: ["the fruit", "red"], colors: { body: "orange", face: "brown" } },
  { name: "Lemur", group: "Wild animals", hab: "jungle", poses: ["standing", "sitting", "hanging"], looks: "big round eyes, a pointed face, gray fur and a long black and white striped tail", bodyW: 15, bodyH: 18, headR: 8, legL: 12, legW: 3.4, armL: 14, armW: 3, ears: "pointed", tail: "ringed", face: 1, colors: { body: "gray", face: "white", tail: "white", eye: "orange" } },
  { name: "Koala", group: "Wild animals", hab: "forest", poses: ["sitting", "hugging", "eating", "standing"], looks: "big fluffy round ears, a big black nose, soft gray fur and strong claws", bodyW: 20, bodyH: 22, headR: 11, legL: 8, legW: 4.4, armL: 14, armW: 4.4, ears: "big", tail: "", belly: 1, bigNose: 1, food: ["the leaves", "green", "long"], colors: { body: "gray", innerEar: "white", belly: "white" } },
  { name: "Panda", group: "Wild animals", hab: "forest", poses: ["sitting", "eating", "standing", "waving"], looks: "white fur, black ears, black patches around its eyes, black arms and legs", bodyW: 26, bodyH: 26, headR: 12, legL: 9, legW: 6, armL: 15, armW: 6, ears: "round", tail: "stub", eyePatches: 1, food: ["the bamboo", "green", "long"], colors: { body: "white", limb: "black", ear: "black" } },
  { name: "Grizzly Bear", group: "Wild animals", hab: "forest", poses: ["standing", "waving", "sitting", "eating"], looks: "thick brown fur, a hump on its shoulders, round ears, a big snout and long claws", bodyW: 28, bodyH: 30, headR: 11, legL: 12, legW: 7, armL: 18, armW: 6.5, ears: "round", tail: "", muzzle: 1, food: ["the fish", "blue"], colors: { body: "brown", muzzle: "orange" } },
  { name: "Sloth", group: "Wild animals", hab: "jungle", poses: ["hanging", "hugging", "sitting"], looks: "a sleepy smiling face, dark patches by its eyes, shaggy fur and long curved claws", bodyW: 18, bodyH: 22, headR: 9, legL: 10, legW: 4, armL: 20, armW: 4, ears: "none", tail: "", face: 1, eyePatches: 1, colors: { body: "brown", face: "yellow", patch: "brown" } },
  { name: "Meerkat", group: "Wild animals", hab: "desert", poses: ["standing", "waving", "sitting"], looks: "a thin body, dark patches around its eyes, little round ears and a thin tail", bodyW: 11, bodyH: 24, headR: 6, legL: 7, legW: 2.6, armL: 9, armW: 2.2, ears: "small", tail: "", eyePatches: 1, belly: 1, headSquash: 1.15, colors: { body: "yellow", patch: "brown", belly: "white" } },
  { name: "Kangaroo", group: "Wild animals", hab: "grassland", poses: ["standing", "hopping", "baby"], looks: "tall ears, short arms, big strong back feet, a pouch and a thick tail", bodyW: 18, bodyH: 28, headR: 7, legL: 12, legW: 5, armL: 10, armW: 2.6, ears: "long", tail: "thick", bigFeet: 1, pouch: 1, colors: { body: "orange", belly: "yellow" } },
  { name: "Prairie Dog", group: "Wild animals", hab: "grassland", poses: ["standing", "sitting", "eating"], looks: "a chubby body, small ears, a short tail and little paws", bodyW: 14, bodyH: 20, headR: 7, legL: 5, legW: 3.4, armL: 8, armW: 2.6, ears: "small", tail: "stub", belly: 1, food: ["the seed", "brown"], colors: { body: "orange", belly: "yellow" } },
  { name: "Teddy Bear", group: "Fun and play", hab: "home", poses: ["sitting", "standing", "waving"], looks: "round ears, a round muzzle, a heart-shaped tummy patch and soft paws", bodyW: 24, bodyH: 24, headR: 11, legL: 8, legW: 6, armL: 13, armW: 5.5, ears: "round", tail: "", muzzle: 1, belly: 1, colors: { body: "brown", muzzle: "yellow", belly: "yellow", innerEar: "yellow" } }
];
ANIMALS_Q.forEach(function (sp) {
  sp.poses.forEach(function (pose, i) {
    var p = pose === "hopping" ? "running" : pose;
    var fig = quadFig(sp, p), hab = pose === "sleeping" && sp.hab !== "home" ? "night" : sp.hab;
    var bp = animalPage(sp, pose, fig, hab, i);
    if (pose === "hopping") { bp.title = bkArticle(sp.name) + " Hopping"; bp.id = bkId(sp.name + "-hopping"); }
  });
});
ANIMALS_U.forEach(function (sp) {
  sp.front = true;
  sp.poses.forEach(function (pose, i) {
    var fig = uprightFig(sp, pose);
    animalPage(sp, pose, fig, sp.hab, 0);
  });
});
