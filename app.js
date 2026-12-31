// SPDX-License-Identifier: AGPL-3.0-or-later
// Awesome Blind Artists for phones (Android), Windows and web browsers (iPhone too).
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
// The drawing rules, the words that describe a picture, and the sounds are the same files the Linux app uses.
"use strict";
const NAME = "Awesome Blind Artists";
const $ = id => document.getElementById(id);
const native = window.AppNative || null;
const PIPER = !!(native && native.make);      // Windows and Android make Piper voices; a web page uses the device's voice
if (PIPER) AAVoice.setup(native);
const KEY = "awesomeartists";
function load() { try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && v.users) return v; } catch (e) { /* none yet */ } return { last: null, users: {} }; }
const P = load();
function persist() { if (!user) return; try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) { say("Could not save. The storage for this app may be full.", true); } }
const DEFAULTS = { speech: true, voice: "kristin", rate: 1, sounds: true, effectsVolume: 70, tones: true, big: false, contrast: false, signature: "", autoSign: false, signCorner: "bottomright", signColor: "black" };
function fillSettings(s) { s = s || {}; for (const k in DEFAULTS) if (!(k in s)) s[k] = DEFAULTS[k]; for (const k of Object.keys(s)) if (!(k in DEFAULTS)) delete s[k]; if (!AAVoice.VOICES[s.voice]) s.voice = "kristin"; return s; }
let user = null, S = fillSettings({}), guestSave = newSave();
const prof = () => user ? P.users[user] : null;
function save() { const p = prof(); if (!p) { guestSave = fixSave(guestSave); return guestSave; } p.save = fixSave(p.save); return p.save; }
async function hashPin(pin, salt) {
  const text = salt + ":" + pin;
  if (window.crypto && crypto.subtle) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join(""); }
  let h = 2166136261; for (const c of text) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return "f" + h.toString(16);
}

// ---- Speech and sound ------------------------------------------------------------------------------
let alt = false;
function say(text, urgent) {
  if (!text) return;
  alt = !alt; $("status").textContent = text + (alt ? "" : " ");
  if (!S.speech) return;
  if (PIPER) AAVoice.say(text, !!urgent, S.rate, S.voice);
  else if (window.speechSynthesis) { if (urgent) speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.rate = S.rate; u.lang = "en-US"; speechSynthesis.speak(u); }
}
function hush() { if (PIPER) AAVoice.stop(); else if (window.speechSynthesis) speechSynthesis.cancel(); }
let ac = null; const buffers = {};
function audioCtx() {
  if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: SK.SOUND_RATE }); } catch (e) { try { ac = new AudioContext(); } catch (e2) { ac = null; } } }
  if (ac && ac.state === "suspended") ac.resume();
  return ac;
}
function play(name, vol) {
  if (!S.sounds) return; const a = audioCtx(); if (!a) return;
  if (!buffers[name]) { const b = SK.makeSound(name); const buf = a.createBuffer(2, b.l.length, SK.SOUND_RATE); buf.copyToChannel(b.l, 0); buf.copyToChannel(b.r, 1); buffers[name] = buf; }
  const src = a.createBufferSource(); src.buffer = buffers[name];
  const g = a.createGain(); g.gain.value = (vol === undefined ? 1 : vol) * S.effectsVolume / 100;
  src.connect(g).connect(a.destination); src.start();
}
function applyLooks() { document.body.classList.toggle("contrast", !!S.contrast); document.body.classList.toggle("big", !!S.big); }

// ---- Building pages ----------------------------------------------------------------------------------
let backFn = null, pageId = "";
function el(tag, props, kids) {
  const e = document.createElement(tag);
  for (const k in props || {}) { if (k === "text") e.textContent = props[k]; else if (k === "cls") e.className = props[k]; else e.setAttribute(k, props[k]); }
  for (const kid of kids || []) if (kid) e.appendChild(kid);
  return e;
}
function btn(label, fn, desc) {
  const b = el("button", { type: "button", text: label });
  if (desc) { b.setAttribute("aria-description", desc); b.title = desc; }
  b.addEventListener("click", () => { audioCtx(); play("click", 0.5); fn(); });
  return b;
}
const p_ = (text, cls) => el("p", { text: text, cls: cls || "" });
const h2 = text => el("h2", { text: text });
const row = kids => el("div", { cls: "row" }, kids);
function field(label, id, value, kind) { const inp = el("input", { type: kind || "text", id: id, autocomplete: "off" }); inp.value = value || ""; return [el("label", { for: id, text: label }), inp]; }
function select(label, id, items, value, onChange) {
  const s = el("select", { id: id }); for (const [v, t] of items) { const o = el("option", { value: v, text: t }); if (v === value) o.selected = true; s.appendChild(o); }
  s.addEventListener("change", () => onChange(s.value));
  return el("span", { cls: "pick" }, [el("label", { for: id, text: label }), s]);
}
function page(id, title, kids, focus, back) {
  pageId = id; backFn = back || null;
  const m = $("main"); m.innerHTML = "";
  const h = el("h1", { text: title, tabindex: "-1" }); m.appendChild(h);
  for (const k of kids.flat()) if (k) m.appendChild(k);
  document.title = title === NAME ? NAME : title + " - " + NAME; (focus || h).focus(); window.scrollTo(0, 0);
}

// ---- Profiles ------------------------------------------------------------------------------------------
function signInPage(first) {
  user = null;
  const names = Object.keys(P.users).sort((a, b) => (b === P.last) - (a === P.last) || a.localeCompare(b));
  const people = names.map(n => btn(n, () => signIn(n), (P.users[n].salt ? "Has a password. " : "") + fixSave(P.users[n].save).pictures.length + " drawings"));
  const fresh = btn("New person", () => newPersonPage(), "Make a profile to keep your drawings");
  page("signin", "Who is drawing today?", [p_(names.length ? "Choose your name. Your drawings and settings are kept for you." : "Make a profile to keep your drawings, or continue as a guest."),
    ...people, fresh, btn("Continue as a guest", () => useProfile(null), "Drawings are not kept"), btn("Help", () => helpPage(() => signInPage()))], people[0] || fresh);
  say((first ? "Welcome to " + NAME + "! Draw with the keyboard or a touch screen, and hear what you drew. " : "") + "Who is drawing today? Choose your name, make a new profile, or continue as a guest.", true);
}
function signIn(n) {
  const u = P.users[n]; if (!u.salt) { useProfile(n); return; }
  const [l, inp] = field("Password", "pw", "", "password");
  const go = async () => { if (await hashPin(inp.value, u.salt) === u.hash) useProfile(n); else { play("wrong"); say("That password is not right. Try again.", true); inp.value = ""; inp.focus(); } };
  inp.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); go(); } });
  page("password", "Password for " + n, [l, inp, btn("Sign in", go), btn("Back", () => signInPage())], inp, () => signInPage());
  say("Type the password for " + n + ", then press Sign in.", true);
}
function newPersonPage() {
  const [nl, name] = field("Your name", "nm"), [l1, pw] = field("Password (you can leave it empty)", "p1", "", "password"), [l2, pw2] = field("Type the password again", "p2", "", "password");
  name.maxLength = 30;
  const make = btn("Make my profile", async () => {
    const n = name.value.trim(); let err = "";
    if (!n) err = "Type your name first."; else if (Object.keys(P.users).some(k => k.toLowerCase() === n.toLowerCase())) err = "There is already a profile called " + n + "."; else if (pw.value !== pw2.value) err = "The two passwords are not the same.";
    if (err) { play("wrong"); say(err, true); return; }
    const salt = pw.value ? Math.random().toString(36).slice(2) + Date.now().toString(36) : "";
    P.users[n] = { salt: salt, hash: salt ? await hashPin(pw.value, salt) : "", settings: fillSettings({}), save: newSave() };
    user = n; persist(); useProfile(n, true);
  });
  page("newperson", "New profile", [nl, name, l1, pw, l2, pw2, make, btn("Back", () => signInPage())], name, () => signInPage());
  say("Let's make your profile. Type your name. A password is only needed if you want one. Then press Make my profile.", true);
}
function useProfile(n, fresh) {
  user = n;
  if (n) { const u = P.users[n]; u.settings = fillSettings(u.settings); u.save = fixSave(u.save); S = u.settings; P.last = n; persist(); }
  else { S = fillSettings({}); guestSave = newSave(); }
  applyLooks(); pic = null;
  homePage(n ? (fresh ? "Welcome, " + n + "!" : "Welcome back, " + n + "!") : "Hello, guest! Your drawings won't be kept.");
}

