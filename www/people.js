// SPDX-License-Identifier: AGPL-3.0-or-later
// Awesome Blind Artists: princesses, princes, cartoon friends, storybook characters and movie night.
// Copyright (C) 2026 Carol and Josh (jhdrummer3). All pictures are original drawings. The fairy tales
// and storybooks (Grimm, Perrault, Andersen, Carroll, Baum, Collodi, Potter, Mother Goose, Kipling,
// Barrie and old legends) are free for everyone; the drawings do not copy any movie's look.
// The cartoon friends are the cast made for Sona Toon School.

// ---- A person facing you -----------------------------------------------------------------------------------
// o: { dress: gown|tunic|plain|rag|mermaid|coat, hair, hat, arms: [left, right], prop: [left, right], colors, cape, nose, face }
function personFig(o) {
  var f = new Fig(), C = o.colors || {}, skin = C.skin || "pink", hc = C.hair || "brown", R = 7, hy = -68;
  var gown = o.dress === "gown" || o.dress === "plain" || o.dress === "rag", mer = o.dress === "mermaid";
  // hair that hangs down the back goes first
  if (o.hair === "long" || o.hair === "verylong" || o.hair === "curly") f.add("the long hair", "the long hair hanging down behind the shoulders", o.hair === "curly" ? bkBumpy(0, hy + 9, 10.5, 15, 9, 0.12) : bkRect(-9.5, hy - 3, 9.5, o.hair === "verylong" ? -30 : hy + 22), hc);
  if (o.cape) f.add("the cape", "the long cape hanging down the back", [[-7, -60], [7, -60], [16, -4], [-16, -4]], C.cape || "red");
  // legs, skirt or tail
  if (mer) {
    f.add("the tail", "the long fish tail where her legs would be", bkSmooth([[-8, -42], [8, -42], [7, -24], [3, -10], [6, -6], [-6, -6], [-3, -10], [-7, -24], [-8, -42]], 3), C.tail || "green");
    f.add("the tail fin", "the wide fin at the end of the tail", [[0, -8], [12, -1], [7, 1], [0, -3], [-7, 1], [-12, -1]], C.fin || C.tail || "green");
  } else if (gown) {
    var w = o.dress === "plain" ? 13 : o.wide ? 24 : 19;
    f.ell("the left shoe", "a shoe peeking out under the skirt, on the left", -4, -1.3, 3, 1.5, 0, C.shoes || "black");
    f.ell("the right shoe", "a shoe peeking out under the skirt, on the right", 4, -1.3, 3, 1.5, 0, C.shoes || "black");
    f.add(o.dress === "plain" ? "the skirt" : "the gown's skirt", o.dress === "plain" ? "the skirt of the dress, down to the ankles" : "the big skirt of the gown, down to the floor", bkSmooth([[-7, -46], [7, -46], [w * 0.75, -20], [w, -2.5], [-w, -2.5], [-w * 0.75, -20], [-7, -46]], 3), C.dress || "pink");
    if (o.dress !== "plain") f.add("the ruffle", "the frilly edge along the bottom of the skirt", bkBumpy(0, -3.5, w + 0.5, 2.4, 10, 0.3), C.trim || "white");
    if (o.apron) f.add("the apron", "the apron over the front of the skirt", bkSmooth([[-6, -44], [6, -44], [9, -14], [-9, -14], [-6, -44]], 2), C.apron || "white");
    if (o.dress === "rag") { f.ell("the first patch", "a sewn-on patch on the skirt", -7, -20, 3, 3, 0, C.patch || "yellow"); f.ell("the second patch", "another patch on the skirt", 6, -12, 2.6, 2.6, 0, C.patch2 || "green"); }
  } else {
    var robe = o.dress === "coat";
    f.band("the left leg", "the left leg, in " + (o.pants === "shorts" ? "shorts and socks" : "pants"), [[-3.5, -36], [-4, -4]], 5, 4.4, C.pants || "blue");
    f.band("the right leg", "the right leg, in " + (o.pants === "shorts" ? "shorts and socks" : "pants"), [[3.5, -36], [4, -4]], 5, 4.4, C.pants || "blue");
    if (o.pants === "shorts") f.box("the shorts", "the short pants", -6.5, -40, 6.5, -26, C.shorts || "red");
    f.add("the left boot", "the left boot", bkBand([[-4, -9], [-4, -2], [-7, -1.5]], 5.4, 4, true), C.shoes || "brown");
    f.add("the right boot", "the right boot", bkBand([[4, -9], [4, -2], [7, -1.5]], 5.4, 4, true), C.shoes || "brown");
    if (robe) f.add("the coat", "the long coat down to the knees", [[-7, -60], [7, -60], [10, -18], [-10, -18]], C.coat || "green");
  }
  // body
  f.add(gown || mer ? "the top of the dress" : "the shirt", gown || mer ? "the top part of the dress, around the waist and chest" : "the shirt or tunic on the body", gown || mer ? [[-7, -60], [7, -60], [6, -44], [-6, -44]] : [[-7, -60], [7, -60], [7.5, -36], [-7.5, -36]], mer ? C.top || "purple" : C.top || C.dress || C.shirt || "blue");
  if (!gown && !mer && o.dress !== "coat") f.band("the belt", "the belt around the waist", [[-7.5, -38], [7.5, -38]], 2.4, 2.4, C.belt || "brown");
  if (o.bow) f.add("the bow tie", "the bow tie at the neck", [[-3.5, -61], [0, -59.5], [3.5, -61], [3.5, -57.5], [0, -59], [-3.5, -57.5]], C.bow || "red");
  if (o.sash) f.band("the sash", "the sash across the chest", [[-7, -60], [7, -46]], 3, 3, C.sash || "yellow");
  // arms
  var arm = function (k, kind) {
    var sx = k * 8, sy = -58, side = k < 0 ? "left" : "right", pts;
    if (kind === "wave" || kind === "up") pts = [[sx, sy], [k * 13, sy - 6], [k * 12, sy - 15]];
    else if (kind === "hold") pts = [[sx, sy], [k * 10, sy + 8], [k * 5, sy + 13]];
    else if (kind === "out") pts = [[sx, sy], [k * 14, sy + 3], [k * 19, sy + 2]];
    else if (kind === "hip") pts = [[sx, sy], [k * 13, sy + 7], [k * 7, sy + 14]];
    else pts = [[sx, sy], [k * 10, sy + 9], [k * 10.5, sy + 18]];
    f.band("the " + side + " arm", kind === "wave" ? "the " + side + " arm, raised up and waving" : kind === "hold" ? "the " + side + " arm, bent to hold something in front" : kind === "out" ? "the " + side + " arm, held out to the side" : kind === "hip" ? "the " + side + " arm, with the hand on the hip" : kind === "up" ? "the " + side + " arm, raised up high" : "the " + side + " arm, down at the side", pts, 3.6, 3, C.sleeve || (gown || mer ? (o.bare ? skin : C.dress || "pink") : C.shirt || C.top || "blue"));
    if (o.puff && !o.bare) f.ell("the " + side + " sleeve", "a puffy sleeve at the top of the " + side + " arm", k * 8.5, -58, 3.6, 3, 0, C.puff || C.dress || "pink");
    var e = pts[pts.length - 1]; f.ell("the " + side + " hand", "at the end of the " + side + " arm", e[0], e[1], 1.8, 1.8, 0, C.glove || skin);
    return e;
  };
  var arms = o.arms || ["down", "down"], hands = [arm(-1, arms[0]), arm(1, arms[1])];
  // neck and head
  f.box("the neck", "the neck, between the head and the shoulders", -2, hy + 5, 2, -59.5, skin);
  if (o.collar) f.add("the collar", "the frilly collar around the neck", bkBumpy(0, -60, 7, 2.2, 6, 0.3), C.collar || "white");
  if (o.necklace) f.ell("the necklace", "a sparkly jewel on a necklace", 0, -56.5, 1.4, 1.4, 0, C.jewel || "blue");
  f.ell("the head", "the round head on top", 0, hy, R, R * 1.08, 0, skin);
  if (o.nose === "long") f.band("the long nose", "the very long pointed nose sticking out", [[0, hy + 1], [9, hy - 0.5]], 1.8, 0.8, skin);
  var eyeC = C.eyes || "black";
  if (o.buttonEyes) { f.ell("the left button eye", "a round button for the left eye", -2.6, hy - 1, 1.5, 1.5, 0, eyeC); f.ell("the right button eye", "a round button for the right eye", 2.6, hy - 1, 1.5, 1.5, 0, eyeC); }
  else if (o.asleep) { f.add("the closed left eye", "shut, sleeping", bkArc(-2.6, hy - 1, 1.5, 0.8, 0, 180), "black"); f.add("the closed right eye", "shut, sleeping", bkArc(2.6, hy - 1, 1.5, 0.8, 0, 180), "black"); }
  else { f.ell("the left eye", "on the left of the face", -2.6, hy - 1, 0.95, 1.15, 0, eyeC); f.ell("the right eye", "on the right of the face", 2.6, hy - 1, 0.95, 1.15, 0, eyeC); }
  f.ell("the left cheek", "a rosy cheek on the left", -4, hy + 2, 1.3, 0.9, 0, C.cheeks || "pink");
  f.ell("the right cheek", "a rosy cheek on the right", 4, hy + 2, 1.3, 0.9, 0, C.cheeks || "pink");
  f.add("the smile", "a happy smile", bkArc(0, hy + 2.6, 2.2, 1.4, 0, 180, 0, 10), C.lips || "red");
  if (o.beard) f.add("the beard", "the beard on the chin", bkArc(0, hy + 3, 6, 6, 0, 180), hc);
  // hair on top
  var top = { long: 1, verylong: 1, curly: 1, short: 1, braid: 1, bun: 1, pigtails: 1, ponytail: 1, yarn: 1 }[o.hair];
  if (top) f.add("the hair", o.hair === "short" ? "short hair on top of the head" : o.hair === "yarn" ? "yarn hair, like a rag doll" : "the hair on top of the head, around the face", o.hair === "yarn" ? bkBumpy(0, hy - 4.5, 8, 4.5, 6, 0.3) : bkArc(0, hy - 0.5, R + 1, R + 1.6, 180, 360, 0, 20).concat([[R + 1, hy + 1.5], [R - 1.2, hy - 1.5], [-R + 1.2, hy - 1.5], [-R - 1, hy + 1.5]]), hc);
  if (o.hair === "bun") f.ell("the bun", "the hair twisted up into a bun on top", 0, hy - 9.5, 3.4, 2.8, 0, hc);
  if (o.hair === "braid") f.band("the braid", "a long braid hanging over one shoulder", [[5.5, hy + 2], [8, hy + 12], [8, hy + 24]], 3.4, 2.2, hc, true);
  if (o.hair === "pigtails" || o.hair === "yarn") { f.band("the left pigtail", "hair tied in a bunch on the left", [[-7, hy - 2], [-11, hy + 4], [-11, hy + 10]], 3.4, 2.4, hc, true); f.band("the right pigtail", "hair tied in a bunch on the right", [[7, hy - 2], [11, hy + 4], [11, hy + 10]], 3.4, 2.4, hc, true); }
  if (o.hair === "ponytail") f.band("the ponytail", "a ponytail swinging out to the side", [[6, hy - 4], [11, hy - 2], [13, hy + 6]], 3.6, 2.2, hc, true);
  // things worn on the head
  var hat = o.hat;
  if (hat === "tiara") f.add("the tiara", "a sparkly tiara on top of the head", [[-5, hy - 6], [-3.5, hy - 9], [-1.5, hy - 7.5], [0, hy - 11], [1.5, hy - 7.5], [3.5, hy - 9], [5, hy - 6]], C.crown || "yellow");
  if (hat === "crown") f.add("the crown", "a golden crown with points", [[-5.5, hy - 5.5], [-6, hy - 12], [-3, hy - 9], [0, hy - 13], [3, hy - 9], [6, hy - 12], [5.5, hy - 5.5]], C.crown || "yellow");
  if (hat === "crown") f.ell("the crown's jewel", "a jewel on the front of the crown", 0, hy - 8, 1.2, 1.2, 0, C.jewel || "red");
  if (hat === "flowers") f.add("the flower crown", "a ring of flowers on top of the head", bkBumpy(0, hy - 7, 7.5, 2.2, 7, 0.4), C.crown || "pink");
  if (hat === "hood") f.add("the hood", "the hood up over the head", bkArc(0, hy + 1, R + 2.5, R + 4, 180, 360, 0, 20).concat([[R + 2.5, hy + 8], [R, hy + 6], [R, hy - 1], [-R, hy - 1], [-R, hy + 6], [-R - 2.5, hy + 8]]), C.hood || "red");
  if (hat === "bonnet") f.add("the bonnet", "the bonnet tied on the head", bkArc(0, hy - 1, R + 2, R + 2.5, 180, 360, 0, 20), C.hat || "white");
  if (hat === "straw" || hat === "brim" || hat === "pointy" || hat === "funnel" || hat === "cap" || hat === "feather" || hat === "detective" || hat === "tophat" || hat === "grad") {
    if (hat === "funnel") f.add("the funnel hat", "a funnel worn on the head like a hat", [[-3, hy - 6], [3, hy - 6], [5, hy - 12], [1, hy - 13], [0.6, hy - 19], [-0.6, hy - 19], [-1, hy - 13], [-5, hy - 12]], C.hat || "gray");
    else if (hat === "pointy") f.add("the pointy hat", "a tall pointy hat", [[-7, hy - 5], [7, hy - 5], [0, hy - 22]], C.hat || "purple");
    else if (hat === "cap" || hat === "feather") { f.add("the cap", "a little cap on the head", bkArc(0, hy - 5, 7, 5, 180, 360).concat([[-9, hy - 5]]), C.hat || "green"); if (hat === "feather") f.band("the feather", "a long feather in the cap", [[3, hy - 9], [8, hy - 15], [14, hy - 17]], 1.6, 0.6, C.feather || "red"); }
    else if (hat === "tophat") { f.box("the hat's top", "the tall top of the hat", -5, hy - 20, 5, hy - 7, C.hat || "black"); f.box("the hat's brim", "the flat brim of the hat", -9, hy - 7.5, 9, hy - 5.5, C.hat || "black"); f.box("the hat band", "the band around the hat", -5, hy - 10, 5, hy - 8, C.band || "red"); }
    else if (hat === "grad") { f.add("the square cap", "the flat square top of the cap", [[-10, hy - 9], [0, hy - 12], [10, hy - 9], [0, hy - 6]], "black"); f.band("the tassel", "the tassel hanging down", [[0, hy - 9], [8, hy - 7], [8, hy - 2]], 0.9, 0.9, "yellow"); }
    else { f.ell("the hat's brim", "the wide brim of the hat", 0, hy - 5.5, hat === "straw" ? 13 : 11, 2.4, 0, C.hat || "yellow"); f.add("the top of the hat", "the round top of the hat", bkArc(0, hy - 6, 6, 6, 180, 360), C.hat || "yellow"); if (hat === "detective") f.band("the hat band", "the band around the hat", [[-6, hy - 7.5], [6, hy - 7.5]], 1.6, 1.6, C.band || "brown"); }
  }
  // things held
  (o.prop || []).forEach(function (pr, i) { if (pr) prop(f, pr, hands[i], i ? "right" : "left", C); });
  return f;
}
function prop(f, kind, h, side, C) {
  var x = h[0], y = h[1], k = side === "left" ? -1 : 1, on = "held in the " + side + " hand";
  switch (kind) {
    case "wand": f.band("the wand", "a magic wand " + on, [[x, y + 2], [x + k * 2, y - 10]], 1, 1, "brown"); f.add("the wand's star", "the star on the end of the wand", bkStar(x + k * 2.4, y - 12, 3.4), "yellow"); break;
    case "rose": f.band("the rose's stem", "the stem of a rose " + on, [[x, y + 4], [x, y - 6]], 0.9, 0.9, "green"); f.add("the rose", "a red rose " + on, bkBumpy(x, y - 8, 2.6, 2.4, 5, 0.2), "red"); break;
    case "bouquet": f.add("the flowers' stems", "the stems of the flowers " + on, [[x - 2, y], [x + 2, y], [x + 1, y + 6], [x - 1, y + 6]], "green"); f.add("the bouquet", "a bunch of flowers " + on, bkBumpy(x, y - 3.5, 5, 4, 6, 0.25), "pink"); break;
    case "apple": f.ell("the apple", "a shiny apple " + on, x, y - 2.5, 2.6, 2.4, 0, "red"); break;
    case "ball": f.ell("the golden ball", "a golden ball " + on, x, y - 3, 3, 3, 0, "yellow"); break;
    case "slipper": f.add("the glass slipper", "a sparkly glass slipper " + on, [[x - 3, y - 1], [x + 4, y - 1], [x + 4, y - 4], [x + 1, y - 3], [x - 2, y - 5]], "lightblue"); break;
    case "basket": f.add("the basket", "a basket " + on, bkArc(x, y + 1, 6, 5, 0, 180).concat([[x - 6, y + 1]]), "brown"); f.band("the basket handle", "the handle of the basket", [[x - 5, y + 1], [x, y - 5], [x + 5, y + 1]], 1, 1, "brown"); break;
    case "book": f.box("the book", "a book " + on, x - 3.5, y - 4, x + 3.5, y + 2, "blue"); break;
    case "sword": f.band("the sword", "a shining sword " + on, [[x, y], [x + k * 3, y - 18]], 1.6, 0.6, "gray"); f.band("the sword handle", "the handle of the sword", [[x - 3, y - 1], [x + 3, y - 1]], 1.4, 1.4, "yellow"); break;
    case "shield": f.add("the shield", "a shield " + on, [[x - 5, y - 6], [x + 5, y - 6], [x + 5, y + 1], [x, y + 6], [x - 5, y + 1]], "blue"); f.add("the shield's star", "a star on the shield", bkStar(x, y - 1.5, 3), "yellow"); break;
    case "lute": f.ell("the lute", "a round lute for making music " + on, x, y, 4, 5, 0, "brown"); f.band("the lute's neck", "the long neck of the lute", [[x, y - 4], [x + k * 5, y - 12]], 1.2, 1.2, "brown"); break;
    case "lantern": f.box("the lantern", "a lantern " + on, x - 2.5, y + 1, x + 2.5, y + 7, "yellow"); break;
    case "axe": f.band("the axe handle", "the handle of an axe " + on, [[x, y + 6], [x, y - 12]], 1.2, 1.2, "brown"); f.add("the axe head", "the shiny head of the axe", [[x, y - 12], [x + k * 5, y - 14], [x + k * 5, y - 7], [x, y - 9]], "gray"); break;
    case "net": f.band("the net handle", "the long handle of a butterfly net " + on, [[x, y + 4], [x + k * 4, y - 16]], 1, 1, "brown"); f.add("the net", "the round butterfly net", bkEll(x + k * 5, y - 20, 4, 4.5, 0), "white"); break;
    case "watch": f.ell("the pocket watch", "a round pocket watch " + on, x, y - 2.5, 2.6, 2.6, 0, "yellow"); break;
    case "bow": f.band("the bow", "a curved bow for shooting arrows " + on, [[x, y - 12], [x + k * 4, y], [x, y + 12]], 1.2, 1.2, "brown"); break;
    case "note": f.add("the music note", "a big music note " + on, bkEll(x, y - 3, 2.2, 1.6, -20).concat([[x + 2, y - 3], [x + 2, y - 12], [x + 2.8, y - 12], [x + 2.8, y - 3]]), "black"); break;
    case "magnifier": f.ell("the magnifying glass", "a magnifying glass " + on, x + k * 1, y - 5, 3, 3, 0, "lightblue"); break;
    case "pipe": f.band("the flute", "a long flute " + on, [[x, y], [x - k * 10, y - 6]], 1.4, 1.4, "yellow"); break;
    case "star": f.add("the star", "a shining star " + on, bkStar(x, y - 3, 4), "yellow"); break;
    case "fan": f.add("the fan", "an open fan " + on, bkArc(x, y, 6, 6, 200, 340).concat([[x, y]]), "purple"); break;
  }
}
// ---- Places for people ------------------------------------------------------------------------------------------
function placeParts(kind) {
  var P = [], add = function (l, w, pts, c) { P.push({ label: l, where: w, pts: pts, color: c }); };
  var sky = function (c) { add("the sky", "behind everything", bkRect(0, 0, 100, 100), c || "lightblue"); };
  var castle = function (x, s) {
    add("the castle wall", "the big wall of the castle in the back", bkRect(x - 22 * s, 30, x + 22 * s, 76), "gray");
    add("the left tower", "a tall round tower on the left of the castle", bkRect(x - 30 * s, 18, x - 18 * s, 76), "gray");
    add("the right tower", "a tall round tower on the right of the castle", bkRect(x + 18 * s, 18, x + 30 * s, 76), "gray");
    add("the left tower's roof", "the pointed roof on the left tower", [[x - 32 * s, 18], [x - 24 * s, 4], [x - 16 * s, 18]], "blue");
    add("the right tower's roof", "the pointed roof on the right tower", [[x + 16 * s, 18], [x + 24 * s, 4], [x + 32 * s, 18]], "blue");
    add("the flag", "a little flag on the left tower's roof", [[x - 24 * s, 4], [x - 24 * s, 0], [x - 18 * s, 2]], "red");
    add("the castle door", "the arched door in the middle of the castle", bkArc(x, 62, 6 * s, 8 * s, 180, 360).concat([[x + 6 * s, 76], [x - 6 * s, 76]]), "brown");
    add("the castle window", "a window high on the castle wall", bkArc(x, 42, 3 * s, 4 * s, 180, 360).concat([[x + 3 * s, 48], [x - 3 * s, 48]]), "yellow");
  };
  switch (kind) {
    case "castle": sky(); castle(50, 1.2); add("the grass", "along the bottom of the page", bkWaves(0, 100, 76, 1, 1.5, 100), "green"); add("the path", "the path leading to the castle door", [[44, 76], [56, 76], [66, 100], [34, 100]], "yellow"); break;
    case "garden": sky(); add("the sun", "in the top right corner", bkEll(86, 12, 7, 7), "yellow"); add("the left bush", "a round bush on the left", bkBumpy(12, 66, 14, 10, 6, 0.12), "green"); add("the right bush", "a round bush on the right", bkBumpy(88, 66, 14, 10, 6, 0.12), "green");
      add("the grass", "along the bottom of the page", bkWaves(0, 100, 74, 1, 1.5, 100), "lightgreen"); add("the left flower", "a flower in the grass on the left", bkSpiky(12, 86, 2.5, 4, 6), "red"); add("the right flower", "a flower in the grass on the right", bkSpiky(88, 88, 2.5, 4, 6), "purple"); break;
    case "ballroom": add("the wall", "the ballroom wall behind everything", bkRect(0, 0, 100, 76), "purple"); add("the left curtain", "a long curtain on the left", [[0, 0], [16, 0], [10, 76], [0, 76]], "red"); add("the right curtain", "a long curtain on the right", [[84, 0], [100, 0], [100, 76], [90, 76]], "red");
      add("the chandelier", "the sparkly light hanging from the ceiling", bkArc(50, 6, 10, 6, 0, 180).concat([[40, 6]]), "yellow"); add("the floor", "the shiny floor", bkRect(0, 76, 100, 100), "lightblue"); break;
    case "forest": sky(); add("the left tree", "a tall tree on the left", bkRect(8, 30, 14, 80), "brown"); add("the left treetop", "the leaves on the left tree", bkBumpy(11, 26, 12, 14, 6, 0.12), "green");
      add("the right tree", "a tall tree on the right", bkRect(86, 26, 92, 80), "brown"); add("the right treetop", "the leaves on the right tree", bkBumpy(89, 22, 12, 14, 6, 0.12), "green"); add("the grass", "along the bottom of the page", bkWaves(0, 100, 78, 1, 1.5, 100), "green"); break;
    case "sea": sky(); add("the sun", "in the top left corner", bkEll(14, 12, 7, 7), "yellow"); add("the sea", "the water across the bottom", bkWaves(0, 100, 56, 1.5, 4, 100), "blue"); add("the rock", "the big rock in the sea", bkBumpy(50, 88, 30, 12, 4, 0.08), "gray"); break;
    case "room": add("the wall", "behind everything", bkRect(0, 0, 100, 76), "yellow"); add("the window", "a window on the wall", bkRect(70, 10, 90, 34), "lightblue"); add("the floor", "along the bottom of the page", bkRect(0, 76, 100, 100), "brown"); break;
    case "road": sky(); add("the field", "the field on both sides of the road", bkWaves(0, 100, 66, 1, 1.5, 100), "green"); add("the road", "the brick road winding toward you", [[46, 66], [54, 66], [80, 100], [20, 100]], "yellow"); add("the far city", "a sparkling city far away", [[40, 66], [42, 54], [45, 58], [48, 46], [51, 58], [55, 52], [58, 66]], "green"); break;
    case "theater": add("the wall", "the dark theater wall", bkRect(0, 0, 100, 100), "black"); add("the screen", "the big movie screen", bkRect(14, 8, 86, 52), "white"); add("the left curtain", "the curtain on the left of the screen", [[4, 4], [16, 4], [14, 58], [4, 58]], "red"); add("the right curtain", "the curtain on the right of the screen", [[84, 4], [96, 4], [96, 58], [86, 58]], "red"); break;
    case "jungle": add("the jungle", "the leaves behind everything", bkRect(0, 0, 100, 100), "lightgreen"); add("the big leaf", "a big leaf at the top left", bkEll(14, 12, 14, 6, 30), "green"); add("the vine", "a vine hanging down on the right", bkBand([[86, 0], [88, 16], [84, 32]], 1.6, 1.2), "green"); add("the ground", "along the bottom", bkWaves(0, 100, 80, 1, 1.5, 100), "brown"); break;
    case "night": add("the night sky", "behind everything", bkRect(0, 0, 100, 100), "blue"); add("the moon", "in the top right corner", bkEll(84, 14, 8, 8), "yellow"); add("the star", "a star in the sky", bkStar(16, 12, 3.4), "yellow"); add("the ground", "along the bottom", bkWaves(0, 100, 80, 1, 1.5, 100), "green"); break;
    default: add("the background", "the whole page behind the picture", bkRect(0, 0, 100, 100), "lightblue");
  }
  return P;
}
// One page: a place, extra things, and people or animals placed in boxes.
function peoplePage(o) {
  var parts = placeParts(o.place);
  (o.before || []).forEach(function (x) { parts.push(x); });
  (o.figs || []).forEach(function (fb) { fb[0].place(fb[1][0], fb[1][1], fb[1][2], fb[1][3], fb[2]).forEach(function (q) { if (fb[3]) q.label = q.label.replace(/^the /, "the " + fb[3] + "'s "); parts.push(q); }); });
  (o.after || []).forEach(function (x) { parts.push(x); });
  return bkAdd(bkMake({ id: bkId(o.title), title: o.title, about: o.about, group: o.group, set: o.set || "", parts: parts }));
}
function bkP(l, w, pts, c) { return { label: l, where: w, pts: pts, color: c }; }

