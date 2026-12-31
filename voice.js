// SPDX-License-Identifier: AGPL-3.0-or-later
// Awesome Blind Artists: the voices. AAVoice.split cuts text into short pieces and writes it the way
// people say it; the Linux app uses it too. On Windows and Android the app around this page makes each
// piece with Piper (AppNative.make), and they are played here one after another. In a plain web
// browser the voice of the device talks instead.
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
"use strict";
var AAVoice = (function () {
var VOICES = { kristin: "Kristin, a woman", joe: "Joe, a man" };
var ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" "), TENS = ",,twenty,thirty,forty,fifty,sixty,seventy,eighty,ninety".split(",");
function two(n) { return n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? "-" + ONES[n % 10] : ""); }
// 1877 is eighteen seventy-seven, and the 1880s are the eighteen eighties.
function year(y, s) {
  var n = parseInt(y, 10), a = Math.floor(n / 100), b = n % 100;
  if (s) { var w = b === 0 ? (n === 2000 ? "two thousand" : two(a) + " hundred") : two(a) + " " + two(b); return /y$/.test(w) ? w.slice(0, -1) + "ies" : w + "s"; }
  if (n >= 2000 && n < 2010) return "two thousand" + (b ? " " + two(b) : "");
  return two(a) + (b === 0 ? " hundred" : b < 10 ? " oh " + two(b) : " " + two(b));
}
// Names said the way people usually say them in English. The voice alone gets these wrong.
var NAMES = {}; "Wampanoag:Wompa-nohag,Lenape:Luh-nahpay,Oneida:Oh-nyda,Muscogee:Muss-kohghee,Kiowa:Kyoh-wah,Osage:Oh-sage,Hidatsa:Hidahtsa,Lakota:Lahkota,Shoshone:Shoh-shoh-nee,Paiute:Pie-yute,Yaqui:Yah-kee,Washoe:Wahsho,Yakama:Yakkamuh,Hupa:Hoopa,Tlingit:Klinkit,Tsimshian:Simshian,Makah:Muh-kah,Haida:Hyda,Acoma:Akkamuh,Cahuilla:Kah-weeah,Ohlone:Oh-lohnee,Duwamish:Doo-wahmish,Suquamish:Suh-kwahmish,Geronimo:Juh-ronnimoh,Tecumseh:Tuh-cumsuh,Sacagawea:Sackaga-weeah,Sequoyah:Suh-quoyah,Picotte:Pih-cot,Washakie:Washakee,Haudenosaunee:Hohdenna-shohnee,Anishinaabe:Ah-nishih-nahbay,Chiricahua:Cheery-kahwah,Nimiipuu:Nee-meepoo,Wallowa:Wuh-lowwah,Dine:Dinneh,Nde:Inday,Pequot:Peekwot,Arapaho:Uh-rappahoe,O'odham:Oh-ohdum,Nampeyo:Nam-payo,Bosque:Boskay,Niobrara:Nyo-brairuh,Tatanka:Tah-tahnka,Iyotake:Ee-yo-tahkay,Tasunke:Tah-shoonkay,Mahpiya:Mah-peeya,Luta:Loota,sunka:shoonka,wakan:wah-kahn"
  .split(",").forEach(function (x) { x = x.split(":"); NAMES[x[0]] = x[1]; });
