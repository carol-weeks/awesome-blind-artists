// SPDX-License-Identifier: AGPL-3.0-or-later
// Awesome Blind Artists for Linux: GTK 3, run with GJS. Copyright (C) 2026 Carol and Josh (jhdrummer3).
// Draw with the keyboard, a mouse or a touch screen, or describe what to draw; when you are done
// you hear what your picture shows. For blind and sighted artists. The drawing rules and words are
// shared with the phone, Windows and web app (in ../www).
imports.gi.versions.Gtk = "3.0";
imports.gi.versions.Gdk = "3.0";
imports.gi.versions.Atk = "1.0";
const { Gtk, Gdk, GLib, Gio, Atk } = imports.gi;
const cairo = imports.cairo;
const System = imports.system;
let Gst = null;
try { imports.gi.versions.Gst = "1.0"; Gst = imports.gi.Gst; Gst.init(null); } catch (e) { Gst = null; }

const APP_ID = "org.sona.AwesomeArtists";
const NAME = "Awesome Blind Artists";
const HERE = GLib.path_get_dirname(System.programPath || System.programInvocationName);
const WWW = GLib.getenv("AWESOME_ARTISTS_WWW") || GLib.build_filenamev([HERE, "..", "www"]);
const SILENT = !!GLib.getenv("AWESOME_ARTISTS_SILENT");   // tests: no speech, no sound
const FAKE_SINK = !!GLib.getenv("AWESOME_ARTISTS_FAKE_SINK");   // tests: the voices are made and played, but not to the speakers
function readText(path) { const [, bytes] = GLib.file_get_contents(path); return new TextDecoder().decode(bytes); }
const NS = (0, eval)(["sounds.js", "drawing.js", "bookkit.js", "animals.js", "animals2.js", "people.js", "newbooks.js", "scenes.js", "voice.js"].map(f => readText(GLib.build_filenamev([WWW, f]))).join("\n;\n") +
  "\n;({ VERSION, AAVoice, SK, PAGE, STEP, BIG_STEP, COLORS, SHAPES, SIZES, WIDTHS, PAGE_COLORS, HELP_TEXT, colorName, colorHex, colorOf, shapeName, cycle, clamp, newPicture, fixPicture, addShape, addText, startStroke, addPoint, History, placeWords, cursorWords, keypadSpot, itemsAt, hereWords, itemName, center, describePicture, describeText, drawFromWords, drawItWords, newSave, fixSave, storePicture, pictureLine, paintOps, fitPage, COLOR_KEYS, colorForKey, keyForColor, colorKeyWords, colorChoices, applyColor, SIGN_CORNERS, signPicture, BOOK, bookPage, newBookPicture, bookParts, partWords, partAt, nextUncolored, colorPart, uncolorPart, outline, cap, BOOK_GROUPS, bookGroup, legendWords, numberColor, joinWords, BOOK_GROUP_ABOUT, bookGroupItems, bookSetPages, bookItemWords, bookGroupWords, findBookPages, randomBookPage, describeText, bookAnimals, poseWords })");