// ---- Princesses ---------------------------------------------------------------------------------------------------
var PRINCESSES = [
  { title: "Princess Rosalie in the Garden", place: "garden", about: "Princess Rosalie stands in the castle garden in a long gown with puffy sleeves and a tiara, holding a bunch of flowers.", p: { dress: "gown", hair: "long", hat: "tiara", arms: ["hold", "down"], prop: ["bouquet"], puff: 1, necklace: 1, colors: { dress: "pink", hair: "yellow" } } },
  { title: "Princess Amara Waving", place: "castle", about: "Princess Amara stands in front of her castle with curly hair and a golden crown, waving hello with one hand.", p: { dress: "gown", hair: "curly", hat: "crown", arms: ["wave", "down"], wide: 1, necklace: 1, colors: { dress: "purple", hair: "black", skin: "brown", trim: "yellow" } } },
  { title: "Princess Lily With a Wand", place: "night", about: "Princess Lily holds up a magic wand with a star on the end under the night sky. She wears a flower crown and a long braid.", p: { dress: "gown", hair: "braid", hat: "flowers", arms: ["wave", "down"], prop: ["wand"], colors: { dress: "lightblue", hair: "orange", crown: "pink" } } },
  { title: "Princess Mei Dancing", place: "ballroom", about: "Princess Mei dances in the ballroom with her arms held out wide. Her hair is in a bun, and her wide gown swirls.", p: { dress: "gown", hair: "bun", hat: "tiara", arms: ["out", "out"], wide: 1, puff: 1, colors: { dress: "red", hair: "black", trim: "yellow" } } },
  { title: "Princess Isabella Reading", place: "room", about: "Princess Isabella reads a big book in her room. She has a ponytail and wears a tiara and a simple long dress.", p: { dress: "plain", hair: "ponytail", hat: "tiara", arms: ["hold", "hold"], prop: ["book"], colors: { dress: "green", hair: "brown" } } },
  { title: "Princess Zara the Fairy Princess", place: "garden", about: "Princess Zara is a fairy princess with a crown and a wand, standing in the garden.", p: { dress: "gown", hair: "pigtails", hat: "crown", arms: ["down", "wave"], prop: [null, "wand"], colors: { dress: "yellow", hair: "brown", skin: "brown" } } },
  { title: "Princess Nora With a Fan", place: "ballroom", about: "Princess Nora holds a pretty open fan at the ball. She wears a tiara, a sash and a necklace.", p: { dress: "gown", hair: "long", hat: "tiara", arms: ["hold", "hip"], prop: ["fan"], sash: 1, necklace: 1, colors: { dress: "blue", hair: "black", sash: "pink" } } },
  { title: "Princess Daisy With a Lantern", place: "night", about: "Princess Daisy carries a glowing lantern through the castle garden at night.", p: { dress: "gown", hair: "curly", hat: "flowers", arms: ["hold", "down"], prop: ["lantern"], colors: { dress: "pink", hair: "yellow", crown: "yellow" } } },
  { title: "Cinderella at the Ball", place: "ballroom", about: "Cinderella, from the old fairy tale, dances at the royal ball in a sparkling gown with puffy sleeves and her hair up in a bun.", p: { dress: "gown", hair: "bun", hat: "tiara", arms: ["out", "down"], wide: 1, puff: 1, necklace: 1, colors: { dress: "lightblue", hair: "yellow" } },
    after: [bkP("the clock", "the big clock on the wall, almost at midnight", bkEll(82, 26, 7, 7), "white"), bkP("the clock's hands", "the hands of the clock pointing up to twelve", [[81.5, 26], [81.5, 20], [82.5, 20], [82.5, 26]], "black")] },
  { title: "Cinderella and the Glass Slipper", place: "room", about: "Cinderella holds up the glass slipper that fits her foot. She wears a plain dress with an apron and a scarf on her head.", p: { dress: "plain", hair: "long", hat: "bonnet", arms: ["hold", "down"], prop: ["slipper"], apron: 1, colors: { dress: "brown", hair: "yellow", hat: "white" } } },
  { title: "Snow White With the Apple", place: "forest", about: "Snow White, from the old fairy tale, stands in the forest holding a shiny apple. She has short dark hair with a bow.", p: { dress: "gown", hair: "short", arms: ["hold", "down"], prop: ["apple"], puff: 1, collar: 1, colors: { dress: "red", hair: "black" } },
    after: [bkP("the bird", "a little bird flying near her", bkEll(78, 30, 4, 2.6), "blue"), bkP("the bird's wing", "the bird's wing", [[78, 30], [82, 24], [84, 30]], "lightblue")] },
  { title: "Sleeping Beauty", place: "room", about: "Sleeping Beauty, from the old fairy tale, sleeps peacefully with her eyes closed, wearing her tiara, until she wakes up.", p: { dress: "gown", hair: "long", hat: "tiara", arms: ["hold", "hold"], prop: ["rose"], asleep: 1, colors: { dress: "pink", hair: "yellow" } }, lying: 1 },
  { title: "Rapunzel in Her Tower", place: "forest", about: "Rapunzel, from the old fairy tale, looks out of the window of her tall stone tower with her very long hair hanging down.", tower: 1, p: { dress: "plain", hair: "verylong", arms: ["wave", "down"], colors: { dress: "purple", hair: "yellow" } } },
  { title: "The Princess and the Pea", place: "room", about: "In the old fairy tale, a princess tries to sleep on a tall pile of mattresses, but a tiny pea at the bottom keeps her awake.", pea: 1, p: { dress: "plain", hair: "long", hat: "crown", arms: ["out", "out"], colors: { dress: "white", hair: "brown" } } },
  { title: "The Frog Prince", place: "garden", about: "In the old fairy tale, a princess holds her golden ball by the well. A frog wearing a little crown sits on the edge of the well.", well: 1, p: { dress: "gown", hair: "long", hat: "tiara", arms: ["hold", "down"], prop: ["ball"], colors: { dress: "green", hair: "orange" } } },
  { title: "The Little Mermaid", place: "sea", about: "The little mermaid, from the old fairy tale, sits on a rock in the sea with her long hair, a shell top and a shiny fish tail.", p: { dress: "mermaid", hair: "long", arms: ["wave", "down"], bare: 1, colors: { hair: "red", tail: "green", top: "purple" } } },
  { title: "Beauty and the Rose", place: "castle", about: "Beauty, from the old fairy tale Beauty and the Beast, holds a single red rose in front of the castle.", p: { dress: "gown", hair: "long", arms: ["hold", "down"], prop: ["rose"], wide: 1, colors: { dress: "yellow", hair: "brown" } } },
  { title: "The Snow Queen", place: "night", about: "The Snow Queen, from the old fairy tale, wears a pointed crown of ice and a long gown, with snowflakes falling around her.", p: { dress: "gown", hair: "long", hat: "crown", arms: ["up", "up"], cape: 1, colors: { dress: "lightblue", hair: "white", cape: "white", crown: "lightblue" } },
    after: [bkP("the left snowflake", "a snowflake on the left", bkStar(16, 40, 4, 6), "white"), bkP("the right snowflake", "a snowflake on the right", bkStar(84, 44, 4, 6), "white")] },
  { title: "Thumbelina in a Flower", place: "garden", about: "Thumbelina, the tiny girl from the old fairy tale, stands inside a big tulip flower.", tulip: 1, p: { dress: "plain", hair: "pigtails", arms: ["wave", "wave"], colors: { dress: "pink", hair: "yellow" } } },
  { title: "The Twelve Dancing Princesses", place: "ballroom", about: "From the old fairy tale, three of the twelve dancing princesses dance together at night in their gowns.", three: 1 },
  { title: "Princess and Her Pony", place: "garden", about: "A princess with a crown stands next to her little pony in the castle garden.", pony: 1, p: { dress: "gown", hair: "curly", hat: "crown", arms: ["down", "out"], colors: { dress: "purple", hair: "brown", skin: "brown" } } },
  { title: "Princess and the Friendly Dragon", place: "castle", about: "A brave princess waves at a friendly little dragon with wings and a spiky back, in front of the castle.", dragon: 1, p: { dress: "gown", hair: "braid", hat: "tiara", arms: ["wave", "down"], colors: { dress: "red", hair: "black" } } },
  { title: "Princess With Her Kitten", place: "room", about: "A princess with a ponytail and a tiara stands in her room, and her kitten sits beside her.", kitten: 1, p: { dress: "gown", hair: "ponytail", hat: "tiara", arms: ["down", "out"], colors: { dress: "pink", hair: "orange" } } }
];
function dragonFig() {
  return quadFig({ bw: 34, bh: 18, leg: 11, legW: 5, neck: 12, neckW: 7, neckAng: 55, hw: 12, hh: 8, snout: [5, 6], nose: false, ears: "none", horns: "goat", tail: "dino", style: "spiky",
    x: { belly: 1 }, colors: { body: "green", belly: "yellow", horn: "white" } }, "standing").add("the wing", "a bat-like wing on its back", [[-4, -32], [4, -50], [10, -44], [14, -48], [16, -36], [6, -28]], "purple");
}
PRINCESSES.forEach(function (o, i) {
  var figs = [], before = [], after = o.after || [];
  var main = [20, 12, 80, 92];
  if (o.three) {
    figs.push([personFig({ dress: "gown", hair: "bun", hat: "tiara", arms: ["out", "hip"], colors: { dress: "pink", hair: "brown" } }), [4, 22, 36, 92], 0, "first princess"]);
    figs.push([personFig({ dress: "gown", hair: "long", hat: "crown", arms: ["wave", "wave"], wide: 1, colors: { dress: "blue", hair: "yellow" } }), [32, 14, 68, 94], 0, "middle princess"]);
    figs.push([personFig({ dress: "gown", hair: "curly", hat: "tiara", arms: ["hip", "out"], colors: { dress: "green", hair: "black", skin: "brown" } }), [64, 22, 96, 92], 0, "third princess"]);
  } else {
    var fig = personFig(o.p);
    if (o.lying) { fig.turn(-90); before.push(bkP("the bed", "the bed she sleeps on", bkRect(8, 60, 92, 74), "brown"), bkP("the pillow", "the soft pillow under her head", bkEll(18, 56, 9, 5), "white"), bkP("the blanket", "the blanket over the bed", bkRect(30, 54, 92, 66), "purple")); main = [10, 34, 90, 62]; figs.push([fig, main, 1]); after = [bkP("the blanket's edge", "the folded edge of the blanket", bkRect(40, 56, 92, 64), "pink")]; }
    else if (o.tower) { before.push(bkP("the tower", "the tall stone tower", bkRect(56, 20, 84, 92), "gray"), bkP("the tower roof", "the pointed roof of the tower", [[52, 20], [70, 2], [88, 20]], "red"), bkP("the window", "the window at the top of the tower", bkRect(62, 26, 78, 46), "black")); figs.push([fig, [60, 26, 80, 70], 0]); }
    else if (o.pea) { ["red", "yellow", "green", "blue", "purple", "pink"].forEach(function (c, k) { before.push(bkP(["the bottom mattress", "the second mattress", "the third mattress", "the fourth mattress", "the fifth mattress", "the top mattress"][k], "one of the mattresses piled up high", bkRect(24, 90 - k * 7 - 7, 76, 90 - k * 7), c)); }); before.push(bkP("the pea", "the tiny pea at the very bottom", bkEll(50, 93, 1.6, 1.6), "green")); figs.push([fig, [30, 10, 70, 48], 0]); }
    else if (o.well) { figs.push([fig, [10, 14, 56, 92], 0]); after = [bkP("the well", "the round stone well", bkRect(62, 68, 92, 92), "gray"), bkP("the frog", "the frog sitting on the edge of the well", bkEll(77, 63, 6, 4.5), "green"), bkP("the frog's crown", "a tiny crown on the frog's head", [[73, 59], [74, 54], [76, 57], [78, 53], [80, 57], [81, 59]], "yellow"), bkP("the frog's eye", "the frog's eye", bkEll(75, 61, 1.2, 1.2), "black")]; }
    else if (o.tulip) { before.push(bkP("the stem", "the tulip's tall stem", bkBand([[50, 100], [50, 66]], 3, 3), "green"), bkP("the leaf", "a leaf on the stem", bkEll(58, 82, 8, 3, -30), "green")); figs.push([fig, [40, 22, 60, 62], 0]); after = [bkP("the tulip", "the big tulip flower she stands in", [[34, 50], [40, 72], [60, 72], [66, 50], [58, 58], [50, 48], [42, 58]], "red")]; }
    else if (o.pony) { figs.push([fig, [4, 14, 50, 92], 0]); figs.push([quadFig(ANIMALS_Q.filter(function (a) { return a.name === "Pony"; })[0], "standing").faceRight(), [46, 40, 96, 90], 0, "pony"]); }
    else if (o.dragon) { figs.push([fig, [4, 20, 44, 94], 0]); figs.push([dragonFig().faceRight(), [42, 30, 98, 94], 0, "dragon"]); }
    else if (o.kitten) { figs.push([fig, [10, 12, 62, 94], 0]); figs.push([quadFig(ANIMALS_Q.filter(function (a) { return a.name === "Kitten"; })[0], "sitting").faceRight(), [62, 58, 92, 94], 0, "kitten"]); }
    else if (o.p.dress === "mermaid") figs.push([fig, [28, 12, 72, 84], 0]);
    else figs.push([fig, main, 0]);
  }
  peoplePage({ title: o.title, about: o.about, group: "Princesses", place: o.place, before: before, figs: figs, after: after });
});

