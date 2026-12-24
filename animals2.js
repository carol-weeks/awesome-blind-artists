// SPDX-License-Identifier: AGPL-3.0-or-later
// Awesome Blind Artists: animal coloring pages, part 2 (birds, sea animals, bugs, reptiles, frogs and
// dinosaurs). Copyright (C) 2026 Carol and Josh (jhdrummer3). All pictures are original.

Object.assign(POSES, {
  perching: { title: "on a Branch", phrase: "perching" }, flying: { title: "Flying", phrase: "flying" }, swimming: { title: "Swimming", phrase: "swimming" },
  oneleg: { title: "Standing on One Leg", phrase: "standing on one leg" }, showing: { title: "Showing Its Tail", phrase: "spreading its big tail feathers" },
  sliding: { title: "Sliding on Its Belly", phrase: "sliding on its belly" }, waddling: { title: "Waddling", phrase: "waddling along" },
  up: { title: "Swimming Up", phrase: "swimming up toward the top" }, diving: { title: "Diving Down", phrase: "diving down deep" },
  jumping: { title: "Jumping", phrase: "jumping out of the water" }, spouting: { title: "Spouting Water", phrase: "spouting water high into the air" },
  resting: { title: "Resting", phrase: "resting" }, puffed: { title: "Puffed Up", phrase: "puffed up into a spiky ball" },
  coiled: { title: "Coiled Up", phrase: "coiled up in a circle" }, slithering: { title: "Slithering", phrase: "slithering along" },
  raised: { title: "Raising Its Head", phrase: "raising its head up high" }, climbing: { title: "Climbing", phrase: "climbing up" },
  hiding: { title: "Hiding in Its Shell", phrase: "hiding inside its shell" }, open: { title: "With Its Mouth Open", phrase: "resting with its mouth wide open" },
  roaring: { title: "Roaring", phrase: "roaring with its mouth wide open" }, hovering: { title: "Hovering by a Flower", phrase: "hovering in the air by a flower" },
  wings: { title: "With Its Wings Open", phrase: "with its wings open" }, closed: { title: "With Its Wings Closed", phrase: "resting with its wings folded up" },
  web: { title: "in Its Web", phrase: "sitting in the middle of its web" }, dangling: { title: "Hanging From a Thread", phrase: "hanging down from a silk thread" },
  curled: { title: "Curled Up", phrase: "curled up" }, waving: POSES.waving, glowing: { title: "Glowing at Night", phrase: "glowing at night" },
  carrying: { title: "Carrying a Leaf", phrase: "carrying a big leaf" }, upside: { title: "Hanging Upside Down", phrase: "hanging upside down, asleep" }
});

// ---- Birds, from the side -------------------------------------------------------------------------------------
function birdFig(s, pose) {
  var f = new Fig(), C = s.colors || {}, body = C.body || "brown", a = s.rx, b = s.ry, r = s.headR, LL = s.legL || 6;
  var swim = pose === "swimming", fly = pose === "flying", perch = pose === "perching";
  var rot = perch ? 22 : fly || swim ? 0 : s.upright ? 30 : 8;
  var fr = { cx: 0, cy: swim ? -b * 0.45 : fly ? -b - 8 : -LL - b * 0.8, a: a, b: b };
  var B = function (u, v) { var q = bkRot(u * a, v * b, rot); return [fr.cx + q[0], fr.cy + q[1]]; };
  var plus = function (p, dx, dy) { return [p[0] + dx, p[1] + dy]; };
  // the far wing when flying
  var sh = B(-0.15, -0.6), W = s.wing || a * 1.6;
  var wing = function (o, k) { return [plus(o, -3 * k, 1), plus(o, -6 * k, -W * 0.5 * k), plus(o, -2 * k, -W * k), plus(o, 2 * k, -W * 0.86 * k), plus(o, 4 * k, -W * 0.72 * k), plus(o, 6 * k, -W * 0.56 * k), plus(o, 7.5 * k, -W * 0.38 * k), plus(o, 8 * k, 1)]; };
  if (fly) f.add("the far wing", "the wing behind the body, raised up", wing(plus(sh, 4, 0), 0.75), C.wing || body);
  if (pose === "showing" && s.fan) {
    var fc = B(0.75, -0.3); f.add("the big tail fan", "the huge fan of tail feathers spread out behind the body", bkArc(fc[0], fc[1] + 4, a * 2.1, a * 2.1, 180, 360, 0, 30).concat([[fc[0], fc[1] + 4]]), C.fan || "green");
    for (var e = 0; e < 5; e++) { var ang = Math.PI * (1.12 + e * 0.19), ex = fc[0] + Math.cos(ang) * a * 1.6, ey = fc[1] + 4 + Math.sin(ang) * a * 1.6; f.ell(["the first eye spot", "the second eye spot", "the middle eye spot", "the fourth eye spot", "the last eye spot"][e], "a round spot on the tail fan", ex, ey, 2.4, 3, 0, C.spot || "blue"); }
  }
  // tail
  var ta = B(0.92, 0.05), tl = s.tailLen || a * 0.8, td = perch ? 35 : s.tailUp ? -55 : swim ? -15 : 10;
  var tp = function (pts) { return pts.map(function (q) { var v = bkRot(q[0], q[1], td); return [ta[0] + v[0], ta[1] + v[1]]; }); };
  var tt = s.tail || "fan";
  f.add("the tail", "the tail feathers at the back, on the {B}", tt === "fork" ? tp([[0, -1.5], [tl * 1.2, -3], [tl * 0.7, 0], [tl * 1.2, 3], [0, 1.5]]) : tt === "point" ? tp([[0, -2], [tl, 0], [0, 2]]) : tt === "fluffy" ? bkBumpy(ta[0] + 2, ta[1] - 2, tl * 0.5, tl * 0.45, 5, 0.2) : tp([[0, -2], [tl, -tl * 0.4], [tl * 1.1, 0], [tl, tl * 0.4], [0, 2]]), C.tail || C.wing || body);
  // legs
  if (!fly && !swim) {
    var leg = function (u, label, where, up) {
      var hip = B(u, 0.8), foot = [hip[0] + (pose === "waddling" ? (u > 0 ? 2 : -2) : 0), 0];
      var ctrl = up ? [hip, [hip[0] + 4, hip[1] + LL * 0.4], [hip[0] - 1, hip[1] + LL * 0.5]] : [hip, [hip[0] + 0.6, (hip[1] + foot[1]) / 2], [foot[0], -0.6], [foot[0] - 3.5, -0.4]];
      f.band(label, where, ctrl, s.legW || 1.1, (s.legW || 1.1) * 0.85, C.leg || "orange");
    };
    leg(0.18, "the far leg", "a thin leg behind the near leg", pose === "oneleg");
    leg(-0.05, "the near leg", pose === "oneleg" ? "the one long leg it stands on" : perch ? "a short leg holding on to the branch" : "a thin leg reaching down to the ground", false);
  }
  // neck and head
  var hc;
  if (s.neck) {
    var nb = B(-0.75, -0.35), N = s.neck, path = s.neckPath || [[0, 0], [-0.25, -0.45], [0.05, -0.75], [-0.15, -1]];
    if (swim && s.neckSwim) path = s.neckSwim;
    var pts = path.map(function (q) { return [nb[0] + q[0] * N, nb[1] + q[1] * N]; });
    f.band("the neck", "the long neck reaching up to the head", pts, s.neckW || r * 1.0, (s.neckW || r * 1.0) * 0.75, C.neck || body);
    hc = plus(pts[pts.length - 1], -r * 0.3, -r * 0.2);
  } else hc = plus(B(-0.95, -0.6), -r * 0.15, -r * 0.35);
  if (s.crest) f.add("the crest", "the pointed feathers sticking up on top of the head", [plus(hc, r * 0.05, -r * 0.75), plus(hc, r * 0.9, -r * 1.75), plus(hc, r * 0.75, -r * 0.9), plus(hc, r * 1.2, -r * 1.2), plus(hc, r * 0.75, -r * 0.25)], C.crest || C.head || body);
  if (s.comb) f.add("the comb", "the red bumpy comb on top of the head", bkBumpy(hc[0] + r * 0.1, hc[1] - r * 0.9, r * 0.7, r * 0.4, 3, 0.35), "red");
  f.ell("the head", "at the front of the body, on the {F}", hc[0], hc[1], r, r, 0, C.head || body);
  if (s.cheek) f.ell("the face patch", "the light patch on the side of the face", hc[0] + r * 0.05, hc[1] + r * 0.1, r * 0.55, r * 0.5, 0, C.cheek || "white");
  // beak
  var bl = s.beakLen || r * 0.8, bx = hc[0] - r * 0.85, by = hc[1] + r * 0.05, bt = s.beak || "cone";
  var beak = bt === "hook" ? [[bx + 0.5, by - r * 0.35], [bx - bl * 0.7, by - r * 0.3], [bx - bl, by + r * 0.3], [bx - bl * 0.5, by + r * 0.05], [bx + 0.5, by + r * 0.3]]
    : bt === "flat" ? bkBand([[bx + 1, by + r * 0.1], [bx - bl, by + r * 0.2]], r * 0.5, r * 0.45, true)
    : bt === "big" ? bkSmooth([[bx + 1, by - r * 0.6], [bx - bl * 0.6, by - r * 0.7], [bx - bl, by - r * 0.1], [bx - bl * 0.7, by + r * 0.45], [bx + 1, by + r * 0.55]], 4)
    : bt === "long" ? [[bx + 0.5, by - r * 0.18], [bx - bl, by + r * 0.06], [bx + 0.5, by + r * 0.24]]
    : [[bx + 0.5, by - r * 0.3], [bx - bl, by + r * 0.05], [bx + 0.5, by + r * 0.35]];
  f.add("the beak", bt === "hook" ? "a sharp hooked beak at the front of the head" : bt === "flat" ? "a flat wide bill at the front of the head" : bt === "big" ? "a huge colorful beak at the front of the head" : bt === "long" ? "a long thin beak pointing {F}" : "a little pointed beak pointing {F}", beak, C.beak || "orange");
  if (s.pouch) f.ell("the pouch", "the stretchy pouch under the beak", bx - bl * 0.45, by + r * 0.5, bl * 0.45, r * 0.35, 0, C.pouch || "orange");
  if (s.wattle) f.ell("the wattle", "the red flap of skin under the beak", hc[0] - r * 0.55, hc[1] + r * 0.95, r * 0.22, r * 0.38, 0, "red");
  if (s.mask) f.ell("the eye mask", "the dark patch around the eye", hc[0] - r * 0.25, hc[1] - r * 0.1, r * 0.4, r * 0.28, 0, C.maskColor || "black");
  f.ell("the eye", "on the side of the head", hc[0] - r * 0.3, hc[1] - r * 0.15, Math.max(0.9, r * 0.17), Math.max(0.9, r * 0.17), 0, s.mask ? "white" : C.eye || "black");
  // body and wing
  f.add("the body", "the round body in the middle of the bird", bkEll(fr.cx, fr.cy, a, b, rot, 36), body);
  if (s.breast) f.add("the breast", "the colored chest at the front of the body", bkEll(B(-0.5, 0.25)[0], B(-0.5, 0.25)[1], a * 0.45, b * 0.62, rot), C.breast || "red");
  if (s.belly) f.add("the belly", "the light belly under the body", bkEll(B(-0.1, 0.5)[0], B(-0.1, 0.5)[1], a * 0.62, b * 0.42, rot), C.belly || "white");
  if (fly) f.add("the near wing", "the big wing raised up high over the body", wing(sh, 1), C.wing || body);
  else f.add("the wing", "the folded wing on the side of the body", bkSmooth([B(-0.55, -0.35), B(0.2, -0.6), B(1.15, 0.05), B(0.4, 0.45), B(-0.35, 0.25), B(-0.55, -0.35)], 4), C.wing || body);
  if (swim) f.add("the ripple", "a little wave in the water under the bird", bkBand([[fr.cx - a * 1.1, 1.2], [fr.cx, 0.6], [fr.cx + a * 1.1, 1.2]], 1.4, 1.4), "lightblue");
  return f;
}
// Owls face you.
function owlFig(s, pose) {
  var f = new Fig(), C = s.colors, body = C.body, W = 26, Hh = 32;
  var by = -Hh / 2 - 3, hy = by - Hh * 0.38, fly = pose === "flying";
  if (fly) { f.add("the left wing", "spread out wide on the left", [[-W * 0.35, by - 6], [-W * 1.6, by - 14], [-W * 1.5, by - 4], [-W * 1.4, by + 2], [-W * 1.2, by + 6], [-W * 0.4, by + 4]], C.wing || body); f.add("the right wing", "spread out wide on the right", [[W * 0.35, by - 6], [W * 1.6, by - 14], [W * 1.5, by - 4], [W * 1.4, by + 2], [W * 1.2, by + 6], [W * 0.4, by + 4]], C.wing || body); }
  f.add("the left ear tuft", "a pointed tuft on the top left of the head", [[-W * 0.42, hy - 4], [-W * 0.5, hy - 15], [-W * 0.15, hy - 8]], body);
  f.add("the right ear tuft", "a pointed tuft on the top right of the head", [[W * 0.42, hy - 4], [W * 0.5, hy - 15], [W * 0.15, hy - 8]], body);
  f.ell("the body", "the big round body", 0, by, W / 2, Hh / 2, 0, body);
  f.ell("the belly", "the light belly on the front", 0, by + Hh * 0.12, W * 0.3, Hh * 0.32, 0, C.belly || "white");
  if (!fly) { f.ell("the left wing", "folded on the left side of the body", -W * 0.44, by + 2, W * 0.17, Hh * 0.36, 8, C.wing || body); f.ell("the right wing", "folded on the right side of the body", W * 0.44, by + 2, W * 0.17, Hh * 0.36, -8, C.wing || body); }
  f.ell("the face", "the round flat face", 0, hy, W * 0.42, W * 0.34, 0, C.face || "yellow");
  var sleep = pose === "sleeping";
  [-1, 1].forEach(function (k) {
    var n = k < 0 ? "left" : "right";
    if (sleep) f.add("the closed " + n + " eye", "shut tight, on the " + n + " of the face", bkArc(k * W * 0.17, hy - 1, 3.4, 2, 0, 180), "black");
    else { f.ell("the " + n + " eye", "a big round eye on the " + n + " of the face", k * W * 0.17, hy - 1, 4.2, 4.2, 0, "yellow"); f.ell("the " + n + " pupil", "in the middle of the " + n + " eye", k * W * 0.17, hy - 1, 1.9, 1.9, 0, "black"); }
  });
  f.add("the beak", "a little hooked beak between the eyes", [[-1.4, hy + 2], [1.4, hy + 2], [0, hy + 5.5]], "orange");
  if (!fly) { f.ell("the left foot", "holding on with sharp claws, on the left", -4, -2, 3, 1.8, 0, "orange"); f.ell("the right foot", "holding on with sharp claws, on the right", 4, -2, 3, 1.8, 0, "orange"); }
  return f;
}
function penguinFig(s, pose) {
  var f = new Fig(), C = s.colors, H = s.big ? 44 : 34, W = H * 0.5;
  var rot = pose === "sliding" ? -80 : pose === "swimming" ? -70 : pose === "waddling" ? 10 : 0;
  var g = new Fig();
  g.ell("the far flipper", "the flipper behind the body", W * 0.25, -H * 0.5, W * 0.14, H * 0.26, -20, C.body);
  g.add("the feet", "two orange feet at the bottom", bkEll(-W * 0.12, -0.8, W * 0.3, 1.4, 0), "orange");
  g.ell("the body", "the tall body", 0, -H * 0.42, W / 2, H * 0.42, 0, C.body);
  g.ell("the belly", "the white belly on the front", -W * 0.14, -H * 0.38, W * 0.3, H * 0.34, 0, "white");
  g.ell("the head", "the round head on top, on the {F}", -W * 0.08, -H * 0.88, W * 0.38, W * 0.36, 0, C.body);
  if (s.patch) g.ell("the yellow patch", "the bright patch on the side of the head", -W * 0.05, -H * 0.84, W * 0.18, W * 0.12, 0, "yellow");
  g.ell("the eye", "on the head", -W * 0.25, -H * 0.9, 1.1, 1.1, 0, pose === "sliding" ? "black" : "black");
  g.add("the beak", "a short pointed beak pointing {F}", [[-W * 0.38, -H * 0.9], [-W * 0.7, -H * 0.86], [-W * 0.38, -H * 0.82]], C.beak || "orange");
  g.ell("the near flipper", "the flipper on the side of the body", W * 0.05, -H * 0.5, W * 0.13, H * 0.26, pose === "swimming" ? 50 : 15, C.body);
  if (rot) g.turn(rot);
  return g;
}