const CONFIG_DIR = GLib.build_filenamev([GLib.get_user_config_dir(), "awesome-blind-artists"]);
// Profiles and drawings saved before the app was called awesome-blind-artists move to the new folder once.
(function () {
  const old = GLib.build_filenamev([GLib.get_user_config_dir(), "awesome-artists"]);
  if (GLib.file_test(old, GLib.FileTest.IS_DIR) && !GLib.file_test(CONFIG_DIR, GLib.FileTest.EXISTS)) {
    try { Gio.File.new_for_path(old).move(Gio.File.new_for_path(CONFIG_DIR), Gio.FileCopyFlags.NONE, null, null); } catch (e) { logError(e, "moving the old settings folder"); }
  }
})();
const PROFILES = GLib.build_filenamev([CONFIG_DIR, "profiles.json"]);
const PICTURES = GLib.build_filenamev([GLib.get_user_special_dir(GLib.UserDirectory.DIRECTORY_PICTURES) || GLib.build_filenamev([GLib.get_home_dir(), "Pictures"]), "Awesome Blind Artists"]);
const DEFAULTS = { speech: true, speakMenus: null, voice: "kristin", rate: 165, sounds: true, effectsVolume: 70, tones: true, large: false, contrast: false, signature: "", autoSign: false, signCorner: "bottomright", signColor: "black" };
function loadStore() { try { const st = JSON.parse(readText(PROFILES)); st.users = st.users || {}; return st; } catch (e) { return { last: null, users: {} }; } }
function saveStore(st) { try { GLib.mkdir_with_parents(CONFIG_DIR, 0o700); GLib.file_set_contents(PROFILES, JSON.stringify(st)); GLib.chmod(PROFILES, 0o600); } catch (e) { /* not saved */ } }
// ---- Email sent by the app itself (no email program, no phone): the account is kept for this computer, readable only by its owner.
const MAIL_FILE = GLib.build_filenamev([CONFIG_DIR, "email.json"]);
const MAIL_SERVERS = [   // [domains, server, port, how to get a password]
  [["gmail.com", "googlemail.com"], "smtp.gmail.com", 465, "Gmail needs an app password, not your normal password. Turn on 2-Step Verification in your Google account, then make an app password at myaccount.google.com/apppasswords and type its 16 letters here."],
  [["yahoo.com", "ymail.com"], "smtp.mail.yahoo.com", 465, "Yahoo needs an app password. Make one in your Yahoo account, under Account security, Generate app password."],
  [["aol.com"], "smtp.aol.com", 465, "AOL needs an app password. Make one in your AOL account, under Account security, Generate app password."],
  [["icloud.com", "me.com", "mac.com"], "smtp.mail.me.com", 587, "iCloud needs an app-specific password. Make one at account.apple.com, under Sign-In and Security, App-Specific Passwords."],
  [["outlook.com", "hotmail.com", "live.com", "msn.com"], "smtp-mail.outlook.com", 587, "Outlook and Hotmail need an app password. Make one at account.microsoft.com, under Security, Advanced security options. Microsoft does not allow this on every account."],
  [["comcast.net"], "smtp.comcast.net", 587, "Use your Xfinity email password."],
];
function mailServerFor(address) {
  const dom = String(address || "").split("@")[1]; if (!dom) return null;
  const d = dom.trim().toLowerCase(), hit = MAIL_SERVERS.find(m => m[0].indexOf(d) >= 0);
  return hit ? { server: hit[1], port: hit[2], help: hit[3] } : { server: "smtp." + d, port: 587, help: "Use the password your email company gives for email programs. Ask them for the outgoing (SMTP) server if sending does not work." };
}
function loadMail() { try { const m = JSON.parse(readText(MAIL_FILE)); return m && m.address && m.password ? m : null; } catch (e) { return null; } }
function saveMail(m) {
  GLib.mkdir_with_parents(CONFIG_DIR, 0o700);
  if (!m) { GLib.unlink(MAIL_FILE); return; }
  GLib.file_set_contents(MAIL_FILE, "{}"); GLib.chmod(MAIL_FILE, 0o600);   // private before the password goes in
  GLib.file_set_contents(MAIL_FILE, JSON.stringify(m)); GLib.chmod(MAIL_FILE, 0o600);
}
// Phone companies that still turn an email into a picture text, free (others closed theirs: AT&T in June 2025, T-Mobile in 2024).
const TEXT_GATEWAYS = { verizon: ["Verizon", "vzwpix.com"], fi: ["Google Fi", "msg.fi.google.com"] };
function phoneDigits(s) { let d = String(s || "").replace(/\D/g, ""); if (d.length === 11 && d[0] === "1") d = d.slice(1); return d; }
const isEmail = s => /^[^@\s<>"]+@[^@\s<>"]+\.[^@\s<>"]+$/.test(String(s || "").trim());
function mailWords(s) { return /^[\x20-\x7e]*$/.test(s) ? s : "=?UTF-8?B?" + GLib.base64_encode(new TextEncoder().encode(s)) + "?="; }
function b64lines(bytes) { return GLib.base64_encode(bytes).replace(/.{76}/g, "$&\r\n"); }
function htmlText(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
// One email with the picture shown inside the message itself (not only as a file to open), and the words also as plain text.
function buildMail(from, to, subject, words, alt, pngBytes, fileName, simple) {
  const id = GLib.uuid_string_random(), cid = "picture-" + id + "@awesome-blind-artists";
  const b1 = "aba-alt-" + id, b2 = "aba-rel-" + id;
  const dt = GLib.DateTime.new_now_local(), DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const date = DAYS[dt.get_day_of_week() - 1] + ", " + dt.get_day_of_month() + " " + MONTHS[dt.get_month() - 1] + " " + dt.format("%Y %H:%M:%S %z");
  const enc = s => b64lines(new TextEncoder().encode(s));
  const html = "<!DOCTYPE html><html><body>" + words.split(/\n/).map(l => l ? "<p>" + htmlText(l) + "</p>" : "").join("") +
    '<p><img src="cid:' + cid + '" alt="' + htmlText(alt) + '" style="max-width:100%;height:auto"></p></body></html>';
  const head = ["From: " + from, "To: " + to, "Subject: " + mailWords(subject), "Date: " + date, "Message-ID: <" + id + "@awesome-blind-artists>", "MIME-Version: 1.0"];
  if (simple)   // a picture text through the phone company: plain words and the picture, nothing else
    return head.concat(['Content-Type: multipart/mixed; boundary="' + b1 + '"', "",
      "--" + b1, "Content-Type: text/plain; charset=UTF-8", "Content-Transfer-Encoding: base64", "", enc(words), "",
      "--" + b1, 'Content-Type: image/png; name="' + fileName + '"', "Content-Transfer-Encoding: base64", 'Content-Disposition: inline; filename="' + fileName + '"', "", b64lines(pngBytes), "",
      "--" + b1 + "--", ""]).join("\r\n");
  return [...head,
    'Content-Type: multipart/alternative; boundary="' + b1 + '"', "",
    "--" + b1, "Content-Type: text/plain; charset=UTF-8", "Content-Transfer-Encoding: base64", "", enc(words), "",
    "--" + b1, 'Content-Type: multipart/related; boundary="' + b2 + '"', "",
    "--" + b2, "Content-Type: text/html; charset=UTF-8", "Content-Transfer-Encoding: base64", "", enc(html), "",
    "--" + b2, 'Content-Type: image/png; name="' + fileName + '"', "Content-Transfer-Encoding: base64", "Content-ID: <" + cid + ">", 'Content-Disposition: inline; filename="' + fileName + '"', "", b64lines(pngBytes), "",
    "--" + b2 + "--", "", "--" + b1 + "--", ""].join("\r\n");
}
function hashPin(pin, salt) { return GLib.compute_checksum_for_string(GLib.ChecksumType.SHA256, salt + ":" + pin, -1); }
function screenReaderRunning() { try { const [, out] = GLib.spawn_command_line_sync("pgrep -f -i -c /linda-|orca"); return parseInt(new TextDecoder().decode(out), 10) > 0; } catch (e) { return false; } }
function fillSettings(s) {
  s = s || {};
  for (const k in DEFAULTS) if (!(k in s)) s[k] = DEFAULTS[k];
  for (const k of Object.keys(s)) if (!(k in DEFAULTS)) delete s[k];
  if (!NS.AAVoice.VOICES[s.voice]) s.voice = "kristin";
  if (s.speakMenus === null) s.speakMenus = !screenReaderRunning();
  return s;
}
function rgb(hex) { return [parseInt(hex.slice(1, 3), 16) / 255, parseInt(hex.slice(3, 5), 16) / 255, parseInt(hex.slice(5, 7), 16) / 255]; }
// Paint a picture with cairo: the same steps as the phone and web app (paintOps).
function paint(cr, pic, w, h) {
  const f = NS.fitPage(w, h);
  cr.setSourceRGB(...rgb(NS.colorHex(pic.page))); cr.rectangle(0, 0, w, h); cr.fill();
  cr.save(); cr.translate(f.x, f.y); cr.scale(f.scale, f.scale); cr.setLineCap(cairo.LineCap.ROUND); cr.setLineJoin(cairo.LineJoin.ROUND);
  for (const o of NS.paintOps(pic)) {
    if (o.op === "dot") { cr.setSourceRGB(...rgb(o.color)); cr.arc(o.x, o.y, o.r, 0, 2 * Math.PI); cr.fill(); continue; }
    if (o.op === "text") {
      cr.setSourceRGB(...rgb(o.color));
      if (o.font === "signature") cr.selectFontFace("URW Chancery L, Z003, Serif", cairo.FontSlant.ITALIC, cairo.FontWeight.NORMAL);
      else cr.selectFontFace("Sans", cairo.FontSlant.NORMAL, cairo.FontWeight.BOLD);
      cr.setFontSize(o.size);
      const ext = cr.textExtents(o.text); cr.moveTo(o.x - ext.width / 2 - ext.xBearing, o.y - ext.height / 2 - ext.yBearing);
      if (o.halo) { cr.textPath(o.text); cr.setSourceRGB(...rgb(o.halo)); cr.setLineWidth(0.9); cr.strokePreserve(); cr.setSourceRGB(...rgb(o.color)); cr.fill(); continue; }
      cr.showText(o.text); continue;
    }
    o.pts.forEach((q, i) => i ? cr.lineTo(q[0], q[1]) : cr.moveTo(q[0], q[1])); if (o.closed) cr.closePath();
    if (o.fill) { cr.setSourceRGB(...rgb(o.color)); cr.fillPreserve(); }
    cr.setSourceRGB(...rgb(o.edge || o.color)); cr.setLineWidth(o.width); cr.stroke();
  }
  cr.restore();
}
function safeFile(title) { return (String(title || "Drawing").replace(/[^A-Za-z0-9 _-]+/g, "").trim().replace(/\s+/g, "-") || "Drawing"); }
function writePng(pic, path, w, h) {
  GLib.mkdir_with_parents(GLib.path_get_dirname(path), 0o755);
  const surf = new cairo.ImageSurface(cairo.Format.RGB24, w, h), cr = new cairo.Context(surf);
  paint(cr, pic, w, h); surf.writeToPNG(path); cr.$dispose(); surf.finish();
  return path;
}
// The desktop's wallpaper: MATE (Sona), and GNOME or Cinnamon too when they are there.
function settingsFor(schema) { const src = Gio.SettingsSchemaSource.get_default(); return src && src.lookup(schema, true) ? new Gio.Settings({ schema_id: schema }) : null; }
function setWallpaper(path) {
  let done = 0;
  const mate = settingsFor("org.mate.background");
  if (mate) { mate.set_string("picture-filename", path); mate.set_string("picture-options", "zoom"); mate.set_boolean("draw-background", true); done++; }
  const gnome = settingsFor("org.gnome.desktop.background");
  if (gnome) { const uri = GLib.filename_to_uri(path, null); gnome.set_string("picture-uri", uri); try { gnome.set_string("picture-uri-dark", uri); } catch (e) { /* older GNOME */ } gnome.set_string("picture-options", "zoom"); done++; }
  const cin = settingsFor("org.cinnamon.desktop.background");
  if (cin) { cin.set_string("picture-uri", GLib.filename_to_uri(path, null)); done++; }
  Gio.Settings.sync();
  return done > 0;
}
// The screen saver: MATE's "Pictures folder" slideshow shows the pictures in your Pictures folder,
// where Awesome Blind Artists keeps your drawings.
function setScreensaver() {
  const ss = settingsFor("org.mate.screensaver");
  if (!ss) return "Your drawing is saved in " + PICTURES + ". Choose a pictures-folder slideshow in your screen saver settings to see it.";
  ss.set_strv("themes", ["screensavers-personal-slideshow"]); ss.set_string("mode", "single"); ss.set_boolean("idle-activation-enabled", true); Gio.Settings.sync();
  return "Your screen saver now shows the pictures in your Pictures folder, with this drawing. It is saved in " + PICTURES + ".";
}

// ---- Speech and sound effects (shared with the other Sona apps) ----------------------------------------
// The voices: voice_helper.py makes each piece with Piper, and one player plays them in order.
class Speaker {
  constructor(settings) {
    this.settings = settings; this.id = 0; this.queue = []; this.now = null; this.said = []; this.failed = 0; this.kind = "";
    if ((SILENT && !FAKE_SINK) || !Gst) return;
    try {
      this.dir = GLib.dir_make_tmp("awesome-blind-artists-XXXXXX");
      let argv = ["python3", GLib.build_filenamev([HERE, "voice_helper.py"]), this.dir];
      try { const c = {}; readText(GLib.build_filenamev([HERE, "natural_voices.cfg"])).split("\n").forEach(l => { const i = l.indexOf("="); if (i > 0) c[l.slice(0, i)] = l.slice(i + 1); }); if (c.helper) argv = [c.helper, this.dir, c.kristin, c.joe]; } catch (e) { /* no Piper here: eSpeak talks */ }
      this.proc = Gio.Subprocess.new(argv, Gio.SubprocessFlags.STDIN_PIPE | Gio.SubprocessFlags.STDOUT_PIPE);
      this.pipe = this.proc.get_stdin_pipe(); this.lines = new Gio.DataInputStream({ base_stream: this.proc.get_stdout_pipe() }); this.listen();
      this.pb = Gst.ElementFactory.make("playbin", null); if (FAKE_SINK) this.pb.set_property("audio-sink", Gst.ElementFactory.make("fakesink", null));
      this.bus = this.pb.get_bus(); this.bus.add_signal_watch();
      this.bus.connect("message", (_b, m) => { if (m.type === Gst.MessageType.EOS || m.type === Gst.MessageType.ERROR) { if (m.type === Gst.MessageType.ERROR) this.failed++; this.pb.set_state(Gst.State.NULL); if (this.now) this.said.push(this.now.text); if (this.said.length > 200) this.said.shift(); this.now = null; this.next(); } });
    } catch (e) { logError(e); this.pipe = null; }
  }
  listen() {
    this.lines.read_line_async(0, null, (src, res) => {
      let line = null; try { [line] = src.read_line_finish_utf8(res); } catch (e) { return; }
      if (line === null || this.closed) return;
      try { const m = JSON.parse(line); if (m.voices) this.kind = m.voices; else { const q = this.queue.find(q => q.id === m.id); if (q) { q.path = m.path; q.ready = true; this.next(); } } } catch (e) { logError(e); }
      this.listen();
    });
  }
  next() {
    if (this.now || !this.queue.length || !this.queue[0].ready) return;
    const q = this.queue.shift(); if (!q.path) { this.failed++; this.next(); return; }
    this.now = q; this.pb.set_property("uri", GLib.filename_to_uri(q.path, null)); this.pb.set_state(Gst.State.PLAYING);
  }
  send(o) { if (!this.pipe) return; try { this.pipe.write_all(new TextEncoder().encode(JSON.stringify(o) + "\n"), null); } catch (e) { this.pipe = null; } }
  // rate: 165 is normal.
  say(text, urgent, rate) { if (!this.pipe) return; if (urgent) this.stop(); for (const t of NS.AAVoice.split(text)) { const q = { id: ++this.id, text: t }; this.queue.push(q); this.send({ id: q.id, who: this.settings().voice, speed: Math.round((rate || 165) / 1.65), text: t }); } }
  stop() { if (!this.pipe) return; this.queue = []; this.now = null; this.pb.set_state(Gst.State.NULL); this.send({ drop: this.id }); }
  close() { this.stop(); this.closed = true; if (this.bus) this.bus.remove_signal_watch(); if (this.pipe) try { this.pipe.close(null); } catch (e) { /* gone */ } }
}
class Effects {
  constructor(settings) {
    this.settings = settings; this.playing = new Set();
    this.dir = GLib.build_filenamev([GLib.get_user_cache_dir(), "awesome-blind-artists", "sounds-" + NS.VERSION]);
    this.ok = Gst !== null && Gst.ElementFactory.find("playbin") !== null && !SILENT;
    this.maker = null;
    if (this.ok) { try { this.maker = Gio.Subprocess.new(["gjs", GLib.build_filenamev([HERE, "makesounds.js"]), this.dir, WWW], Gio.SubprocessFlags.NONE); } catch (e) { this.maker = null; } }
  }
  play(name, vol) {
    const path = GLib.build_filenamev([this.dir, name + ".wav"]);
    if (!this.ok || !this.settings.sounds || this.playing.size > 16 || !GLib.file_test(path, GLib.FileTest.EXISTS)) return;
    const pb = Gst.ElementFactory.make("playbin", null); if (!pb) return;
    pb.set_property("uri", GLib.filename_to_uri(path, null));
    pb.set_property("volume", Math.max(0, Math.min(1.5, (vol === undefined ? 1 : vol) * this.settings.effectsVolume / 100)));
    const bus = pb.get_bus(); bus.add_signal_watch();
    bus.connect("message", (_b, m) => { if (m.type === Gst.MessageType.EOS || m.type === Gst.MessageType.ERROR) { pb.set_state(Gst.State.NULL); bus.remove_signal_watch(); this.playing.delete(pb); } });
    this.playing.add(pb); pb.set_state(Gst.State.PLAYING);
  }
  stopAll() { for (const pb of this.playing) pb.set_state(Gst.State.NULL); this.playing.clear(); if (this.maker) this.maker.force_exit(); }
}


// ---- The window ---------------------------------------------------------------------------------------
class Win {
  constructor(app) {
    this.store = loadStore(); this.user = null; this.signedIn = false;
    this.settings = fillSettings({}); this.guestSave = NS.newSave();
    this.speaker = new Speaker(() => this.settings); this.fx = new Effects(this.settings);
    this.pic = null; this.hist = new NS.History();
    this.T = { x: 50, y: 50, pen: false, stroke: null, tool: "pen", mode: "draw", color: "black", shape: "circle", size: "medium", width: "medium", fill: true, typing: null };
    this.win = new Gtk.ApplicationWindow({ application: app, title: NAME, default_width: 1100, default_height: 860 });
    this.css = new Gtk.CssProvider();
    Gtk.StyleContext.add_provider_for_screen(Gdk.Screen.get_default(), this.css, Gtk.STYLE_PROVIDER_PRIORITY_APPLICATION);
    const outer = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL });
    this.stack = new Gtk.Stack({ vexpand: true });
    this.status = new Gtk.Label({ label: "", wrap: true, xalign: 0, margin: 8, selectable: true });
    this.status.get_style_context().add_class("status");
    try { this.status.get_accessible().set_role(Atk.Role.NOTIFICATION); } catch (e) { /* older ATK */ }
    outer.pack_start(this.stack, true, true, 0); outer.pack_start(this.status, false, false, 0);
    this.win.add(outer);
    this.win.connect("key-press-event", (_w, ev) => this.onKey(ev));
    this.win.connect("set-focus", (_w, widget) => this.onFocus(widget));
    this.win.connect("delete-event", () => { this.quit(); return false; });
    this.applyStyle();
    this.signInPage(true);
    this.win.show_all();
    this.fx.play("hello");
  }
  updateNow() { }
  // ---- small helpers
  say(text, urgent) { if (!text) return; this.status.set_text(text); const a = this.status.get_accessible(); if (a) Atk.Object.prototype.set_description.call(a, text); if (this.settings.speech) this.speaker.say(text, urgent, this.settings.rate); }
  name(widget, name, desc) {
    const acc = widget.get_accessible();
    if (acc) { if (name) Atk.Object.prototype.set_name.call(acc, name); if (desc) Atk.Object.prototype.set_description.call(acc, desc); }
    if (desc) widget.set_tooltip_text(desc);
    return widget;
  }
  button(label, fn, desc, spoken) {
    const b = Gtk.Button.new_with_mnemonic(label);
    b.connect("clicked", () => { this.fx.play("click", 0.5); fn(); });
    this.name(b, spoken || label.replace(/_/g, ""), desc);
    return b;
  }
  plain(text) { return String(text).replace(/_/g, "__"); }      // no accidental shortcut letters in book titles
  label(text, cls, focusable) {
    const l = new Gtk.Label({ label: text, wrap: true, xalign: 0, selectable: !!focusable, can_focus: !!focusable });
    if (cls) for (const c of cls.split(" ")) l.get_style_context().add_class(c);
    if (focusable) this.name(l, text);
    return l;
  }
  row(widgets) {
    const fb = new Gtk.FlowBox({ selection_mode: Gtk.SelectionMode.NONE, max_children_per_line: 4, min_children_per_line: 2, homogeneous: true, column_spacing: 6, row_spacing: 6 });
    for (const w of widgets) if (w) fb.add(w);
    return fb;
  }
  page(id, title, widgets, focus) {
    const old = this.stack.get_child_by_name(id); if (old) this.stack.remove(old);
    const box = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 8, margin: 18 });
    box.pack_start(this.label(title, "title"), false, false, 0);
    for (const w of widgets) if (w) box.pack_start(w, false, false, 0);
    const scroll = new Gtk.ScrolledWindow({ hscrollbar_policy: Gtk.PolicyType.NEVER }); scroll.add(box);
    box.set_focus_vadjustment(scroll.get_vadjustment());
    this.stack.add_named(scroll, id); scroll.show_all(); this.stack.set_visible_child_name(id);
    this.pageId = id; this.win.set_title(title === NAME ? NAME : title + " - " + NAME);
    if (focus) { this.quiet = true; focus.grab_focus(); this.quiet = false; }
    this.updateNow();
  }
  entry(labelText, secret, value) {
    const box = new Gtk.Box({ spacing: 8 }), e = new Gtk.Entry({ visibility: !secret, hexpand: true }), l = Gtk.Label.new_with_mnemonic(labelText);
    if (value) e.set_text(value);
    l.set_mnemonic_widget(e); this.name(e, labelText.replace(/_/g, "").replace(/:$/, ""));
    box.pack_start(l, false, false, 0); box.pack_start(e, true, true, 0); return [box, e];
  }
  onFocus(widget) {
    if (!widget || this.quiet || !this.settings.speech || !this.settings.speakMenus) return;
    const acc = widget.get_accessible(); let text = acc ? Atk.Object.prototype.get_name.call(acc) || "" : "";
    const desc = acc ? Atk.Object.prototype.get_description.call(acc) : ""; if (desc && desc !== text) text += ". " + desc;
    if (text) { this.fx.play("click", 0.3); this.speaker.say(text, true, this.settings.rate); }
  }
  applyStyle() {
    const size = this.settings.large ? 24 : 17;
    const colors = this.settings.contrast
      ? "window, scrolledwindow, viewport, box, label { background: #000; color: #fff; } button { background: #000; color: #ff0; border: 3px solid #ff0; } button:focus { background: #ff0; color: #000; } button label { background: transparent; color: inherit; } .card { border: 3px solid #fff; } .now { border-top: 2px solid #ff0; }"
      : "window, viewport { background: #f3f6ff; color: #14213d; } button { background: #ffffff; border: 2px solid #2e5aac; border-radius: 14px; } button:focus { background: #dde7ff; outline: 4px solid #f5a524; } .status { background: #e1e9fb; } .now { background: #14213d; color: #ffffff; } .card { background: #ffffff; border: 2px solid #2e5aac; border-radius: 18px; }";
    this.css.load_from_data(`* { font-size: ${size}px; } .title { font-size: ${size + 10}px; font-weight: bold; } button { padding: 10px; } .big { font-size: ${size + 4}px; font-weight: bold; } .head { font-size: ${size + 4}px; font-weight: bold; margin-top: 8px; } .card { padding: 16px; } ${colors}`);
  }
  persist() { if (this.user) saveStore(this.store); }
  profile() { return this.user ? this.store.users[this.user] : null; }
  save() { const p = this.profile(); if (!p) { this.guestSave = NS.fixSave(this.guestSave); return this.guestSave; } p.save = NS.fixSave(p.save); return p.save; }

  // ---- profiles
  signInPage(first) {
    this.signedIn = false; this.pic = null;
    const names = Object.keys(this.store.users).sort((a, b) => (b === this.store.last) - (a === this.store.last) || a.localeCompare(b));
    const people = names.map(n => this.button(this.plain(n), () => this.signIn(n), (this.store.users[n].salt ? "Has a password. " : "") + NS.fixSave(this.store.users[n].save).pictures.length + " drawings", "Sign in as " + n));
    const fresh = this.button("_New person", () => this.newProfilePage(), "Make a profile to keep your drawings");
    this.page("signin", "Who is drawing today?", [this.label(names.length ? "Choose your name. Your drawings and settings are kept for you." : "Make a profile to keep your drawings, or continue as a guest."),
      ...people, fresh, this.button("Continue as a _guest", () => this.useProfile(null), "Drawings are not kept"), this.button("_Help", () => this.helpPage(() => this.signInPage())), this.button("_Quit", () => this.quit())], people[0] || fresh);
    this.say((first ? "Welcome to " + NAME + "! Draw with the keyboard, a mouse or a touch screen, and hear what you drew. " : "") + "Who is drawing today? Choose your name, make a new profile, or continue as a guest. Press F1 for help.");
  }
  signIn(name) {
    const u = this.store.users[name]; if (!u.salt) { this.useProfile(name); return; }
    const [box, e] = this.entry("_Password:", true);
    const ok = this.button("_Sign in", () => { if (hashPin(e.get_text(), u.salt) === u.hash) this.useProfile(name); else { this.fx.play("wrong"); this.say("That password is not right. Try again.", true); e.set_text(""); e.grab_focus(); } });
    e.connect("activate", () => ok.clicked());
    this.page("password", "Password for " + name, [box, ok, this.button("_Back", () => this.signInPage())], e);
    this.say("Type the password for " + name + ", then press Enter.", true);
  }
  newProfilePage() {
    const [nb, name] = this.entry("_Name:"), [pb, pin] = this.entry("_Password (you can leave it empty):", true), [pb2, pin2] = this.entry("_Type the password again:", true);
    const make = this.button("_Make my profile", () => {
      const n = name.get_text().trim(); let err = "";
      if (!n) err = "Type your name first."; else if (n.length > 30) err = "Use a shorter name, 30 letters or fewer.";
      else if (Object.keys(this.store.users).some(k => k.toLowerCase() === n.toLowerCase())) err = "There is already a profile called " + n + ".";
      else if (pin.get_text() !== pin2.get_text()) err = "The two passwords are not the same.";
      if (err) { this.fx.play("wrong"); this.say(err, true); return; }
      const salt = pin.get_text() ? GLib.uuid_string_random() : "";
      this.store.users[n] = { salt: salt, hash: salt ? hashPin(pin.get_text(), salt) : "", settings: fillSettings({}), save: NS.newSave() };
      this.useProfile(n, true);
    });
    name.connect("activate", () => make.clicked());
    this.page("newprofile", "New profile", [nb, pb, pb2, make, this.button("_Back", () => this.signInPage())], name);
    this.say("Let's make your profile. Type your name. A password is only needed if you want one. Then press Make my profile.", true);
  }
  useProfile(name, fresh) {
    this.user = name; this.signedIn = true;
    if (name) { const u = this.store.users[name]; u.settings = fillSettings(u.settings); u.save = NS.fixSave(u.save); this.settings = u.settings; this.store.last = name; saveStore(this.store); }
    else { this.settings = fillSettings({}); this.guestSave = NS.newSave(); }
    this.fx.settings = this.settings; this.applyStyle();
    this.homePage(name ? (fresh ? "Welcome, " + name + "!" : "Welcome back, " + name + "!") : "Hello, guest! Your drawings won't be kept.");
  }

  // ---- home
  homePage(greet) {
    const s = this.save();
    const go = this.button("_Draw a new picture", () => { this.pic = NS.newPicture(); this.hist = new NS.History(); this.drawPage(); }, "Start with an empty page");
    const cont = this.pic && this.pic.items.length ? this.button("_Keep " + (this.pic.book ? "coloring" : "drawing") + (this.pic.title ? ": " + this.plain(this.pic.title) : ""), () => this.pic.book ? this.coloringPage() : this.drawPage()) : null;
    const book = this.button("Coloring _book", () => this.bookListPage(), "Pictures to color with the letter keys, with descriptions");
    this.back = () => this.signInPage();
    this.page("home", NAME, [this.user ? this.label("Hello, " + this.user + "!", "big") : null, this.label("Draw with the keyboard, a mouse or a touch screen, or describe what you want and press Draw It. When you are done, you hear what your picture shows."),
      cont, go, book, this.button("_My drawings (" + s.pictures.length + ")", () => this.galleryPage(), "Open, describe, or use a drawing as your wallpaper"),
      this.button("S_end a picture", () => this.sendChoosePage(), "Send a picture to someone by email or text message"), this.button("Se_ttings", () => this.settingsPage()), this.button("_Help", () => this.helpPage(() => this.homePage())),
      this.button(this.user ? "Sign _out" : "Sign _in", () => this.signInPage()), this.button("_Quit", () => this.quit())], cont || go);
    this.say((greet ? greet + " " : "") + "Choose Draw a new picture, Coloring book" + (cont ? ", Keep " + (this.pic.book ? "coloring" : "drawing") : "") + ", or My drawings.", true);
  }
  // ---- the drawing page
  combo(label, items, active, onChange, desc) {
    const box = new Gtk.Box({ spacing: 6 }), c = new Gtk.ComboBoxText(), l = Gtk.Label.new_with_mnemonic(label);
    items.forEach(i => c.append(i[0], i[1])); c.set_active_id(active);
    l.set_mnemonic_widget(c); this.name(c, label.replace(/_/g, "").replace(/:$/, ""), desc);
    c.connect("changed", () => { if (!this.syncing) onChange(c.get_active_id()); });
    box.pack_start(l, false, false, 0); box.pack_start(c, false, false, 0); return [box, c];
  }
  drawPage(note, short) {
    const T = this.T; if (!this.pic) { this.pic = NS.newPicture(); this.hist = new NS.History(); }
    T.pen = false; T.stroke = null; T.typing = null;
    const area = new Gtk.DrawingArea({ can_focus: true, hexpand: true, vexpand: true, height_request: 560, width_request: 560 });
    area.add_events(Gdk.EventMask.BUTTON_PRESS_MASK | Gdk.EventMask.BUTTON_RELEASE_MASK | Gdk.EventMask.POINTER_MOTION_MASK | Gdk.EventMask.KEY_PRESS_MASK | Gdk.EventMask.TOUCH_MASK);
    this.name(area, "Drawing page", "Arrow keys move the pen, Space puts it down or lifts it, Enter puts a shape, W says where you are, D describes the picture. Shift and a color key, like Shift+R for red, colors something in. F1 for all keys");
    area.connect("draw", (w, cr) => { this.paintArea(w, cr); cr.$dispose(); return true; });
    area.connect("button-press-event", (w, ev) => { w.grab_focus(); this.pointer("down", w, ev); return true; });
    area.connect("motion-notify-event", (w, ev) => { this.pointer("move", w, ev); return true; });
    area.connect("button-release-event", (w, ev) => { this.pointer("up", w, ev); return true; });
    this.area = area;
    this.where = this.label("", "big", true);
    const [cb, cc] = this.combo("_Color:", NS.COLORS.map(c => [c[0], c[1]]), T.color, v => { T.color = v; this.fx.play("color"); this.say(NS.colorName(v) + ".", true); });
    const [sb, sc] = this.combo("S_hape:", NS.SHAPES, T.shape, v => { T.shape = v; this.say(NS.shapeName(v) + ".", true); });
    const [zb, zc] = this.combo("Si_ze:", NS.SIZES.map(s => [s[0], s[1]]), T.size, v => { T.size = v; this.say(v + " size.", true); });
    const [wb, wc] = this.combo("Pen thic_kness:", NS.WIDTHS.map(s => [s[0], s[1]]), T.width, v => { T.width = v; this.say(v + " pen.", true); });
    const [pb, pc] = this.combo("Pa_ge color:", NS.PAGE_COLORS.map(c => [c, NS.colorOf(c)[1]]), this.pic.page, v => { this.keep(); this.pic.page = v; this.repaint(); this.say("The page is " + NS.colorName(v) + ".", true); });
    const fill = Gtk.CheckButton.new_with_mnemonic("_Fill shapes"); fill.set_active(T.fill); this.name(fill, "Fill shapes");
    fill.connect("toggled", () => { if (this.syncing) return; T.fill = fill.get_active(); this.say(T.fill ? "Shapes are filled." : "Shapes are outlines.", true); });
    this.picks = { color: cc, shape: sc, size: zc, thick: wc, page: pc, fill: fill };
    const modeCombo = this.combo("_Mouse and touch:", [["draw", "Draw"], ["explore", "Explore: tell me what is here"], ["erase", "Erase"]], T.mode, v => this.setMode(v));
    const toolCombo = this.combo("T_ool:", [["pen", "Pen: draw lines"], ["shape", "Shapes"], ["words", "Words"]], T.tool, v => this.setTool(v));
    this.picks.mode = modeCombo[1]; this.picks.tool = toolCombo[1];
    const side = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 6, width_request: 330 });
    for (const w of [toolCombo[0], modeCombo[0], cb, sb, zb, wb, pb, fill]) side.pack_start(w, false, false, 0);
    const grid = new Gtk.Grid({ row_spacing: 4, column_spacing: 4, column_homogeneous: true });
    [["Up left", -1, -1], ["Up", 0, -1], ["Up right", 1, -1], ["Left", -1, 0], [null], ["Right", 1, 0], ["Down left", -1, 1], ["Down", 0, 1], ["Down right", 1, 1]].forEach((b, i) => {
      const w = b[0] ? this.button(b[0], () => this.move(b[1], b[2]), "Moves the pen") : (this.penB = this.button("Put the pen _down", () => this.togglePen(), "Space"));
      grid.attach(w, i % 3, Math.floor(i / 3), 1, 1);
    });
    side.pack_start(grid, false, false, 0);
    for (const b of [this.button("_Put the shape here", () => this.stampShape(), "Enter"), this.button("_Where am I?", () => this.whereAmI(), "W"), this.button("_Erase what is here", () => this.eraseHere(), "Delete"),
      this.button("_Undo", () => this.undo(), "Control+Z"), this.button("_Redo", () => this.redo(), "Control+Y"), this.button("Describe my pi_cture", () => this.describeNow(), "D"),
      this.button("Color in", () => this.colorPickPage(), "Hold Shift and press a color's key, like Shift+R for red"),
      this.button("Sign my drawing", () => this.signPage(() => this.drawPage("Back to the drawing.", true)), "N")]) side.pack_start(b, false, false, 0);
    const top = new Gtk.Box({ spacing: 12 }); top.pack_start(area, true, true, 0); top.pack_start(side, false, false, 0);
    const [db, de] = this.entry("Dra_w It, describe what to draw:", false, "");
    this.name(de, "Draw It", "For example: a red house, a sun and two trees. Press Enter to draw it");
    const drawIt = this.button("Draw _It", () => this.drawIt(de)); de.connect("activate", () => this.drawIt(de));
    const [wwb, we] = this.entry("Words to _write on the picture:", false, "");
    const writeB = this.button("Write them where the pen is", () => this.writeWords(we.get_text(), we)); we.connect("activate", () => this.writeWords(we.get_text(), we));
    const [tb, te] = this.entry("_Name of this picture:", false, this.pic.title);
    te.connect("changed", () => { this.pic.title = te.get_text().trim().slice(0, 60); });
    this.back = () => this.homePage();
    this.page("draw", this.pic.title || "New picture", [this.where, top, db, drawIt, wwb, writeB, tb,
      this.row([this.button("I'm _done", () => this.donePage(), "Hear what your picture shows, then save it"), this.button("_Save", () => this.savePic(true)), this.button("C_lear the page", () => this.clearPage()), this.button("_Back", () => this.homePage(), "Escape")])], area);
    this.repaint();
    if (short && note) { this.say(note, true); return; }
    this.say((note ? note + " " : "") + "The drawing page. The pen is " + NS.placeWords(T.x, T.y) + ", lifted. Use the arrow keys to move, Space to draw. Or type in Draw It. Press F1 for all the keys.", true);
  }
  paintArea(w, cr) {
    const T = this.T, W = w.get_allocated_width(), H = w.get_allocated_height();
    paint(cr, this.pic, W, H);
    const f = NS.fitPage(W, H), x = f.x + T.x * f.scale, y = f.y + T.y * f.scale;
    cr.setSourceRGB(...(this.pic.page === "black" ? [1, 0.92, 0.23] : [0.76, 0.09, 0.36])); cr.setLineWidth(3);
    cr.arc(x, y, T.pen ? 7 : 11, 0, 2 * Math.PI); cr.stroke();
    cr.moveTo(x - 18, y); cr.lineTo(x + 18, y); cr.moveTo(x, y - 18); cr.lineTo(x, y + 18); cr.stroke();
    if (w.has_focus()) { cr.setSourceRGB(0.96, 0.65, 0.14); cr.setLineWidth(6); cr.rectangle(3, 3, W - 6, H - 6); cr.stroke(); }
  }
  repaint() {
    const T = this.T; if (!this.area) return;
    this.area.queue_draw();
    if (this.where) this.where.set_text("Pen " + (T.pen ? "down (drawing)" : "up") + ", " + NS.placeWords(T.x, T.y) + ". " + NS.colorOf(T.color)[1] + ", " + (T.tool === "shape" ? T.size + " " + NS.shapeName(T.shape) : T.tool === "words" ? "words" : T.width + " pen") + ". " + this.pic.items.length + " things.");
    if (this.penB) { const l = T.pen ? "Lift the pen" : "Put the pen _down"; if (this.penB.get_label() !== l) { this.penB.set_label(l); this.name(this.penB, l.replace("_", ""), "Space"); } }
  }
  syncPicks() {
    const T = this.T, p = this.picks; if (!p) return; this.syncing = true;
    p.color.set_active_id(T.color); p.shape.set_active_id(T.shape); p.size.set_active_id(T.size); p.thick.set_active_id(T.width); p.page.set_active_id(this.pic.page); p.fill.set_active(T.fill); p.mode.set_active_id(T.mode); p.tool.set_active_id(T.tool);
    this.syncing = false; this.repaint();
  }
  setMode(m) { this.T.mode = m; this.syncPicks(); this.say({ draw: "Draw mode: the mouse or your finger draws.", explore: "Explore mode: touch or point at the page to hear what is there.", erase: "Erase mode: touch a thing to erase it." }[m], true); }
  setTool(t) { const T = this.T; T.tool = t; if (T.pen && t !== "pen") this.togglePen(); this.syncPicks(); this.say({ pen: "Pen: draws lines.", shape: "Shapes: Enter or a click puts a " + NS.shapeName(T.shape) + ".", words: "Words: type, then Enter writes them where the pen is." }[t], true); if (t === "words") this.startTyping(); }
  keep() { this.hist.keep(this.pic); }
  move(dx, dy, far) {
    const T = this.T, step = far ? NS.BIG_STEP : NS.STEP;
    let nx = T.x + dx * step, ny = T.y + dy * step, hit = false;
    if (nx < 0 || nx > NS.PAGE || ny < 0 || ny > NS.PAGE) { hit = true; nx = NS.clamp(nx); ny = NS.clamp(ny); }
    const crossed = !T.pen && NS.itemsAt(this.pic, nx, ny, 1).length > 0;
    T.x = nx; T.y = ny;
    if (T.pen && T.stroke) NS.addPoint(T.stroke, nx, ny);
    if (hit) { this.fx.play("bump"); this.say("Edge of the page.", true); }
    else { if (this.settings.tones) this.fx.play(NS.SK.posSound(nx, ny), 0.7); if (crossed) this.fx.play("cross", 0.8); }
    this.repaint();
  }
  togglePen() {
    const T = this.T; if (T.tool !== "pen") { T.tool = "pen"; this.syncPicks(); }
    if (!T.pen) { this.keep(); T.stroke = NS.startStroke(this.pic, T.x, T.y, T.color, T.width); T.pen = true; this.fx.play("pendown"); this.say("Pen down. Move to draw " + NS.colorName(T.color) + ".", true); }
    else { T.pen = false; const st = T.stroke; T.stroke = null; this.fx.play("penup"); this.say("Pen up. You drew " + (st ? NS.itemName(st, this.pic) : "a line") + ".", true); }
    this.repaint();
  }
  stampShape() {
    const T = this.T; if (T.tool === "words") { this.startTyping(); return; }
    this.keep(); const it = NS.addShape(this.pic, T.shape, T.x, T.y, T.size, T.color, T.fill, T.width);
    this.fx.play("stamp"); this.say("You put " + NS.itemName(it, this.pic) + ".", true); this.repaint();
  }
  whereAmI() { const T = this.T; this.say("The pen is " + (T.pen ? "down" : "up") + ", " + NS.cursorWords(T.x, T.y) + ". " + NS.hereWords(this.pic, T.x, T.y), true); }
  eraseHere() {
    const T = this.T, at = NS.itemsAt(this.pic, T.x, T.y); if (!at.length) { this.fx.play("wrong"); this.say("Nothing here to erase.", true); return; }
    this.keep(); this.pic.items = this.pic.items.filter(it => it !== at[0]); this.fx.play("erase"); this.say("Erased " + NS.itemName(at[0], this.pic) + ".", true); this.repaint();
  }
  undo() { const u = this.hist.undo(this.pic); if (!u) { this.fx.play("wrong"); this.say("Nothing to undo.", true); return; } this.pic = u; this.T.pen = false; this.T.stroke = null; this.fx.play("undo"); this.say("Undone. " + this.pic.items.length + " things.", true); this.repaint(); }
  redo() { const r = this.hist.redo(this.pic); if (!r) { this.fx.play("wrong"); this.say("Nothing to redo.", true); return; } this.pic = r; this.fx.play("redo"); this.say("Redone. " + this.pic.items.length + " things.", true); this.repaint(); }
  jumpTo(n) { const T = this.T, sp = NS.keypadSpot(n); if (!sp) return; if (T.pen) this.togglePen(); T.x = sp[0]; T.y = sp[1]; this.fx.play(NS.SK.posSound(T.x, T.y)); this.say("The pen is " + NS.placeWords(T.x, T.y) + ". " + NS.hereWords(this.pic, T.x, T.y), true); this.repaint(); }
  thingJump(dir) {
    const T = this.T, items = this.pic.items; if (!items.length) { this.say("Nothing drawn yet.", true); return; }
    T.thing = ((T.thing === undefined ? -1 : T.thing) + dir + items.length) % items.length;
    const it = items[T.thing], c = NS.center(it); if (T.pen) this.togglePen(); T.x = c[0]; T.y = c[1];
    this.fx.play(NS.SK.posSound(T.x, T.y)); this.say("Thing " + (T.thing + 1) + " of " + items.length + ": " + NS.itemName(it, this.pic) + ".", true); this.repaint();
  }
  drawIt(entry) {
    const text = entry.get_text().trim(); if (!text) { this.say("Type what to draw first, for example: a house with a red roof and a sun.", true); entry.grab_focus(); return; }
    this.keep(); const res = NS.drawFromWords(this.pic, text);
    if (!res.drawn.length) { this.hist.undo(this.pic); this.fx.play("wrong"); } else { this.fx.play("done"); entry.set_text(""); }
    this.syncPicks(); this.say(NS.drawItWords(res), true);
  }
  writeWords(text, entry) {
    const T = this.T; text = String(text || "").trim(); if (!text) { this.say("Type the words to write first.", true); if (entry) entry.grab_focus(); return; }
    this.keep(); const it = NS.addText(this.pic, text, T.x, T.y, T.size, T.color); if (entry) entry.set_text("");
    this.fx.play("stamp"); this.say("Wrote " + NS.itemName(it, this.pic) + ".", true); this.repaint();
  }
  startTyping() { this.T.typing = ""; this.say("Type the words. Enter writes them where the pen is. Escape stops.", true); if (this.area) this.area.grab_focus(); }
  clearPage() {
    if (!this.pic.items.length) { this.say("The page is already empty.", true); return; }
    if (!this.confirm("Clear the whole page? Undo can bring it back.")) return;
    this.keep(); this.pic.items = []; this.fx.play("erase"); this.say("The page is clear.", true); this.repaint();
  }
  confirm(q) { const d = new Gtk.MessageDialog({ transient_for: this.win, modal: true, message_type: Gtk.MessageType.QUESTION, buttons: Gtk.ButtonsType.YES_NO, text: q }); this.speaker.say(q, true, this.settings.rate); const ok = d.run() === Gtk.ResponseType.YES; d.destroy(); return ok; }
  describeNow() { this.say(NS.describeText(this.pic), true); }
  savePic(tell) {
    if (!this.pic.items.length) { if (tell) this.say("Draw something first.", true); return null; }
    const kept = NS.storePicture(this.save(), this.pic); this.pic.title = kept.title; this.persist();
    if (tell) { this.fx.play("saved"); this.say(this.user ? "Saved as " + kept.title + " in My drawings." : "Saved for now. Guests' drawings are not kept after you sign out.", true); }
    return kept;
  }
  pointer(kind, w, ev) {
    const T = this.T, W = w.get_allocated_width(), H = w.get_allocated_height(), f = NS.fitPage(W, H);
    const [, ex, ey] = ev.get_coords(), x = NS.clamp((ex - f.x) / f.scale), y = NS.clamp((ey - f.y) / f.scale);
    if (kind === "down") {
      this.down = true; T.x = x; T.y = y;
      if (T.mode === "explore") { this.explore(x, y, true); return; }
      if (T.mode === "erase") { this.eraseHere(); return; }
      if (T.tool === "shape") { this.down = false; this.stampShape(); return; }
      if (T.tool === "words") { this.down = false; this.startTyping(); return; }
      this.keep(); T.stroke = NS.startStroke(this.pic, x, y, T.color, T.width); this.fx.play("pendown", 0.5); this.repaint(); return;
    }
    if (kind === "move") {
      if (T.mode === "explore") { if (this.down || ev.get_source_device().get_source() === Gdk.InputSource.MOUSE) this.explore(x, y); return; }
      if (!this.down) return;
      T.x = x; T.y = y;
      if (T.mode === "erase") { if (NS.itemsAt(this.pic, x, y).length) this.eraseHere(); return; }
      if (T.stroke) { NS.addPoint(T.stroke, x, y); this.repaint(); }
      return;
    }
    if (!this.down) return; this.down = false;
    if (T.stroke && T.mode === "draw") { const st = T.stroke; T.stroke = null; this.fx.play("penup", 0.5); this.say("You drew " + NS.itemName(st, this.pic) + ".", true); this.repaint(); }
  }
  explore(x, y, now) {
    const T = this.T; T.x = x; T.y = y; this.repaint();
    const words = NS.hereWords(this.pic, x, y), t = GLib.get_monotonic_time();
    if (this.settings.tones) this.fx.play(NS.SK.posSound(x, y), 0.5);
    if (now || (words !== this.lastWords && t - (this.lastSpoken || 0) > 600000)) { this.lastWords = words; this.lastSpoken = t; if (words.startsWith("Here")) this.fx.play("cross", 0.7); this.say(words.startsWith("Here") ? words : words + " You are " + NS.placeWords(x, y) + ".", true); }
  }
  canvasKey(name, ev, shift, ctrl) {
    const T = this.T;
    if (T.typing !== null && !ctrl) {
      if (name === "Return" || name === "KP_Enter") { const t = T.typing; T.typing = null; this.writeWords(t); return true; }
      if (name === "Escape") { T.typing = null; this.say("Stopped writing.", true); return true; }
      if (name === "BackSpace") { T.typing = T.typing.slice(0, -1); this.say(T.typing ? T.typing : "Nothing typed.", true); return true; }
      const ch = String.fromCodePoint(Gdk.keyval_to_unicode(ev.get_keyval()[1]) || 0);
      if (ch && ch !== "\0") { T.typing += ch; this.say(ch === " " ? "space" : ch, true); return true; }
      return true;
    }
    if (ctrl && (name === "z" || name === "Z")) { if (shift) this.redo(); else this.undo(); return true; }
    if (ctrl && (name === "y" || name === "Y")) { this.redo(); return true; }
    if (ctrl) return false;
    if (shift && name.length === 1) { const col = NS.colorForKey(name); if (col) { this.askColor(col); return true; } }
    const k = name.replace(/^KP_/, "KP");
    const map = {
      Up: [0, -1], Down: [0, 1], Left: [-1, 0], Right: [1, 0], Home: [-1, -1], Page_Up: [1, -1], Prior: [1, -1], End: [-1, 1], Page_Down: [1, 1], Next: [1, 1],
      KPUp: [0, -1], KPDown: [0, 1], KPLeft: [-1, 0], KPRight: [1, 0], KPHome: [-1, -1], KPPage_Up: [1, -1], KPPrior: [1, -1], KPEnd: [-1, 1], KPPage_Down: [1, 1], KPNext: [1, 1]
    };
    if (map[k]) { this.move(map[k][0], map[k][1], shift); return true; }
    if (/^KP?[1-9]$/.test(k) || /^[1-9]$/.test(name)) { this.jumpTo(name.slice(-1)); return true; }
    if (name === "0" || name === "KP_0" || name === "KP_Begin") { this.jumpTo(5); return true; }
    const one = {
      space: () => this.togglePen(), Return: () => this.stampShape(), KP_Enter: () => this.stampShape(), Delete: () => this.eraseHere(), KP_Delete: () => this.eraseHere(), BackSpace: () => this.eraseHere(),
      Insert: () => this.startTyping(), KP_Insert: () => this.startTyping(), slash: () => this.startTyping(), KP_Divide: () => this.startTyping(),
      w: () => this.whereAmI(), q: () => this.whereAmI(), d: () => this.describeNow(),
      s: () => { T.shape = NS.cycle(NS.SHAPES, T.shape, 1); T.tool = "shape"; this.syncPicks(); this.say(NS.shapeName(T.shape) + ". Enter puts it.", true); },
      S: () => { T.shape = NS.cycle(NS.SHAPES, T.shape, -1); T.tool = "shape"; this.syncPicks(); this.say(NS.shapeName(T.shape) + ". Enter puts it.", true); },
      c: () => { T.color = NS.cycle(NS.COLORS, T.color, 1); this.syncPicks(); this.fx.play("color"); this.say(NS.colorName(T.color) + ".", true); },
      C: () => { T.color = NS.cycle(NS.COLORS, T.color, -1); this.syncPicks(); this.fx.play("color"); this.say(NS.colorName(T.color) + ".", true); },
      f: () => { T.fill = !T.fill; this.syncPicks(); this.say(T.fill ? "Shapes are filled." : "Shapes are outlines.", true); },
      t: () => { T.width = NS.cycle(NS.WIDTHS, T.width, 1); this.syncPicks(); this.say(T.width + " pen.", true); },
      plus: () => this.size(1), equal: () => this.size(1), KP_Add: () => this.size(1), minus: () => this.size(-1), KP_Subtract: () => this.size(-1),
      b: () => { this.keep(); this.pic.page = NS.PAGE_COLORS[(NS.PAGE_COLORS.indexOf(this.pic.page) + 1) % NS.PAGE_COLORS.length]; this.syncPicks(); this.say("The page is " + NS.colorName(this.pic.page) + ".", true); },
      e: () => this.setMode(T.mode === "erase" ? "draw" : "erase"), x: () => this.setMode(T.mode === "explore" ? "draw" : "explore"),
      n: () => this.signPage(() => this.drawPage("Back to the drawing.", true)),
      bracketleft: () => this.thingJump(-1), bracketright: () => this.thingJump(1), p: () => this.setTool("pen"),
      Escape: () => { if (T.pen) this.togglePen(); else this.homePage(); }
    }[name];
    if (one) { one(); return true; }
    return false;
  }
  // ---- coloring: a key for each color, then "Where do you want red?"
  colorPickPage() {
    if (this.T.pen) this.togglePen();
    const btns = NS.COLORS.map(c => this.button(c[1] + " (Shift+" + NS.keyForColor(c[0]) + ")", () => this.askColor(c[0])));
    this.back = () => this.drawPage("Back to the drawing.", true);
    this.page("colors", "Which color?", [this.label("Choose a color. On the drawing page you can also hold Shift and press the color's key."), this.row(btns)], btns[0]);
    this.say("Which color? " + NS.colorKeyWords() + ".", true);
  }
  askColor(color) {
    const T = this.T; if (T.pen) this.togglePen();
    const name = NS.colorName(color), choices = NS.colorChoices(this.pic, T.x, T.y, color);
    this.fx.play("color");
    this.colorBtns = choices.map((c, i) => this.button(this.plain((i + 1) + ". " + c.label), () => {
      this.keep(); const msg = NS.applyColor(this.pic, c, color);
      if (c.kind === "pen") { T.color = color; }
      this.fx.play("stamp"); this.drawPage(msg, true);
    }));
    const list = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 4 });
    for (const b of this.colorBtns) { b.get_child().set_xalign(0); list.pack_start(b, false, false, 0); }
    this.name(list, "Where do you want " + name + "?");
    this.back = () => this.drawPage("Back to the drawing.", true);
    this.page("color", "Where do you want " + name + "?", [this.label("The pen is " + NS.placeWords(T.x, T.y) + ". Choose where the " + name + " goes. Up and down arrows move through the choices, Enter picks one, or press its number. Escape goes back."), list,
      this.button("_Back to the drawing", () => this.back(), "Escape")], this.colorBtns[0]);
    this.say("Where do you want " + name + "? " + choices.length + " choices. 1, " + choices[0].label + ". Use the up and down arrows, then Enter.", true);
  }
  // ---- the artist's signature
  signPage(after) {
    const T = this.T, st = this.settings; if (T.pen) this.togglePen();
    const sig = this.pic.signature;
    const [nb, ne] = this.entry("Your _signature:", false, sig ? sig.text : (st.signature || this.user || ""));
    const [cb, cc] = this.combo("_Corner:", NS.SIGN_CORNERS, sig ? sig.corner : st.signCorner, () => {});
    const [kb, kc] = this.combo("C_olor:", NS.COLORS.map(c => [c[0], c[1]]), sig ? sig.color : st.signColor, () => {});
    const auto = Gtk.CheckButton.new_with_mnemonic("Sign _every drawing for me when I press I'm done"); auto.set_active(!!st.autoSign); this.name(auto, "Sign every drawing for me when I press I'm done");
    const go = () => {
      const text = ne.get_text().trim(); if (!text) { this.fx.play("wrong"); this.say("Type your signature first.", true); ne.grab_focus(); return; }
      this.keep(); const msg = NS.signPicture(this.pic, text, cc.get_active_id(), kc.get_active_id());
      st.signature = this.pic.signature.text; st.signCorner = this.pic.signature.corner; st.signColor = this.pic.signature.color; st.autoSign = auto.get_active(); this.persist();
      if (this.user) this.savePic(false);
      this.fx.play("saved"); after(); this.say(msg + (st.autoSign ? " New drawings will be signed for you when you press I'm done." : ""), true);
    };
    ne.connect("activate", go);
    this.back = after;
    this.page("sign", "Sign your drawing", [this.label("Type your signature, choose a corner and a color, then press Sign it. Your signature stays apart from your drawing, so erasing and coloring never touch it."),
      nb, cb, kb, auto, this.row([this.button("Sign _it", go, "Enter"), sig ? this.button("_Take my signature off", () => { this.keep(); const m = NS.signPicture(this.pic, "", "", ""); if (this.user) this.savePic(false); this.fx.play("erase"); after(); this.say(m, true); }) : null,
        this.button("_Back", () => after(), "Escape")])], ne);
    this.say("Sign your drawing. Your signature: " + (ne.get_text() || "empty") + ". Type to change it, then press Enter.", true);
  }
  // ---- the coloring book: the arrow keys go from part to part, a letter colors the part
  byNumberBox() {
    const num = Gtk.CheckButton.new_with_mnemonic("Color by _number"); num.set_active(!!this.byNumber); this.name(num, "Color by number");
    num.connect("toggled", () => { this.byNumber = num.get_active(); this.say(this.byNumber ? "Color by number is on. Every part gets a number, and every number is a color." : "Color by number is off. Color it your own way.", true); });
    return num;
  }
  openBookPage(bp, back) { this.pic = NS.newBookPicture(bp.id, !!this.byNumber); this.hist = new NS.History(); this.bookAt = 0; this.bookBack = back || (() => this.bookListPage()); this.coloringPage(); }
  choiceList(items) {
    const list = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 4 }); let first = null;
    for (const [label, fn, desc] of items) { const b = this.button(this.plain(label), fn, desc, label + (desc ? ". " + desc : "")); b.get_child().set_xalign(0); list.pack_start(b, false, false, 0); first = first || b; }
    return [list, first];
  }
  bookListPage() {
    const num = this.byNumberBox();
    const [fbox, find] = this.entry("_Find a picture (like horse running, princess or sunset):");
    const go = () => { const t = find.get_text().trim(); if (!t) { this.fx.play("wrong"); this.say("Type what you want to color first.", true); find.grab_focus(); return; } this.bookFindPage(t); };
    find.connect("activate", go);
    const [list] = this.choiceList(NS.BOOK_GROUPS.map(g => [NS.bookGroupWords(g), () => this.bookGroupPage(g), NS.BOOK_GROUP_ABOUT[g] || ""]));
    this.back = () => this.homePage();
    this.page("book", "Coloring book", [this.label("Choose a group of pictures, or find one by name. Each picture is made of parts, like a roof, a door and the sun. The arrow keys go from part to part, and a letter colors the part you are on, like R for red."), num, fbox,
      this.row([this.button("F_ind", go), this.button("_Surprise me", () => { const bp = NS.randomBookPage(); this.openBookPage(bp); }, "A picture chosen for you")]),
      this.button("Choose an _animal and position", () => this.animalPosePage(), "Pick any animal from a list, then the position you want"), this.label("Groups", "heading", true), list, this.button("_Back", () => this.homePage(), "Escape")], num);
    this.say("Coloring book. " + NS.BOOK.length + " pictures in " + NS.BOOK_GROUPS.length + " groups. First, the Color by number check box, " + (this.byNumber ? "on" : "off") + ". Then a box to find a picture, then the groups.", true);
  }
  animalPosePage(setIndex, poseIndex) {
    const animals = NS.bookAnimals(), ai = Math.max(0, Math.min(animals.length - 1, setIndex || 0)), cur = animals[ai];
    const aCombo = new Gtk.ComboBoxText(); animals.forEach(a => aCombo.append_text(a.set + " (" + a.group + ")")); aCombo.set_active(ai); this.name(aCombo, "Animal");
    const pCombo = new Gtk.ComboBoxText(); cur.pages.forEach(bp => pCombo.append_text(NS.poseWords(bp))); pCombo.set_active(Math.max(0, Math.min(cur.pages.length - 1, poseIndex || 0))); this.name(pCombo, "Position");
    aCombo.connect("changed", () => { const k = aCombo.get_active(); if (k < 0 || k === ai) return; this.animalPosePage(k, 0); this.aCombo.grab_focus(); this.say(animals[k].set + ". " + animals[k].pages.length + " positions. Tab to choose the position.", true); });
    pCombo.connect("changed", () => { const bp = cur.pages[pCombo.get_active()]; if (bp) this.say(NS.poseWords(bp) + ". " + bp.about, true); });
    const lab = (text, w) => { const l = Gtk.Label.new_with_mnemonic(text); l.set_mnemonic_widget(w); l.set_xalign(0); const b = new Gtk.Box({ spacing: 8 }); b.pack_start(l, false, false, 0); b.pack_start(w, true, true, 0); return b; };
    const go = () => { const pi = pCombo.get_active(); this.openBookPage(cur.pages[pi], () => this.animalPosePage(ai, pi)); };
    this.aCombo = aCombo; this.pCombo = pCombo; this.colorIt = go;
    this.back = () => this.bookListPage();
    this.page("animalpose", "Choose an animal and position", [this.label(animals.length + " animals and characters, each in different positions. Choose the animal, then the position, then press Color it."), lab("_Animal:", aCombo), lab("_Position:", pCombo), this.byNumberBox(),
      this.row([this.button("_Color it", go), this.button("_Back to the coloring book", () => this.bookListPage(), "Escape")])], aCombo);
    if (setIndex === undefined) this.say("Choose an animal and position. First the animal list, now " + cur.set + ". Then the position list. Then Color it.", true);
  }
  bookGroupPage(g) {
    const items = NS.bookGroupItems(g), back = () => this.bookGroupPage(g);
    const [list, first] = this.choiceList(items.map(x => x.page ? [x.page.title, () => this.openBookPage(x.page, back), x.page.about] : [NS.bookItemWords(x), () => this.bookSetPage(g, x.set), "Pictures of the " + x.set.toLowerCase() + " in different positions"]));
    this.back = () => this.bookListPage();
    this.page("bookgroup", g, [this.label(NS.BOOK_GROUP_ABOUT[g] || ""), this.byNumberBox(), list, this.button("_Surprise me", () => this.openBookPage(NS.randomBookPage(g), back)), this.button("_Back to the groups", () => this.bookListPage(), "Escape")], first);
    this.say(g + ". " + items.length + " choices. " + (first ? "The first is " + (items[0].page ? items[0].page.title : NS.bookItemWords(items[0])) + "." : ""), true);
  }
  bookSetPage(g, set) {
    const pages = NS.bookSetPages(g, set), back = () => this.bookSetPage(g, set);
    const [list, first] = this.choiceList(pages.map(bp => [bp.title, () => this.openBookPage(bp, back), bp.about]));
    this.back = () => this.bookGroupPage(g);
    this.page("bookset", set, [this.label(pages.length + " pictures of the " + set.toLowerCase() + ", each in a different position."), this.byNumberBox(), list, this.button("_Back to " + this.plain(g), () => this.bookGroupPage(g), "Escape")], first);
    this.say(set + ". " + pages.length + " pictures: " + NS.joinWords(pages.map(bp => bp.title)) + ".", true);
  }
  bookFindPage(text) {
    const found = NS.findBookPages(text), back = () => this.bookFindPage(text);
    const [list, first] = this.choiceList(found.slice(0, 60).map(bp => [bp.title, () => this.openBookPage(bp, back), bp.group + ". " + bp.about]));
    this.back = () => this.bookListPage();
    this.page("bookfind", "Pictures for \u201c" + text + "\u201d", [this.label(found.length ? found.length + " pictures found" + (found.length > 60 ? ", showing the first 60." : ".") : "No pictures found. Try another word, like dog, castle or beach."), list, this.button("_Back to the coloring book", () => this.bookListPage(), "Escape")], first);
    this.say(found.length ? found.length + " pictures found for " + text + ". The first is " + found[0].title + "." : "No pictures found for " + text + ". Try another word.", true);
  }
  coloringPage(note) {
    const bp = NS.bookPage(this.pic.book), parts = NS.bookParts(this.pic);
    if (!(this.bookAt < parts.length)) this.bookAt = 0;
    const area = new Gtk.DrawingArea({ can_focus: true, hexpand: true, vexpand: true, height_request: 560, width_request: 560 });
    area.add_events(Gdk.EventMask.BUTTON_PRESS_MASK | Gdk.EventMask.KEY_PRESS_MASK | Gdk.EventMask.TOUCH_MASK);
    this.name(area, "Coloring page, " + this.pic.title, "Up and down arrows go from part to part. A letter colors the part, like R for red or B for blue. D describes the picture. F1 for all keys");
    area.connect("draw", (w, cr) => { this.paintBook(w, cr); cr.$dispose(); return true; });
    area.connect("button-press-event", (w, ev) => {
      w.grab_focus(); const [, ex, ey] = ev.get_coords(), f = NS.fitPage(w.get_allocated_width(), w.get_allocated_height());
      const k = NS.partAt(this.pic, (ex - f.x) / f.scale, (ey - f.y) / f.scale);
      if (k < 0) { this.fx.play("bump"); return true; }
      this.goPart(k); return true;
    });
    this.bookArea = area;
    this.where = this.label("", "big", true);
    const side = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 6, width_request: 330 });
    const grid = new Gtk.Grid({ row_spacing: 4, column_spacing: 4, column_homogeneous: true });
    NS.COLOR_KEYS.forEach((ck, i) => grid.attach(this.button(NS.colorOf(ck[1])[1] + " (" + ck[0].toUpperCase() + ")", () => this.paintPart(ck[1]), "Colors the part you are on"), i % 2, Math.floor(i / 2), 1, 1));
    if (this.pic.byNumber) {
      const ng = new Gtk.Grid({ row_spacing: 4, column_spacing: 4, column_homogeneous: true });
      (this.pic.legend || []).forEach((c, i) => ng.attach(this.button((i + 1) + ": " + NS.colorOf(c)[1], () => this.paintPart(c), "Press " + (i + 1)), i % 2, Math.floor(i / 2), 1, 1));
      side.pack_start(this.label("Numbers", "heading"), false, false, 0); side.pack_start(ng, false, false, 0);
    }
    side.pack_start(this.label("Colors", "heading"), false, false, 0); side.pack_start(grid, false, false, 0);
    for (const b of [this.button("_Previous part", () => this.movePart(-1), "Up arrow"), this.button("_Next part", () => this.movePart(1), "Down arrow"), this.button("Next part not colored", () => this.nextBlank(), "U"),
      this.button("Say this part again", () => this.say(NS.partWords(this.pic, this.bookAt), true), "Space"), this.button("Take the color off", () => this.unpaint(), "Backspace"),
      this.button("Describe my pi_cture", () => this.describeNow(), "D"), this.button("_Undo", () => this.bookUndo(), "Control+Z"), this.button("_Redo", () => this.bookRedo(), "Control+Y")]) side.pack_start(b, false, false, 0);
    const top = new Gtk.Box({ spacing: 12 }); top.pack_start(area, true, true, 0); top.pack_start(side, false, false, 0);
    const leave = () => { if (this.user) this.savePic(false); (this.bookBack || (() => this.bookListPage()))(); };
    this.back = leave;
    this.page("coloring", this.pic.title, [this.where, top, this.row([this.button("I'm _done", () => this.donePage(), "Hear your picture, then save it"), this.button("Sign my drawing", () => this.signPage(() => this.coloringPage("Back to coloring."))),
      this.button("_Save", () => this.savePic(true)), this.button("_Back to the coloring book", leave, "Escape")])], area);
    this.updateWhere();
    if (note) { this.say(note + " " + NS.partWords(this.pic, this.bookAt), true); return; }
    const how = this.pic.byNumber ? "Color by number: " + NS.legendWords(this.pic) + ". Press a part's number to color it, or a letter for any color. " : "";
    this.say(this.pic.title + ". " + (bp ? bp.about : "") + " " + parts.length + " parts. Up and down arrows go from part to part, and a letter colors it, like R for red. " + how + "Press C to hear all the color keys. " + NS.partWords(this.pic, this.bookAt), true);
  }
  paintBook(w, cr) {
    const W = w.get_allocated_width(), H = w.get_allocated_height();
    paint(cr, this.pic, W, H);
    const it = NS.bookParts(this.pic)[this.bookAt];
    if (it) {
      const f = NS.fitPage(W, H), pts = NS.outline(it);
      const path = () => { pts.forEach((q, i) => i ? cr.lineTo(f.x + q[0] * f.scale, f.y + q[1] * f.scale) : cr.moveTo(f.x + q[0] * f.scale, f.y + q[1] * f.scale)); cr.closePath(); };
      path(); cr.setDash([10, 6], 0); cr.setLineWidth(5); cr.setSourceRGB(0.76, 0.09, 0.36); cr.stroke();
      path(); cr.setDash([10, 6], 8); cr.setLineWidth(2); cr.setSourceRGB(1, 1, 1); cr.stroke(); cr.setDash([], 0);
    }
    if (w.has_focus()) { cr.setSourceRGB(0.96, 0.65, 0.14); cr.setLineWidth(6); cr.rectangle(3, 3, W - 6, H - 6); cr.stroke(); }
  }
  updateWhere() { if (this.where) this.where.set_text(NS.partWords(this.pic, this.bookAt)); if (this.bookArea) this.bookArea.queue_draw(); }
  partSound() { const it = NS.bookParts(this.pic)[this.bookAt]; if (it && this.settings.tones) this.fx.play(NS.SK.posSound(it.x, it.y), 0.7); }
  goPart(k) { const n = NS.bookParts(this.pic).length; if (k < 0 || k >= n) { this.fx.play("wrong"); return; } this.bookAt = k; this.partSound(); this.updateWhere(); this.say(NS.partWords(this.pic, k), true); }
  movePart(d) { const n = NS.bookParts(this.pic).length; this.goPart((this.bookAt + d + n) % n); }
  nextBlank() { const k = NS.nextUncolored(this.pic, this.bookAt); if (k < 0) { this.fx.play("done"); this.say("Every part is colored. Press D to hear your picture.", true); return; } this.goPart(k); }
  paintPart(color) { this.keep(); const msg = NS.colorPart(this.pic, this.bookAt, color); this.fx.play("color"); this.updateWhere(); if (this.user) this.savePic(false); this.say(msg, true); }
  unpaint() {
    const it = NS.bookParts(this.pic)[this.bookAt]; if (!it || !it.fill) { this.fx.play("wrong"); this.say(NS.cap(it ? it.label : "this part") + " is not colored yet.", true); return; }
    this.keep(); const msg = NS.uncolorPart(this.pic, this.bookAt); this.fx.play("erase"); this.updateWhere(); this.say(msg, true);
  }
  bookUndo() { const u = this.hist.undo(this.pic); if (!u) { this.fx.play("wrong"); this.say("Nothing to undo.", true); return; } this.pic = u; this.fx.play("undo"); this.updateWhere(); this.say("Undone. " + NS.partWords(this.pic, this.bookAt), true); }
  bookRedo() { const r = this.hist.redo(this.pic); if (!r) { this.fx.play("wrong"); this.say("Nothing to redo.", true); return; } this.pic = r; this.fx.play("redo"); this.updateWhere(); this.say("Redone. " + NS.partWords(this.pic, this.bookAt), true); }
  bookKey(name, ev, shift, ctrl) {
    if (ctrl && (name === "z" || name === "Z")) { if (shift) this.bookRedo(); else this.bookUndo(); return true; }
    if (ctrl && (name === "y" || name === "Y")) { this.bookRedo(); return true; }
    if (ctrl) return false;
    const n = NS.bookParts(this.pic).length, keys = () => this.say((this.pic.byNumber ? "Numbers: " + NS.legendWords(this.pic) + ". " : "") + "Color keys: " + NS.COLOR_KEYS.map(ck => ck[0].toUpperCase() + " " + NS.colorName(ck[1])).join(", ") + ".", true);
    const act = {
      Down: () => this.movePart(1), Right: () => this.movePart(1), Up: () => this.movePart(-1), Left: () => this.movePart(-1), KP_Down: () => this.movePart(1), KP_Up: () => this.movePart(-1),
      Home: () => this.goPart(0), End: () => this.goPart(n - 1), space: () => this.say(NS.partWords(this.pic, this.bookAt), true), Return: () => this.say(NS.partWords(this.pic, this.bookAt), true),
      BackSpace: () => this.unpaint(), Delete: () => this.unpaint(), u: () => this.nextBlank(), U: () => this.nextBlank(), d: () => this.describeNow(), D: () => this.describeNow(), c: keys, C: keys,
      Escape: () => this.back()
    }[name];
    if (act) { act(); return true; }
    if (/^(KP_)?[1-9]$/.test(name)) {
      const d = +name.slice(-1);
      if (!this.pic.byNumber) { this.goPart(d - 1); return true; }
      const c = NS.numberColor(this.pic, d); if (!c) { this.fx.play("wrong"); this.say("There is no number " + d + " in this picture. The numbers are: " + NS.legendWords(this.pic) + ".", true); return true; }
      this.paintPart(c); return true;
    }
    const col = name.length === 1 ? NS.colorForKey(name) : null;
    if (col) { this.paintPart(col); return true; }
    return false;
  }
  size(dir) { this.T.size = NS.cycle(NS.SIZES, this.T.size, dir); this.syncPicks(); this.say(this.T.size + " size.", true); }
  // ---- done: the description, saving, wallpaper
  donePage(note) {
    const T = this.T, st = this.settings; if (T.pen) this.togglePen();
    if (!this.pic.items.length) { this.fx.play("wrong"); this.say("The page is empty. Draw something first, or type in Draw It.", true); return; }
    if (!this.pic.signature && st.autoSign && st.signature) { this.keep(); NS.signPicture(this.pic, st.signature, st.signCorner, st.signColor); }
    const d = NS.describePicture(this.pic), kept = this.savePic(false), pic = this.pic;
    const card = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 6 }); card.get_style_context().add_class("card");
    card.pack_start(this.label(d.summary, "big", true), false, false, 0);
    for (const l of d.lines) card.pack_start(this.label(l, "", true), false, false, 0);
    this.fx.play("done");
    this.back = () => pic.book ? this.coloringPage() : this.drawPage();
    this.page("done", "Your picture: " + kept.title, [card, this.row([this.button("_Read it again", () => this.say(NS.describeText(pic), true)), this.button(pic.book ? "_Keep coloring" : "_Keep drawing", () => pic.book ? this.coloringPage() : this.drawPage()),
      this.button(pic.signature ? "Change my sig_nature" : "Sig_n my drawing", () => this.signPage(() => this.donePage("")), "N"),
      this.button("Save as a _picture file", () => this.exportPng(pic)), this.button("Send by email or te_xt", () => this.sendPage(pic, () => this.donePage(""))), this.button("Use as my _wallpaper", () => this.wallpaper(pic)), this.button("Use in my _screen saver", () => this.screensaver(pic)),
      this.button("_My drawings", () => this.galleryPage()), this.button("_Home", () => this.homePage())])], card.get_children()[0]);
    if (note !== undefined) { this.say(note || "Your picture.", true); return; }
    this.say("Here is your picture. " + NS.describeText(pic) + (this.user ? " It is saved in My drawings." : "") + (pic.signature ? "" : " It is not signed yet. Press Sign my drawing to add your signature."), true);
  }
  pngPath(pic, extra) { return GLib.build_filenamev([PICTURES, safeFile(pic.title) + (extra || "") + ".png"]); }
  exportPng(pic) {
    try { const path = writePng(pic, this.pngPath(pic), 1600, 1600); this.fx.play("saved"); this.say("Saved the picture as " + path + ".", true); return path; }
    catch (e) { this.fx.play("wrong"); this.say("The picture could not be saved. (" + e.message + ")", true); return null; }
  }
  screenSize() { const m = Gdk.Display.get_default().get_primary_monitor() || Gdk.Display.get_default().get_monitor(0); const g = m.get_geometry(), sc = m.get_scale_factor(); return [Math.max(1280, g.width * sc), Math.max(720, g.height * sc)]; }
  wallpaper(pic) {
    try {
      const [w, h] = this.screenSize(), path = writePng(pic, this.pngPath(pic, "-wallpaper"), w, h);
      const ok = setWallpaper(path); this.fx.play(ok ? "saved" : "wrong");
      this.say(ok ? "Your picture is now your desktop wallpaper." : "This desktop's wallpaper could not be changed. The picture is in " + path + ".", true);
    } catch (e) { this.fx.play("wrong"); this.say("The wallpaper could not be changed. (" + e.message + ")", true); }
  }
  screensaver(pic) {
    try { const [w, h] = this.screenSize(); writePng(pic, this.pngPath(pic, "-screensaver"), w, h); this.fx.play("saved"); this.say(setScreensaver(), true); }
    catch (e) { this.fx.play("wrong"); this.say("The screen saver could not be changed. (" + e.message + ")", true); }
  }
  // ---- Sending a picture by email (the email program) or text message (a phone joined with KDE Connect)
  run(argv, done, input) {
    const fake = GLib.getenv("AWESOME_ARTISTS_FAKE_SEND");
    if (fake) {   // tests: write down what would run (never the password)
      let old = ""; try { old = readText(fake); } catch (e) { /* first one */ }
      const up = argv.indexOf("--upload-file"); if (up > 0) GLib.file_set_contents(fake + ".mail", readText(argv[up + 1]));
      GLib.file_set_contents(fake, old + JSON.stringify(argv) + (input ? " +input" : "") + "\n");
      if (done) done(true, argv[0] === "kdeconnect-cli" && argv.indexOf("--id-only") > 0 ? "testphone\n" : "");
      return;
    }
    try {
      const pr = Gio.Subprocess.new(argv, Gio.SubprocessFlags.STDOUT_PIPE | Gio.SubprocessFlags.STDERR_MERGE | (input ? Gio.SubprocessFlags.STDIN_PIPE : 0));
      pr.communicate_utf8_async(input || null, null, (o, res) => { let out = ""; try { out = o.communicate_utf8_finish(res)[1] || ""; } catch (e) { /* no output */ } if (done) done(o.get_successful(), out); });
    } catch (e) { if (done) done(false, String(e.message || e)); }
  }
  sendPage(pic, back) {
    const sv = this.save(), recent = sv.sendTo || [];
    const [tbox, to] = this.entry("Send _to (an email address or a phone number):", false, recent[0] || "");
    const [mbox, msg] = this.entry("Your _message:", false, "Here is my picture, " + (pic.title || "my drawing") + ", made with " + NAME + ".");
    const desc = Gtk.CheckButton.new_with_mnemonic("_Add what the picture shows, so someone who cannot see it can hear it too"); desc.set_active(true); this.name(desc, "Add what the picture shows");
    const words = () => msg.get_text() + (desc.get_active() ? "\n\nWhat it shows: " + NS.describeText(pic) : "");
    const remember = who => { if (!who) return; sv.sendTo = (sv.sendTo || []).filter(x => x.toLowerCase() !== who.toLowerCase()); sv.sendTo.unshift(who); sv.sendTo = sv.sendTo.slice(0, 8); this.persist(); };
    const file = () => { try { return writePng(pic, this.pngPath(pic), 1600, 1600); } catch (e) { this.fx.play("wrong"); this.say("The picture could not be saved. (" + e.message + ")", true); return null; } };
    const email = () => {
      const who = to.get_text().trim();
      if (!isEmail(who)) { this.fx.play("wrong"); this.say(who ? "That does not look like an email address. It needs an @ sign, like amy@example.com. For a phone number, press Send by text message." : "Type the email address to send the picture to.", true); to.grab_focus(); return; }
      if (!loadMail()) { this.mailSetupPage(() => this.sendPage(pic, back), "Before the first email, tell the app which email address to send from. You only do this once."); return; }
      const path = file(); if (!path) return; remember(who);
      this.sendMail(who, "My picture: " + (pic.title || "a drawing"), words(), NS.describeText(pic), path);
    };
    const [hbox, how] = this.combo("Their _phone company:", [
      ["verizon", "Verizon (free, sent from your email, until March 2027)"],
      ["fi", "Google Fi (free, sent from your email)"],
      ["other", "Another phone company (AT&T, T-Mobile and others)"],
      ["phone", "My own phone, paired with KDE Connect over Wi-Fi"]], sv.textBy || "verizon", id => {
        sv.textBy = id; this.persist();
        this.say(id === "other" ? "Other phone companies no longer take free picture texts from a computer. The app can email the picture instead." : id === "phone" ? "Your own phone sends the text. It must be paired with KDE Connect and on the same Wi-Fi." : TEXT_GATEWAYS[id][0] + ". The app sends the picture text for free through your email.", true);
      }, "Free picture texts from a computer, with no phone, only reach Verizon and Google Fi phones");
    const text = () => {
      const who = to.get_text().trim(), by = how.get_active_id() || "verizon";
      if (!/^[+()0-9 .-]{3,}$/.test(who)) { this.fx.play("wrong"); this.say(who ? "That does not look like a phone number. For an email address, press Send by email." : "Type the phone number to send the text message to.", true); to.grab_focus(); return; }
      if (by === "other") { this.fx.play("wrong"); this.say("Free picture texts from a computer only reach Verizon and Google Fi phones now. The other phone companies closed that service. Type the person's email address instead and press Send by email, and they can see the picture on their phone. If they use Verizon or Google Fi, choose it as their phone company.", true); how.grab_focus(); return; }
      if (by !== "phone") {
        const d = phoneDigits(who);
        if (d.length !== 10) { this.fx.play("wrong"); this.say("Type the whole 10 digit phone number, with the area code, like 555 123 4567.", true); to.grab_focus(); return; }
        if (!loadMail()) { this.mailSetupPage(() => this.sendPage(pic, back), "Picture texts go out through your email. Before the first one, tell the app which email address to send from. You only do this once."); return; }
        let path; try { path = writePng(pic, this.pngPath(pic, "-text"), 800, 800); } catch (e) { this.fx.play("wrong"); this.say("The picture could not be saved. (" + e.message + ")", true); return; }
        remember(who);
        this.sendMail(d + "@" + TEXT_GATEWAYS[by][1], "My picture", words(), NS.describeText(pic), path,
          "Sent! " + TEXT_GATEWAYS[by][0] + " is passing your picture text to " + who + ". It can take a few minutes. If it never comes, send it by email instead.", true);
        return;
      }
      const path = file(); if (!path) return; remember(who);
      this.say("Looking for your phone.", true);
      this.run(["kdeconnect-cli", "-a", "--id-only"], (ok, out) => {
        const id = (out || "").split("\n").map(x => x.trim()).filter(x => /^[A-Za-z0-9_-]+$/.test(x))[0];
        if (!ok || !id) { this.fx.play("wrong"); this.say("No phone is paired with this computer. Choose their phone company instead if it is Verizon or Google Fi, or send the picture by email. The picture is saved as " + path + ".", true); return; }
        this.run(["kdeconnect-cli", "-d", id, "--send-sms", words(), "--destination", who, "--attachment", GLib.filename_to_uri(path, null)], ok2 => {
          this.fx.play(ok2 ? "saved" : "wrong");
          this.say(ok2 ? "Your phone is sending the picture to " + who + " as a text message." : "Your phone could not send the text message. The picture is saved as " + path + ".", true);
        });
      });
    };
    this.sendEmail = email; this.sendText = text; this.sendToEntry = to; this.sendHow = how;
    const widgets = [this.label("Send your picture to family and friends. By email, the app sends it for you, and the picture shows right inside the message, with your words and, if you like, the description of what it shows."), tbox];
    if (recent.length) { widgets.push(this.label("People you sent to", "heading", true)); const [list] = this.choiceList(recent.map(r => [r, () => { to.set_text(r); to.grab_focus(); this.say("Send to " + r + ".", true); }, "Use this address again"])); widgets.push(list); }
    widgets.push(mbox, desc, hbox, this.row([this.button("Send by _email", email), this.button("Send by te_xt message", text), this.button("_Back", back, "Escape")]));
    this.back = back;
    this.page("send", "Send " + this.plain(pic.title || "my picture"), widgets, to);
    this.say("Send " + (pic.title || "your picture") + ". Type an email address or a phone number. Then press Send by email or Send by text message.", true);
  }
  // Sends one email through the account's own mail server with curl. The password goes to curl on its input, never on its command line.
  sendMail(who, subject, words, alt, path, after, simple) {
    const m = loadMail(); if (!m) return;
    let msgPath = null;
    try {
      const [, png] = GLib.file_get_contents(path);
      const name = (GLib.path_get_basename(path).replace(/[^A-Za-z0-9 ._-]/g, "") || "picture.png");
      const dir = GLib.build_filenamev([GLib.get_user_cache_dir(), "awesome-blind-artists"]); GLib.mkdir_with_parents(dir, 0o700);
      msgPath = GLib.build_filenamev([dir, "outgoing-" + GLib.uuid_string_random() + ".eml"]);
      GLib.file_set_contents(msgPath, ""); GLib.chmod(msgPath, 0o600);
      GLib.file_set_contents(msgPath, buildMail(m.address, who, subject, words, alt, png, name, simple));
    } catch (e) { this.fx.play("wrong"); this.say("The email could not be made. (" + e.message + ")", true); return; }
    const port = +m.port || 587, url = (port === 465 ? "smtps://" : "smtp://") + m.server + ":" + port;
    const q = x => '"' + String(x).replace(/\\/g, "\\\\").replace(/"/g, '\\"') + '"';
    const argv = ["curl", "--silent", "--show-error", "--ssl-reqd", "--connect-timeout", "20", "--max-time", "180", "--url", url, "--mail-from", m.address, "--mail-rcpt", who, "--upload-file", msgPath, "--config", "-"];
    this.fx.play("click"); this.say("Sending your picture to " + who + ".", true);
    this.run(argv, (ok, out) => {
      if (msgPath) GLib.unlink(msgPath);
      out = out || "";
      if (ok) { this.fx.play("saved"); this.say(after || "Sent! Your picture is on its way to " + who + ".", true); return; }
      this.fx.play("wrong");
      let why = "Sending did not work.";
      if (/Login denied|\b535\b|\b534\b|authentication|\(67\)/i.test(out)) why = "Your email company did not accept the password. " + ((mailServerFor(m.address) || {}).help || "") + " Change it in Settings, Email for sending pictures.";
      else if (/resolve host|connect to|timed out|\((6|7|28)\)/i.test(out)) why = "The email server could not be reached. Check that the computer is on the internet, then try again.";
      else if (/\b55[0-4]\b|recipient|\(55\)/i.test(out)) why = "Your email company would not send to " + who + ". Check the address.";
      this.say(why + " The picture is saved as " + path + ". (" + out.trim().split("\n").pop() + ")", true);
    }, "user = " + q(m.address + ":" + m.password) + "\n");
  }
  // Which email address the app sends from: asked once, kept for this computer.
  mailSetupPage(back, intro) {
    const m = loadMail() || {};
    const [abox, addr] = this.entry("Your _email address:", false, m.address || "");
    const [pbox, pass] = this.entry("Email _password or app password:", true, m.password || "");
    const [sbox, server] = this.entry("Outgoing _server:", false, m.server || "");
    const [obox, port] = this.entry("Server p_ort (465 or 587):", false, m.port ? String(m.port) : "");
    const help = this.label("", "", true);
    const fill = () => { const f = mailServerFor(addr.get_text()); if (!f) return; if (!server.get_text().trim() || server.get_text() === server._auto) { server.set_text(f.server); server._auto = f.server; } if (!port.get_text().trim() || port.get_text() === port._auto) { port.set_text(String(f.port)); port._auto = String(f.port); } help.set_text(f.help); };
    addr.connect("changed", fill); fill();
    const save = () => {
      const a = addr.get_text().trim(), raw = pass.get_text(), p = /^[a-z]{4}( [a-z]{4}){3}$/i.test(raw.trim()) ? raw.replace(/\s+/g, "") : raw, sv = server.get_text().trim(), po = parseInt(port.get_text(), 10);
      if (!isEmail(a)) { this.fx.play("wrong"); this.say("Type your own email address, like amy@example.com.", true); addr.grab_focus(); return false; }
      if (!p) { this.fx.play("wrong"); this.say("Type the password. " + ((mailServerFor(a) || {}).help || ""), true); pass.grab_focus(); return false; }
      if (!/^[A-Za-z0-9.-]+$/.test(sv) || !(po > 0 && po < 65536)) { this.fx.play("wrong"); this.say("The server or port does not look right. For most email, the port is 465 or 587.", true); server.grab_focus(); return false; }
      try { saveMail({ address: a, password: p, server: sv, port: po }); } catch (e) { this.fx.play("wrong"); this.say("It could not be saved. (" + e.message + ")", true); return false; }
      return true;
    };
    const saveBtn = this.button("_Save", () => { if (!save()) return; this.fx.play("saved"); back(); this.say("Saved. Your pictures will be sent from " + loadMail().address + ". " + this.status.get_text(), true); });
    const testBtn = this.button("Save and send a _test email to myself", () => {
      if (!save()) return; const me = loadMail().address;
      let path; try { path = writePng(NS.newPicture(), GLib.build_filenamev([GLib.get_user_cache_dir(), "awesome-blind-artists", "test.png"]), 200, 200); } catch (e) { path = null; }
      if (!path) { this.say("Saved, but the test picture could not be made.", true); return; }
      this.sendMail(me, NAME + " test", "This is a test from " + NAME + ". Sending pictures works!", "A blank test picture", path, "The test email was sent to " + me + ". Sending pictures works.");
    });
    const forget = this.button("_Remove this email from the app", () => { if (!this.confirm("Remove the email address and password from " + NAME + "?")) return; try { saveMail(null); } catch (e) { /* gone */ } this.fx.play("erase"); this.mailSetupPage(back); this.say("Removed. The app no longer keeps an email password.", true); });
    this.mailAddr = addr; this.mailPass = pass; this.mailSave = saveBtn; this.mailTest = testBtn;
    this.back = back;
    this.page("mailsetup", "Email for sending pictures", [this.label((intro ? intro + " " : "") + "The app sends your pictures by email itself, so no email program or phone is needed. The password stays on this computer, readable only by you."), abox, help, pbox, sbox, obox,
      this.row([saveBtn, testBtn, this.button("_Back", back, "Escape")]), ...(m.address ? [forget] : [])], addr);
    this.say("Email for sending pictures. " + (intro ? intro + " " : "") + (m.address ? "Sending from " + m.address + "." : "Type your email address, then the password."), true);
  }
  sendChoosePage() {
    const s = this.save();
    const [list, first] = this.choiceList(s.pictures.map(x => [NS.pictureLine(x), () => this.sendPage(x, () => this.sendChoosePage()), "Send this picture"]));
    this.back = () => this.homePage();
    this.page("sendchoose", "Send a picture", [this.label(s.pictures.length ? "Which picture do you want to send?" : "No pictures yet. Draw or color a picture first."), list, this.button("_Back", () => this.homePage(), "Escape")], first);
    this.say(s.pictures.length ? "Send a picture. " + s.pictures.length + " pictures. Choose one." : "No pictures to send yet.", true);
  }
  // ---- My drawings
  galleryPage() {
    const s = this.save(), widgets = []; let first = null;
    s.pictures.forEach((x, i) => {
      const line = NS.pictureLine(x);
      const open = this.button(this.plain(line), () => { this.pic = NS.fixPicture(JSON.parse(JSON.stringify(x))); this.hist = new NS.History(); if (this.pic.book) { this.bookAt = 0; this.coloringPage("Opened " + x.title + "."); } else this.drawPage("Opened " + x.title + "."); }, "", "Open " + line); first = first || open;
      widgets.push(open, this.row([this.button("Describe", () => this.say(NS.describeText(x), true), "", "Describe " + x.title), this.button("Save as a picture file", () => this.exportPng(x), "", "Save " + x.title + " as a picture file"), this.button("Send", () => this.sendPage(x, () => this.galleryPage()), "", "Send " + x.title + " by email or text"),
        this.button("Use as my wallpaper", () => this.wallpaper(x), "", "Use " + x.title + " as my wallpaper"), this.button("Use in my screen saver", () => this.screensaver(x), "", "Use " + x.title + " in my screen saver"),
        this.button("Delete", () => { if (!this.confirm("Delete " + x.title + "?")) return; s.pictures.splice(i, 1); this.persist(); this.fx.play("erase"); this.galleryPage(); this.say("Deleted " + x.title + ".", true); }, "", "Delete " + x.title)]));
    });
    this.back = () => this.homePage();
    this.page("gallery", "My drawings", [this.label(s.pictures.length ? "Choose a drawing to keep drawing it." : "No drawings yet. Draw a picture and press I'm done or Save."), ...widgets, this.button("_Back", () => this.homePage())], first);
    this.say(s.pictures.length + " drawings.", true);
  }
  // ---- settings and help
  settingsPage() {
    const st = this.settings, items = [];
    const check = (label, key, desc, after) => { const c = Gtk.CheckButton.new_with_mnemonic(label); c.set_active(!!st[key]); this.name(c, label.replace(/_/g, ""), desc); c.connect("toggled", () => { st[key] = c.get_active(); this.persist(); if (after) after(); this.say(label.replace(/_/g, "") + (st[key] ? " on." : " off."), true); }); items.push(c); return c; };
    check("The app's _voice", "speech", "Says what happens. Turn it off if your screen reader reads enough", () => { if (!st.speech) this.speaker.stop(); });
    check("Read each _button as you move", "speakMenus", "Off when a screen reader already does this");
    const who = Object.keys(NS.AAVoice.VOICES), vc = new Gtk.ComboBoxText({ hexpand: true }); who.forEach(k => vc.append(k, NS.AAVoice.VOICES[k])); vc.set_active_id(st.voice);
    vc.connect("changed", () => { st.voice = vc.get_active_id() || "kristin"; this.persist(); this.say("Hello, my name is " + NS.AAVoice.VOICES[st.voice].split(",")[0] + ". I will read to you.", true); });
    const vl = Gtk.Label.new_with_mnemonic("_Who talks:"); vl.set_mnemonic_widget(vc); this.name(vc, "Who talks", "Two natural voices to choose from"); this.voiceChoice = vc;
    const vb = new Gtk.Box({ spacing: 8 }); vb.pack_start(vl, false, false, 0); vb.pack_start(vc, true, true, 0); items.push(vb);
    const rate = new Gtk.Scale({ orientation: Gtk.Orientation.HORIZONTAL, adjustment: new Gtk.Adjustment({ lower: 90, upper: 330, step_increment: 10, page_increment: 30, value: st.rate }), digits: 0, hexpand: true });
    rate.connect("value-changed", () => { st.rate = Math.round(rate.get_value()); this.persist(); });
    const rl = Gtk.Label.new_with_mnemonic("Voice _speed:"); rl.set_mnemonic_widget(rate); this.name(rate, "Voice speed", "Words a minute");
    const rb = new Gtk.Box({ spacing: 8 }); rb.pack_start(rl, false, false, 0); rb.pack_start(rate, true, true, 0); items.push(rb);
    check("Sound _effects", "sounds");
    check("Pen _tones (high at the top, left and right in your ears)", "tones");
    check("_Large text", "large", "", () => this.applyStyle());
    check("High _contrast", "contrast", "", () => this.applyStyle());
    const mail = loadMail();
    items.push(this.button("Email for sending _pictures", () => this.mailSetupPage(() => this.settingsPage()), "", "Email for sending pictures. " + (mail ? "Sending from " + mail.address : "Not set up yet")));
    this.back = () => this.homePage();
    this.page("settings", "Settings", [...items, this.label("F2 turns the app's voice on or off. F3 turns sound effects on or off."), this.button("_Back", () => this.homePage())], items[0]);
    this.say("Settings.", true);
  }
  helpPage(back) {
    this.helpBack = back; this.back = back;
    const card = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 8 });
    for (const t of NS.HELP_TEXT.split("\n\n")) card.pack_start(this.label(t, "", true), false, false, 0);
    card.pack_start(this.label("On Linux, picture files, wallpapers and screen saver pictures are kept in " + PICTURES + ". F2 turns the app's voice on or off; F3 turns sound effects on or off.", "", true), false, false, 0);
    card.pack_start(this.label(NAME + " " + NS.VERSION + ". Free software under the GNU AGPL. Copyright 2026 Carol and Josh.", "", true), false, false, 0);
    this.page("help", "Help", [card, this.button("_Back", back)], card.get_children()[0]);
    this.say(NS.HELP_TEXT.split("\n\n")[0], true);
  }
  // ---- keys
  onKey(ev) {
    const name = Gdk.keyval_name(ev.get_keyval()[1]) || "", st = this.settings, mods = ev.get_state()[1];
    const shift = !!(mods & Gdk.ModifierType.SHIFT_MASK), ctrl = !!(mods & Gdk.ModifierType.CONTROL_MASK), alt = !!(mods & Gdk.ModifierType.MOD1_MASK);
    if (name === "F1") { if (this.pageId !== "help") { const was = this.pageId; this.helpPage(this.signedIn ? (was === "draw" ? () => this.drawPage() : was === "coloring" ? () => this.coloringPage() : () => this.homePage()) : () => this.signInPage()); } return true; }
    if (name === "F2") { st.speech = !st.speech; this.persist(); if (!st.speech) this.speaker.stop(); this.speaker.say(st.speech ? "Voice on." : "Voice off.", true, st.rate); return true; }
    if (name === "F3") { st.sounds = !st.sounds; this.persist(); this.say(st.sounds ? "Sound effects on." : "Sound effects off.", true); return true; }
    const focus = this.win.get_focus();
    if (this.pageId === "color" && !ctrl && !alt && /^(KP_)?[1-9]$/.test(name)) { const b = this.colorBtns[+name.slice(-1) - 1]; if (b) b.clicked(); return true; }
    if (this.pageId === "draw" && focus === this.area && !alt) return this.canvasKey(name, ev, shift, ctrl);
    if (this.pageId === "coloring" && focus === this.bookArea && !alt) return this.bookKey(name, ev, shift, ctrl);
    if (name === "Escape") {
      this.speaker.stop();
      if (this.pageId === "help") this.helpBack();
      else if (this.pageId === "password" || this.pageId === "newprofile") this.signInPage();
      else if (this.back && this.pageId !== "signin" && this.pageId !== "home") this.back();
      return true;
    }
    return false;
  }
  quit() { if (this.user && this.pic && this.pic.items.length) this.savePic(false); this.fx.stopAll(); this.speaker.close(); this.persist(); this.win.destroy(); }
}