// ---- Princes ---------------------------------------------------------------------------------------------------
var PRINCES = [
  { title: "Prince Leo With His Sword", place: "castle", about: "Prince Leo stands in front of the castle in a crown and a long cape, holding up a shining sword.", p: { dress: "tunic", hair: "short", hat: "crown", cape: 1, arms: ["down", "up"], prop: [null, "sword"], colors: { shirt: "blue", pants: "gray", cape: "red", hair: "brown" } } },
  { title: "Prince Marcus With a Shield", place: "forest", about: "Prince Marcus holds a shield with a star on it, ready for adventure in the forest.", p: { dress: "tunic", hair: "short", hat: "crown", arms: ["hold", "down"], prop: ["shield"], colors: { shirt: "green", pants: "brown", hair: "black", skin: "brown" } } },
  { title: "Prince Oliver Waving", place: "castle", about: "Prince Oliver waves hello in front of the castle. He wears a crown, a sash and tall boots.", p: { dress: "tunic", hair: "short", hat: "crown", sash: 1, arms: ["wave", "down"], colors: { shirt: "white", pants: "blue", sash: "red", hair: "yellow" } } },
  { title: "Prince Kai Playing the Lute", place: "garden", about: "Prince Kai plays a song on his lute in the castle garden. He wears a cap with a feather.", p: { dress: "tunic", hair: "short", hat: "feather", arms: ["hold", "hold"], prop: ["lute"], colors: { shirt: "purple", pants: "black", hair: "black", hat: "purple" } } },
  { title: "Prince Charming and the Slipper", place: "ballroom", about: "Prince Charming, from the tale of Cinderella, holds out the glass slipper to find who it fits.", p: { dress: "tunic", hair: "short", hat: "crown", cape: 1, arms: ["hold", "down"], prop: ["slipper"], colors: { shirt: "white", pants: "blue", cape: "blue", hair: "brown" } } },
  { title: "The Prince and the Princess Dancing", place: "ballroom", about: "A prince and a princess dance together at the royal ball, holding hands.", dance: 1 },
  { title: "The Prince and the Friendly Dragon", place: "castle", about: "A prince with a shield meets a friendly little dragon with wings in front of the castle.", dragon: 1, p: { dress: "tunic", hair: "short", hat: "crown", arms: ["hold", "down"], prop: ["shield"], cape: 1, colors: { shirt: "red", pants: "gray", cape: "blue", hair: "black" } } },
  { title: "The Prince on His Horse", place: "castle", about: "A prince stands next to his horse, ready to ride, in front of the castle.", horse: 1, p: { dress: "tunic", hair: "short", hat: "crown", arms: ["down", "out"], cape: 1, colors: { shirt: "blue", pants: "brown", cape: "purple", hair: "yellow" } } },
  { title: "Prince Reading in the Library", place: "room", about: "A young prince reads a big book in the castle library.", p: { dress: "tunic", hair: "short", hat: "crown", arms: ["hold", "hold"], prop: ["book"], colors: { shirt: "green", pants: "black", hair: "brown", skin: "brown" } } },
  { title: "The Prince and the Pauper", place: "castle", about: "From the old story, two boys who look alike swap places: one is a prince in fine clothes, and one is a poor boy in patched clothes.", pauper: 1 },
  { title: "The Frog Prince With His Crown", place: "garden", about: "From the old fairy tale, the frog prince is a big green frog wearing a golden crown, sitting by a pond.", frog: 1 },
  { title: "The Prince Bowing", place: "ballroom", about: "A polite prince with a crown and cape holds out his hand, asking a princess to dance.", p: { dress: "tunic", hair: "short", hat: "crown", cape: 1, arms: ["out", "down"], colors: { shirt: "red", pants: "white", cape: "yellow", hair: "brown" } } }
];
PRINCES.forEach(function (o) {
  var figs = [], after = [];
  if (o.dance) { figs.push([personFig({ dress: "tunic", hair: "short", hat: "crown", cape: 1, arms: ["down", "out"], colors: { shirt: "blue", pants: "white", cape: "red", hair: "brown" } }), [10, 12, 52, 94], 0, "prince"]); figs.push([personFig({ dress: "gown", hair: "long", hat: "tiara", arms: ["out", "down"], wide: 1, colors: { dress: "pink", hair: "yellow" } }), [48, 14, 92, 94], 0, "princess"]); }
  else if (o.pauper) { figs.push([personFig({ dress: "tunic", hair: "short", hat: "crown", cape: 1, arms: ["down", "out"], colors: { shirt: "purple", pants: "white", cape: "red", hair: "brown" } }), [8, 12, 50, 94], 0, "prince"]); figs.push([personFig({ dress: "tunic", hair: "short", hat: "cap", arms: ["out", "down"], pants: "shorts", colors: { shirt: "brown", pants: "gray", shorts: "gray", hair: "brown", hat: "gray" } }), [50, 12, 92, 94], 0, "poor boy"]); }
  else if (o.frog) { var fr = frogFig({ colors: { body: "green", belly: "yellow" } }, "sitting"); fr.add("the crown", "a golden crown on the frog's head", [[-7, -24], [-8, -31], [-4, -27], [0, -33], [4, -27], [8, -31], [7, -24]], "yellow"); figs.push([fr, [18, 24, 82, 90], 0]); after.push(bkP("the lily pad", "a lily pad floating on the pond", bkEll(84, 92, 10, 3), "green")); }
  else {
    var fig = personFig(o.p);
    if (o.dragon) { figs.push([fig, [4, 16, 44, 94], 0]); figs.push([dragonFig().faceRight(), [42, 30, 98, 94], 0, "dragon"]); }
    else if (o.horse) { figs.push([fig, [4, 14, 42, 94], 0]); figs.push([quadFig(ANIMALS_Q.filter(function (a) { return a.name === "Horse"; })[0], "standing").faceRight(), [40, 22, 98, 92], 0, "horse"]); }
    else figs.push([fig, [20, 10, 80, 94], 0]);
  }
  peoplePage({ title: o.title, about: o.about, group: "Princes", place: o.place, figs: figs, after: after });
});