// ---- Home ------------------------------------------------------------------------------------------------
function homePage(greet) {
  const s = save();
  const go = btn("Draw a new picture", () => { pic = newPicture(); hist = new History(); drawPage(); }, "Start with an empty page");
  go.className = "main";
  const cont = pic && pic.items.length ? btn("Keep " + (pic.book ? "coloring" : "drawing") + (pic.title ? ": " + pic.title : ""), () => pic.book ? coloringPage() : drawPage()) : null;
  const book = btn("Coloring book", bookListPage, "Pictures to color with the letter keys, with descriptions");
  page("home", NAME, [user ? p_("Hello, " + user + "!", "big") : null, p_("Draw with the keyboard or a touch screen, or describe what you want and press Draw It. When you are done, you hear what your picture shows."),
    go, book, cont, btn("My drawings (" + s.pictures.length + ")", galleryPage, "Open, describe, or use a drawing as your wallpaper"), btn("Send a picture", sendChoosePage, "Send a picture to someone by email or text message"),
    btn("Settings", settingsPage), btn("Help", () => helpPage(() => homePage())), btn(user ? "Sign out" : "Sign in", () => signInPage())], cont || go, () => signInPage());
  say((greet ? greet + " " : "") + "Choose Draw a new picture, Coloring book" + (cont ? ", Keep " + (pic.book ? "coloring" : "drawing") : "") + ", or My drawings.", true);
}