var BIRDS = [
  { name: "Robin", hab: "branch", poses: ["perching", "flying", "standing"], looks: "a bright red chest, a brown back and a little pointed beak", rx: 12, ry: 9, headR: 6, legL: 7, breast: 1, colors: { body: "brown", breast: "red", beak: "yellow", leg: "brown" } },
  { name: "Bluebird", hab: "branch", poses: ["perching", "flying", "standing"], looks: "bright blue wings and back, an orange chest and a white belly", rx: 12, ry: 8.5, headR: 6, legL: 7, breast: 1, colors: { body: "blue", breast: "orange", beak: "black", leg: "black" } },
  { name: "Cardinal", hab: "branch", poses: ["perching", "flying", "standing"], looks: "bright red feathers, a pointed crest on its head, a black face mask and a thick orange beak", rx: 12, ry: 8.5, headR: 6, legL: 7, crest: 1, mask: 1, colors: { body: "red", beak: "orange", leg: "brown" } },
  { name: "Blue Jay", hab: "branch", poses: ["perching", "flying", "standing"], looks: "a blue crest, blue and white wings, a white belly and a long tail", rx: 13, ry: 8.5, headR: 6, legL: 7, crest: 1, belly: 1, tailLen: 13, colors: { body: "blue", beak: "black", leg: "black" } },
  { name: "Sparrow", hab: "branch", poses: ["perching", "flying", "standing"], looks: "brown and gray feathers, a round head and a short beak", rx: 11, ry: 8, headR: 5.5, legL: 6, belly: 1, colors: { body: "brown", belly: "gray", beak: "black", leg: "brown" } },
  { name: "Canary", hab: "home", poses: ["perching", "flying", "standing"], looks: "bright yellow feathers, a small round body and a little pink beak", rx: 11, ry: 8, headR: 6, legL: 6, colors: { body: "yellow", beak: "pink", leg: "pink" } },
  { name: "Parrot", hab: "jungle", poses: ["perching", "flying", "standing"], looks: "bright red, yellow and blue feathers, a big hooked beak and a long pointed tail", rx: 12, ry: 9, headR: 7, legL: 6, beak: "hook", beakLen: 5, tail: "point", tailLen: 22, upright: 1, colors: { body: "red", wing: "blue", tail: "yellow", beak: "white", leg: "gray" } },
  { name: "Cockatoo", hab: "jungle", poses: ["perching", "flying", "standing"], looks: "white feathers, a tall yellow crest and a curved gray beak", rx: 12, ry: 9, headR: 7, legL: 6, beak: "hook", beakLen: 4, crest: 1, upright: 1, colors: { body: "white", crest: "yellow", beak: "gray", leg: "gray" } },
  { name: "Toucan", hab: "jungle", poses: ["perching", "flying"], looks: "a huge colorful beak, black feathers, a white throat and a short tail", rx: 12, ry: 9, headR: 6.5, legL: 6, beak: "big", beakLen: 14, cheek: 1, upright: 1, colors: { body: "black", beak: "orange", cheek: "white", leg: "blue" } },
  { name: "Hummingbird", hab: "garden", poses: ["hovering", "perching"], looks: "a tiny body, shiny green feathers, a red throat and a very long thin beak", rx: 9, ry: 5, headR: 4, legL: 4, beak: "long", beakLen: 10, breast: 1, tail: "point", colors: { body: "green", breast: "red", beak: "black", leg: "black" } },
  { name: "Woodpecker", hab: "forest", poses: ["climbing", "flying"], looks: "a red cap on its head, black and white feathers and a strong pointed beak", rx: 12, ry: 7, headR: 5.5, legL: 6, crest: 1, belly: 1, beakLen: 7, tail: "point", colors: { body: "black", crest: "red", head: "white", beak: "gray", leg: "gray" } },
  { name: "Eagle", hab: "mountain", poses: ["perching", "flying", "standing"], looks: "a white head, a hooked yellow beak, dark brown wings and strong yellow feet", rx: 16, ry: 10, headR: 6.5, legL: 7, legW: 2, beak: "hook", beakLen: 5, wing: 34, colors: { body: "brown", head: "white", tail: "white", beak: "yellow", leg: "yellow" } },
  { name: "Hawk", hab: "sky", poses: ["flying", "perching"], looks: "brown feathers, a hooked beak, a striped tail and sharp claws", rx: 15, ry: 9, headR: 6, legL: 7, legW: 1.8, beak: "hook", beakLen: 4, belly: 1, wing: 30, colors: { body: "brown", tail: "orange", beak: "yellow", leg: "yellow" } },
  { name: "Crow", hab: "farm", poses: ["perching", "flying", "standing"], looks: "shiny black feathers, a strong black beak and black feet", rx: 13, ry: 8.5, headR: 6, legL: 7, beakLen: 6, colors: { body: "black", beak: "black", leg: "black", eye: "white" } },
  { name: "Dove", hab: "sky", poses: ["flying", "perching", "standing"], looks: "soft white feathers, a small round head and a fan-shaped tail", rx: 12, ry: 8, headR: 5.5, legL: 5, colors: { body: "white", beak: "pink", leg: "pink" } },
  { name: "Pigeon", hab: "farm", poses: ["standing", "flying", "waddling"], looks: "gray feathers, a shiny purple and green neck and pink feet", rx: 13, ry: 9, headR: 5.5, legL: 6, breast: 1, colors: { body: "gray", breast: "purple", beak: "black", leg: "pink" } },
  { name: "Seagull", hab: "beach", poses: ["flying", "standing", "swimming"], looks: "white and gray feathers, a yellow beak and webbed feet", rx: 14, ry: 8, headR: 6, legL: 8, wing: 30, colors: { body: "white", wing: "gray", beak: "yellow", leg: "pink" } },
  { name: "Pelican", hab: "beach", poses: ["standing", "flying", "swimming"], looks: "a very long beak with a stretchy pouch, white feathers and short legs", rx: 15, ry: 10, headR: 6, legL: 7, legW: 1.8, beak: "long", beakLen: 18, pouch: 1, neck: 8, neckW: 5, colors: { body: "white", beak: "yellow", pouch: "orange", leg: "orange" } },
  { name: "Duck", hab: "pond", poses: ["swimming", "standing", "flying", "waddling"], looks: "a green head, a flat yellow bill, a white ring on its neck and orange webbed feet", rx: 14, ry: 9, headR: 6, legL: 5, legW: 1.6, beak: "flat", beakLen: 6, colors: { body: "brown", head: "green", wing: "gray", beak: "yellow", leg: "orange" } },
  { name: "Swan", hab: "pond", poses: ["swimming", "standing", "flying"], looks: "pure white feathers, a long curved neck and an orange beak", rx: 16, ry: 9, headR: 4.5, legL: 6, legW: 1.6, neck: 18, neckW: 4, neckPath: [[0, 0], [-0.35, -0.4], [0.1, -0.8], [-0.1, -1]], wing: 30, colors: { body: "white", beak: "orange", leg: "black" } },
  { name: "Flamingo", hab: "pond", poses: ["standing", "oneleg", "flying"], looks: "pink feathers, a long S-shaped neck, a bent beak and very long thin legs", rx: 13, ry: 8, headR: 4, legL: 30, legW: 1.4, neck: 22, neckW: 3, neckPath: [[0, 0], [-0.4, -0.35], [0.05, -0.7], [-0.15, -1]], beak: "hook", beakLen: 5, wing: 26, colors: { body: "pink", beak: "black", leg: "pink" } },
  { name: "Heron", hab: "pond", poses: ["standing", "oneleg", "flying"], looks: "gray feathers, a long thin neck, a long sharp beak and long legs", rx: 13, ry: 7, headR: 4, legL: 24, legW: 1.4, neck: 18, neckW: 3, beak: "long", beakLen: 10, crest: 1, wing: 28, colors: { body: "gray", head: "white", crest: "black", beak: "yellow", leg: "yellow" } },
  { name: "Stork", hab: "farm", poses: ["standing", "flying", "oneleg"], looks: "white feathers with black wing tips, a long red beak and long red legs", rx: 14, ry: 8, headR: 4.5, legL: 24, legW: 1.5, neck: 12, neckW: 3.5, beak: "long", beakLen: 12, wing: 30, colors: { body: "white", wing: "black", beak: "red", leg: "red" } },
  { name: "Ostrich", hab: "grassland", poses: ["standing", "running"], looks: "a huge fluffy body, a very long bare neck, long strong legs and big feet", rx: 16, ry: 12, headR: 4, legL: 30, legW: 3, neck: 28, neckW: 3.5, neckPath: [[0, 0], [-0.1, -0.5], [-0.05, -1]], tail: "fluffy", tailLen: 12, beakLen: 4, colors: { body: "black", neck: "pink", head: "pink", tail: "white", beak: "pink", leg: "pink" } },
  { name: "Puffin", hab: "rock", poses: ["standing", "flying", "swimming"], looks: "a big striped orange beak, a white face, a black back and orange feet", rx: 11, ry: 9, headR: 6, legL: 5, legW: 1.6, beak: "big", beakLen: 6, cheek: 1, belly: 1, upright: 1, colors: { body: "black", beak: "orange", leg: "orange" } },
  { name: "Kingfisher", hab: "pond", poses: ["perching", "flying"], looks: "shiny blue wings, an orange chest and a long dagger beak", rx: 11, ry: 8, headR: 6, legL: 4, beak: "long", beakLen: 10, breast: 1, tail: "point", colors: { body: "blue", breast: "orange", beak: "black", leg: "red" } },
  { name: "Peacock", hab: "garden", poses: ["standing", "showing"], looks: "a shiny blue neck, a little crest of feathers and a huge tail fan covered in eye spots", rx: 13, ry: 9, headR: 5, legL: 12, legW: 1.6, neck: 8, neckW: 4, crest: 1, fan: 1, tail: "point", tailLen: 20, colors: { body: "blue", wing: "brown", tail: "green", crest: "blue", beak: "gray", leg: "gray", fan: "green", spot: "blue" } },
  // farm birds
  { name: "Chicken", group: "Farm animals", hab: "farm", poses: ["standing", "waddling", "perching"], looks: "a red comb, a red wattle, fluffy feathers and yellow feet", rx: 13, ry: 11, headR: 5.5, legL: 7, legW: 1.6, comb: 1, wattle: 1, beakLen: 4, tail: "fluffy", tailLen: 10, upright: 1, colors: { body: "white", beak: "yellow", leg: "yellow" } },
  { name: "Rooster", group: "Farm animals", hab: "farm", poses: ["standing", "waddling", "perching"], looks: "a big red comb, a red wattle, colorful feathers and a tall curved tail", rx: 13, ry: 11, headR: 6, legL: 9, legW: 1.8, comb: 1, wattle: 1, beakLen: 4, tail: "fork", tailLen: 14, tailUp: 1, upright: 1, colors: { body: "orange", wing: "brown", tail: "green", beak: "yellow", leg: "yellow" } },
  { name: "Turkey", group: "Farm animals", hab: "farm", poses: ["standing", "showing"], looks: "a bare head with a red wattle, brown feathers and a big fan tail", rx: 15, ry: 12, headR: 4.5, legL: 10, legW: 1.8, neck: 7, neckW: 3.5, wattle: 1, fan: 1, tail: "point", colors: { body: "brown", head: "red", neck: "red", fan: "orange", spot: "brown", beak: "yellow", leg: "red" } },
  { name: "Goose", group: "Farm animals", hab: "pond", poses: ["standing", "swimming", "flying", "waddling"], looks: "a long neck, white feathers, an orange beak and orange webbed feet", rx: 15, ry: 10, headR: 5, legL: 7, legW: 1.8, neck: 12, neckW: 4.5, neckPath: [[0, 0], [-0.15, -0.5], [-0.1, -1]], beakLen: 5, wing: 28, colors: { body: "white", beak: "orange", leg: "orange" } }
];
BIRDS.forEach(function (sp) {
  sp.group = sp.group || "Birds";
  sp.poses.forEach(function (pose, i) {
    var p = pose === "running" ? "walking" : pose === "hovering" ? "flying" : pose === "climbing" ? "perching" : pose;
    var fig = birdFig(sp, p === "walking" ? "waddling" : p);
    if (pose === "climbing") fig.turn(65);
    var hab = pose === "flying" ? "sky" : pose === "swimming" ? "pond" : pose === "perching" || pose === "climbing" ? (sp.hab === "jungle" ? "jungle" : pose === "climbing" ? "forest" : "branch") : pose === "hovering" ? "garden" : sp.hab === "branch" ? "meadow" : sp.hab;
    if (pose === "swimming" && sp.hab === "beach") hab = "sea";
    var save = sp.box; if (pose === "flying") sp.box = [12, 18, 88, 74];
    if (pose === "hovering") sp.box = [8, 14, 60, 60];
    if (pose === "climbing") sp.box = [20, 12, 70, 70];
    sp.middle = pose === "flying" || pose === "hovering" || pose === "climbing";
    animalPage(sp, pose, fig, hab, i);
    sp.box = save; sp.middle = false;
  });
});
[{ name: "Owl", group: "Birds", hab: "night", poses: ["perching", "flying", "sleeping"], front: 1, looks: "two pointed ear tufts, a round flat face, huge round eyes and a little hooked beak", colors: { body: "brown", face: "yellow", belly: "white" } },
 { name: "Snowy Owl", group: "Birds", hab: "snow", poses: ["perching", "flying"], front: 1, looks: "snowy white feathers with dark speckles, a round face and big yellow eyes", colors: { body: "white", face: "white", belly: "gray" } }].forEach(function (sp) {
  sp.poses.forEach(function (pose) { var fig = owlFig(sp, pose); if (pose === "perching" || pose === "sleeping") fig.band("the branch", "the branch the owl sits on", [[-24, -1], [24, -1.5]], 3.4, 3, "brown"); sp.middle = pose === "flying"; sp.box = pose === "flying" ? [6, 14, 94, 76] : null; animalPage(sp, pose, fig, sp.hab, 0); });
});
[{ name: "Penguin", group: "Birds", hab: "snow", poses: ["standing", "waddling", "sliding", "swimming"], looks: "a black back, a white belly, short flippers, a pointed beak and orange feet", colors: { body: "black" } },
 { name: "Emperor Penguin", group: "Birds", hab: "snow", poses: ["standing", "waddling", "sliding"], big: 1, patch: 1, looks: "a tall black and white body, a bright yellow patch on its head and short flippers", colors: { body: "black" } }].forEach(function (sp) {
  sp.poses.forEach(function (pose, i) { var fig = penguinFig(sp, pose), hab = pose === "swimming" ? "underwater" : "snow"; sp.middle = pose === "swimming"; sp.box = pose === "sliding" ? [8, 40, 92, 88] : pose === "swimming" ? [10, 18, 90, 80] : null; animalPage(sp, pose, fig, hab, i); });
});