// ---- Cartoon friends (the Sona Toon School cast) ---------------------------------------------------------------
var TOON_BASE = { bodyW: 18, bodyH: 20, headR: 11, legL: 9, legW: 4, armL: 13, armW: 3.4, tail: "" };
function toon(over) { var s = {}, k; for (k in TOON_BASE) s[k] = TOON_BASE[k]; for (k in over) s[k] = over[k]; return s; }
function withExtras(fig, extras) { extras.forEach(function (e) { fig.add(e[0], e[1], e[2], e[3]); }); return fig; }
var TOONS = [
  { name: "Biscuit the Mystery Pup", about: "Biscuit the Mystery Pup is a cream-colored puppy detective with floppy ears, a bandana and a detective cap.", pages: [["Standing", "standing", "meadow"], ["Waving", "waving", "meadow"], ["Looking for Clues", "eating", "forest"]],
    s: toon({ ears: "side", muzzle: 1, face: 0, colors: { body: "yellow", muzzle: "white", ear: "brown" }, food: ["the magnifying glass", "lightblue"] }),
    extras: function (R, hy, top) { return [["the bandana", "the bandana tied around the neck", [[-9, top + 1], [9, top + 1], [0, top + 9]], "red"], ["the detective cap", "a detective cap on the head", bkArc(0, hy - R * 0.5, R * 0.9, R * 0.6, 180, 360).concat([[-R * 1.3, hy - R * 0.5]]), "brown"]]; } },
  { name: "Jasper Jackrabbit", about: "Jasper Jackrabbit is a golden rabbit with very long ears and a bow tie. He loves math.", pages: [["Standing", "standing", "meadow"], ["Waving", "waving", "meadow"], ["Hopping", "hopping", "meadow"]],
    s: toon({ ears: "long", muzzle: 1, bigFeet: 1, tail: "stub", colors: { body: "yellow", muzzle: "white", innerEar: "pink", nose: "pink" } }),
    extras: function (R, hy, top) { return [["the bow tie", "a bow tie at the neck", [[-4, top], [0, top + 2], [4, top], [4, top + 4], [0, top + 2.4], [-4, top + 4]], "blue"]]; } },
  { name: "Zuzu the Whirlwind Wombat", about: "Zuzu the Whirlwind Wombat is a fast, round, brown wombat who spins like a whirlwind.", pages: [["Standing", "standing", "grassland"], ["Spinning", "waving", "grassland"]],
    s: toon({ ears: "small", muzzle: 1, bodyW: 24, bodyH: 22, colors: { body: "brown", muzzle: "orange" } }),
    extras: function (R, hy, top, pose) { return pose === "waving" ? [["the whirlwind", "the swirly whirlwind spinning around Zuzu", bkBand([[-20, 0], [18, -8], [-16, -18], [14, -26]], 2.4, 1.4), "lightblue"]] : []; } },
  { name: "Melody Mouse", about: "Melody Mouse is a gray mouse with big round ears who teaches music.", pages: [["Singing", "waving", "room"], ["Holding a Music Note", "eating", "room"]],
    s: toon({ ears: "big", muzzle: 0, tail: "curl", colors: { body: "gray", innerEar: "pink", nose: "pink", tail: "pink" }, food: ["the music note", "black"] }),
    extras: function (R, hy, top) { return [["the bow", "a pretty bow on her head", [[-4, hy - R], [0, hy - R + 2], [4, hy - R], [4, hy - R - 4], [0, hy - R + 1], [-4, hy - R - 4]], "pink"]]; } }
];
TOONS.forEach(function (t) {
  t.pages.forEach(function (pg) {
    var fig = uprightFig(t.s, pg[1]), S = t.s, sitting = pg[1] === "eating", by = sitting ? -S.bodyH * 0.5 - S.legW * 0.4 : -S.legL - S.bodyH * 0.42, top = by - S.bodyH / 2, hy = top - S.headR * 0.72;
    withExtras(fig, t.extras(S.headR, hy, top, pg[1]));
    peoplePage({ title: t.name + " " + pg[0], about: t.about, group: "Cartoon friends", set: t.name, place: pg[2], figs: [[fig, [16, 10, 84, 92], 0]] });
  });
});
// Pip the Songbird and Professor Hoot
["perching", "flying"].forEach(function (pose) {
  var fig = birdFig({ rx: 11, ry: 9, headR: 8, legL: 6, colors: { body: "yellow", wing: "orange", beak: "orange", leg: "orange" } }, pose);
  fig.add("the music note", "a music note floating up from Pip's song", bkEll(-20, -40, 2.4, 1.8, -20).concat([[-17.6, -40], [-17.6, -50], [-16.6, -50], [-16.6, -40]]), "purple");
  peoplePage({ title: "Pip the Songbird " + (pose === "flying" ? "Flying" : "Singing on a Branch"), about: "Pip the Songbird is a little yellow bird with a big round head who sings the letters of the alphabet.", group: "Cartoon friends", set: "Pip the Songbird", place: pose === "flying" ? "garden" : "forest", figs: [[fig, [16, 14, 84, 80], 1]] });
});
["perching", "flying"].forEach(function (pose) {
  var fig = owlFig({ colors: { body: "brown", face: "yellow", belly: "white" } }, pose), hy = -16 - 3 - 32 * 0.38;
  fig.add("the glasses", "round glasses over the eyes", bkBand([[-8, hy - 1], [8, hy - 1]], 1, 1), "black");
  fig.add("the graduation cap", "a flat square cap on the head", [[-12, hy - 12], [0, hy - 15], [12, hy - 12], [0, hy - 9]], "black");
  fig.add("the tassel", "the tassel hanging off the cap", bkBand([[0, hy - 12], [9, hy - 10], [9, hy - 4]], 0.9, 0.9), "yellow");
  peoplePage({ title: "Professor Hoot " + (pose === "flying" ? "Flying" : "Teaching"), about: "Professor Hoot is a wise brown owl who wears round glasses and a graduation cap.", group: "Cartoon friends", set: "Professor Hoot", place: "night", figs: [[fig, [14, 8, 86, 90], 1]] });
});
[["Patch and Button the Rag Dolls", "Patch and Button are two rag dolls with button eyes, yarn hair and patches. Patch has purple braids and Button has blue yarn hair.", [
  personFig({ dress: "rag", hair: "yarn", arms: ["wave", "down"], buttonEyes: 1, colors: { dress: "red", hair: "purple", skin: "white", patch: "yellow", patch2: "green" } }),
  personFig({ dress: "tunic", hair: "yarn", arms: ["down", "wave"], buttonEyes: 1, pants: "shorts", colors: { shirt: "yellow", pants: "white", shorts: "blue", hair: "blue", skin: "white" } })]],
 ["Hubert Bumbleton Catching Butterflies", "Hubert Bumbleton is a cheerful explorer in a green coat and a round hat, holding a butterfly net. He teaches shapes.", [
  personFig({ dress: "coat", hair: "short", hat: "brim", arms: ["down", "up"], prop: [null, "net"], colors: { coat: "green", shirt: "green", pants: "brown", hat: "brown", hair: "brown" } })]]].forEach(function (t, i) {
  var figs = t[2].length === 2 ? [[t[2][0], [8, 12, 50, 94], 0, "Patch"], [t[2][1], [50, 12, 92, 94], 0, "Button"]] : [[t[2][0], [20, 8, 80, 94], 0]];
  if (t[2].length === 1) figs.push([butterflyFig({ colors: { wing: "orange", wing2: "yellow", spot: "black" } }, "flying"), [70, 10, 92, 34], 1, "butterfly"]);
  peoplePage({ title: t[0], about: t[1], group: "Cartoon friends", place: i ? "garden" : "room", figs: figs });
});