// ---- The drawing page ---------------------------------------------------------------------------------------
let pic = null, hist = new History();
const T = { x: 50, y: 50, pen: false, stroke: null, tool: "pen", mode: "draw", color: "black", shape: "circle", size: "medium", width: "medium", fill: true, typing: null };
const canvasPx = 1000;
function drawPage(note, short) {
  if (!pic) { pic = newPicture(); hist = new History(); }
  T.pen = false; T.stroke = null; T.typing = null;
  const cv = el("canvas", { id: "page", width: String(canvasPx), height: String(canvasPx), tabindex: "0", role: "application",
    "aria-label": "Drawing page. Arrow keys move the pen, Space puts it down or lifts it, Enter puts a shape, W says where you are, D describes the picture. Shift and a color key, like Shift+R for red, colors something in. F1 for all keys.", "aria-describedby": "where" });
  const modeRow = el("div", { cls: "row", role: "group", "aria-label": "What your finger or mouse does" }, [["draw", "Draw"], ["explore", "Explore: tell me what is here"], ["erase", "Erase"]].map(([m, t]) => {
    const b = btn(t, () => setMode(m)); b.setAttribute("aria-pressed", T.mode === m ? "true" : "false"); b.dataset.mode = m; return b; }));
  const toolRow = el("div", { cls: "row", role: "group", "aria-label": "Tool" }, [["pen", "Pen: draw lines"], ["shape", "Shapes"], ["words", "Words"]].map(([m, t]) => {
    const b = btn(t, () => setTool(m)); b.setAttribute("aria-pressed", T.tool === m ? "true" : "false"); b.dataset.tool = m; return b; }));
  const picks = el("div", { cls: "picks" }, [
    select("Color", "color", COLORS.map(c => [c[0], c[1]]), T.color, v => { T.color = v; play("color"); say(colorName(v) + ".", true); }),
    select("Shape", "shape", SHAPES, T.shape, v => { T.shape = v; say(shapeName(v) + ".", true); }),
    select("Size", "size", SIZES.map(s => [s[0], s[1]]), T.size, v => { T.size = v; say(v + " size.", true); }),
    select("Pen thickness", "thick", WIDTHS.map(s => [s[0], s[1]]), T.width, v => { T.width = v; say(v + " pen.", true); }),
    select("Page color", "pagecolor", PAGE_COLORS.map(c => [c, colorOf(c)[1]]), pic.page, v => { keep(); pic.page = v; repaint(); say("The page is " + colorName(v) + ".", true); }),
    (() => { const c = el("input", { type: "checkbox", id: "fill" }); c.checked = T.fill; c.addEventListener("change", () => { T.fill = c.checked; say(T.fill ? "Shapes are filled." : "Shapes are outlines.", true); }); return el("span", { cls: "pick" }, [c, el("label", { for: "fill", text: "Fill shapes" })]); })()]);
  const pad = el("div", { cls: "pad", role: "group", "aria-label": "Move the pen" }, [
    btn("↖ Up left", () => move(-1, -1)), btn("↑ Up", () => move(0, -1)), btn("↗ Up right", () => move(1, -1)),
    btn("← Left", () => move(-1, 0)), btn(T.pen ? "Lift the pen" : "Put the pen down", togglePen, "Space"), btn("→ Right", () => move(1, 0)),
    btn("↙ Down left", () => move(-1, 1)), btn("↓ Down", () => move(0, 1)), btn("↘ Down right", () => move(1, 1))]);
  pad.children[4].id = "penbtn";
  const actions = row([btn("Put the shape here", stampShape, "Enter"), btn("Where am I?", whereAmI, "W"), btn("Erase what is here", eraseHere, "Delete"),
    btn("Undo", undo, "Control+Z"), btn("Redo", redo, "Control+Y"), btn("Describe my picture", () => describeNow(), "D"), btn("Color in", colorPickPage, "Hold Shift and press a color's key, like Shift+R for red"), btn("Sign my drawing", () => signPage(() => drawPage("Back to the drawing.", true)), "N")]);
  const [dl, di] = field("Describe what to draw, for example: a red house, a sun and two trees", "drawit");
  const drawIt = btn("Draw It", () => drawIt_(di));
  di.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); drawIt_(di); } });
  const [wl, wi] = field("Words to write on the picture", "words");
  const writeB = btn("Write them where the pen is", () => writeWords(wi.value, wi));
  wi.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); writeWords(wi.value, wi); } });
  const [tl, ti] = field("Name of this picture", "title", pic.title);
  ti.addEventListener("change", () => { pic.title = ti.value.trim().slice(0, 60); });
  const done = btn("I'm done", donePage, "Hear what your picture shows, then save it"); done.className = "main";
  page("draw", pic.title || "New picture", [el("p", { id: "where", cls: "big", "aria-live": "off" }), cv, pad, actions, modeRow, toolRow, picks,
    h2("Draw It"), dl, di, drawIt, h2("Write words"), wl, wi, writeB, h2("This picture"), tl, ti,
    row([done, btn("Save", () => savePic(true)), btn("Clear the page", clearPage), btn("Back", () => homePage(), "Escape")])], cv, () => homePage());
  hookCanvas(cv);
  repaint();
  if (short && note) { say(note, true); return; }
  say((note ? note + " " : "") + "The drawing page. The pen is " + placeWords(T.x, T.y) + ", lifted. Use the arrow keys to move, Space to draw. Or type in Draw It below. Press F1 for all the keys.", true);
}
function setMode(m) { T.mode = m; document.querySelectorAll("[data-mode]").forEach(b => b.setAttribute("aria-pressed", b.dataset.mode === m ? "true" : "false")); say({ draw: "Draw mode: your finger draws.", explore: "Explore mode: touch the page to hear what is there.", erase: "Erase mode: touch a thing to erase it." }[m], true); }
function setTool(t) { T.tool = t; document.querySelectorAll("[data-tool]").forEach(b => b.setAttribute("aria-pressed", b.dataset.tool === t ? "true" : "false")); if (T.pen && t !== "pen") togglePen(); say({ pen: "Pen: draws lines.", shape: "Shapes: Enter or a touch puts a " + shapeName(T.shape) + ".", words: "Words: type, then Enter writes them where the pen is." }[t], true); if (t === "words") startTyping(); }
function keep() { hist.keep(pic); }
function repaint() {
  const cv = $("page"); if (!cv) return;
  const c = cv.getContext("2d"), s = canvasPx / PAGE;
  paintTo(c, pic, canvasPx, canvasPx);
  // the pen
  c.save(); c.lineWidth = 4; c.strokeStyle = pic.page === "black" ? "#ffeb3b" : "#c2185b";
  c.beginPath(); c.arc(T.x * s, T.y * s, T.pen ? 9 : 14, 0, Math.PI * 2); c.stroke();
  c.beginPath(); c.moveTo(T.x * s - 22, T.y * s); c.lineTo(T.x * s + 22, T.y * s); c.moveTo(T.x * s, T.y * s - 22); c.lineTo(T.x * s, T.y * s + 22); c.stroke(); c.restore();
  const w = $("where"); if (w) w.textContent = "Pen " + (T.pen ? "down (drawing)" : "up") + ", " + placeWords(T.x, T.y) + ". " + capFirst(colorName(T.color)) + ", " + (T.tool === "shape" ? T.size + " " + shapeName(T.shape) : T.tool === "words" ? "words" : T.width + " pen") + ". " + pic.items.length + " things.";
  const pb = $("penbtn"); if (pb) pb.textContent = T.pen ? "Lift the pen" : "Put the pen down";
}
function capFirst(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function paintTo(c, p, w, h) {
  const f = fitPage(w, h);
  c.fillStyle = colorHex(p.page); c.fillRect(0, 0, w, h);
  c.save(); c.translate(f.x, f.y); c.scale(f.scale, f.scale); c.lineCap = "round"; c.lineJoin = "round";
  for (const o of paintOps(p)) {
    if (o.op === "dot") { c.fillStyle = o.color; c.beginPath(); c.arc(o.x, o.y, o.r, 0, Math.PI * 2); c.fill(); continue; }
    if (o.op === "text") { c.fillStyle = o.color; c.font = o.font === "signature" ? "italic " + o.size + "px \x27Brush Script MT\x27, \x27URW Chancery L\x27, cursive" : "bold " + o.size + "px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; if (o.halo) { c.strokeStyle = o.halo; c.lineWidth = 0.9; c.strokeText(o.text, o.x, o.y); } c.fillText(o.text, o.x, o.y); continue; }
    c.beginPath(); o.pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); if (o.closed) c.closePath();
    if (o.fill) { c.fillStyle = o.color; c.fill(); }
    c.strokeStyle = o.edge || o.color; c.lineWidth = o.width; c.stroke();
  }
  c.restore();
}
// ---- the pen, from the keyboard or the buttons
let lastTone = "";
function move(dx, dy, far) {
  const step = far ? BIG_STEP : STEP;
  let nx = T.x + dx * step, ny = T.y + dy * step, hit = false;
  if (nx < 0 || nx > PAGE || ny < 0 || ny > PAGE) { hit = true; nx = clamp(nx); ny = clamp(ny); }
  const crossed = !T.pen && itemsAt(pic, nx, ny, 1).length > 0;
  T.x = nx; T.y = ny;
  if (T.pen && T.stroke) addPoint(T.stroke, nx, ny);
  if (hit) { play("bump"); say("Edge of the page.", true); }
  else { if (S.tones) play(SK.posSound(nx, ny), 0.7); if (crossed) play("cross", 0.8); }
  repaint();
}
function togglePen() {
  if (T.tool !== "pen") { setTool("pen"); }
  if (!T.pen) { keep(); T.stroke = startStroke(pic, T.x, T.y, T.color, T.width); T.pen = true; play("pendown"); say("Pen down. Move to draw " + colorName(T.color) + ".", true); }
  else { T.pen = false; const st = T.stroke; T.stroke = null; play("penup"); say("Pen up. You drew " + (st ? itemName(st, pic) : "a line") + ".", true); }
  repaint();
}
function stampShape() {
  if (T.tool === "words") { startTyping(); return; }
  keep(); const it = addShape(pic, T.shape, T.x, T.y, T.size, T.color, T.fill, T.width);
  play("stamp"); say("You put " + itemName(it, pic) + ".", true); repaint();
}
function whereAmI() { say("The pen is " + (T.pen ? "down" : "up") + ", " + cursorWords(T.x, T.y) + ". " + hereWords(pic, T.x, T.y), true); }
function eraseHere() {
  const at = itemsAt(pic, T.x, T.y); if (!at.length) { play("wrong"); say("Nothing here to erase.", true); return; }
  keep(); pic.items = pic.items.filter(it => it !== at[0]); play("erase"); say("Erased " + itemName(at[0], pic) + ".", true); repaint();
}
function undo() { const u = hist.undo(pic); if (!u) { play("wrong"); say("Nothing to undo.", true); return; } pic = u; T.pen = false; T.stroke = null; play("undo"); say("Undone. " + pic.items.length + " things.", true); repaint(); }
function redo() { const r = hist.redo(pic); if (!r) { play("wrong"); say("Nothing to redo.", true); return; } pic = r; play("redo"); say("Redone. " + pic.items.length + " things.", true); repaint(); }
function jumpTo(n) { const sp = keypadSpot(n); if (!sp) return; if (T.pen) togglePen(); T.x = sp[0]; T.y = sp[1]; play(SK.posSound(T.x, T.y)); say("The pen is " + placeWords(T.x, T.y) + ". " + hereWords(pic, T.x, T.y), true); repaint(); }
function thingJump(dir) {
  if (!pic.items.length) { say("Nothing drawn yet.", true); return; }
  T.thing = ((T.thing === undefined ? -1 : T.thing) + dir + pic.items.length) % pic.items.length;
  const it = pic.items[T.thing], c = center(it); if (T.pen) togglePen(); T.x = c[0]; T.y = c[1];
  play(SK.posSound(T.x, T.y)); say("Thing " + (T.thing + 1) + " of " + pic.items.length + ": " + itemName(it, pic) + ".", true); repaint();
}
function drawIt_(inp) {
  const text = inp.value.trim(); if (!text) { say("Type what to draw first, for example: a house with a red roof and a sun.", true); inp.focus(); return; }
  keep(); const res = drawFromWords(pic, text);
  if (!res.drawn.length) { hist.undo(pic); play("wrong"); } else { play("done"); inp.value = ""; }
  repaint(); say(drawItWords(res), true);
}
function writeWords(text, inp) {
  text = String(text || "").trim(); if (!text) { say("Type the words to write first.", true); if (inp) inp.focus(); return; }
  keep(); const it = addText(pic, text, T.x, T.y, T.size, T.color); if (inp) inp.value = "";
  play("stamp"); say("Wrote " + itemName(it, pic) + ".", true); repaint();
}
// typing words straight onto the page from the keyboard (Insert or slash), Enter writes them
function startTyping() { T.typing = ""; say("Type the words. Enter writes them where the pen is. Escape stops.", true); const cv = $("page"); if (cv) cv.focus(); }
function clearPage() { if (!pic.items.length) { say("The page is already empty.", true); return; } if (!confirm("Clear the whole page? Undo can bring it back.")) return; keep(); pic.items = []; play("erase"); say("The page is clear.", true); repaint(); }
function describeNow() { say(describeText(pic), true); }
function savePic(tell) {
  if (!pic.items.length) { if (tell) say("Draw something first.", true); return null; }
  const kept = storePicture(save(), pic); pic.title = kept.title; persist();
  if (tell) { play("saved"); say(user ? "Saved as " + kept.title + " in My drawings." : "Saved for now. Guests' drawings are not kept after you sign out.", true); }
  return kept;
}
// ---- touch and mouse
function hookCanvas(cv) {
  let down = false, lastSpoken = 0, lastWords = "";
  const spot = e => { const r = cv.getBoundingClientRect(); return [clamp((e.clientX - r.left) / r.width * PAGE), clamp((e.clientY - r.top) / r.height * PAGE)]; };
  cv.addEventListener("pointerdown", e => {
    e.preventDefault(); cv.focus(); audioCtx(); cv.setPointerCapture(e.pointerId); down = true;
    const [x, y] = spot(e); T.x = x; T.y = y;
    if (T.mode === "explore") { exploreAt(x, y, true); return; }
    if (T.mode === "erase") { eraseHere(); return; }
    if (T.tool === "shape") { stampShape(); down = false; return; }
    if (T.tool === "words") { startTyping(); down = false; return; }
    keep(); T.stroke = startStroke(pic, x, y, T.color, T.width); play("pendown", 0.5); repaint();
  });
  cv.addEventListener("pointermove", e => {
    if (T.mode === "explore" && (down || e.pointerType === "mouse")) { const [x, y] = spot(e); exploreAt(x, y); return; }
    if (!down) return;
    const [x, y] = spot(e); T.x = x; T.y = y;
    if (T.mode === "erase") { const at = itemsAt(pic, x, y); if (at.length) eraseHere(); return; }
    if (T.stroke) { addPoint(T.stroke, x, y); repaint(); }
  });
  const end = () => {
    if (!down) return; down = false;
    if (T.stroke && T.mode === "draw") { const st = T.stroke; T.stroke = null; play("penup", 0.5); say("You drew " + itemName(st, pic) + ".", true); repaint(); }
  };
  cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
  function exploreAt(x, y, now) {
    T.x = x; T.y = y; repaint();
    const words = hereWords(pic, x, y), t = Date.now();
    if (S.tones) play(SK.posSound(x, y), 0.5);
    if (now || (words !== lastWords && t - lastSpoken > 600)) { lastWords = words; lastSpoken = t; if (words.startsWith("Here")) play("cross", 0.7); say(words.startsWith("Here") ? words : words + " You are " + placeWords(x, y) + ".", true); }
  }
  cv.addEventListener("keydown", e => canvasKey(e));
}
function canvasKey(e) {
  const k = e.key, ctrl = e.ctrlKey || e.metaKey;
  if (T.typing !== null && !ctrl) {
    if (k === "Enter") { e.preventDefault(); const t = T.typing; T.typing = null; writeWords(t); return; }
    if (k === "Escape") { e.preventDefault(); T.typing = null; say("Stopped writing.", true); return; }
    if (k === "Backspace") { e.preventDefault(); T.typing = T.typing.slice(0, -1); say(T.typing ? T.typing : "Nothing typed.", true); return; }
    if (k.length === 1) { e.preventDefault(); T.typing += k; say(k === " " ? "space" : k, true); return; }
    return;
  }
  if (e.shiftKey && !ctrl && !e.altKey && k.length === 1) { const col = colorForKey(k); if (col) { e.preventDefault(); askColor(col); return; } }
  const act = {
    ArrowUp: () => move(0, -1, e.shiftKey), ArrowDown: () => move(0, 1, e.shiftKey), ArrowLeft: () => move(-1, 0, e.shiftKey), ArrowRight: () => move(1, 0, e.shiftKey),
    Home: () => move(-1, -1, e.shiftKey), PageUp: () => move(1, -1, e.shiftKey), End: () => move(-1, 1, e.shiftKey), PageDown: () => move(1, 1, e.shiftKey),
    " ": togglePen, Enter: stampShape, Delete: eraseHere, Backspace: eraseHere, Insert: startTyping, "/": startTyping,
    w: whereAmI, W: whereAmI, q: whereAmI, Q: whereAmI, d: describeNow, D: describeNow,
    s: () => { T.shape = cycle(SHAPES, T.shape, e.shiftKey ? -1 : 1); T.tool = "shape"; sync(); say(shapeName(T.shape) + ". Enter puts it.", true); },
    S: () => { T.shape = cycle(SHAPES, T.shape, -1); T.tool = "shape"; sync(); say(shapeName(T.shape) + ". Enter puts it.", true); },
    c: () => { T.color = cycle(COLORS, T.color, e.shiftKey ? -1 : 1); sync(); play("color"); say(colorName(T.color) + ".", true); },
    C: () => { T.color = cycle(COLORS, T.color, -1); sync(); play("color"); say(colorName(T.color) + ".", true); },
    f: () => { T.fill = !T.fill; sync(); say(T.fill ? "Shapes are filled." : "Shapes are outlines.", true); }, F: () => { T.fill = !T.fill; sync(); say(T.fill ? "Shapes are filled." : "Shapes are outlines.", true); },
    t: () => { T.width = cycle(WIDTHS, T.width, 1); sync(); say(T.width + " pen.", true); }, T: () => { T.width = cycle(WIDTHS, T.width, 1); sync(); say(T.width + " pen.", true); },
    "+": () => { T.size = cycle(SIZES, T.size, 1); sync(); say(T.size + " size.", true); }, "=": () => { T.size = cycle(SIZES, T.size, 1); sync(); say(T.size + " size.", true); },
    "-": () => { T.size = cycle(SIZES, T.size, -1); sync(); say(T.size + " size.", true); },
    b: () => { keep(); pic.page = PAGE_COLORS[(PAGE_COLORS.indexOf(pic.page) + 1) % PAGE_COLORS.length]; sync(); repaint(); say("The page is " + colorName(pic.page) + ".", true); },
    e: () => setMode(T.mode === "erase" ? "draw" : "erase"), x: () => setMode(T.mode === "explore" ? "draw" : "explore"),
    "[": () => thingJump(-1), "]": () => thingJump(1), g: () => { const i = $("drawit"); if (i) { i.focus(); say("Draw It. Describe what to draw, then press Enter.", true); } },
    n: () => signPage(() => drawPage("Back to the drawing.", true)),
    p: () => setTool("pen"), Escape: () => { if (T.pen) togglePen(); else homePage(); }
  }[k];
  if (ctrl && (k === "z" || k === "Z")) { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
  if (ctrl && (k === "y" || k === "Y")) { e.preventDefault(); redo(); return; }
  if (ctrl || e.altKey) return;
  if (/^[1-9]$/.test(k)) { e.preventDefault(); jumpTo(k); return; }
  if (k === "0") { e.preventDefault(); jumpTo(5); return; }
  if (act) { e.preventDefault(); act(); }
}
// ---- coloring: a key for each color, then "Where do you want red?"
function colorPickPage() {
  if (T.pen) togglePen();
  const kids = COLORS.map(c => btn(c[1] + " (Shift+" + keyForColor(c[0]) + ")", () => askColor(c[0])));
  page("colors", "Which color?", [p_("Choose a color. On the drawing page you can also hold Shift and press the color's key."), el("div", { cls: "row" }, kids)], kids[0], () => drawPage("Back to the drawing.", true));
  say("Which color? " + colorKeyWords() + ".", true);
}
function askColor(color) {
  if (T.pen) togglePen();
  const name = colorName(color), choices = colorChoices(pic, T.x, T.y, color);
  play("color");
  const kids = choices.map((c, i) => btn((i + 1) + ". " + c.label, () => {
    keep(); const msg = applyColor(pic, c, color);
    if (c.kind === "pen") { T.color = color; }
    play("stamp"); drawPage(msg, true);
  }));
  const list = el("div", { cls: "choices", role: "group", "aria-label": "Where do you want " + name + "?" }, kids);
  list.addEventListener("keydown", e => {
    const i = kids.indexOf(document.activeElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); const j = Math.max(0, Math.min(kids.length - 1, i + (e.key === "ArrowDown" ? 1 : -1))); kids[j].focus(); }
    else if (/^[1-9]$/.test(e.key) && kids[+e.key - 1]) { e.preventDefault(); kids[+e.key - 1].click(); }
  });
  page("color", "Where do you want " + name + "?", [p_("The pen is " + placeWords(T.x, T.y) + ". Choose where the " + name + " goes. Up and down arrows move through the choices, Enter picks one, or press its number. Escape goes back."), list,
    row([btn("Back to the drawing", () => drawPage("Back to the drawing.", true), "Escape")])], kids[0], () => drawPage("Back to the drawing.", true));
  say("Where do you want " + name + "? " + choices.length + " choices. 1, " + choices[0].label + ". Use the up and down arrows, then Enter.", true);
}
// ---- the artist's signature
function signPage(after) {
  if (T.pen) togglePen();
  const sig = pic.signature;
  const [nl, ni] = field("Your signature", "sig", sig ? sig.text : (S.signature || user || ""));
  const corner = select("Corner", "sigcorner", SIGN_CORNERS, sig ? sig.corner : S.signCorner, () => {});
  const color = select("Color", "sigcolor", COLORS.map(c => [c[0], c[1]]), sig ? sig.color : S.signColor, () => {});
  const auto = el("input", { type: "checkbox", id: "autosign" }); auto.checked = !!S.autoSign;
  const go = () => {
    const text = ni.value.trim(); if (!text) { play("wrong"); say("Type your signature first.", true); ni.focus(); return; }
    keep(); const msg = signPicture(pic, text, $("sigcorner").value, $("sigcolor").value);
    S.signature = pic.signature.text; S.signCorner = pic.signature.corner; S.signColor = pic.signature.color; S.autoSign = auto.checked; persist();
    if (user) savePic(false);
    play("saved"); after(); say(msg + (S.autoSign ? " New drawings will be signed for you when you press I'm done." : ""), true);
  };
  ni.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); go(); } else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); after(); } });
  page("sign", "Sign your drawing", [p_("Type your signature, choose a corner and a color, then press Sign it. Your signature stays apart from your drawing, so erasing and coloring never touch it."),
    nl, ni, el("div", { cls: "picks" }, [corner, color, el("span", { cls: "pick" }, [auto, el("label", { for: "autosign", text: "Sign every drawing for me when I press I'm done" })])]),
    row([btn("Sign it", go, "Enter"), sig ? btn("Take my signature off", () => { keep(); const m = signPicture(pic, "", "", ""); if (user) savePic(false); play("erase"); after(); say(m, true); }) : null, btn("Back", after, "Escape")])], ni, after);
  say("Sign your drawing. Your signature: " + (ni.value || "empty") + ". Type to change it, then press Enter.", true);
}
// ---- the coloring book: the arrow keys go from part to part, a letter colors the part
const B = { part: 0, byNumber: false, back: null };
function openBookPage(bp, back) { pic = newBookPicture(bp.id, B.byNumber); hist = new History(); B.part = 0; B.back = back || bookListPage; coloringPage(); }
function byNumberBox() {
  const num = el("input", { type: "checkbox", id: "bynum" }); num.checked = B.byNumber;
  num.addEventListener("change", () => { B.byNumber = num.checked; say(B.byNumber ? "Color by number is on. Every part gets a number, and every number is a color." : "Color by number is off. Color it your own way.", true); });
  return [num, el("span", { cls: "pick" }, [num, el("label", { for: "bynum", text: "Color by number" })])];
}
function bookListPage() {
  const [num, box] = byNumberBox();
  const [fl, find] = field("Find a picture (like horse running, princess or sunset)", "find");
  const go = () => { const t = find.value.trim(); if (!t) { play("wrong"); say("Type what you want to color first.", true); find.focus(); return; } bookFindPage(t); };
  find.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); go(); } });
  const groups = BOOK_GROUPS.map(g => btn(bookGroupWords(g), () => bookGroupPage(g), BOOK_GROUP_ABOUT[g] || ""));
  page("book", "Coloring book", [p_("Choose a group of pictures, or find one by name. Each picture is made of parts, like a roof, a door and the sun. The arrow keys go from part to part, and a letter colors the part you are on, like R for red."),
    box, fl, find, row([btn("Find", go), btn("Surprise me", () => { const bp = randomBookPage(); say(bp.title + ".", true); openBookPage(bp); }, "A picture chosen for you")]),
    btn("Choose an animal and position", () => animalPosePage(), "Pick any animal from a list, then the position you want"), h2("Groups"), el("div", { cls: "choices" }, groups), btn("Back", () => homePage(), "Escape")], num, () => homePage());
  say("Coloring book. " + BOOK.length + " pictures in " + BOOK_GROUPS.length + " groups. First, the Color by number check box, " + (B.byNumber ? "on" : "off") + ". Then a box to find a picture, then the groups.", true);
}
function animalPosePage(setKey, poseId) {
  const animals = bookAnimals();
  let cur = animals.find(a => a.group + "|" + a.set === setKey) || animals[0];
  const aSel = select("Animal", "animal", animals.map(a => [a.group + "|" + a.set, a.set + " (" + a.group + ")"]), cur.group + "|" + cur.set, v => { animalPosePage(v); say(v.split("|")[1] + ". " + (animals.find(a => a.group + "|" + a.set === v).pages.length) + " positions. Tab to choose the position.", true); });
  const bp0 = cur.pages.find(bp => bp.id === poseId) || cur.pages[0];
  const pSel = select("Position", "pose", cur.pages.map(bp => [bp.id, poseWords(bp)]), bp0.id, v => { const bp = bookPage(v); say(poseWords(bp) + ". " + bp.about, true); });
  const [, box] = byNumberBox();
  const go = () => { const id = $("pose").value; openBookPage(bookPage(id), () => animalPosePage(cur.group + "|" + cur.set, id)); };
  page("animalpose", "Choose an animal and position", [p_(animals.length + " animals and characters, each in different positions. Choose the animal, then the position, then press Color it."), aSel, pSel, box,
    row([btn("Color it", go), btn("Back to the coloring book", bookListPage, "Escape")])], aSel.querySelector("select"), bookListPage);
  if (setKey === undefined) say("Choose an animal and position. First the animal list, now " + cur.set + ". Then the position list. Then Color it.", true);
}
function bookGroupPage(g, note) {
  const items = bookGroupItems(g), back = () => bookGroupPage(g);
  const [, box] = byNumberBox();
  const list = items.map(x => x.page ? btn(x.page.title, () => openBookPage(x.page, back), x.page.about) : btn(bookItemWords(x), () => bookSetPage(g, x.set), "Pictures of the " + x.set.toLowerCase() + " in different positions"));
  page("bookgroup", g, [p_(BOOK_GROUP_ABOUT[g] || ""), box, el("div", { cls: "choices" }, list), btn("Surprise me", () => openBookPage(randomBookPage(g), back)), btn("Back to the groups", bookListPage, "Escape")], list[0], bookListPage);
  say(note || (g + ". " + items.length + " choices. Tab to choose one."), true);
}
function bookSetPage(g, set) {
  const pages = bookSetPages(g, set), back = () => bookSetPage(g, set);
  const [, box] = byNumberBox();
  const list = pages.map(bp => btn(bp.title, () => openBookPage(bp, back), bp.about));
  page("bookset", set, [p_(pages.length + " pictures of the " + set.toLowerCase() + ", each in a different position."), box, el("div", { cls: "choices" }, list), btn("Back to " + g, () => bookGroupPage(g), "Escape")], list[0], () => bookGroupPage(g));
  say(set + ". " + pages.length + " pictures: " + joinWords(pages.map(bp => bp.title)) + ".", true);
}
function bookFindPage(text) {
  const found = findBookPages(text), back = () => bookFindPage(text);
  const list = found.slice(0, 60).map(bp => btn(bp.title, () => openBookPage(bp, back), bp.group + ". " + bp.about));
  page("bookfind", "Pictures for \u201c" + text + "\u201d", [p_(found.length ? found.length + " pictures found" + (found.length > 60 ? ", showing the first 60." : ".") : "No pictures found. Try another word, like dog, castle or beach."), el("div", { cls: "choices" }, list), btn("Back to the coloring book", bookListPage, "Escape")], list[0], bookListPage);
  say(found.length ? found.length + " pictures found for " + text + ". The first is " + found[0].title + "." : "No pictures found for " + text + ". Try another word.", true);
}
function bookPart() { return bookParts(pic)[B.part]; }
function coloringPage(note) {
  const bp = bookPage(pic.book), parts = bookParts(pic);
  if (B.part >= parts.length) B.part = 0;
  const cv = el("canvas", { id: "book", width: String(canvasPx), height: String(canvasPx), tabindex: "0", role: "application",
    "aria-label": "Coloring page, " + pic.title + ". Up and down arrows go from part to part. A letter colors the part, like R for red or B for blue. D describes the picture. F1 for all keys.", "aria-describedby": "where" });
  const colors = el("div", { cls: "row", role: "group", "aria-label": "Colors" }, COLOR_KEYS.map(ck => {
    const b = btn(colorOf(ck[1])[1] + " (" + ck[0].toUpperCase() + ")", () => { paintPart(ck[1]); });
    b.style.borderLeft = "14px solid " + colorHex(ck[1]); return b; }));
  const numbers = pic.byNumber ? el("div", { cls: "row", role: "group", "aria-label": "Numbers" }, (pic.legend || []).map((c, i) => {
    const b = btn((i + 1) + ": " + colorOf(c)[1], () => paintPart(c), "Press " + (i + 1)); b.style.borderLeft = "14px solid " + colorHex(c); return b; })) : null;
  const moves = row([btn("Previous part", () => movePart(-1), "Up arrow"), btn("Next part", () => movePart(1), "Down arrow"), btn("Next part not colored", nextBlank, "U"),
    btn("Say this part again", () => say(partWords(pic, B.part), true), "Space"), btn("Take the color off", unpaint, "Backspace"), btn("Describe my picture", () => say(describeText(pic), true), "D"),
    btn("Undo", bookUndo, "Control+Z"), btn("Redo", bookRedo, "Control+Y")]);
  const done = btn("I'm done", donePage, "Hear your picture, then save it"); done.className = "main";
  page("coloring", pic.title, [el("p", { id: "where", cls: "big", "aria-live": "off" }), cv, numbers ? h2("Numbers") : null, numbers, h2("Colors"), colors, moves,
    row([done, btn("Sign my drawing", () => signPage(() => coloringPage("Back to coloring."))), btn("Save", () => savePic(true)), btn("Back to the coloring book", () => { if (user) savePic(false); (B.back || bookListPage)(); }, "Escape")])], cv, () => { if (user) savePic(false); (B.back || bookListPage)(); });
  cv.addEventListener("keydown", bookKey);
  cv.addEventListener("pointerdown", e => {
    e.preventDefault(); cv.focus(); audioCtx();
    const r = cv.getBoundingClientRect(), k = partAt(pic, (e.clientX - r.left) / r.width * PAGE, (e.clientY - r.top) / r.height * PAGE);
    if (k < 0) { play("bump"); return; }
    B.part = k; partSound(); repaintBook(); say(partWords(pic, k), true);
  });
  repaintBook();
  if (note) { say(note + " " + partWords(pic, B.part), true); return; }
  const how = pic.byNumber ? "Color by number: " + legendWords(pic) + ". Press a part's number to color it, or a letter for any color. " : "";
  say(pic.title + ". " + (bp ? bp.about : "") + " " + parts.length + " parts. Up and down arrows go from part to part, and a letter colors it, like R for red. " + how + "Press C to hear all the color keys. " + partWords(pic, B.part), true);
}
function repaintBook() {
  const cv = $("book"); if (!cv) return;
  const c = cv.getContext("2d"); paintTo(c, pic, canvasPx, canvasPx);
  const it = bookPart();
  if (it) {   // the part you are on: a thick dashed outline
    const s = canvasPx / PAGE, pts = outline(it);
    c.save(); c.lineWidth = 7; c.setLineDash([18, 10]); c.strokeStyle = "#c2185b"; c.beginPath();
    pts.forEach((q, i) => i ? c.lineTo(q[0] * s, q[1] * s) : c.moveTo(q[0] * s, q[1] * s)); c.closePath(); c.stroke();
    c.strokeStyle = "#ffffff"; c.lineDashOffset = 14; c.lineWidth = 3; c.stroke(); c.restore();
  }
  const w = $("where"); if (w && it) w.textContent = partWords(pic, B.part);
}
function partSound() { const it = bookPart(); if (it && S.tones) play(SK.posSound(it.x, it.y), 0.7); }
function movePart(d) {
  const n = bookParts(pic).length; B.part = (B.part + d + n) % n;
  partSound(); repaintBook(); say(partWords(pic, B.part), true);
}
function goPart(k) { const n = bookParts(pic).length; if (k < 0 || k >= n) { play("wrong"); return; } B.part = k; partSound(); repaintBook(); say(partWords(pic, k), true); }
function nextBlank() { const k = nextUncolored(pic, B.part); if (k < 0) { play("done"); say("Every part is colored. Press D to hear your picture.", true); return; } goPart(k); }
function paintPart(color) { keep(); const msg = colorPart(pic, B.part, color); play("color"); repaintBook(); if (user) savePic(false); say(msg, true); }
function unpaint() { const it = bookPart(); if (!it || !it.fill) { play("wrong"); say(cap(it ? it.label : "this part") + " is not colored yet.", true); return; } keep(); const msg = uncolorPart(pic, B.part); play("erase"); repaintBook(); say(msg, true); }
function bookUndo() { const u = hist.undo(pic); if (!u) { play("wrong"); say("Nothing to undo.", true); return; } pic = u; play("undo"); repaintBook(); say("Undone. " + partWords(pic, B.part), true); }
function bookRedo() { const r = hist.redo(pic); if (!r) { play("wrong"); say("Nothing to redo.", true); return; } pic = r; play("redo"); repaintBook(); say("Redone. " + partWords(pic, B.part), true); }
function colorKeysSay() { say((pic.byNumber ? "Numbers: " + legendWords(pic) + ". " : "") + "Color keys: " + COLOR_KEYS.map(ck => ck[0].toUpperCase() + " " + colorName(ck[1])).join(", ") + ".", true); }
function bookKey(e) {
  const k = e.key, ctrl = e.ctrlKey || e.metaKey;
  if (ctrl && (k === "z" || k === "Z")) { e.preventDefault(); if (e.shiftKey) bookRedo(); else bookUndo(); return; }
  if (ctrl && (k === "y" || k === "Y")) { e.preventDefault(); bookRedo(); return; }
  if (ctrl || e.altKey) return;
  const n = bookParts(pic).length;
  const act = {
    ArrowDown: () => movePart(1), ArrowRight: () => movePart(1), ArrowUp: () => movePart(-1), ArrowLeft: () => movePart(-1),
    Home: () => goPart(0), End: () => goPart(n - 1), " ": () => say(partWords(pic, B.part), true), Enter: () => say(partWords(pic, B.part), true),
    Backspace: unpaint, Delete: unpaint, u: nextBlank, U: nextBlank, d: () => say(describeText(pic), true), D: () => say(describeText(pic), true),
    c: colorKeysSay, C: colorKeysSay,
    Escape: () => { if (user) savePic(false); (B.back || bookListPage)(); }
  }[k];
  if (act) { e.preventDefault(); e.stopPropagation(); act(); return; }
  if (/^[1-9]$/.test(k)) {
    e.preventDefault();
    if (!pic.byNumber) { goPart(+k - 1); return; }
    const c = numberColor(pic, +k); if (!c) { play("wrong"); say("There is no number " + k + " in this picture. The numbers are: " + legendWords(pic) + ".", true); return; }
    paintPart(c); return;
  }
  const col = k.length === 1 ? colorForKey(k) : null;
  if (col) { e.preventDefault(); paintPart(col); }
}
function sync() {
  const set = (id, v) => { const x = $(id); if (x) { if (x.type === "checkbox") x.checked = v; else x.value = v; } };
  set("color", T.color); set("shape", T.shape); set("size", T.size); set("thick", T.width); set("fill", T.fill); set("pagecolor", pic.page);
  document.querySelectorAll("[data-tool]").forEach(b => b.setAttribute("aria-pressed", b.dataset.tool === T.tool ? "true" : "false"));
  repaint();
}