// ---- Sea animals ----------------------------------------------------------------------------------------------
function fishFig(s) {
  var f = new Fig(), C = s.colors, a = s.rx, b = s.ry, body = C.body;
  var tail = s.tail || "fan", tc = C.fin || body;
  var tp = { fan: [[a * 0.9, 0], [a * 1.45, -b * 0.8], [a * 1.6, 0], [a * 1.45, b * 0.8]], fork: [[a * 0.9, 0], [a * 1.55, -b * 0.95], [a * 1.3, 0], [a * 1.55, b * 0.95]], moon: [[a * 0.9, 0], [a * 1.3, -b * 1.15], [a * 1.15, 0], [a * 1.3, b * 0.95]], flow: [[a * 0.85, 0], [a * 1.7, -b * 1.3], [a * 1.5, 0], [a * 1.8, b * 1.4]] }[tail];
  f.add("the tail fin", "the tail at the back end, on the {B}", tail === "flow" || tail === "fan" ? bkSmooth(tp.concat([tp[0]]), 4) : tp, tc);
  var top = s.topFin === "tall" ? [[-a * 0.1, -b * 0.8], [a * 0.2, -b * 1.8], [a * 0.45, -b * 0.7]] : s.topFin === "long" ? [[-a * 0.5, -b * 0.85], [-a * 0.1, -b * 1.45], [a * 0.5, -b * 1.25], [a * 0.75, -b * 0.55]] : [[-a * 0.15, -b * 0.85], [a * 0.15, -b * 1.35], [a * 0.5, -b * 0.7]];
  f.add("the top fin", "the fin on the fish's back", top, tc);
  f.add("the bottom fin", "the little fin underneath", s.topFin === "long" ? [[-a * 0.1, b * 0.8], [a * 0.3, b * 1.45], [a * 0.7, b * 0.6]] : [[a * 0.1, b * 0.8], [a * 0.35, b * 1.2], [a * 0.55, b * 0.65]], tc);
  var shape = s.shape === "torpedo" ? [[-a, b * 0.05], [-a * 0.7, -b * 0.75], [0, -b], [a * 0.7, -b * 0.5], [a, 0], [a * 0.7, b * 0.45], [0, b * 0.85], [-a * 0.7, b * 0.6]]
    : s.shape === "tall" ? [[-a, 0], [-a * 0.3, -b], [a * 0.4, -b * 0.7], [a, 0], [a * 0.4, b * 0.7], [-a * 0.3, b]] : null;
  f.add("the body", "the fish's body in the middle", shape ? bkSmooth(shape.concat([shape[0]]), 5) : bkEll(0, 0, a, b, 0, 40), body);
  if (s.stripes) for (var i = 0; i < s.stripes; i++) { var u = -0.45 + i * 0.45; f.band(["the first stripe", "the second stripe", "the third stripe"][i], "a stripe around the body", [[u * a, -b * Math.sqrt(1 - u * u) * 0.95], [u * a + 1, 0], [u * a, b * Math.sqrt(1 - u * u) * 0.95]], a * 0.12, a * 0.12, C.stripe || "white"); }
  if (s.spots) [[0.1, -0.3], [0.45, 0.1], [-0.1, 0.35], [0.3, -0.5]].slice(0, s.spots).forEach(function (q, i) { f.ell(["the first spot", "the second spot", "the third spot", "the fourth spot"][i], "a spot on the body", q[0] * a, q[1] * b, b * 0.17, b * 0.17, 0, C.spot || "white"); });
  if (s.bill) f.add("the long bill", "the long pointed sword at the front", [[-a * 0.9, -b * 0.15], [-a * 2.1, 0], [-a * 0.9, b * 0.15]], C.bill || body);
  if (s.whiskers) { f.band("the top whisker", "a long whisker by the mouth", [[-a * 0.9, b * 0.1], [-a * 1.3, b * 0.4], [-a * 1.45, b * 0.9]], 0.9, 0.6, C.whisker || body); f.band("the bottom whisker", "another whisker by the mouth", [[-a * 0.85, b * 0.25], [-a * 1.05, b * 0.8], [-a * 1.1, b * 1.3]], 0.9, 0.6, C.whisker || body); }
  f.add("the gill", "a curved line behind the eye", bkBand([[-a * 0.42, -b * 0.45], [-a * 0.34, 0], [-a * 0.42, b * 0.45]], 0.9, 0.9), C.gill || body);
  f.ell("the side fin", "the little fin on the side of the body", -a * 0.12, b * 0.25, a * 0.2, b * 0.15, 30, tc);
  f.ell("the eye", "a round eye near the front, on the {F}", -a * 0.66, -b * 0.18, b * 0.2, b * 0.2, 0, "white");
  f.ell("the pupil", "in the middle of the eye", -a * 0.68, -b * 0.18, b * 0.1, b * 0.1, 0, "black");
  if (s.teeth) f.add("the mouth", "the mouth full of teeth at the front", [[-a * 0.98, b * 0.12], [-a * 0.75, b * 0.42], [-a * 0.55, b * 0.3]], "white");
  return f;
}
function whaleFig(s, pose) {
  var f = new Fig(), C = s.colors, a = s.rx, b = s.ry, body = C.body;
  var shape = s.dolphin ? [[-a * 1.15, b * 0.2], [-a * 0.8, -b * 0.25], [-a * 0.55, -b * 0.8], [0, -b], [a * 0.6, -b * 0.45], [a * 1.0, -b * 0.1], [a * 1.0, b * 0.1], [a * 0.6, b * 0.4], [0, b * 0.8], [-a * 0.7, b * 0.6], [-a * 1.15, b * 0.3]]
    : [[-a, 0], [-a * 0.85, -b * 0.8], [-a * 0.2, -b], [a * 0.6, -b * 0.45], [a * 1.0, -b * 0.1], [a * 1.0, b * 0.1], [a * 0.6, b * 0.45], [-a * 0.2, b * 0.9], [-a * 0.85, b * 0.7]];
  if (pose === "spouting") f.add("the spout", "water spraying up high from the blowhole", bkSmooth([[-a * 0.35, -b * 0.9], [-a * 0.5, -b * 2], [-a * 0.8, -b * 2.8], [-a * 0.4, -b * 2.4], [-a * 0.2, -b * 3], [0, -b * 2.4], [a * 0.3, -b * 2.8], [-a * 0.05, -b * 2], [-a * 0.2, -b * 0.9]], 3), "lightblue");
  f.add("the tail flukes", "the wide tail at the back end, on the {B}", [[a * 0.95, 0], [a * 1.35, -b * 0.75], [a * 1.5, -b * 0.6], [a * 1.25, 0], [a * 1.5, b * 0.6], [a * 1.35, b * 0.75]], C.fluke || body);
  if (s.fin) f.add("the back fin", "the fin on top of its back", s.fin === "tall" ? [[-a * 0.05, -b * 0.9], [a * 0.05, -b * 2.2], [a * 0.35, -b * 0.75]] : [[-a * 0.05, -b * 0.92], [a * 0.3, -b * 1.5], [a * 0.35, -b * 0.75]], C.finColor || body);
  if (s.tusk) f.band("the long tusk", "the long spiral tusk pointing straight out from the front", [[-a * 0.95, -b * 0.1], [-a * 1.9, -b * 0.35]], b * 0.18, b * 0.06, "white");
  f.add("the body", "the long smooth body", bkSmooth(shape.concat([shape[0]]), 5), body);
  if (s.bellyPatch) f.add("the belly", "the light belly underneath", bkSmooth([[-a * 0.85, b * 0.35], [-a * 0.2, b * 0.4], [a * 0.5, b * 0.25], [a * 0.3, b * 0.6], [-a * 0.3, b * 0.8], [-a * 0.85, b * 0.5]], 3), C.belly || "white");
  if (s.eyePatch) f.ell("the white patch", "the white patch behind the eye", -a * 0.5, -b * 0.35, a * 0.14, b * 0.18, 0, "white");
  f.ell("the flipper", "the flipper on the side", -a * 0.35, b * 0.55, a * 0.2, b * 0.2, 35, C.flipper || body);
  f.ell("the eye", "a small eye near the front", -a * 0.7, -b * 0.05, Math.max(1, b * 0.1), Math.max(1, b * 0.1), 0, "black");
  if (s.grooves) f.add("the throat", "the striped throat under the mouth", bkSmooth([[-a * 0.95, b * 0.25], [-a * 0.4, b * 0.55], [0, b * 0.75], [-a * 0.5, b * 0.8], [-a * 0.95, b * 0.4]], 3), C.belly || "white");
  if (pose === "jumping") f.turn(25);
  if (pose === "diving") f.turn(-28);
  return f;
}
var FISH = [
  { name: "Goldfish", looks: "shiny orange scales, a round body and a big flowing tail", rx: 14, ry: 10, tail: "flow", colors: { body: "orange", fin: "yellow" } },
  { name: "Clownfish", looks: "bright orange with three white stripes, and black edges on its fins", rx: 15, ry: 9, stripes: 3, colors: { body: "orange", fin: "orange", stripe: "white" } },
  { name: "Angelfish", looks: "a tall flat body, long pointed fins on top and bottom, and stripes", rx: 11, ry: 12, shape: "tall", topFin: "long", stripes: 2, colors: { body: "yellow", fin: "yellow", stripe: "black" } },
  { name: "Shark", looks: "a long gray body, a tall pointed back fin, a big tail and a mouth full of teeth", rx: 22, ry: 7, shape: "torpedo", topFin: "tall", tail: "moon", teeth: 1, colors: { body: "gray", fin: "gray" } },
  { name: "Tuna", looks: "a fast pointed body, a crescent tail and little yellow fins", rx: 20, ry: 8, shape: "torpedo", tail: "moon", colors: { body: "blue", fin: "yellow" } },
  { name: "Swordfish", looks: "a long pointed sword on its nose, a tall back fin and a crescent tail", rx: 18, ry: 6.5, shape: "torpedo", topFin: "tall", tail: "moon", bill: 1, colors: { body: "blue", fin: "gray", bill: "gray" } },
  { name: "Catfish", looks: "long whiskers by its mouth, a wide flat head and smooth skin", rx: 18, ry: 7, whiskers: 1, colors: { body: "gray", fin: "brown", whisker: "black" } },
  { name: "Salmon", looks: "a silvery pink body with dark spots and a strong tail", rx: 18, ry: 7.5, shape: "torpedo", tail: "fork", spots: 4, colors: { body: "pink", fin: "gray", spot: "black" } },
  { name: "Betta Fish", looks: "huge flowing fins and a long beautiful tail", rx: 12, ry: 7, tail: "flow", topFin: "long", colors: { body: "blue", fin: "red" } },
  { name: "Trout", looks: "a rainbow stripe down its side and little spots", rx: 18, ry: 7, shape: "torpedo", tail: "fan", spots: 4, colors: { body: "green", fin: "green", spot: "pink" } }
];
FISH.forEach(function (sp) {
  sp.group = "Sea animals";
  ["swimming", "up", "diving"].forEach(function (pose, i) {
    var fig = fishFig(sp); if (pose === "up") fig.turn(28); if (pose === "diving") fig.turn(-30);
    sp.box = [12, 14, 88, 82]; sp.middle = true; animalPage(sp, pose, fig, "underwater", i);
  });
});
[{ name: "Whale", looks: "a huge long body, a wide tail with two flukes, small flippers and a blowhole on top", rx: 26, ry: 10, bellyPatch: 1, grooves: 1, fin: "small", colors: { body: "blue", belly: "lightblue" } },
 { name: "Dolphin", looks: "a smooth gray body, a curved back fin, a long snout and a friendly smile", rx: 20, ry: 7, dolphin: 1, fin: "small", bellyPatch: 1, colors: { body: "gray", belly: "white" } },
 { name: "Orca", looks: "black and white skin, a white patch by its eye and a very tall back fin", rx: 22, ry: 8.5, fin: "tall", bellyPatch: 1, eyePatch: 1, colors: { body: "black", belly: "white" } },
 { name: "Beluga Whale", looks: "smooth white skin, a round bumpy forehead and a smiling face", rx: 20, ry: 8, colors: { body: "white" } },
 { name: "Narwhal", looks: "a long spiral tusk pointing out from its head and spotted gray skin", rx: 20, ry: 7.5, tusk: 1, bellyPatch: 1, colors: { body: "gray", belly: "white" } }].forEach(function (sp) {
  sp.group = "Sea animals";
  ["swimming", "jumping", "spouting", "diving"].forEach(function (pose, i) {
    if (sp.dolphin && pose === "spouting") return;
    var fig = whaleFig(sp, pose), hab = pose === "swimming" || pose === "diving" ? "underwater" : "sea";
    if (pose === "jumping") fig.add("the splash", "the water splashing up where it jumped", bkSpiky(sp.rx * 1.2, sp.ry * 2.2, 2.5, 5, 7, 0, 3), "white");
    sp.box = pose === "jumping" ? [10, 10, 90, 66] : pose === "spouting" ? [10, 8, 90, 74] : [8, 14, 92, 84];
    sp.middle = pose !== "spouting";
    animalPage(sp, pose, fig, hab, i);
  });
});
// seals, octopus, crab and friends
function sealFig(s, pose) {
  var f = new Fig(), C = s.colors, body = C.body, a = s.rx, b = s.ry;
  var sh = [[-a, -b * 0.3], [-a * 0.6, -b], [a * 0.3, -b * 0.75], [a, -b * 0.1], [a * 1.05, b * 0.2], [a * 0.3, b * 0.85], [-a * 0.6, b * 0.8], [-a * 1.0, b * 0.3]];
  f.add("the back flippers", "the tail flippers at the back end, on the {B}", [[a * 0.95, 0], [a * 1.5, -b * 0.6], [a * 1.4, b * 0.1], [a * 1.6, b * 0.7], [a * 0.95, b * 0.4]], C.flipper || body);
  f.add("the body", "the long smooth body", bkSmooth(sh.concat([sh[0]]), 5), body);
  f.ell("the head", "the round head at the front, on the {F}", -a * 0.95, -b * 0.75, b * 0.75, b * 0.65, 0, C.head || body);
  f.ell("the muzzle", "the whiskery nose and mouth", -a * 0.95 - b * 0.65, -b * 0.6, b * 0.42, b * 0.3, 0, C.muzzle || body);
  f.ell("the nose", "at the tip of the muzzle", -a * 0.95 - b * 0.95, -b * 0.72, 1.3, 1, 0, "black");
  f.ell("the eye", "a big dark eye on the head", -a * 1.1, -b * 0.95, 1.6, 1.6, 0, "black");
  if (s.tusks) f.band("the tusks", "two long white tusks hanging down from the mouth", [[-a * 0.95 - b * 0.6, -b * 0.4], [-a * 0.95 - b * 0.65, b * 0.9]], 1.8, 0.8, "white");
  f.ell("the front flipper", "the flipper on the side of the body", -a * 0.35, b * 0.65, a * 0.28, b * 0.25, 40, C.flipper || body);
  if (pose === "playing") f.ell("the ball", "a striped ball balanced on its nose", -a * 0.95 - b * 1.0, -b * 1.75, b * 0.55, b * 0.55, 0, "red");
  if (pose === "sitting" || pose === "playing") f.turn(38);
  return f;
}
[{ name: "Seal", looks: "smooth spotted fur, big dark eyes, whiskers and flippers", rx: 18, ry: 7, colors: { body: "gray", muzzle: "white" } },
 { name: "Sea Lion", looks: "sleek brown fur, little ears, long front flippers and whiskers", rx: 18, ry: 7, colors: { body: "brown", muzzle: "orange" } },
 { name: "Walrus", looks: "two long white tusks, a bushy whiskery mustache and wrinkly skin", rx: 20, ry: 10, tusks: 1, colors: { body: "brown", muzzle: "orange" } }].forEach(function (sp) {
  sp.group = "Sea animals";
  ["resting", "sitting", "swimming", "playing"].forEach(function (pose, i) {
    if (pose === "playing" && sp.tusks) return;
    var fig = sealFig(sp, pose); sp.middle = pose === "swimming"; sp.box = pose === "swimming" ? [10, 16, 90, 82] : null;
    POSES.playing = { title: "Playing With a Ball", phrase: "balancing a ball on its nose" };
    animalPage(sp, pose, fig, pose === "swimming" ? "underwater" : "rock", i);
  });
});
function tentacle(cx, cy, dx, len, wave, w) { var pts = []; for (var i = 0; i <= 6; i++) { var t = i / 6; pts.push([cx + dx * t * len * 0.5 + Math.sin(t * Math.PI * 2 + wave) * 3 * t, cy + t * len]); } return bkBand(pts, w, w * 0.3, true); }
function octopusFig(pose) {
  var f = new Fig(), up = pose === "swimming", rest = pose === "resting";
  var nm = ["first", "second", "third", "fourth", "fifth", "sixth"];
  for (var i = 0; i < 6; i++) {
    var dx = -1 + i * 0.4, pts;
    if (rest) { var sgn = dx < 0 ? -1 : 1, ex = sgn * (8 + Math.abs(dx) * 16); pts = bkBand([[dx * 6, 4], [dx * 6 + ex * 0.5, 9], [ex, 8], [ex + sgn * 3, 4], [ex, 2]], 4, 1.5, true); }
    else pts = tentacle(dx * 6, 4, dx * (up ? 0.4 : 1.3), up ? 30 : 22, i, 4);
    f.add("the " + nm[i] + " arm", "a long wiggly arm with suckers, from the left: number " + (i + 1), pts, "purple");
  }
  f.add("the head", "the big round head on top", bkEll(0, -6, 12, 13, 0), "purple");
  f.ell("the left eye", "a big eye on the left of the head", -4.5, -2, 2.6, 2.6, 0, "white"); f.ell("the right eye", "a big eye on the right of the head", 4.5, -2, 2.6, 2.6, 0, "white");
  f.ell("the left pupil", "in the left eye", -4.5, -2, 1.2, 1.2, 0, "black"); f.ell("the right pupil", "in the right eye", 4.5, -2, 1.2, 1.2, 0, "black");
  f.ell("the first spot", "a spot on the top of the head", -3, -12, 2, 1.6, 0, "pink"); f.ell("the second spot", "another spot on the head", 4, -10, 1.6, 1.3, 0, "pink");
  if (pose === "waving") f.turn(-12);
  return f;
}
["swimming", "resting", "waving"].forEach(function (pose, i) { POSES.resting.phrase = "resting"; var sp = { name: "Octopus", group: "Sea animals", front: 1, middle: pose !== "resting", box: [16, 10, 84, 86], looks: "a big round head, two big eyes and eight long wiggly arms" }; animalPage(sp, pose, octopusFig(pose), "underwater", 0); });
function jellyFig(pose) {
  var f = new Fig();
  ["first", "second", "third", "fourth", "fifth"].forEach(function (n, i) { f.add("the " + n + " tentacle", "a long stringy tentacle hanging down, number " + (i + 1) + " from the left", tentacle(-8 + i * 4, 0, 0.1, 34, i * 1.3, 2), "pink"); });
  f.add("the bell", "the round see-through bell on top", bkArc(0, 0, 14, 14, 180, 360, 0, 28), "purple");
  f.add("the frilly edge", "the wavy frill along the bottom of the bell", bkBumpy(0, 0.5, 14, 2.5, 8, 0.3), "pink");
  if (pose === "up") f.turn(-25);
  return f;
}
["swimming", "up"].forEach(function (pose, i) { animalPage({ name: "Jellyfish", group: "Sea animals", front: 1, middle: true, box: [20, 8, 80, 88], looks: "a round bell on top, a frilly edge and long stringy tentacles" }, pose, jellyFig(pose), "underwater", 0); });
function crabFig(pose, lobster) {
  var f = new Fig(), up = pose === "waving", c = "red";
  [-1, 1].forEach(function (k) {
    var side = k < 0 ? "left" : "right";
    for (var i = 0; i < 3; i++) f.band("the " + side + " leg " + (i + 1), "a pointy leg on the " + side + " side", [[k * 8, -4 + i * 2.5], [k * 16, -6 + i * 3], [k * 19, 1]], 1.8, 1, c);
    var arm = up ? [[k * 9, -8], [k * 15, -16], [k * 15, -24]] : [[k * 9, -8], [k * 16, -12], [k * 20, -14]];
    f.band("the " + side + " arm", "the arm holding the " + side + " claw", arm, 2.4, 2, c);
    var e = arm[2]; f.add("the " + side + " claw", "a big pincher claw on the " + side, [[e[0] - 4, e[1] + 2], [e[0] - 4, e[1] - 4], [e[0] - 1, e[1] - 8], [e[0] + 0.5, e[1] - 3], [e[0] + 2.5, e[1] - 7], [e[0] + 4, e[1] - 2], [e[0] + 3, e[1] + 3]], "orange");
  });
  if (lobster) f.add("the tail", "the long tail with a fan at the end, at the bottom", [[-5, 2], [5, 2], [4, 14], [8, 20], [-8, 20], [-4, 14]], c);
  [-1, 1].forEach(function (k) { var side = k < 0 ? "left" : "right"; f.band("the " + side + " eye stalk", "holding up the " + side + " eye", [[k * 3, -10], [k * 4, -15]], 1.2, 1.2, c); f.ell("the " + side + " eye", "on top of the " + side + " eye stalk", k * 4, -16, 1.6, 1.6, 0, "black"); });
  f.ell("the shell", "the wide round shell in the middle", 0, -6, lobster ? 7 : 11, lobster ? 9 : 7, 0, c);
  f.add("the smile", "a happy smile on the shell", bkArc(0, -5, 3, 1.6, 0, 180), "black");
  return f;
}
["walking", "waving"].forEach(function (pose) { animalPage({ name: "Crab", group: "Sea animals", front: 1, box: [10, 20, 90, 88], looks: "a wide round shell, two big pincher claws, eyes on stalks and six pointy legs" }, pose, crabFig(pose), "beach", 0); });
["walking", "waving"].forEach(function (pose) { animalPage({ name: "Lobster", group: "Sea animals", front: 1, box: [14, 12, 86, 88], looks: "two huge claws, eyes on stalks, pointy legs and a long tail with a fan" }, pose, crabFig(pose, true), "underwater", 0); });
function starFig(pose) {
  var f = new Fig(), pts = bkSmooth(bkSpiky(0, 0, 7, 18, 5, pose === "resting" ? 0 : 18).concat([bkSpiky(0, 0, 7, 18, 5, pose === "resting" ? 0 : 18)[0]]), 3);
  f.add("the starfish", "the starfish with five arms", pts, "orange");
  f.ell("the middle", "the round middle of the starfish", 0, 0, 4, 4, 0, "yellow");
  ["first", "second", "third", "fourth", "fifth"].forEach(function (n, i) { var a = (i * 72 + (pose === "resting" ? 0 : 18) - 90) * Math.PI / 180; f.ell("the " + n + " arm's spot", "a dot on arm number " + (i + 1), Math.cos(a) * 10, Math.sin(a) * 10, 1.6, 1.6, 0, "pink"); });
  return f;
}
animalPage({ name: "Starfish", group: "Sea animals", front: 1, box: [20, 40, 80, 88], looks: "five arms like a star, a round middle and little dots" }, "resting", starFig("resting"), "beach", 0);
animalPage({ name: "Starfish", group: "Sea animals", front: 1, middle: true, box: [20, 20, 80, 80], looks: "five arms like a star, a round middle and little dots" }, "swimming", starFig("swimming"), "underwater", 0);
function seahorseFig(pose) {
  var f = new Fig(), curl = pose === "resting";
  var tailPts = curl ? [[2, 8], [4, 18], [0, 24], [-4, 22], [-3, 18], [0, 18]] : [[2, 8], [4, 18], [2, 26], [-2, 28], [-4, 25], [-1, 24]];
  if (curl) f.band("the seaweed", "the seaweed it holds with its tail", [[-2, 34], [0, 20], [-3, 8], [1, -8]], 3, 2, "green");
  f.band("the tail", curl ? "the curly tail wrapped around the seaweed" : "the curly tail at the bottom", tailPts, 6, 1.6, "yellow");
  f.add("the body", "the round belly in the middle", bkSmooth([[-4, -8], [2, -10], [6, -2], [5, 6], [2, 10], [-3, 6], [-5, -2], [-4, -8]], 4), "yellow");
  f.ell("the back fin", "a little see-through fin on its back", 6, 0, 2.5, 4, 0, "orange");
  f.add("the head", "the head on top, bent forward", bkSmooth([[-4, -8], [-3, -15], [2, -16], [4, -12], [2, -8], [-4, -8]], 3), "yellow");
  f.band("the snout", "the long tube snout pointing {F}", [[-2, -13], [-10, -12]], 3, 2.4, "yellow");
  f.add("the crown", "the little bumps on top of the head", [[-1, -15], [0, -19], [1.5, -16], [3, -19], [3.5, -14]], "orange");
  f.ell("the eye", "on the side of the head", -0.5, -13, 1.2, 1.2, 0, "black");
  return f;
}
["swimming", "resting"].forEach(function (pose, i) { POSES.resting.phrase = "resting"; animalPage({ name: "Seahorse", group: "Sea animals", middle: true, box: [24, 8, 76, 88], looks: "a horse-shaped head, a long tube snout, a round belly and a curly tail" }, pose, seahorseFig(pose), "underwater", i); });
function seaTurtleFig(pose) {
  var f = new Fig();
  f.ell("the back flipper", "the small flipper at the back", 14, 6, 5, 2.5, 30, "green");
  f.ell("the far front flipper", "the flipper behind the shell", -4, -8, 10, 3, -30, "green");
  f.ell("the head", "the head poking out at the front, on the {F}", -22, -1, 5.5, 4, 0, "green");
  f.ell("the eye", "on the head", -24, -2, 1, 1, 0, "black");
  f.ell("the shell", "the big round shell", 0, 0, 18, 10, 0, "brown");
  [[-8, -3], [0, -5], [8, -3], [-4, 3], [5, 3]].forEach(function (q, i) { f.add(["the first shell plate", "the second shell plate", "the third shell plate", "the fourth shell plate", "the fifth shell plate"][i], "a plate on the shell", bkSpiky(q[0], q[1], 3, 3.6, 3, 0), "orange"); });
  f.ell("the front flipper", "the big flipper at the front, like a wing", -8, 8, 11, 3, pose === "up" ? 25 : 35, "green");
  if (pose === "up") f.turn(25);
  return f;
}
["swimming", "up"].forEach(function (pose, i) { animalPage({ name: "Sea Turtle", group: "Sea animals", middle: true, box: [10, 18, 90, 82], looks: "a big shell with plates, flippers like wings and a round head" }, pose, seaTurtleFig(pose), "underwater", i); });
function rayFig(pose) {
  var f = new Fig();
  f.band("the tail", "the long thin tail at the back", [[0, 10], [2, 22], [0, 34]], 2, 0.6, "gray");
  f.add("the body", "the wide flat body shaped like a kite", bkSmooth([[0, -14], [12, -6], [24, 2], [12, 6], [0, 12], [-12, 6], [-24, 2], [-12, -6], [0, -14]], 4), "gray");
  f.ell("the left eye", "on the top left", -4, -6, 1.4, 1.4, 0, "black"); f.ell("the right eye", "on the top right", 4, -6, 1.4, 1.4, 0, "black");
  [[-10, 0], [10, 0], [0, 2]].forEach(function (q, i) { f.ell(["the left spot", "the right spot", "the middle spot"][i], "a spot on its back", q[0], q[1], 2, 2, 0, "white"); });
  f.turn(pose === "resting" ? 90 : 60);
  return f;
}
["swimming", "resting"].forEach(function (pose, i) { animalPage({ name: "Stingray", group: "Sea animals", front: 1, middle: true, box: [8, 18, 92, 84], looks: "a wide flat body like a kite, spots and a long thin tail" }, pose, rayFig(pose), "underwater", 0); });
function pufferFig(pose) {
  var f = new Fig(), p = pose === "puffed";
  f.add("the tail fin", "the little tail at the back, on the {B}", [[p ? 13 : 12, 0], [p ? 20 : 19, -5], [p ? 20 : 19, 5]], "yellow");
  f.add("the body", p ? "the big round spiky body" : "the round body", p ? bkSpiky(0, 0, 13, 16, 18, 0) : bkEll(0, 0, 13, 9), "yellow");
  if (p) f.ell("the belly", "the light belly", 0, 5, 8, 5, 0, "white");
  f.ell("the eye", "a big round eye at the front, on the {F}", -7, -3, 2.6, 2.6, 0, "white"); f.ell("the pupil", "in the eye", -7.6, -3, 1.2, 1.2, 0, "black");
  f.ell("the mouth", "a little round mouth at the front", p ? -13 : -12.5, 2, 1.4, 1.2, 0, "pink");
  f.ell("the side fin", "a tiny fin on its side", 1, 2, 2.6, 1.6, 30, "orange");
  return f;
}
["swimming", "puffed"].forEach(function (pose, i) { animalPage({ name: "Pufferfish", group: "Sea animals", middle: true, box: [20, 18, 80, 78], looks: "a round body, big eyes, a tiny mouth and spikes that pop out when it puffs up" }, pose, pufferFig(pose), "underwater", i); });
function eelFig(pose) {
  var f = new Fig(), pts = []; for (var i = 0; i <= 8; i++) pts.push([-30 + i * 7.5, Math.sin(i * 1.1 + (pose === "up" ? 1 : 0)) * 6]);
  f.add("the fin", "the long fin all along its back", bkBand(pts.map(function (q) { return [q[0], q[1] - 3]; }), 2.5, 1), "orange");
  f.add("the body", "the long wiggly body like a snake", bkBand(pts, 7, 2, true), "green");
  f.ell("the head", "at the front end, on the {F}", -31, 0, 5, 4.2, 0, "green");
  f.ell("the eye", "on the head", -32, -1.6, 1.2, 1.2, 0, "yellow");
  f.add("the mouth", "the open mouth at the front", [[-36, 0.5], [-31, 1.5], [-36, 2.5]], "pink");
  if (pose === "up") f.turn(30);
  return f;
}
["swimming", "up"].forEach(function (pose, i) { animalPage({ name: "Eel", group: "Sea animals", middle: true, box: [8, 20, 92, 82], looks: "a long wiggly body like a snake, a fin all along its back and an open mouth" }, pose, eelFig(pose), "underwater", i); });
// sea otters float on their backs
(function () {
  POSES.floating = { title: "Floating on Its Back", phrase: "floating on its back, holding a shell" };
  var sp = { name: "Sea Otter", group: "Sea animals", front: 1, looks: "thick brown fur, a light face, little round ears and paws holding a shell", bodyW: 18, bodyH: 22, headR: 8, legL: 6, legW: 4, armL: 10, armW: 3.4, ears: "small", tail: "", face: 1, food: ["the shell", "pink"], colors: { body: "brown", face: "white" } };
  ["eating", "standing"].forEach(function (pose) { var fig = uprightFig(sp, pose); if (pose === "eating") fig.turn(-70); sp.middle = pose === "eating"; sp.box = pose === "eating" ? [10, 40, 90, 80] : null; animalPage(sp, pose === "eating" ? "floating" : pose, fig, pose === "eating" ? "sea" : "rock", 0); });
})();