// ---- Storybooks and movie classics (old stories that are free for everyone) ----------------------------------------
var G = "Storybooks and movie classics";
function animalUp(over) { return uprightFig(toon(over), over.pose || "standing"); }
var STORIES = [
  { title: "Peter Rabbit in His Blue Jacket", place: "garden", about: "Peter Rabbit, from the old storybook, wears his little blue jacket with brass buttons in the vegetable garden.", figs: function () { var f = animalUp({ ears: "long", muzzle: 1, tail: "stub", colors: { body: "brown", muzzle: "white", innerEar: "pink", nose: "pink" } }); f.add("the blue jacket", "the little blue jacket", [[-10, -32], [10, -32], [11, -18], [-11, -18]], "blue"); f.add("the jacket button", "a shiny brass button", bkEll(0, -24, 1.4, 1.4), "yellow"); return [[f, [24, 10, 76, 92], 0]]; },
    after: [bkP("the carrot", "a carrot growing in the garden", [[86, 80], [90, 80], [88, 94]], "orange"), bkP("the carrot leaves", "the green leaves of the carrot", bkSpiky(88, 77, 1.5, 4, 4), "green")] },
  { title: "Alice and the White Rabbit", place: "garden", about: "Alice, from Alice's Adventures in Wonderland, meets the White Rabbit, who wears a waistcoat and checks his pocket watch.", figs: function () { var w = animalUp({ ears: "long", muzzle: 1, pose: "eating", food: ["the pocket watch", "yellow"], colors: { body: "white", muzzle: "white", innerEar: "pink", nose: "pink" } }); w.add("the waistcoat", "the rabbit's waistcoat", [[-8, -26], [8, -26], [7, -10], [-7, -10]], "red");
    return [[personFig({ dress: "plain", hair: "long", apron: 1, arms: ["down", "out"], colors: { dress: "blue", hair: "yellow", apron: "white" } }), [6, 10, 52, 94], 0, "Alice"], [w, [56, 34, 94, 94], 0, "White Rabbit"]]; } },
  { title: "The Mad Tea Party", place: "garden", about: "From Alice in Wonderland: a long table set for a silly tea party, with a teapot, teacups and a tall hat.", figs: function () { return [[personFig({ dress: "tunic", hair: "short", hat: "tophat", bow: 1, arms: ["out", "hold"], colors: { shirt: "green", pants: "purple", hat: "black", band: "red", hair: "orange", bow: "yellow" } }), [32, 6, 68, 70], 0, "hatter"]]; },
    after: [bkP("the table", "the long tea table", bkRect(8, 64, 92, 72), "brown"), bkP("the tablecloth", "the cloth hanging over the front of the table", [[8, 72], [92, 72], [88, 84], [12, 84]], "white"), bkP("the teapot", "the round teapot on the table", bkEll(20, 58, 7, 6), "pink"), bkP("the teapot spout", "the spout of the teapot", [[13, 58], [8, 52], [10, 51], [14, 55]], "pink"), bkP("the left teacup", "a teacup on the table", bkArc(76, 60, 4, 4, 0, 180).concat([[72, 60]]), "yellow"), bkP("the right teacup", "another teacup", bkArc(86, 60, 4, 4, 0, 180).concat([[82, 60]]), "lightblue")] },
  { title: "Dorothy and Toto on the Road", place: "road", about: "Dorothy, from The Wonderful Wizard of Oz book, walks down the yellow brick road in her checked dress and silver shoes, with her little dog Toto.", figs: function () { return [[personFig({ dress: "plain", hair: "pigtails", arms: ["hold", "down"], prop: ["basket"], colors: { dress: "lightblue", hair: "brown", shoes: "gray" } }), [16, 12, 56, 94], 0, "Dorothy"], [quadFig(ANIMALS_Q.filter(function (a) { return a.name === "Puppy"; })[0], "standing").faceRight(), [58, 66, 86, 94], 0, "Toto"]]; } },
  { title: "The Scarecrow", place: "road", about: "The Scarecrow, from The Wonderful Wizard of Oz book, has a straw hat, a patched shirt and straw sticking out of his sleeves.", figs: function () { return [[personFig({ dress: "tunic", hair: "", hat: "straw", arms: ["out", "out"], colors: { shirt: "blue", pants: "brown", skin: "yellow", hat: "yellow", glove: "yellow" } }), [16, 8, 84, 94], 0]]; } },
  { title: "The Tin Man", place: "forest", about: "The Tin Man, from The Wonderful Wizard of Oz book, is made of tin, wears a funnel for a hat and carries an axe.", figs: function () { return [[personFig({ dress: "tunic", hair: "", hat: "funnel", arms: ["down", "hold"], prop: [null, "axe"], colors: { shirt: "gray", pants: "gray", skin: "gray", shoes: "gray", belt: "gray", cheeks: "gray" } }), [20, 6, 80, 94], 0]]; } },
  { title: "The Cowardly Lion", place: "forest", about: "The Cowardly Lion, from The Wonderful Wizard of Oz book, stands on two legs with a big mane and a bow in his hair.", figs: function () { var f = animalUp({ ears: "round", muzzle: 1, bodyW: 20, colors: { body: "yellow", muzzle: "white" } }); f.p.unshift({ label: "the mane", where: "the big fluffy mane around the head", pts: bkBumpy(0, -45, 16, 16, 10, 0.15), color: "orange" }); f.add("the bow", "a bow in the lion's mane", [[-4, -60], [0, -58], [4, -60], [4, -56], [0, -58.5], [-4, -56]], "red"); return [[f, [20, 10, 80, 92], 0]]; } },
  { title: "Pinocchio", place: "room", about: "Pinocchio, the wooden puppet from the old Italian story, wears a cap and shorts, and his long nose grows when he fibs.", figs: function () { return [[personFig({ dress: "tunic", hair: "short", hat: "pointy", nose: "long", bow: 1, pants: "shorts", arms: ["hip", "wave"], colors: { shirt: "red", pants: "white", shorts: "yellow", hat: "red", skin: "orange", hair: "black", bow: "blue" } }), [20, 6, 80, 94], 0]]; } },
  { title: "Little Red Riding Hood", place: "forest", about: "Little Red Riding Hood, from the old fairy tale, walks through the woods in her red hooded cape, carrying a basket for her grandmother.", figs: function () { return [[personFig({ dress: "plain", hair: "long", hat: "hood", cape: 1, arms: ["hold", "down"], prop: ["basket"], colors: { dress: "blue", hair: "yellow", cape: "red", hood: "red" } }), [18, 10, 62, 94], 0], [quadFig(ANIMALS_Q.filter(function (a) { return a.name === "Wolf"; })[0], "sitting").faceRight(), [64, 46, 92, 92], 0, "wolf"]]; } },
  { title: "Goldilocks and the Three Bowls", place: "room", about: "Goldilocks, from the old story of the three bears, has curly golden hair and holds a spoon by three bowls of porridge on the table.", figs: function () { return [[personFig({ dress: "plain", hair: "curly", arms: ["down", "hold"], colors: { dress: "pink", hair: "yellow" } }), [8, 10, 46, 94], 0, "Goldilocks"]]; },
    after: [bkP("the table", "the wooden table", bkRect(50, 70, 96, 76), "brown"), bkP("the table leg", "the leg of the table", bkRect(70, 76, 76, 96), "brown"), bkP("the big bowl", "the great big bowl for Papa Bear", bkArc(60, 66, 7, 5, 0, 180).concat([[53, 66]]), "blue"), bkP("the middle bowl", "the middle-sized bowl for Mama Bear", bkArc(74, 66, 5.5, 4, 0, 180).concat([[68.5, 66]]), "green"), bkP("the little bowl", "the wee little bowl for Baby Bear", bkArc(87, 66, 4, 3, 0, 180).concat([[83, 66]]), "red")] },
  { title: "Jack and the Beanstalk", place: "garden", about: "Jack, from the old fairy tale, climbs a giant beanstalk that grows all the way up into the clouds.", figs: function () { var j = personFig({ dress: "tunic", hair: "short", arms: ["up", "up"], colors: { shirt: "green", pants: "brown", hair: "orange" } }); return [[j, [30, 26, 62, 66], 1, "Jack"]]; },
    before: [bkP("the beanstalk", "the giant beanstalk growing up to the sky", bkBand([[50, 100], [44, 70], [56, 40], [48, 10], [52, 0]], 7, 5), "green"), bkP("the big leaf", "a big leaf on the beanstalk", bkEll(64, 56, 9, 4, -20), "lightgreen"), bkP("the cloud", "the fluffy cloud at the top", bkBumpy(50, 6, 24, 7, 6, 0.2), "white")] },
  { title: "Humpty Dumpty", place: "garden", about: "Humpty Dumpty, from the Mother Goose rhyme, sits on top of a brick wall. He is a big egg with a face, a bow tie and little arms and legs.", figs: function () { return []; },
    after: [bkP("the wall", "the brick wall he sits on", bkRect(20, 62, 80, 96), "red"), bkP("Humpty Dumpty", "the big egg sitting on the wall", bkEll(50, 44, 15, 19), "white"), bkP("the bow tie", "his bow tie", [[44, 54], [50, 57], [56, 54], [56, 60], [50, 57.5], [44, 60]], "blue"), bkP("the left eye", "his left eye", bkEll(45, 40, 1.6, 2), "black"), bkP("the right eye", "his right eye", bkEll(55, 40, 1.6, 2), "black"), bkP("the smile", "his big smile", bkArc(50, 46, 5, 3, 0, 180), "red"), bkP("the left leg", "his little left leg hanging down", bkBand([[45, 62], [44, 74]], 2, 2), "blue"), bkP("the right leg", "his little right leg hanging down", bkBand([[55, 62], [56, 74]], 2, 2), "blue")] },
  { title: "Hey Diddle Diddle", place: "night", about: "From the Mother Goose rhyme: the cow jumped over the moon!", figs: function () { var c = quadFig(ANIMALS_Q.filter(function (a) { return a.name === "Cow"; })[0], "running"); return [[c, [10, 8, 70, 46], 1, "cow"]]; },
    after: [bkP("the big moon", "the round moon the cow jumps over", bkEll(46, 62, 12, 12), "yellow"), bkP("the dish", "the dish running away", bkEll(80, 86, 8, 3), "white"), bkP("the spoon", "the spoon running with the dish", bkBand([[88, 80], [94, 70]], 1.6, 3, true), "gray")] },
  { title: "The Tortoise and the Hare", place: "garden", about: "From the old fable: the slow and steady tortoise walks on toward the finish, while the speedy hare naps under a tree.", figs: function () { return [[turtleFig({ colors: { skin: "gray", shell: "brown", plate: "yellow" } }, "walking"), [8, 64, 44, 92], 0, "tortoise"], [quadFig(ANIMALS_Q.filter(function (a) { return a.name === "Rabbit"; })[0], "sleeping").faceRight(), [54, 62, 92, 90], 0, "hare"]]; },
    after: [bkP("the finish flag", "the flag at the finish line", [[46, 40], [46, 30], [56, 35]], "red"), bkP("the flag pole", "the pole holding the flag", bkRect(45, 30, 47, 90), "brown")] },
  { title: "Puss in Boots", place: "castle", about: "Puss in Boots, the clever cat from the old fairy tale, stands on two legs in tall boots and a hat with a feather.", figs: function () { var f = personFig({ dress: "tunic", hair: "", hat: "feather", cape: 1, arms: ["hip", "out"], colors: { shirt: "red", pants: "orange", skin: "orange", hat: "black", cape: "blue", shoes: "black", cheeks: "white" } }); f.add("the left ear", "a pointed cat ear", [[-6, -72], [-7, -79], [-2, -75]], "orange"); f.add("the right ear", "a pointed cat ear", [[6, -72], [7, -79], [2, -75]], "orange"); return [[f, [20, 6, 80, 94], 0]]; } },
  { title: "The Gingerbread Man", place: "room", about: "The Gingerbread Man, from the old story, is a cookie with icing, gumdrop buttons and a big smile. Run, run, as fast as you can!", figs: function () { return []; },
    after: [bkP("the gingerbread man", "the cookie man in the middle", bkSmooth([[50, 18], [58, 22], [58, 32], [74, 38], [72, 46], [58, 44], [62, 80], [54, 82], [50, 64], [46, 82], [38, 80], [42, 44], [28, 46], [26, 38], [42, 32], [42, 22], [50, 18]], 3), "brown"),
      bkP("the left eye", "his left eye", bkEll(47, 26, 1.5, 1.5), "black"), bkP("the right eye", "his right eye", bkEll(53, 26, 1.5, 1.5), "black"), bkP("the smile", "his icing smile", bkArc(50, 30, 3.5, 2, 0, 180), "white"),
      bkP("the top button", "a gumdrop button", bkEll(50, 42, 2, 2), "red"), bkP("the middle button", "a gumdrop button", bkEll(50, 50, 2, 2), "green"), bkP("the bottom button", "a gumdrop button", bkEll(50, 58, 2, 2), "yellow")] },
  { title: "Hansel and Gretel's Candy House", place: "forest", about: "From the old fairy tale: a little house in the woods made of cake and candy, with a candy cane door and gumdrops on the roof.", figs: function () { return []; },
    after: [bkP("the house", "the gingerbread walls", bkRect(28, 46, 72, 84), "brown"), bkP("the roof", "the frosting roof", [[22, 48], [50, 22], [78, 48]], "white"), bkP("the door", "the candy door", bkRect(44, 64, 56, 84), "pink"), bkP("the window", "the round lollipop window", bkEll(36, 56, 4.5, 4.5), "yellow"),
      bkP("the candy cane", "a candy cane by the door", bkBand([[62, 84], [62, 66], [66, 62], [69, 66]], 2.2, 2.2), "red"), bkP("the left gumdrop", "a gumdrop on the roof", bkEll(40, 40, 2.6, 2.4), "green"), bkP("the right gumdrop", "a gumdrop on the roof", bkEll(60, 40, 2.6, 2.4), "purple")] },
  { title: "Robin Hood", place: "forest", about: "Robin Hood, from the old English legends, lives in Sherwood Forest. He wears green and a cap with a feather, and carries a bow.", figs: function () { return [[personFig({ dress: "tunic", hair: "short", hat: "feather", arms: ["down", "hold"], prop: [null, "bow"], colors: { shirt: "green", pants: "brown", hat: "green", hair: "brown" } }), [20, 8, 80, 94], 0]]; } },
  { title: "Peter Pan Flying", place: "night", about: "Peter Pan, the boy who never grows up from the old storybook, flies through the night sky past the moon.", figs: function () { var f = personFig({ dress: "tunic", hair: "short", hat: "feather", arms: ["up", "out"], colors: { shirt: "green", pants: "green", hat: "green", hair: "orange", feather: "red" } }); f.turn(60); return [[f, [10, 18, 80, 76], 1]]; } },
  { title: "Mowgli and the Bear", place: "jungle", about: "Mowgli, the jungle boy from The Jungle Book stories, sits with his friend the big bear who teaches him the ways of the jungle.", figs: function () { return [[personFig({ dress: "tunic", hair: "short", arms: ["wave", "down"], pants: "shorts", colors: { shirt: "brown", skin: "brown", pants: "brown", shorts: "red", hair: "black" } }), [8, 30, 44, 94], 0, "Mowgli"], [uprightFig(ANIMALS_U.filter(function (a) { return a.name === "Grizzly Bear"; })[0], "sitting"), [44, 18, 96, 94], 0, "bear"]]; } },
  { title: "Mother Goose and Her Goose", place: "garden", about: "Mother Goose, who tells the old nursery rhymes, wears a tall pointy hat and stands beside her goose.", figs: function () { return [[personFig({ dress: "plain", hair: "bun", hat: "pointy", apron: 1, arms: ["down", "out"], colors: { dress: "purple", hair: "white", hat: "black", apron: "white" } }), [6, 8, 50, 94], 0, "Mother Goose"], [birdFig(BIRDS.filter(function (a) { return a.name === "Goose"; })[0], "standing").faceRight(), [52, 40, 94, 94], 0, "goose"]]; } },
  { title: "The Three Little Pigs", place: "garden", about: "From the old story: three little pigs and their three houses, one of straw, one of sticks and one of bricks.", figs: function () { var pig = function () { return uprightFig(toon({ ears: "pointed", muzzle: 1, bigNose: 1, colors: { body: "pink", muzzle: "pink", nose: "pink" } }), "standing"); }; return [[pig(), [6, 62, 30, 96], 0, "first pig"], [pig(), [38, 62, 62, 96], 0, "second pig"], [pig(), [70, 62, 94, 96], 0, "third pig"]]; },
    before: [bkP("the straw house", "the house of straw on the left", bkRect(6, 34, 30, 60), "yellow"), bkP("the straw roof", "the straw house's roof", [[4, 36], [18, 22], [32, 36]], "yellow"), bkP("the stick house", "the house of sticks in the middle", bkRect(38, 34, 62, 60), "brown"), bkP("the stick roof", "the stick house's roof", [[36, 36], [50, 22], [64, 36]], "brown"), bkP("the brick house", "the house of bricks on the right", bkRect(70, 34, 94, 60), "red"), bkP("the brick roof", "the brick house's roof", [[68, 36], [82, 22], [96, 36]], "gray")] },
  { title: "The Ugly Duckling Grows Up", place: "garden", about: "From the old fairy tale: the little gray duckling grows up into a beautiful white swan.", figs: function () { var sw = BIRDS.filter(function (a) { return a.name === "Swan"; })[0], du = { rx: 9, ry: 6, headR: 4, legL: 4, beak: "flat", beakLen: 3, colors: { body: "gray", beak: "black", leg: "gray" } }; return [[birdFig(du, "swimming"), [8, 70, 34, 90], 0, "duckling"], [birdFig(sw, "swimming").faceRight(), [40, 30, 94, 90], 0, "swan"]]; },
    before: [bkP("the pond", "the pond along the bottom", bkEll(50, 90, 52, 12), "blue")] },
  { title: "The Pied Piper", place: "castle", about: "The Pied Piper, from the old legend, plays his flute in a colorful coat and a cap with a feather.", figs: function () { return [[personFig({ dress: "coat", hair: "short", hat: "feather", arms: ["hold", "hold"], prop: [null, "pipe"], colors: { coat: "red", shirt: "yellow", pants: "yellow", hat: "red", hair: "brown" } }), [20, 8, 80, 94], 0]]; } }
];
STORIES.forEach(function (o) { peoplePage({ title: o.title, about: o.about, group: G, place: o.place, before: o.before, figs: o.figs(), after: o.after }); });
// a night at the movies
peoplePage({ title: "A Night at the Movies", group: G, place: "theater", about: "A movie theater with a big screen, red curtains, rows of seats and a bucket of popcorn.", after: [
  bkP("the moon on the screen", "a moon in the movie on the screen", bkEll(70, 22, 6, 6), "yellow"), bkP("the castle on the screen", "a castle in the movie on the screen", [[30, 52], [30, 34], [34, 34], [34, 30], [38, 30], [38, 34], [44, 34], [44, 30], [48, 30], [48, 52]], "gray"),
  bkP("the back row of seats", "the row of seats in the back", bkRect(4, 62, 96, 74), "red"), bkP("the front row of seats", "the row of seats in the front", bkRect(0, 78, 100, 92), "purple"),
  bkP("the popcorn bucket", "the striped popcorn bucket on a seat", [[40, 70], [60, 70], [57, 96], [43, 96]], "red"), bkP("the popcorn", "the fluffy popcorn piled on top", bkBumpy(50, 68, 11, 5, 6, 0.3), "yellow")] });