// A check for tests: draw with keys and the mouse, Draw It, describe, save files, then quit.
function selfTest(w) {
  const fail = m => { print("SELFTEST FAILED " + m); w.quit(); };
  const press = (kv, shift) => w.onKey({ get_keyval: () => [true, kv], get_state: () => [true, shift ? Gdk.ModifierType.SHIFT_MASK : 0] });
  const key = (name, shift) => press(Gdk.keyval_from_name(name), shift);
  w.useProfile(null); w.drawPage();
  if (w.win.get_focus() !== w.area) return fail("focus on the page");
  key("Right"); key("Right"); if (w.T.x !== 54) return fail("move " + w.T.x);
  key("1"); if (w.T.x !== 16 || w.T.y !== 16) return fail("keypad");
  key("space"); for (let i = 0; i < 12; i++) key("Right"); key("Down", true); key("space");
  if (w.pic.items.length !== 1 || w.status.get_text().indexOf("Pen up. You drew a") !== 0) return fail("pen line: " + w.status.get_text());
  key("KP_5"); key("s"); key("Return"); if (w.pic.items.length !== 2 || w.pic.items[1].kind !== "oval") return fail("shape: " + JSON.stringify(w.pic.items[1]));
  key("KP_Up"); if (w.T.y !== 48) return fail("number pad arrows " + w.T.y);
  key("w"); if (w.status.get_text().indexOf("The pen is up") !== 0) return fail("where");
  key("slash"); for (const ch of ["H", "i"]) press(Gdk.unicode_to_keyval(ch.charCodeAt(0))); key("Return");
  if (!w.pic.items.some(it => it.type === "text" && it.text === "Hi")) return fail("typing words");
  // coloring: Shift+R asks where; the oval at the pen is colored in red
  key("KP_5"); key("R", true); if (w.pageId !== "color" || w.status.get_text().indexOf("Where do you want red?") !== 0) return fail("color question: " + w.status.get_text());
  const ov = w.pic.items.find(it => it.kind === "oval"), pick = NS.colorChoices(w.pic, 50, 50, "red").findIndex(c => c.item === ov);
  if (pick < 0 || pick > 8) return fail("oval not offered: " + pick); key(String(pick + 1));
  if (w.pageId !== "draw" || !ov.fill || ov.fillColor !== "red" || w.status.get_text().indexOf("Done: ") !== 0) return fail("color in: " + w.status.get_text());
  w.undo(); if (w.pic.items.find(it => it.kind === "oval").fillColor) return fail("undo coloring"); w.redo();
  w.colorPickPage(); if (w.pageId !== "colors") return fail("color list"); w.drawPage();
  // signing: N opens the page, Enter in the name signs it
  key("n"); if (w.pageId !== "sign") return fail("sign page");
  const se = w.win.get_focus(); se.set_text("Amy"); se.activate();
  if (w.pageId !== "draw" || !w.pic.signature || w.pic.signature.text !== "Amy" || w.status.get_text().indexOf("You signed your picture \"Amy\"") !== 0) return fail("signing: " + w.status.get_text());
  const e = new Gtk.Entry(); e.set_text("a red house with a sun and two trees on green grass"); w.drawIt(e);
  if (w.status.get_text().indexOf("I drew") !== 0) return fail("Draw It: " + w.status.get_text());
  w.undo(); w.redo();
  w.setMode("explore"); w.explore(50, 50, true);
  w.describeNow(); const d = w.status.get_text(); if (!/signed "Amy"/.test(d)) return fail("signature described: " + d); if (!/house/.test(d) || !/2 trees/.test(d) || !/a sun/.test(d)) return fail("describe: " + d);
  // the coloring book
  const drawn = w.pic;
  w.bookListPage(); if (w.pageId !== "book") return fail("coloring book list");
  w.pic = NS.newBookPicture("cat"); w.hist = new NS.History(); w.bookAt = 0; w.coloringPage();
  if (w.win.get_focus() !== w.bookArea || w.status.get_text().indexOf("A Cat. A cat sitting") !== 0) return fail("coloring page: " + w.status.get_text());
  key("o"); if (w.status.get_text() !== "The background is orange now.") return fail("O colors: " + w.status.get_text());
  key("Down"); key("Down"); if (w.status.get_text().indexOf("Part 3 of 9: the body") !== 0) return fail("arrows: " + w.status.get_text());
  key("B", true); if (NS.bookParts(w.pic)[2].fillColor !== "blue") return fail("Shift+B colors too");
  key("u"); if (w.status.get_text().indexOf("Part 4 of 9: the left ear") !== 0) return fail("U: " + w.status.get_text());
  key("BackSpace"); if (w.status.get_text() !== "The left ear is not colored yet.") return fail("nothing to take off: " + w.status.get_text());
  key("d"); if (!/Your coloring page, A Cat\./.test(w.status.get_text()) || !/You colored 2 of 9 parts/.test(w.status.get_text())) return fail("describe the cat: " + w.status.get_text());
  key("Control_L"); key("z"); w.bookUndo(); if (NS.bookParts(w.pic)[2].fill) return fail("undo coloring");
  w.donePage(); if (w.pageId !== "done" || w.status.get_text().indexOf("Here is your picture. Your coloring page, A Cat") !== 0) return fail("coloring done: " + w.status.get_text());
  w.back(); if (w.pageId !== "coloring") return fail("back to coloring");
  key("Escape"); if (w.pageId !== "book") return fail("Escape to the book");
  // color by number
  w.byNumber = true; w.bookListPage(); w.pic = NS.newBookPicture("frog", true); w.hist = new NS.History(); w.bookAt = 0; w.coloringPage();
  if (w.status.get_text().indexOf("Color by number: 1 is blue, 2 is green") < 0) return fail("by number intro: " + w.status.get_text());
  key("1"); if (w.status.get_text() !== "The pond is blue now. That's the right color for number 1!") return fail("number key: " + w.status.get_text());
  key("Down"); key("KP_9"); if (w.status.get_text().indexOf("There is no number 9") !== 0) return fail("no number 9: " + w.status.get_text());
  key("y"); if (w.status.get_text() !== "The lily pad is yellow now. Number 2 is green, but you can keep your color.") return fail("wrong color allowed: " + w.status.get_text());
  w.byNumber = false;
  // the bigger book: groups, an animal in different positions, finding, and back from a page
  w.bookGroupPage("Pets"); if (w.pageId !== "bookgroup" || w.status.get_text().indexOf("Pets.") !== 0) return fail("group page: " + w.status.get_text());
  w.bookSetPage("Pets", "Beagle"); if (w.pageId !== "bookset" || w.status.get_text().indexOf("A Beagle Sitting") < 0) return fail("set page: " + w.status.get_text());
  w.bookFindPage("fox lab mix sleeping"); if (w.pageId !== "bookfind" || w.status.get_text().indexOf("The first is A Fox Lab Mix Sleeping") < 0) return fail("find: " + w.status.get_text());
  w.openBookPage(NS.findBookPages("fox lab mix sleeping")[0], () => w.bookFindPage("fox lab mix sleeping")); if (w.pageId !== "coloring") return fail("open found page");
  key("Escape"); if (w.pageId !== "bookfind") return fail("Escape goes back to the found pictures: " + w.pageId);
  w.bookListPage(); w.pic = NS.newBookPicture("princess-rosalie-in-the-garden", true); w.hist = new NS.History(); w.bookAt = 0; w.coloringPage();
  key("1"); if (w.status.get_text().indexOf("now. That's the right color for number 1!") < 0) return fail("princess by number: " + w.status.get_text());
  // choosing an animal and its position from two lists
  w.animalPosePage(); if (w.pageId !== "animalpose") return fail("animal and position page");
  const bi = NS.bookAnimals().findIndex(a => a.set === "Beagle"); w.aCombo.set_active(bi);
  if (w.status.get_text().indexOf("Beagle. 4 positions") !== 0) return fail("choose the animal: " + w.status.get_text());
  w.pCombo.set_active(2); if (w.status.get_text().indexOf("Sitting.") !== 0) return fail("choose the position: " + w.status.get_text());
  w.colorIt(); if (w.pageId !== "coloring" || w.pic.book !== "beagle-sitting") return fail("color it: " + w.pic.book);
  key("Escape"); if (w.pageId !== "animalpose" || w.pCombo.get_active() !== 2) return fail("back to the lists");
  // sending (faked: the commands are written down, not run)
  w.sendPage(drawn, () => w.homePage()); if (w.pageId !== "send") return fail("send page");
  w.sendToEntry.set_text("nope"); w.sendEmail(); if (w.status.get_text().indexOf("does not look like an email") < 0) return fail("bad email: " + w.status.get_text());
  w.sendToEntry.set_text("amy@example.com"); w.sendEmail(); if (w.pageId !== "mailsetup") return fail("the first email asks which address to send from: " + w.pageId);
  w.mailAddr.set_text("me@gmail.com");
  w.mailSave.clicked(); if (w.pageId !== "mailsetup" || w.status.get_text().indexOf("Type the password") !== 0) return fail("no password: " + w.status.get_text());
  w.mailPass.set_text("abcd efgh ijkl mnop"); w.mailSave.clicked(); if (w.pageId !== "send") return fail("saved goes back to sending: " + w.pageId);
  const mf = Gio.File.new_for_path(MAIL_FILE).query_info("unix::mode", 0, null).get_attribute_uint32("unix::mode") & 0o777;
  if (mf !== 0o600 || loadMail().password !== "abcdefghijklmnop" || loadMail().server !== "smtp.gmail.com" || +loadMail().port !== 465) return fail("email account kept: " + mf.toString(8) + " " + JSON.stringify(Object.assign({}, loadMail(), { password: "?" })));
  w.sendToEntry.set_text("amy@example.com"); w.sendEmail(); if (w.status.get_text().indexOf("Sent! Your picture is on its way to amy@example.com") !== 0) return fail("email: " + w.status.get_text());
  const sentLog = readText(GLib.getenv("AWESOME_ARTISTS_FAKE_SEND")), mailText = readText(GLib.getenv("AWESOME_ARTISTS_FAKE_SEND") + ".mail");
  if (sentLog.indexOf("abcdefghijklmnop") >= 0 || sentLog.indexOf('"smtps://smtp.gmail.com:465"') < 0 || sentLog.indexOf("+input") < 0) return fail("curl command: " + sentLog);
  if (!/^To: amy@example\.com\r$/m.test(mailText) || mailText.indexOf("multipart/related") < 0 || mailText.indexOf("Content-Disposition: inline") < 0 || mailText.indexOf("Content-ID: <picture-") < 0) return fail("the email: " + mailText.slice(0, 600));
  const htmlPart = mailText.split("Content-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n")[1].split("\r\n\r\n")[0];
  const html = new TextDecoder().decode(GLib.base64_decode(htmlPart.replace(/\r\n/g, "")));
  if (!/<img src="cid:picture-[^"]+" alt="[^"]+"/.test(html)) return fail("picture inside the message: " + html);
  w.settingsPage(); w.mailSetupPage(() => w.settingsPage()); if (w.mailAddr.get_text() !== "me@gmail.com") return fail("setup page shows the address");
  w.sendPage(drawn, () => w.homePage());
  w.sendHow.set_active_id("verizon"); w.sendToEntry.set_text("555 123"); w.sendText(); if (w.status.get_text().indexOf("Type the whole 10 digit") !== 0) return fail("short number: " + w.status.get_text());
  w.sendToEntry.set_text("+1 (555) 123-4567"); w.sendText(); if (w.status.get_text().indexOf("Sent! Verizon is passing your picture text to +1 (555) 123-4567") !== 0) return fail("Verizon text: " + w.status.get_text());
  const textLog = readText(GLib.getenv("AWESOME_ARTISTS_FAKE_SEND")), textMail = readText(GLib.getenv("AWESOME_ARTISTS_FAKE_SEND") + ".mail");
  if (textLog.indexOf('"--mail-rcpt","5551234567@vzwpix.com"') < 0 || !/^To: 5551234567@vzwpix\.com\r$/m.test(textMail) || textMail.indexOf("multipart/mixed") < 0 || textMail.indexOf("text/html") >= 0) return fail("Verizon picture text: " + textMail.slice(0, 500));
  w.sendHow.set_active_id("fi"); w.sendText(); if (readText(GLib.getenv("AWESOME_ARTISTS_FAKE_SEND")).indexOf('"5551234567@msg.fi.google.com"') < 0) return fail("Google Fi text");
  w.sendHow.set_active_id("other"); w.sendText(); if (w.status.get_text().indexOf("Free picture texts from a computer only reach Verizon and Google Fi") !== 0) return fail("other company: " + w.status.get_text());
  w.sendHow.set_active_id("phone"); w.sendToEntry.set_text("555 123 4567"); w.sendText(); if (w.status.get_text().indexOf("Your phone is sending the picture to 555 123 4567") !== 0) return fail("text: " + w.status.get_text());
  w.sendHow.set_active_id("verizon");
  w.sendChoosePage(); if (w.pageId !== "sendchoose") return fail("choose a picture to send");
  w.pic = drawn;
  w.donePage(); if (w.pageId !== "done") return fail("done page");
  const path = w.exportPng(w.pic); if (!path || !GLib.file_test(path, GLib.FileTest.EXISTS)) return fail("picture file");
  w.wallpaper(w.pic); if (w.status.get_text().indexOf("wallpaper") < 0) return fail("wallpaper: " + w.status.get_text());
  w.screensaver(w.pic); if (w.status.get_text().indexOf("screen saver") < 0) return fail("screen saver: " + w.status.get_text());
  w.galleryPage(); w.settingsPage(); w.helpPage(() => {}); w.signInPage(); w.newProfilePage();
  print("SELFTEST OK " + path);
  w.quit();
}
// A second check: the real voices, played into nowhere.
function voiceTest(w) {
  const sp = w.speaker, t0 = () => GLib.get_monotonic_time() / 1000, began = t0(); let step = 0, t = 0, first = 0;
  GLib.timeout_add(GLib.PRIORITY_DEFAULT, 20, () => {
    const fail = m => { print("VOICE FAILED " + m + " said " + JSON.stringify(sp.said)); w.quit(); return false; };
    if (t0() - began > 45000) return fail("too slow, step " + step);
    if (step === 0 && sp.kind) { if (sp.kind !== "natural") return fail("not Piper"); w.settings.voice = "joe"; sp.said = []; sp.say("Welcome. This is Joe, and he reads a whole sentence.", true); w.settings.voice = "kristin"; sp.say("Now Kristin reads another whole sentence.", false); step = 1; }
    else if (step === 1 && sp.said.length === 2) { sp.said = []; for (let i = 0; i < 60; i++) sp.say("Line number " + i + " that nobody waits for.", true); t = t0(); sp.say("Middle.", true); step = 2; }
    else if (step === 2 && sp.said.indexOf("Middle!") >= 0) { first = t0() - t; if (sp.said.length > 3) return fail("old lines were not dropped"); sp.said = []; t = t0(); sp.say("Middle.", true); step = 3; }
    else if (step === 3 && sp.said.length) { const again = t0() - t; if (sp.failed) return fail(sp.failed + " pieces failed"); print("VOICE OK Piper, both voices, a new word in " + Math.round(first) + " ms, a known word in " + Math.round(again) + " ms"); w.quit(); return false; }
    return true;
  });
}
const app = new Gtk.Application({ application_id: APP_ID, flags: Gio.ApplicationFlags.FLAGS_NONE });
let main = null;
app.connect("activate", () => {
  if (main) { main.win.present(); return; }
  main = new Win(app);
  if (GLib.getenv("AWESOME_ARTISTS_VOICETEST")) voiceTest(main);
  if (GLib.getenv("AWESOME_ARTISTS_SELFTEST")) GLib.timeout_add(GLib.PRIORITY_DEFAULT, 500, () => { try { selfTest(main); } catch (e) { print("SELFTEST FAILED " + e + "\n" + e.stack); main.quit(); } return false; });
});
app.run([System.programInvocationName].concat(ARGV));