// ---- Bugs ---------------------------------------------------------------------------------------------------------
function butterflyFig(s, pose) {
  var f = new Fig(), C = s.colors, side = pose === "closed";
  if (side) {
    f.add("the far wing", "the back wing, folded up", bkEll(4, -14, 10, 14, 20), C.wing2 || C.wing);
    f.add("the near wing", "the front wing, folded up over the back", bkEll(-1, -16, 12, 16, -10), C.wing);
    f.ell("the wing spot", "a round spot on the near wing", -1, -18, 3.4, 3.4, 0, C.spot || "white");
    f.ell("the body", "the long thin body under the wings", 0, 0, 12, 2.4, 0, C.body || "black");
    f.ell("the head", "the round head at the front, on the {F}", -13, -0.5, 2.6, 2.6, 0, C.body || "black");
    f.band("the feeler", "a long curly feeler on the head", [[-13, -2], [-17, -10], [-19, -12]], 0.8, 0.8, C.body || "black");
    return f;
  }
  [["the top left wing", "the big wing on the upper left", -13, -8, 14, 11, -20], ["the top right wing", "the big wing on the upper right", 13, -8, 14, 11, 20],
   ["the bottom left wing", "the smaller wing on the lower left", -10, 9, 10, 8, 25], ["the bottom right wing", "the smaller wing on the lower right", 10, 9, 10, 8, -25]].forEach(function (w, i) { f.add(w[0], w[1], s.moth ? bkBumpy(w[2], w[3], w[4], w[5], 5, 0.06, w[6]) : bkEll(w[2], w[3], w[4], w[5], w[6]), i < 2 ? C.wing : C.wing2 || C.wing); });
  [["the left spot", -14, -9], ["the right spot", 14, -9], ["the low left spot", -10, 9], ["the low right spot", 10, 9]].forEach(function (q, i) { f.ell(q[0], "a round spot on the " + (i % 2 ? "right" : "left") + " wing", q[1], q[2], i < 2 ? 4 : 3, i < 2 ? 4 : 3, 0, C.spot || "white"); });
  f.ell("the body", "the long thin body down the middle", 0, 1, 2.4, 13, 0, C.body || "black");
  f.ell("the head", "the round head on top of the body", 0, -13, 3, 3, 0, C.body || "black");
  f.band("the left feeler", "going up and left from the head", [[-1, -15], [-5, -22], [-7, -24]], 0.8, 0.8, C.body || "black");
  f.band("the right feeler", "going up and right from the head", [[1, -15], [5, -22], [7, -24]], 0.8, 0.8, C.body || "black");
  if (pose === "flying") f.turn(-20);
  return f;
}
[{ name: "Butterfly", hab: "garden", looks: "four big wings with round spots, a long thin body and two feelers", colors: { wing: "orange", wing2: "yellow", spot: "black" } },
 { name: "Monarch Butterfly", hab: "meadow", looks: "bright orange wings with black lines, white dots and two feelers", colors: { wing: "orange", wing2: "orange", spot: "white" } },
 { name: "Moth", hab: "night", moth: 1, looks: "wide soft fuzzy wings, big eye spots and feathery feelers", colors: { wing: "brown", wing2: "gray", spot: "yellow", body: "brown" } }].forEach(function (sp) {
  sp.group = "Bugs and crawly things"; sp.front = true;
  ["wings", "closed", "flying"].forEach(function (pose, i) { sp.middle = true; sp.box = pose === "closed" ? [20, 16, 80, 72] : [12, 10, 88, 72]; animalPage(sp, pose, butterflyFig(sp, pose), sp.hab, 0); });
});
function bugTop(kind, pose) {
  var f = new Fig(), red = kind === "ladybug", open = pose === "flying";
  for (var i = 0; i < 3; i++) [-1, 1].forEach(function (k) { f.band("the " + (k < 0 ? "left" : "right") + " leg " + (i + 1), "a thin leg on the " + (k < 0 ? "left" : "right") + " side", [[k * 6, -4 + i * 5], [k * 12, -6 + i * 6], [k * 14, -2 + i * 7]], 1, 0.8, "black"); });
  if (open) { f.add("the left flying wing", "a see-through wing spread out on the left", bkEll(-12, 0, 9, 4, -30), "lightblue"); f.add("the right flying wing", "a see-through wing spread out on the right", bkEll(12, 0, 9, 4, 30), "lightblue"); }
  f.ell("the head", "the head at the top", 0, -11, 5, 4, 0, "black");
  f.band("the left feeler", "a short feeler on the left of the head", [[-2, -14], [-5, -19]], 0.8, 0.8, "black"); f.band("the right feeler", "a short feeler on the right of the head", [[2, -14], [5, -19]], 0.8, 0.8, "black");
  if (open) { f.add("the left shell", "the left half of the shell, lifted up", bkArc(-4, -6, 9, 13, 90, 270, -25), red ? "red" : "green"); f.add("the right shell", "the right half of the shell, lifted up", bkArc(4, -6, 9, 13, -90, 90, 25), red ? "red" : "green"); }
  else { f.add("the left shell", "the left half of the round shell", bkArc(0, 1, 11, 13, 90, 270), red ? "red" : "green"); f.add("the right shell", "the right half of the round shell", bkArc(0, 1, 11, 13, -90, 90), red ? "red" : "green"); }
  if (red && !open) [[-5, -4], [-6, 6], [5, -4], [6, 6], [-2, 11], [2, 11]].forEach(function (q, i) { f.ell(["the first spot", "the second spot", "the third spot", "the fourth spot", "the fifth spot", "the sixth spot"][i], "a black spot on the shell", q[0], q[1], 2.2, 2.2, 0, "black"); });
  if (!red) f.ell("the shiny spot", "a shiny spot on the shell", -4, -3, 2.4, 3.6, 0, "white");
  if (pose === "walking") f.turn(-30);
  return f;
}
["resting", "flying", "walking"].forEach(function (pose) { animalPage({ name: "Ladybug", group: "Bugs and crawly things", front: 1, middle: true, box: [18, 14, 82, 74], looks: "a round red shell with black spots, a black head, six legs and short feelers" }, pose, bugTop("ladybug", pose), "leaf", 0); });
["resting", "flying"].forEach(function (pose) { animalPage({ name: "Beetle", group: "Bugs and crawly things", front: 1, middle: true, box: [18, 14, 82, 74], looks: "a shiny green shell, six legs and short feelers" }, pose, bugTop("beetle", pose), "leaf", 0); });
function beeFig(pose) {
  var f = new Fig();
  f.add("the far wing", "a see-through wing on its back", bkEll(4, -12, 6, 9, 25), "lightblue");
  f.ell("the stinger", "the pointy stinger at the back end", 15, 1, 3, 1, 0, "black");
  f.ell("the body", "the round fuzzy striped body", 2, 0, 13, 9, 0, "yellow");
  [-3, 3, 9].forEach(function (x, i) { f.band(["the first stripe", "the second stripe", "the third stripe"][i], "a black stripe around the body", [[x, -8.5 + Math.abs(x) * 0.2], [x, 8.5 - Math.abs(x) * 0.2]], 3, 3, "black"); });
  f.ell("the head", "the round head at the front, on the {F}", -13, -1, 5.5, 5.5, 0, "black");
  f.ell("the eye", "a big eye on the head", -15, -2, 1.8, 1.8, 0, "white");
  f.band("the feeler", "a feeler on top of the head", [[-14, -6], [-17, -12]], 0.9, 0.9, "black");
  f.add("the near wing", "a see-through wing on its back", bkEll(-1, -13, 6, 10, -15), "lightblue");
  [[-4, 8], [1, 9], [6, 8]].forEach(function (q, i) { f.band(["the front leg", "the middle leg", "the back leg"][i], "a little leg underneath", [q, [q[0] - 1, q[1] + 4]], 1, 0.8, "black"); });
  if (pose === "flying") f.turn(15);
  return f;
}
["flying", "resting"].forEach(function (pose, i) { animalPage({ name: "Bumblebee", group: "Bugs and crawly things", middle: true, box: [18, 16, 82, 70], looks: "a fuzzy body with yellow and black stripes, see-through wings and a stinger" }, pose, beeFig(pose), "garden", i); });
function antFig(pose) {
  var f = new Fig();
  if (pose === "carrying") f.add("the leaf", "the big leaf it carries over its head", bkEll(-6, -20, 12, 5, -15), "green");
  for (var i = 0; i < 3; i++) f.band(["the front leg", "the middle leg", "the back leg"][i], "a thin bent leg underneath", [[-4 + i * 5, 2], [-7 + i * 6, 6], [-10 + i * 8, 10]], 1, 0.8, "black");
  f.ell("the back end", "the big round back end, on the {B}", 12, 0, 7, 5.5, -10, "red");
  f.ell("the middle", "the small middle part", 2, 0, 4, 3, 0, "red");
  f.ell("the head", "the round head at the front, on the {F}", -7, -2, 4.5, 4, 0, "red");
  f.ell("the eye", "on the head", -9, -3, 1.2, 1.2, 0, "black");
  f.band("the feeler", "a bent feeler on the head", [[-8, -5], [-12, -10], [-15, -9]], 0.8, 0.8, "black");
  if (pose === "carrying") f.band("the arm", "holding up the leaf", [[-6, 0], [-9, -8], [-7, -15]], 1, 0.8, "black");
  return f;
}
["walking", "carrying"].forEach(function (pose, i) { animalPage({ name: "Ant", group: "Bugs and crawly things", box: [14, 20, 86, 86], looks: "three round body parts, six thin legs and two bent feelers" }, pose, antFig(pose), "meadow", i); });
function dragonflyFig(pose) {
  var f = new Fig();
  [["the top left wing", -12, -6, -10], ["the top right wing", 12, -6, 10], ["the bottom left wing", -11, 2, 12], ["the bottom right wing", 11, 2, -12]].forEach(function (w, i) { f.add(w[0], "a long see-through wing", bkEll(w[1], w[2], 12, 3.2, w[3]), i < 2 ? "lightblue" : "lightgreen"); });
  f.band("the tail", "the very long thin tail", [[0, 0], [0, 16], [0, 30]], 2.6, 1.6, "blue");
  f.ell("the body", "the body where the wings join", 0, -2, 3, 6, 0, "blue");
  f.ell("the head", "the head at the top", 0, -10, 3.4, 3, 0, "blue");
  f.ell("the left eye", "a big eye on the left", -2.5, -11, 2, 2, 0, "green"); f.ell("the right eye", "a big eye on the right", 2.5, -11, 2, 2, 0, "green");
  if (pose === "flying") f.turn(-70);
  return f;
}
["resting", "flying"].forEach(function (pose) { animalPage({ name: "Dragonfly", group: "Bugs and crawly things", front: 1, middle: true, box: [14, 10, 86, 80], looks: "four long see-through wings, big round eyes and a very long thin tail" }, pose, dragonflyFig(pose), "pond", 0); });
function hopperFig(pose, cricket) {
  var f = new Fig(), jump = pose === "jumping";
  f.band("the big back leg", "the long strong back leg for jumping", jump ? [[8, 0], [18, -4], [28, 4]] : [[8, 0], [16, -9], [20, 4]], 3, 1.4, cricket ? "brown" : "green");
  f.add("the wing", "the long wing along its back", bkEll(6, -3, 13, 3, -3), cricket ? "black" : "lightgreen");
  f.ell("the body", "the long body", 4, 0, 15, 4.5, 0, cricket ? "brown" : "green");
  f.ell("the head", "the head at the front, on the {F}", -12, -1, 4.5, 5, 0, cricket ? "brown" : "green");
  f.ell("the eye", "a big eye on the head", -13, -2.5, 1.6, 1.6, 0, "black");
  f.band("the feeler", "a very long feeler on the head", [[-13, -5], [-18, -16], [-14, -24]], 0.7, 0.6, cricket ? "brown" : "green");
  f.band("the front leg", "a short front leg", [[-8, 3], [-10, 7], [-12, 10]], 1.1, 0.9, cricket ? "brown" : "green");
  f.band("the middle leg", "a short middle leg", [[-2, 3], [-3, 7], [-5, 10]], 1.1, 0.9, cricket ? "brown" : "green");
  if (jump) f.turn(20);
  return f;
}
["resting", "jumping"].forEach(function (pose, i) { animalPage({ name: "Grasshopper", group: "Bugs and crawly things", box: [10, 16, 90, 86], middle: pose === "jumping", looks: "long strong back legs for jumping, a long body, big eyes and long feelers" }, pose, hopperFig(pose), "meadow", i); });
["resting", "jumping"].forEach(function (pose, i) { animalPage({ name: "Cricket", group: "Bugs and crawly things", box: [10, 16, 90, 86], middle: pose === "jumping", looks: "dark wings, long back legs and very long feelers" }, pose, hopperFig(pose, true), "night", i); });
function caterpillarFig(pose) {
  var f = new Fig(), n = 6, pts = [];
  for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 1.6; pts.push(pose === "curled" ? [Math.cos(a) * 12, Math.sin(a) * 12] : [i * 7, pose === "climbing" ? 0 : -Math.abs(Math.sin(i * 0.9)) * 4]); }
  pts.reverse().forEach(function (q, i) { f.ell(["the last bump", "the fifth bump", "the fourth bump", "the third bump", "the second bump", "the first bump"][i], "a round part of its body", q[0], q[1], 4.5, 4.5, 0, i % 2 ? "green" : "lightgreen"); });
  var h = pose === "curled" ? [12, 0] : [-6, -3];
  f.ell("the head", "the round head at the front, on the {F}", h[0], h[1], 5.5, 5.5, 0, "green");
  f.ell("the eye", "a big eye on the head", h[0] - 1.6, h[1] - 1, 1.5, 1.5, 0, "black");
  f.add("the smile", "a happy smile on its face", bkArc(h[0] - 1, h[1] + 2, 2, 1.2, 0, 180), "red");
  f.band("the feeler", "a little feeler on top of the head", [[h[0], h[1] - 5], [h[0] - 2, h[1] - 9]], 0.8, 0.8, "black");
  if (pose === "climbing") f.turn(75);
  return f;
}
["walking", "curled", "climbing"].forEach(function (pose, i) { animalPage({ name: "Caterpillar", group: "Bugs and crawly things", box: [14, 12, 86, 66], middle: true, looks: "a long body of round green bumps, a round head with a smile and little feelers" }, pose, caterpillarFig(pose), pose === "climbing" ? "garden" : "leaf", i); });
function snailFig(pose) {
  var f = new Fig();
  f.band("the body", "the long soft body under the shell", [[14, 0], [0, -1], [-14, -2], [-18, -7]], 5, 5, "yellow", true);
  f.band("the top feeler", "a feeler with an eye on the end", [[-17, -8], [-20, -16]], 1.2, 1.2, "yellow"); f.ell("the top eye", "on the end of the top feeler", -20.5, -17, 1.4, 1.4, 0, "black");
  f.band("the low feeler", "a shorter feeler on the head", [[-18, -7], [-23, -11]], 1.1, 1.1, "yellow");
  f.add("the shell", "the big round curly shell on its back", bkEll(2, -11, 11, 10, 0), "orange");
  f.add("the shell's middle ring", "the next curl inside the shell", bkEll(3, -11, 7, 6.5, 0), "brown");
  f.ell("the shell's center", "the very middle of the shell's curl", 4, -11, 3, 3, 0, "yellow");
  if (pose === "climbing") f.turn(60);
  return f;
}
["walking", "climbing"].forEach(function (pose, i) { animalPage({ name: "Garden Snail", group: "Bugs and crawly things", box: [14, 14, 86, 84], middle: pose === "climbing", looks: "a curly round shell, a soft body and feelers with eyes on the ends" }, pose, snailFig(pose), pose === "climbing" ? "garden" : "leaf", i); });
function spiderFig(pose) {
  var f = new Fig();
  if (pose === "web") { f.add("the web", "the big round web behind the spider", bkSpiky(0, 0, 26, 30, 8, 0), "white"); f.add("the middle of the web", "the inner part of the web", bkSpiky(0, 0, 13, 16, 8, 0), "lightblue"); }
  if (pose === "dangling") f.band("the silk thread", "the thread it hangs from, going up to the top", [[0, -8], [0, -60]], 0.8, 0.8, "white");
  for (var i = 0; i < 4; i++) [-1, 1].forEach(function (k) { f.band("the " + (k < 0 ? "left" : "right") + " leg " + (i + 1), "a long bent leg on the " + (k < 0 ? "left" : "right"), [[k * 4, -3 + i * 2.5], [k * 13, -10 + i * 5], [k * 18, -4 + i * 7]], 1.4, 1, "black"); });
  f.ell("the body", "the big round back part", 0, 6, 7, 8, 0, "black");
  f.ell("the head", "the smaller front part", 0, -4, 5, 4.5, 0, "black");
  f.ell("the left eye", "a shiny eye", -2, -5, 1.4, 1.4, 0, "white"); f.ell("the right eye", "a shiny eye", 2, -5, 1.4, 1.4, 0, "white");
  f.add("the pattern", "the pattern on its back", bkStar(0, 6, 4, 4), "red");
  return f;
}
animalPage({ name: "Spider", group: "Bugs and crawly things", front: 1, middle: true, box: [10, 10, 90, 86], looks: "eight long legs, a round body, shiny eyes and a pattern on its back" }, "web", spiderFig("web"), "garden", 0);
animalPage({ name: "Spider", group: "Bugs and crawly things", front: 1, box: [22, 0, 78, 70], looks: "eight long legs, a round body, shiny eyes and a pattern on its back" }, "dangling", spiderFig("dangling"), "forest", 0);
function fireflyFig() {
  var f = new Fig();
  f.add("the glow", "the bright glow around its tail", bkSpiky(12, 2, 6, 10, 9, 0), "yellow");
  f.add("the wing", "a wing on its back", bkEll(0, -6, 9, 4, -15), "lightblue");
  f.ell("the tail light", "the glowing tail at the back", 10, 1, 5, 4, 0, "yellow");
  f.ell("the body", "the long body", 0, 0, 9, 4, 0, "black");
  f.ell("the head", "the head at the front, on the {F}", -10, -1, 3.6, 3.6, 0, "red");
  f.band("the feeler", "a feeler on the head", [[-11, -4], [-15, -9]], 0.8, 0.8, "black");
  return f;
}
animalPage({ name: "Firefly", group: "Bugs and crawly things", middle: true, box: [20, 20, 80, 70], looks: "a long body, see-through wings, a red head and a tail that glows" }, "glowing", fireflyFig(), "night", 0);
function wormFig(pose) {
  var f = new Fig(), pts = []; for (var i = 0; i <= 8; i++) pts.push([-24 + i * 6, pose === "curled" ? Math.sin(i * 1.4) * 6 : -Math.max(0, Math.sin(i * 0.8)) * 6]);
  f.band("the body", "the long soft wiggly body", pts, 5, 4.4, "pink", true);
  f.band("the band", "the wide band around the middle", [pts[4], pts[5]], 6, 6, "red");
  f.ell("the head", "the round head at the end, on the {F}", -25, pts[0][1], 3.4, 3.4, 0, "pink");
  f.ell("the eye", "a happy eye", -26, pts[0][1] - 1, 1, 1, 0, "black");
  return f;
}
["walking", "curled"].forEach(function (pose, i) { animalPage({ name: "Worm", group: "Bugs and crawly things", box: [12, 30, 88, 84], looks: "a long soft wiggly body with a band around the middle" }, pose, wormFig(pose), "meadow", i); });
function mantisFig() {
  var f = new Fig();
  f.band("the back leg", "a long thin back leg", [[10, 0], [16, -6], [20, 8]], 1.4, 1, "green");
  f.band("the middle leg", "a long thin middle leg", [[2, 0], [4, -4], [2, 8]], 1.4, 1, "green");
  f.ell("the wings", "the long wings along its back", 10, -1, 12, 3, 0, "lightgreen");
  f.band("the neck", "the long neck holding up the head", [[-2, -1], [-8, -10], [-10, -16]], 3, 2.4, "green");
  f.add("the head", "the triangle head at the top, on the {F}", [[-14, -19], [-6, -19], [-10, -13]], "green");
  f.ell("the eye", "a big eye on the head", -12.6, -18, 1.4, 1.4, 0, "black");
  f.band("the folded arms", "the arms folded in front like it is praying", [[-8, -10], [-14, -6], [-12, -12]], 2.4, 1.6, "green");
  return f;
}
animalPage({ name: "Praying Mantis", group: "Bugs and crawly things", box: [16, 10, 84, 84], looks: "a triangle head, big eyes, a long neck and arms folded like it is praying" }, "standing", mantisFig(), "garden", 0);
function scorpionFig() {
  var f = new Fig();
  for (var i = 0; i < 4; i++) [-1, 1].forEach(function (k) { f.band("the " + (k < 0 ? "left" : "right") + " leg " + (i + 1), "a leg on the " + (k < 0 ? "left" : "right"), [[k * 4, -2 + i * 3], [k * 11, -1 + i * 4], [k * 13, 3 + i * 4]], 1.3, 1, "brown"); });
  [-1, 1].forEach(function (k) { var side = k < 0 ? "left" : "right"; f.band("the " + side + " arm", "holding the " + side + " pincher", [[k * 4, -6], [k * 9, -12], [k * 10, -18]], 2, 1.8, "brown"); f.add("the " + side + " pincher", "a pincher on the " + side, [[k * 7, -18], [k * 7, -24], [k * 10, -27], [k * 11, -22], [k * 13, -25], [k * 13, -18]], "orange"); });
  f.ell("the body", "the long body in the middle", 0, 2, 5.5, 10, 0, "brown");
  f.band("the tail", "the tail curling up over its back with a stinger", [[0, 11], [0, 22], [-6, 26], [-7, 18]], 3, 2, "brown");
  f.add("the stinger", "the sharp stinger at the end of the tail", [[-8, 18], [-5, 12], [-6, 18]], "black");
  return f;
}
animalPage({ name: "Scorpion", group: "Bugs and crawly things", front: 1, box: [20, 12, 80, 88], looks: "two big pinchers, eight legs and a curled tail with a stinger" }, "standing", scorpionFig(), "desert", 0);