peoplePage({ title: "Movie Popcorn and a Drink", group: G, place: "plain", about: "A big striped bucket of popcorn and a cup with a straw, ready for a movie.", after: [
  bkP("the popcorn bucket", "the striped bucket on the left", [[14, 40], [52, 40], [46, 92], [20, 92]], "red"), bkP("the white stripe", "a white stripe on the bucket", [[28, 40], [36, 40], [34, 92], [30, 92]], "white"),
  bkP("the popcorn", "the popcorn piled high on top", bkBumpy(33, 36, 21, 10, 7, 0.3), "yellow"), bkP("the cup", "the drink cup on the right", [[60, 44], [86, 44], [82, 92], [64, 92]], "blue"), bkP("the lid", "the lid on the cup", bkRect(58, 40, 88, 46), "white"), bkP("the straw", "the straw sticking out of the lid", bkBand([[74, 42], [78, 14]], 2.4, 2.4), "pink")] });
peoplePage({ title: "The Movie Camera", group: G, place: "plain", about: "An old-time movie camera with two big film reels on top, a lens in front and three legs.", after: [
  bkP("the left leg", "a leg of the stand", bkBand([[46, 66], [30, 96]], 2.4, 2.4), "brown"), bkP("the middle leg", "a leg of the stand", bkBand([[50, 66], [50, 96]], 2.4, 2.4), "brown"), bkP("the right leg", "a leg of the stand", bkBand([[54, 66], [70, 96]], 2.4, 2.4), "brown"),
  bkP("the back reel", "the film reel at the back", bkEll(38, 30, 12, 12), "gray"), bkP("the front reel", "the film reel at the front", bkEll(62, 30, 12, 12), "gray"),
  bkP("the camera body", "the box of the camera", bkRect(28, 42, 72, 66), "black"), bkP("the lens", "the round lens on the front", bkRect(72, 48, 86, 60), "gray"), bkP("the lens glass", "the glass of the lens", bkEll(87, 54, 3, 5), "lightblue")] });
peoplePage({ title: "The Clapperboard", group: G, place: "plain", about: "A clapperboard, the striped board they clap to start filming a movie scene. Lights, camera, action!", after: [
  bkP("the board", "the main board", bkRect(18, 42, 82, 86), "black"), bkP("the clapper", "the striped clapper on top, tipped open", [[18, 38], [80, 22], [82, 30], [20, 46]], "white"),
  bkP("the first stripe", "a stripe on the clapper", [[30, 35], [38, 33], [42, 42], [34, 44]], "black"), bkP("the second stripe", "a stripe on the clapper", [[50, 30], [58, 28], [62, 37], [54, 39]], "black"),
  bkP("the star", "a gold star on the board", bkStar(50, 64, 10), "yellow")] });