// ---- Done: the description, saving, wallpaper ----------------------------------------------------------------
function donePage(note) {
  if (T.pen) togglePen();
  if (!pic.items.length) { play("wrong"); say("The page is empty. Draw something first, or type in Draw It.", true); return; }
  if (!pic.signature && S.autoSign && S.signature) { keep(); signPicture(pic, S.signature, S.signCorner, S.signColor); }
  const d = describePicture(pic);
  const kept = savePic(false);
  play("done");
  page("done", "Your picture: " + kept.title, [el("section", { cls: "card", "aria-label": "What your picture shows" }, [p_(d.summary, "big"), el("ul", {}, d.lines.map(l => el("li", { text: l })))]),
    row([btn("Read it again", () => say(describeText(pic), true)), btn(pic.book ? "Keep coloring" : "Keep drawing", () => pic.book ? coloringPage() : drawPage()),
      btn(pic.signature ? "Change my signature" : "Sign my drawing", () => signPage(() => donePage("")), "N"), btn("Save as a picture file", () => exportPng(pic)), btn("Send by email or text", () => sendPage(pic, () => donePage(""))),
      native && native.setWallpaper ? btn("Use as my wallpaper", () => wallpaper(pic)) : null,
      native && native.setScreensaver ? btn("Use in my screen saver", () => screensaver(pic)) : null,
      btn("My drawings", galleryPage), btn("Home", () => homePage())]),
    native && native.setWallpaper ? null : p_("To use it as wallpaper on an iPhone or a computer: press Save as a picture file, then choose the picture in your phone's or computer's wallpaper settings.")], null, () => pic.book ? coloringPage() : drawPage());
  if (note !== undefined) { say(note || "Your picture.", true); return; }
  say("Here is your picture. " + describeText(pic) + (user ? " It is saved in My drawings." : "") + (pic.signature ? "" : " It is not signed yet. Press Sign my drawing to add your signature."), true);
}
function pngData(p, w, h) { const c = el("canvas", { width: String(w), height: String(h) }); paintTo(c.getContext("2d"), p, w, h); return c.toDataURL("image/png"); }
function fileName(p) { return (p.title || "Drawing").replace(/[^A-Za-z0-9 _-]+/g, "").trim().replace(/\s+/g, "-") || "Drawing"; }
function exportPng(p) {
  const data = pngData(p, 1600, 1600);
  if (native && native.savePicture) { const where = native.savePicture(fileName(p) + ".png", data); play("saved"); say(where ? "Saved the picture in " + where + "." : "The picture could not be saved.", true); return; }
  const a = el("a", { href: data, download: fileName(p) + ".png" }); document.body.appendChild(a); a.click(); a.remove();
  play("saved"); say("The picture file " + fileName(p) + ".png is downloading. You can find it in your Downloads.", true);
}
function screenSize() { return [Math.max(1280, Math.round(screen.width * (window.devicePixelRatio || 1))), Math.max(720, Math.round(screen.height * (window.devicePixelRatio || 1)))]; }
function wallpaper(p) { const [w, h] = screenSize(); const ok = native.setWallpaper(fileName(p) + ".png", pngData(p, w, h)); play(ok ? "saved" : "wrong"); say(ok ? "Your picture is now your wallpaper." : "The wallpaper could not be changed.", true); }
function screensaver(p) { const [w, h] = screenSize(); const msg = native.setScreensaver(fileName(p) + ".png", pngData(p, w, h)); play("saved"); say(msg || "Your picture is in your screen saver.", true); }