// ---- Reptiles and frogs ------------------------------------------------------------------------------------------------
function snakeFig(s, pose) {
  var f = new Fig(), C = s.colors, pts = [];
  if (pose === "coiled") { for (var i = 0; i <= 26; i++) { var a = i / 26 * Math.PI * 4.2, r = 16 - i * 0.45; pts.push([Math.cos(a) * r * 1.3, Math.sin(a) * r * 0.55]); } pts.push([pts[26][0] - 2, pts[26][1] - 12]); }
  else if (pose === "raised") { for (var j = 0; j <= 8; j++) pts.push([30 - j * 6, Math.sin(j) * 3]); pts.push([-20, -8], [-16, -18], [-22, -26]); }
  else for (var k = 0; k <= 10; k++) pts.push([30 - k * 6, Math.sin(k * 0.9) * 7]);
  f.add("the body", "the long body " + (pose === "coiled" ? "coiled round and round" : pose === "raised" ? "with the front lifted up high" : "wiggling in S shapes"), bkBand(pts.slice().reverse(), 3, s.w || 6, false), C.body);
  var sm = bkSmooth(pts.slice().reverse(), 5);
  if (s.bands) [0.2, 0.4, 0.6, 0.8].forEach(function (t, i) { var n = Math.round(t * (sm.length - 1)); f.band(["the first band", "the second band", "the third band", "the fourth band"][i], "a band of color around the body", [sm[n - 1], sm[n + 1]], (s.w || 6) * (0.4 + t * 0.6) + 0.4, (s.w || 6) * (0.4 + t * 0.6) + 0.4, C.band); });
  var hd = pts[pts.length - 1], pv = pts[pts.length - 2], ang = Math.atan2(hd[1] - pv[1], hd[0] - pv[0]) * 180 / Math.PI;
  if (s.hood && pose === "raised") f.add("the hood", "the wide hood spread out around the head", bkEll(hd[0] + 1, hd[1] + 4, 6, 7, 0), C.hood || C.body);
  f.add("the head", "the head at the front end", bkEll(hd[0], hd[1], 4.4, 3.2, ang), C.head || C.body);
  var ec = [hd[0] + Math.cos((ang - 60) * Math.PI / 180) * 1.8, hd[1] + Math.sin((ang - 60) * Math.PI / 180) * 1.8];
  f.ell("the eye", "on the head", ec[0], ec[1], 1, 1, 0, "black");
  var t0 = [hd[0] + Math.cos(ang * Math.PI / 180) * 4, hd[1] + Math.sin(ang * Math.PI / 180) * 4];
  f.add("the tongue", "the forked tongue flicking out", [t0, [t0[0] + Math.cos((ang - 12) * Math.PI / 180) * 5, t0[1] + Math.sin((ang - 12) * Math.PI / 180) * 5], [t0[0] + Math.cos(ang * Math.PI / 180) * 3.5, t0[1] + Math.sin(ang * Math.PI / 180) * 3.5], [t0[0] + Math.cos((ang + 12) * Math.PI / 180) * 5, t0[1] + Math.sin((ang + 12) * Math.PI / 180) * 5]], "red");
  return f;
}
[{ name: "Snake", hab: "desert", looks: "a long body with stripes, a forked tongue and no legs at all", bands: 1, colors: { body: "green", band: "yellow" } },
 { name: "Rattlesnake", hab: "desert", looks: "a long body with diamond patterns, a rattle on its tail and a forked tongue", bands: 1, colors: { body: "brown", band: "yellow" } },
 { name: "Cobra", hab: "grassland", hood: 1, looks: "a wide hood behind its head, a long body and a forked tongue", colors: { body: "brown", hood: "yellow" } },
 { name: "Python", hab: "jungle", w: 8, bands: 1, looks: "a very thick long body covered in patches and a forked tongue", colors: { body: "yellow", band: "brown" } }].forEach(function (sp) {
  sp.group = "Reptiles and frogs";
  ["coiled", "slithering", "raised"].forEach(function (pose, i) { sp.box = pose === "coiled" ? [14, 30, 86, sp.hab === "jungle" ? 86 : 86] : [8, 30, 92, 86]; animalPage(sp, pose, snakeFig(sp, pose), sp.hab, i); });
});
function lizardFig(s, pose) {
  var f = new Fig(), C = s.colors, body = C.body, L = s.len || 30, Wd = s.w || 7, croc = s.croc;
  var tail = s.curl ? [[L * 0.4, 0], [L * 0.75, 2], [L * 0.95, -3], [L * 0.85, -8], [L * 0.75, -5]] : [[L * 0.4, 0], [L * 0.8, 1], [L * 1.15, -1], [L * 1.45, 0]];
  var legs = [[-L * 0.28, "the near front leg", "a short leg at the front", 1], [L * 0.25, "the near back leg", "a short leg at the back", -1]];
  var legAt = function (x, k, far) { var up = pose === "open" || pose === "swimming"; var dy = far ? -2 : 0; return up ? [[x, dy], [x - k * 4, dy + 3], [x - k * 6, dy + 4]] : pose === "walking" ? [[x, dy], [x - k * 5, dy + 4], [x - k * 7, dy + 6]] : [[x, dy], [x + 3, dy + 4], [x + 1, dy + 6]]; };
  legs.forEach(function (l) { f.band(l[1].replace("near", "far"), "a short leg behind the body", legAt(l[0] + 3, l[3], true), Wd * 0.4, Wd * 0.35, body); });
  f.band("the tail", s.curl ? "the long curly tail at the back" : "the long tail at the back, on the {B}", tail, Wd * 0.9, 1.2, C.tail || body, true);
  if (s.spines) f.add("the spikes", "the row of spikes along its back", bkSpikedBand([[-L * 0.4, -Wd * 0.45], [0, -Wd * 0.5], [L * 0.4, -Wd * 0.4]], 0.8, 0.8, [[0.15, 3, 180], [0.35, 3.4, 180], [0.55, 3.4, 180], [0.75, 3, 180], [0.92, 2.4, 180]]), C.spine || "green");
  f.add("the body", "the long low body", bkEll(0, 0, L * 0.45, Wd * 0.55, 0), body);
  if (s.belly) f.add("the belly", "the light belly underneath", bkArc(0, 0.5, L * 0.4, Wd * 0.45, 10, 170), C.belly || "yellow");
  if (s.spots) [[-6, -1.5], [2, -2], [9, -1]].forEach(function (q, i) { f.ell(["the first spot", "the second spot", "the third spot"][i], "a spot on its back", q[0] * L / 30, q[1], 1.8, 1.4, 0, C.spot || "white"); });
  legs.forEach(function (l) { f.band(l[1], l[2], legAt(l[0], l[3]), Wd * 0.45, Wd * 0.4, body); });
  var hl = croc ? L * 0.5 : L * 0.25, hx = -L * 0.45 - hl * 0.4;
  if (croc && pose === "open") { f.add("the top jaw", "the top of the long mouth, lifted wide open", [[hx + hl * 0.4, -Wd * 0.5], [hx - hl * 0.6, -Wd * 1.6], [hx - hl * 0.65, -Wd * 1.1], [hx + hl * 0.3, Wd * 0.05]], body); f.add("the teeth", "the pointy teeth along the jaws", bkSpiky(hx - hl * 0.15, -Wd * 0.3, 0.6, 1.8, 7, 0, 1.2), "white"); f.add("the bottom jaw", "the bottom of the long mouth", [[hx + hl * 0.4, Wd * 0.4], [hx - hl * 0.6, Wd * 0.4], [hx - hl * 0.6, -Wd * 0.05], [hx + hl * 0.3, -Wd * 0.1]], body); }
  else f.add("the head", "the head at the front, on the {F}", croc ? bkSmooth([[hx + hl * 0.5, -Wd * 0.5], [hx - hl * 0.1, -Wd * 0.55], [hx - hl * 0.6, -Wd * 0.2], [hx - hl * 0.6, Wd * 0.2], [hx + hl * 0.5, Wd * 0.45], [hx + hl * 0.5, -Wd * 0.5]], 3) : bkEll(hx, -Wd * 0.1, hl * 0.55, Wd * 0.45, 0), C.head || body);
  if (s.casque) f.add("the crest", "the tall bump on top of the head", [[hx + hl * 0.4, -Wd * 0.3], [hx + hl * 0.2, -Wd * 1.2], [hx - hl * 0.1, -Wd * 0.4]], body);
  f.ell("the eye", s.big ? "a big bulging eye on the head" : "on top of the head", hx + (croc ? hl * 0.25 : 0), -Wd * 0.5, s.big ? 2.2 : 1.3, s.big ? 2.2 : 1.3, 0, s.big ? "yellow" : "black");
  if (pose === "climbing") f.turn(70);
  return f;
}
[{ name: "Lizard", hab: "desert", poses: ["resting", "walking", "climbing"], looks: "a long low body, four short legs, a long tail and spots", spots: 1, belly: 1, colors: { body: "green", spot: "yellow" } },
 { name: "Gecko", hab: "jungle", poses: ["resting", "walking", "climbing"], looks: "big round eyes, sticky toes, spots and a long curly tail", big: 1, spots: 1, curl: 1, colors: { body: "lightgreen", spot: "orange" } },
 { name: "Iguana", hab: "jungle", poses: ["resting", "walking", "climbing"], looks: "a row of spikes down its back, a flap under its chin and a very long tail", spines: 1, len: 32, colors: { body: "green", spine: "lightgreen" } },
 { name: "Chameleon", hab: "jungle", poses: ["resting", "walking"], looks: "a tall bump on its head, big round eyes and a tail that curls up", casque: 1, big: 1, curl: 1, w: 9, colors: { body: "lightgreen" } },
 { name: "Komodo Dragon", hab: "grassland", poses: ["resting", "walking"], looks: "a huge strong body, a long forked tongue, thick legs and a long heavy tail", len: 38, w: 9, colors: { body: "brown" } },
 { name: "Salamander", hab: "pond", poses: ["resting", "walking"], looks: "smooth wet skin with bright spots, four little legs and a long tail", spots: 1, colors: { body: "orange", spot: "black" } },
 { name: "Crocodile", hab: "pond", poses: ["resting", "walking", "open"], croc: 1, len: 40, w: 9, spines: 1, looks: "a very long snout with pointy teeth, bumpy scales on its back, short legs and a long strong tail", colors: { body: "green", spine: "green" } },
 { name: "Alligator", hab: "pond", poses: ["resting", "walking", "open"], croc: 1, len: 40, w: 9.5, spines: 1, belly: 1, looks: "a wide rounded snout, dark bumpy scales, a light belly, short legs and a long tail", colors: { body: "gray", spine: "gray", belly: "yellow" } }].forEach(function (sp) {
  sp.group = "Reptiles and frogs";
  sp.poses.forEach(function (pose, i) { sp.middle = pose === "climbing"; sp.box = pose === "climbing" ? [26, 8, 74, 80] : [8, 36, 92, sp.hab === "pond" ? 76 : 86]; animalPage(sp, pose, lizardFig(sp, pose), pose === "climbing" ? "forest" : sp.hab, i); });
});
function turtleFig(s, pose) {
  var f = new Fig(), C = s.colors, hide = pose === "hiding";
  if (!hide) { f.ell("the far front leg", "a leg behind the shell", -9, 1, 3, 4, 0, C.skin); f.ell("the far back leg", "a leg behind the shell", 9, 1, 3, 4, 0, C.skin); }
  f.add("the tail", "a little pointed tail at the back", [[15, -2], [21, 1], [15, 1]], C.skin);
  if (!hide) f.ell("the head", "the head poking out at the front, on the {F}", -19, pose === "walking" ? -6 : -3, 5, 4, 0, C.skin);
  else f.ell("the head", "just the tip of the head, peeking out of the shell", -15, -1, 2.6, 2.2, 0, C.skin);
  f.ell("the eye", hide ? "peeking out from inside the shell" : "on the head", hide ? -15.5 : -21, hide ? -1.5 : (pose === "walking" ? -7 : -4), 1, 1, 0, "black");
  f.add("the shell", "the big round shell on its back", bkArc(0, 0, 17, s.tall || 15, 180, 360, 0, 30), C.shell);
  f.band("the shell's edge", "the rim along the bottom of the shell", [[-17, 0], [17, 0]], 2.4, 2.4, C.rim || "yellow");
  [[-8, -5], [0, -9], [8, -5]].forEach(function (q, i) { f.add(["the left shell plate", "the middle shell plate", "the right shell plate"][i], "a plate on the shell", bkSpiky(q[0], q[1], 3.4, 4, 3, 0), C.plate || "yellow"); });
  if (!hide) { f.ell("the near front leg", "a short leg at the front", pose === "walking" ? -14 : -11, 3, 3.2, 4, pose === "walking" ? 25 : 0, C.skin); f.ell("the near back leg", "a short leg at the back", pose === "walking" ? 13 : 11, 3, 3.2, 4, pose === "walking" ? -25 : 0, C.skin); }
  return f;
}
[{ name: "Turtle", hab: "pond", looks: "a round shell with plates, a little head, four short legs and a pointed tail", colors: { skin: "green", shell: "green", plate: "lightgreen" } },
 { name: "Tortoise", hab: "desert", tall: 18, looks: "a tall bumpy dome shell, thick scaly legs and a wrinkly head", colors: { skin: "gray", shell: "brown", plate: "yellow", rim: "orange" } },
 { name: "Box Turtle", hab: "forest", looks: "a high shell with bright yellow patterns, an orange-spotted head and short legs", colors: { skin: "orange", shell: "brown", plate: "yellow" } }].forEach(function (sp) {
  sp.group = "Reptiles and frogs";
  ["resting", "walking", "hiding"].forEach(function (pose, i) { sp.box = [14, 30, 86, sp.hab === "pond" ? 76 : 86]; animalPage(sp, pose, turtleFig(sp, pose), sp.hab, i); });
});
function frogFig(s, pose) {
  var f = new Fig(), C = s.colors, jump = pose === "jumping", swim = pose === "swimming";
  if (jump || swim) {
    f.band("the far back leg", "a long back leg stretched out behind", [[8, 2], [18, 6], [28, 4]], 4, 2.6, C.body);
    f.band("the near back leg", "the other long back leg stretched out", [[8, 4], [18, 10], [28, 10]], 4.4, 3, C.body);
    f.ell("the near back foot", "the webbed foot at the end of the leg", 30, 10, 3.6, 2, 0, C.foot || C.body);
    f.ell("the body", "the smooth body", 0, 0, 13, 7, -10, C.body);
    f.band("the front leg", "a front leg reaching forward", [[-8, 3], [-14, 6], [-19, 5]], 2.6, 2.2, C.body);
    f.ell("the head", "the head at the front, on the {F}", -12, -3, 7, 5, -10, C.body);
    f.ell("the eye", "a round bulging eye on top of the head", -12, -8, 2.8, 2.8, 0, C.eye || "yellow");
    f.ell("the pupil", "in the middle of the eye", -12.5, -8, 1.3, 1.3, 0, "black");
    if (s.spots) f.ell("the spot", "a spot on its back", 2, -3, 2.5, 2, 0, C.spot || "black");
    if (jump) f.turn(25);
    return f;
  }
  f.ell("the left back leg", "folded on the left side", -14, -5, 8, 5, 20, C.body); f.ell("the right back leg", "folded on the right side", 14, -5, 8, 5, -20, C.body);
  f.ell("the left back foot", "a webbed foot on the left", -19, -1, 5, 2, 0, C.foot || C.body); f.ell("the right back foot", "a webbed foot on the right", 19, -1, 5, 2, 0, C.foot || C.body);
  f.ell("the body", "the wide round body", 0, -9, 14, 9, 0, C.body);
  f.ell("the belly", "the light belly on the front", 0, -6, 8, 5, 0, C.belly || "yellow");
  f.ell("the left front foot", "a little front foot on the left", -6, -1, 3.4, 1.8, 0, C.foot || C.body); f.ell("the right front foot", "a little front foot on the right", 6, -1, 3.4, 1.8, 0, C.foot || C.body);
  f.ell("the left eye", "a round bulging eye on top of the head, on the left", -7, -19, 4, 4, 0, C.eye || "white"); f.ell("the right eye", "a round bulging eye on top of the head, on the right", 7, -19, 4, 4, 0, C.eye || "white");
  f.ell("the left pupil", "in the left eye", -7, -19, 1.8, 1.8, 0, "black"); f.ell("the right pupil", "in the right eye", 7, -19, 1.8, 1.8, 0, "black");
  f.add("the smile", "a wide happy smile", bkArc(0, -11, 7, 3, 10, 170), "black");
  return f;
}
[{ name: "Green Frog", hab: "pond", looks: "smooth green skin, big bulging eyes, a wide smile and strong back legs", colors: { body: "green", belly: "yellow" } },
 { name: "Tree Frog", hab: "jungle", looks: "bright green skin, big red eyes and orange sticky toes", colors: { body: "lightgreen", eye: "red", foot: "orange", belly: "white" } },
 { name: "Toad", hab: "garden", spots: 1, looks: "bumpy brown skin, golden eyes, a wide mouth and short legs", colors: { body: "brown", eye: "yellow", belly: "yellow", spot: "black" } },
 { name: "Poison Dart Frog", hab: "jungle", spots: 1, looks: "bright blue skin with black spots and tiny toes", colors: { body: "blue", spot: "black", belly: "lightblue" } }].forEach(function (sp) {
  sp.group = "Reptiles and frogs";
  ["sitting", "jumping", "swimming"].forEach(function (pose, i) { sp.front = pose === "sitting"; sp.middle = pose !== "sitting"; sp.box = pose === "sitting" ? [20, 30, 80, sp.hab === "pond" ? 76 : 86] : [10, 16, 90, 80]; animalPage(sp, pose, frogFig(sp, pose), pose === "swimming" ? "underwater" : sp.hab, i); });
});