var NAME = new RegExp("\\b(" + Object.keys(NAMES).join("|") + ")(?=s?\\b)", "g");
var NOT_AN_END = /(?:^|[\s("'])(?:Mr|Mrs|Ms|Dr|St|Rev|Col|Gen|Capt|Lieut|Lt|No|vs|[A-Z])\.$/;
function people(t) {
  return t.replace(/\b(1[1-9]\d\d|20\d\d)(s?)\b(?!,\d)/g, function (_m, y, s) { return year(y, s); }).replace(NAME, function (m) { return NAMES[m]; }).replace(/--+/g, ", ").replace(/[*_]/g, "");
}
// Voices can babble when a very short piece ends with a period or with nothing. An exclamation point
// cures it, and sounds just as calm.
function tidy(t) {
  if (/[A-Za-z0-9]$/.test(t)) t += ".";
  return /[^.]\.$/.test(t) && t.split(/\s+/).length <= 3 ? t.slice(0, -1) + "!" : t;
}
// Short pieces, so that the first words come quickly.
function split(text, plain) {
  var out = [], cur = "";
  String(text).split(/\n+/).forEach(function (line) {
    var words = line.trim().split(/\s+/), s = "";
    words.forEach(function (w, i) {
      s += (s ? " " : "") + w;
      if (i === words.length - 1 || (/[.!?]["'”’)]*$/.test(w) && !NOT_AN_END.test(s))) { add(s); s = ""; }
    });
  });
  function add(s) {
    if (!/[A-Za-z0-9]/.test(s)) return;
    // A very short piece goes with the one after it: "Eagle. The eagle stands for love."
    cur = cur ? cur + " " + s : s; if (cur.length < 14) return;
    while (cur.length > 200) { var c = cur.lastIndexOf(", ", 185); if (c < 40) c = cur.lastIndexOf("; ", 185); if (c < 40) c = cur.lastIndexOf(" ", 185); if (c < 40) break; out.push(cur.slice(0, c + 1).trim()); cur = cur.slice(c + 1).trim(); }
    out.push(cur); cur = "";
  }
  if (cur) { if (out.length && out[out.length - 1].length < 120) out[out.length - 1] += " " + cur; else out.push(cur); }
  return out.map(function (s) { return plain ? s : tidy(people(s)); });
}
// ---- Playing, on Windows and Android. Short lines are kept, so they come at once the next time.
var id = 0, queue = [], player = null, playing = null, native = null, failed = 0, said = [], kept = {}, keptNames = [];
function setup(n) {
  native = n;
  if (n.onVoice) n.onVoice(function (i, wav) { got(i, wav ? URL.createObjectURL(new Blob([wav], { type: "audio/wav" })) : ""); }); else window.appVoice = got;
  player = new Audio(); player.addEventListener("ended", done); player.addEventListener("error", function () { if (playing) { failed++; done(); } });
}
function got(i, url) { var q = queue.filter(function (q) { return q.id === i; })[0]; if (!q) { free(url); return; } q.url = url; q.ready = true; if (url && q.text.length <= 60) keep(q); next(); }
function keep(q) { if (kept[q.key]) return; kept[q.key] = q.url; q.kept = true; keptNames.push(q.key); if (keptNames.length > 150) { var k = keptNames.shift(), u = kept[k]; delete kept[k]; if (!(playing && playing.url === u) && !queue.some(function (x) { return x.url === u; })) free(u); } }
function free(url) { if (!url) return; if (/^blob:/.test(url)) URL.revokeObjectURL(url); else if (native.free) native.free(url); }
function letGo(q) { if (!q.kept) free(q.url); }
function done() { var p = playing; playing = null; if (p) { letGo(p); said.push(p.text); if (said.length > 200) said.shift(); } next(); }
function next() {
  if (playing || !queue.length || !queue[0].ready) return;
  playing = queue.shift(); if (!playing.url) { failed++; playing = null; next(); return; }
  player.src = playing.url; var mine = playing, p = player.play(); if (p && p.catch) p.catch(function () { if (playing === mine) { failed++; done(); } });
}
function stop() { if (!native) return; native.drop(id); queue.forEach(letGo); queue = []; if (playing) { var p = playing; playing = null; player.pause(); letGo(p); } }
function say(text, urgent, rate, who) {
  if (urgent) stop();
  split(text).forEach(function (s) {
    var key = who + "|" + rate + "|" + s, q = { id: ++id, text: s, key: key, ready: false, url: "", kept: false }; queue.push(q);
    if (kept[key]) { q.url = kept[key]; q.ready = q.kept = true; } else native.make(q.id, who, rate, s);
  });
  next();
}
return { VOICES: VOICES, split: split, setup: setup, say: say, stop: stop, said: said, state: function () { return { waiting: queue.length, playing: !!playing, failed: failed, kept: keptNames.length }; } };
})();