// ---- Sending a picture by email or text message ---------------------------------------------------------------
function sendWords(p, withDescription) {
  let body = "Here is my picture, " + (p.title || "my drawing") + ", made with " + NAME + ".";
  if (withDescription) body += "\n\nWhat it shows: " + describeText(p);
  return body;
}
function rememberTo(to) {
  const sv = save(); if (!to) return; sv.sendTo = (sv.sendTo || []).filter(x => x.toLowerCase() !== to.toLowerCase()); sv.sendTo.unshift(to); sv.sendTo = sv.sendTo.slice(0, 8); persist();
}
function sendPage(p, back) {
  const sv = save(), recent = sv.sendTo || [];
  const [tl, to] = field("Send to: an email address or a phone number (you can leave it empty and choose in the next app)", "sendto", recent[0] || "", "text");
  const msg = el("textarea", { id: "sendmsg", rows: "4" }); msg.value = sendWords(p, false);
  const desc = el("input", { type: "checkbox", id: "senddesc" }); desc.checked = true;
  const send = async kind => {
    const who = to.value.trim(), body = desc.checked ? msg.value + "\n\nWhat it shows: " + describeText(p) : msg.value, subject = "My picture: " + (p.title || "a drawing");
    if (kind === "email" && who && !/@/.test(who)) { play("wrong"); say("That does not look like an email address. It needs an @ sign. For a phone number, press Send by text message.", true); to.focus(); return; }
    if (kind === "text" && who && !/^[+()0-9 .-]{3,}$/.test(who)) { play("wrong"); say("That does not look like a phone number. For an email address, press Send by email.", true); to.focus(); return; }
    rememberTo(who);
    const data = pngData(p, 1600, 1600), name = fileName(p) + ".png";
    if (native && native.sendPicture) { const m = native.sendPicture(kind, who, subject, body, name, data); play("saved"); say(m || "Opening your " + (kind === "text" ? "messages" : "email") + " app.", true); return; }
    try {
      const bin = atob(data.split(",")[1]), bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const file = new File([bytes], name, { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: subject, text: body });
        play("saved"); say("Sent to the app you chose.", true); return;
      }
    } catch (e) { if (e && e.name === "AbortError") { say("Not sent.", true); return; } }
    // no sharing here: keep the picture file, then open the email or text app with the words
    const a = el("a", { href: data, download: name }); document.body.appendChild(a); a.click(); a.remove();
    const link = kind === "text" ? "sms:" + encodeURIComponent(who) + (/iPhone|iPad/.test(navigator.userAgent) ? "&" : "?") + "body=" + encodeURIComponent(body)
      : "mailto:" + encodeURIComponent(who) + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    window.location.href = link;
    play("saved"); say("The picture " + name + " is in your Downloads. Your " + (kind === "text" ? "messages" : "email") + " app is opening with the words. Attach the picture from your Downloads, then send it.", true);
  };
  const people = recent.map(r => btn(r, () => { to.value = r; say("Send to " + r + ".", true); to.focus(); }, "Use this address again"));
  page("send", "Send " + (p.title || "my picture"), [p_("Send your picture to family and friends. It goes as a picture file, with your words and, if you like, the description of what it shows."),
    tl, to, people.length ? h2("People you sent to") : null, people.length ? el("div", { cls: "choices" }, people) : null,
    el("label", { for: "sendmsg", text: "Your message" }), msg, el("span", { cls: "pick" }, [desc, el("label", { for: "senddesc", text: "Add what the picture shows, so someone who cannot see it can hear it too" })]),
    row([btn("Send by email", () => send("email")), btn("Send by text message", () => send("text")), btn("Back", back, "Escape")])], to, back);
  say("Send " + (p.title || "your picture") + ". Type an email address or a phone number, or leave it empty. Then press Send by email or Send by text message.", true);
}
function sendChoosePage() {
  const s = save();
  const items = s.pictures.map(x => btn(pictureLine(x), () => sendPage(x, sendChoosePage), "Send this picture"));
  page("sendchoose", "Send a picture", [items.length ? p_("Which picture do you want to send?") : p_("No pictures yet. Draw or color a picture first."), el("div", { cls: "choices" }, items), btn("Back", () => homePage(), "Escape")], items[0], () => homePage());
  say(items.length ? "Send a picture. " + items.length + " pictures. Choose one." : "No pictures to send yet.", true);
}