// ---- Dinosaurs on two legs, and flying and swimming reptiles from long ago -------------------------------------------------
function rexFig(s, pose) {
  var f = new Fig(), C = s.colors, body = C.body, run = pose === "running" || pose === "walking";
  var legL = s.legL || 20, cy = -legL - 6;
  f.band("the far leg", "the strong back leg behind the near one", run ? [[4, cy + 4], [10, cy + 14], [6, -1], [2, 0]] : [[4, cy + 4], [9, cy + 12], [6, -1], [1, 0]], 6, 3, body);
  f.band("the tail", "the long thick tail, on the {B}", [[8, cy], [20, cy + 1], [32, cy + 6], [42, cy + 6]], 12, 1.5, body);
  if (s.sail) f.add("the sail", "the tall sail on its back", bkArc(2, cy - 5, 14, 13, 180, 360, -5), C.sail || "orange");
  if (s.spikes) f.add("the back spikes", "the little spikes along its back", bkSpikedBand([[-10, cy - 7], [2, cy - 8], [14, cy - 5]], 1, 1, [[0.2, 3, 180], [0.4, 3.5, 180], [0.6, 3.5, 180], [0.8, 3, 180]]), C.spike || "orange");
  f.add("the body", "the big strong body", bkEll(0, cy, 14, 9, -15), body);
  if (s.belly) f.add("the belly", "the light belly underneath", bkEll(-3, cy + 3, 9, 5, -15), C.belly || "yellow");
  f.band("the neck", "the thick neck", [[-10, cy - 5], [-14, cy - 11]], 9, 8, body);
  var hx = -20, hy = cy - 15, roar = pose === "roaring";
  if (s.crest) f.band("the crest", "the long tube crest on the back of its head", [[hx + 3, hy - 3], [hx + 12, hy - 9], [hx + 18, hy - 10]], 3, 2, C.crest || "orange", true);
  if (roar) { f.add("the top jaw", "the top of the mouth, opened wide", [[hx + 7, hy - 4], [hx - 9, hy - 7], [hx - 10, hy - 2], [hx + 5, hy + 1]], body); f.add("the teeth", "the sharp pointy teeth", bkSpiky(hx - 2, hy + 1.2, 0.5, 1.6, 6, 0, 1), "white"); f.add("the bottom jaw", "the bottom of the mouth, dropped down", [[hx + 5, hy + 2], [hx - 7, hy + 7], [hx - 8, hy + 4], [hx + 5, hy - 0]], body); }
  else f.add("the head", "the big head at the front, on the {F}", bkSmooth([[hx + 7, hy - 5], [hx - 4, hy - 5], [hx - (s.longHead || 10), hy - 1], [hx - (s.longHead || 10), hy + 3], [hx + 7, hy + 4], [hx + 7, hy - 5]], 3), C.head || body);
  f.ell("the eye", "on the head", hx + 2, hy - 2.5, 1.2, 1.2, 0, "black");
  f.band("the little arm", "a short little arm on its chest", [[-10, cy + 1], [-15, cy + 4], [-16, cy + 7]], s.armW || 2, 1.4, body);
  f.band("the near leg", "the big strong back leg", run ? [[0, cy + 3], [-6, cy + 14], [-10, -1], [-15, 0]] : [[0, cy + 3], [5, cy + 13], [1, -1], [-4, 0]], 8, 3.4, body);
  return f;
}
[{ name: "Tyrannosaurus Rex", poses: ["standing", "walking", "roaring"], looks: "a huge head full of sharp teeth, tiny arms, strong back legs and a long thick tail", belly: 1, colors: { body: "green", belly: "yellow" } },
 { name: "Velociraptor", poses: ["standing", "running", "roaring"], looks: "a long thin body, feathers, a long snout, grabbing claws and a stiff tail", legL: 16, longHead: 12, armW: 2.6, spikes: 1, colors: { body: "orange", spike: "brown" } },
 { name: "Spinosaurus", poses: ["standing", "walking", "roaring"], looks: "a giant sail on its back, a long snout like a crocodile and strong arms", sail: 1, longHead: 15, armW: 3, colors: { body: "brown", sail: "red" } },
 { name: "Parasaurolophus", poses: ["standing", "walking"], looks: "a long tube crest on its head, a duck-like bill and a long tail", crest: 1, belly: 1, colors: { body: "purple", crest: "orange", belly: "pink" } },
 { name: "Iguanodon", poses: ["standing", "walking"], looks: "spiky thumbs, a beak-like mouth, strong legs and a long tail", belly: 1, armW: 3, colors: { body: "green", belly: "lightgreen" } }].forEach(function (sp) {
  sp.group = "Dinosaurs"; sp.box = [8, 12, 92, 86];
  sp.poses.forEach(function (pose, i) { animalPage(sp, pose, rexFig(sp, pose), i === 1 ? "desert" : "forest", i); });
});
function pteroFig(pose) {
  var f = new Fig(), fly = pose === "flying";
  if (fly) { f.add("the far wing", "the leathery wing behind the body", [[2, -2], [16, -18], [30, -20], [12, 2]], "orange"); }
  f.add("the crest", "the long pointed crest on the back of its head", [[-10, -10], [2, -18], [-6, -8]], "red");
  f.ell("the body", "the small furry body", 0, 0, 8, 4, 0, "orange");
  f.add("the head", "the head at the front, on the {F}", [[-6, -8], [-11, -12], [-30, -6], [-11, -5]], "orange");
  f.ell("the eye", "on the head", -10, -9, 1, 1, 0, "black");
  if (fly) f.add("the near wing", "the big leathery wing spread out", [[-4, -1], [-12, -24], [8, -30], [6, 0]], "yellow");
  else { f.add("the folded wing", "the wing folded at its side", [[-4, -2], [-6, 10], [8, 6], [6, 0]], "yellow"); f.band("the near leg", "a thin leg standing on the rock", [[2, 3], [3, 10]], 1.4, 1.2, "orange"); f.band("the far leg", "another thin leg", [[5, 3], [7, 10]], 1.4, 1.2, "orange"); }
  return f;
}
["flying", "perching"].forEach(function (pose, i) { POSES.perching.title = "on a Branch"; var sp = { name: "Pteranodon", group: "Dinosaurs", middle: pose === "flying", box: pose === "flying" ? [10, 12, 90, 66] : [20, 20, 80, 82], looks: "huge leathery wings, a long pointed beak and a crest on its head" }; var bp = animalPage(sp, pose, pteroFig(pose), pose === "flying" ? "sky" : "rock", i); if (pose === "perching") { bp.title = "A Pteranodon on a Rock"; bp.id = "pteranodon-rock"; bp.about = bp.about.replace(" perching", " resting on a rock"); } });
function plesioFig(pose) {
  var f = new Fig();
  f.ell("the far front flipper", "a flipper behind the body", -4, 2, 8, 2.4, 30, "blue"); f.ell("the far back flipper", "a back flipper behind the body", 12, 2, 6, 2, 30, "blue");
  f.band("the tail", "the short tail at the back", [[14, 0], [26, 2]], 6, 1.2, "blue");
  f.band("the neck", "the very long neck reaching to the head", [[-10, -2], [-22, -10], [-28, -22]], 6, 3.4, "blue");
  f.ell("the body", "the round body", 2, 0, 15, 7, 0, "blue");
  f.ell("the belly", "the light belly underneath", 2, 3, 10, 3, 0, "lightblue");
  f.ell("the head", "the small head on the end of the neck, on the {F}", -31, -24, 4.4, 3, -15, "blue");
  f.ell("the eye", "on the head", -31, -25, 0.9, 0.9, 0, "black");
  f.ell("the near front flipper", "a big flipper at the front", -6, 6, 9, 2.6, -25, "blue"); f.ell("the near back flipper", "a flipper at the back", 12, 6, 7, 2.2, -25, "blue");
  if (pose === "diving") f.turn(-25);
  return f;
}
["swimming", "diving"].forEach(function (pose, i) { animalPage({ name: "Plesiosaurus", group: "Dinosaurs", middle: true, box: [8, 12, 92, 84], looks: "a very long neck, a small head, a round body and four big flippers" }, pose, plesioFig(pose), "underwater", i); });
function batFig(pose) {
  var f = new Fig(), up = pose === "upside";
  if (up) {
    f.band("the branch", "the branch it hangs from", [[-20, -26], [20, -26]], 3, 3, "brown");
    f.band("the left foot", "holding on to the branch", [[-2, -18], [-2, -25]], 1.2, 1, "black"); f.band("the right foot", "holding on to the branch", [[2, -18], [2, -25]], 1.2, 1, "black");
    f.ell("the wings", "the wings wrapped around its body like a blanket", 0, -8, 8, 11, 0, "black");
    f.ell("the head", "the head at the bottom, upside down", 0, 5, 5, 4.5, 0, "gray");
    f.add("the left ear", "a pointed ear at the bottom left", [[-4, 7], [-6, 13], [-1, 9]], "gray"); f.add("the right ear", "a pointed ear at the bottom right", [[4, 7], [6, 13], [1, 9]], "gray");
    f.add("the closed left eye", "shut, asleep", bkArc(-2, 4, 1.4, 0.8, 180, 360), "black"); f.add("the closed right eye", "shut, asleep", bkArc(2, 4, 1.4, 0.8, 180, 360), "black");
    return f;
  }
  f.add("the left wing", "the wide leathery wing on the left", [[-4, -3], [-14, -10], [-28, -6], [-24, 0], [-20, -1], [-16, 4], [-12, 2], [-4, 5]], "black");
  f.add("the right wing", "the wide leathery wing on the right", [[4, -3], [14, -10], [28, -6], [24, 0], [20, -1], [16, 4], [12, 2], [4, 5]], "black");
  f.ell("the body", "the small furry body", 0, 2, 5, 7, 0, "gray");
  f.add("the left ear", "a pointed ear on the top left", [[-4, -7], [-6, -14], [-1, -9]], "gray"); f.add("the right ear", "a pointed ear on the top right", [[4, -7], [6, -14], [1, -9]], "gray");
  f.ell("the head", "the round head on top", 0, -6, 5, 4.5, 0, "gray");
  f.ell("the left eye", "on the left of the face", -2, -7, 1, 1, 0, "black"); f.ell("the right eye", "on the right of the face", 2, -7, 1, 1, 0, "black");
  f.add("the mouth", "a little smile with two tiny teeth", bkArc(0, -4.5, 1.8, 1.2, 0, 180), "white");
  return f;
}
["flying", "upside"].forEach(function (pose) { animalPage({ name: "Bat", group: "Wild animals", front: 1, middle: true, box: [10, 10, 90, 76], looks: "wide leathery wings, big pointed ears and a small furry body" }, pose, batFig(pose), "night", 0); });