// ---- My drawings -------------------------------------------------------------------------------------------------
function galleryPage() {
  const s = save();
  const items = s.pictures.map((x, i) => {
    const open = btn(pictureLine(x), () => { pic = fixPicture(JSON.parse(JSON.stringify(x))); hist = new History(); if (pic.book) { B.part = 0; coloringPage("Opened " + x.title + "."); } else drawPage("Opened " + x.title + "."); });
    return el("div", { cls: "mark" }, [open, row([btn("Describe", () => say(describeText(x), true)), btn("Save as a picture file", () => exportPng(x)), btn("Send", () => sendPage(x, galleryPage)),
      native && native.setWallpaper ? btn("Use as my wallpaper", () => wallpaper(x)) : null, native && native.setScreensaver ? btn("Use in my screen saver", () => screensaver(x)) : null,
      btn("Delete", () => { if (!confirm("Delete " + x.title + "?")) return; s.pictures.splice(i, 1); persist(); play("erase"); galleryPage(); say("Deleted " + x.title + ".", true); })])]);
  });
  page("gallery", "My drawings", [s.pictures.length ? p_("Choose a drawing to keep drawing it.") : p_("No drawings yet. Draw a picture and press I'm done or Save."), ...items, btn("Back", () => homePage())], items[0] ? items[0].firstChild : null, () => homePage());
  say(s.pictures.length + " drawings.", true);
}

// ---- Settings and help -----------------------------------------------------------------------------------------------
function settingsPage() {
  const check = (label, k, desc) => { const b = btn(label + ": " + (S[k] ? "on" : "off"), () => { S[k] = !S[k]; if (!S.speech) hush(); persist(); applyLooks(); settingsPage(); say(label + " " + (S[k] ? "on." : "off."), true); }, desc); b.setAttribute("aria-pressed", S[k] ? "true" : "false"); return b; };
  page("settings", "Settings", [check("The app's voice", "speech", "Says what happens. Turn it off if your screen reader reads enough"),
    PIPER ? select("Who talks", "s_voice", Object.entries(AAVoice.VOICES), S.voice, v => { S.voice = v; persist(); say("Hello, my name is " + AAVoice.VOICES[v].split(",")[0] + ". I will read to you.", true); }) : null,
    row([btn("Voice slower", () => { S.rate = Math.max(0.5, Math.round((S.rate - 0.1) * 10) / 10); persist(); say("Voice speed " + S.rate + ".", true); }), btn("Voice faster", () => { S.rate = Math.min(2.5, Math.round((S.rate + 0.1) * 10) / 10); persist(); say("Voice speed " + S.rate + ".", true); })]),
    check("Sound effects", "sounds"), check("Pen tones (high at the top, left and right in your ears)", "tones"), check("Large text", "big"), check("High contrast", "contrast"), btn("Back", () => homePage())], null, () => homePage());
  say("Settings.", true);
}
function helpPage(back) {
  page("help", "Help", [...HELP_TEXT.split("\n\n").map(t => p_(t)), p_(NAME + " " + VERSION + ". Free software under the GNU AGPL. Copyright 2026 Carol and Josh."), btn("Back", back)], null, back);
  say(HELP_TEXT.split("\n\n")[0], true);
}

// ---- Keys everywhere -------------------------------------------------------------------------------------------------
document.addEventListener("keydown", e => {
  if (e.key === "F1") { e.preventDefault(); const was = pageId; helpPage(() => was === "draw" ? drawPage() : was === "coloring" ? coloringPage() : homePage()); return; }
  if (e.target && e.target.id === "page") return;          // the drawing page handles its own keys
  const typing = e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
  if (e.key === "Escape" && backFn && !typing) { e.preventDefault(); backFn(); }
});
// The Android app calls these.
window.appBack = () => { if (backFn) { backFn(); return true; } return false; };
window.appPause = () => { hush(); if (pic && pic.items.length && user) savePic(false); persist(); };
window.addEventListener("DOMContentLoaded", () => { window.addEventListener("pagehide", () => window.appPause()); signInPage(true); });
