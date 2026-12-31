// SPDX-License-Identifier: AGPL-3.0-or-later
// Awesome Blind Artists for Windows: shows the app (www) in a window that NVDA, JAWS and Narrator can read.
// It never uses the internet. It can save pictures, set the desktop wallpaper, and put drawings in the
// Photos screen saver's folder.
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
"use strict";
const { app, BrowserWindow, Menu, ipcMain, session, utilityProcess, protocol, shell } = require("electron");
const path = require("path");
const fs = require("fs");
const { execFile } = require("child_process");
protocol.registerSchemesAsPrivileged([{ scheme: "app", privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);
app.commandLine.appendSwitch("autoplay-policy", "no-user-gesture-required");
if (!app.requestSingleInstanceLock()) app.quit();
let win = null, voices = null, starts = 0;
const waiting = new Map();
app.on("second-instance", () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
const WWW = path.join(__dirname, "www");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".png": "image/png" };
const PICS = () => path.join(app.getPath("pictures"), "Awesome Blind Artists");
function writePng(name, dataUrl, sub) {
  const dir = sub ? path.join(PICS(), sub) : PICS();
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, String(name || "Drawing.png").replace(/[^A-Za-z0-9 ._-]/g, "") || "Drawing.png");
  fs.writeFileSync(file, Buffer.from(String(dataUrl).split(",")[1] || "", "base64"));
  return file;
}
ipcMain.on("reader", e => { e.returnValue = app.accessibilitySupportEnabled; });
ipcMain.on("savePicture", (e, name, data) => { try { writePng(name, data); e.returnValue = "your Pictures, in the Awesome Blind Artists folder"; } catch (err) { e.returnValue = ""; } });
ipcMain.on("setWallpaper", (e, name, data) => {
  try {
    const file = writePng(name, data, "Wallpapers");
    // Windows' own SystemParametersInfo, through PowerShell: SPI_SETDESKWALLPAPER, saved for next time.
    const ps = "Add-Type -TypeDefinition 'using System.Runtime.InteropServices; public class W { [DllImport(\"user32.dll\", CharSet=CharSet.Unicode)] public static extern bool SystemParametersInfo(int a, int b, string c, int d); }'; " +
      "[W]::SystemParametersInfo(20, 0, $env:SONA_WALLPAPER, 3) | Out-Null";
    execFile("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", ps], { env: Object.assign({}, process.env, { SONA_WALLPAPER: file }), windowsHide: true }, () => {});
    e.returnValue = true;
  } catch (err) { e.returnValue = false; }
});
ipcMain.on("setScreensaver", (e, name, data) => {
  try {
    const file = writePng(name, data, "Screen saver");
    execFile("control.exe", ["desk.cpl,,@screensaver"], { windowsHide: false }, () => {});
    e.returnValue = "Your picture is in " + path.dirname(file) + ". In the Screen Saver Settings that open now, choose Photos, press Settings, and choose that folder.";
  } catch (err) { e.returnValue = "The screen saver could not be changed."; }
});
// Send a picture. Email: Outlook gets a new message with the picture attached; without Outlook, the
// email program opens with the words, and the folder with the picture opens so it can be attached.
// Text messages need a phone, so the picture is saved for sending from the phone or Phone Link.
ipcMain.on("sendPicture", (e, kind, to, subject, body, name, data) => {
  let file;
  try { file = writePng(name, data, "Sent"); } catch (err) { e.returnValue = "The picture could not be saved for sending."; return; }
  if (kind === "text") {
    shell.showItemInFolder(file);
    e.returnValue = "A computer cannot send text messages by itself. Your picture is saved in " + path.dirname(file) + ", and that folder is open now. Send it from your phone, or with the Phone Link app if your phone is joined to this computer.";
    return;
  }
  const ps = "$o = New-Object -ComObject Outlook.Application; $m = $o.CreateItem(0); $m.To = $env:AA_TO; $m.Subject = $env:AA_SUBJECT; $m.Body = $env:AA_BODY; $m.Attachments.Add($env:AA_FILE) | Out-Null; $m.Display()";
  execFile("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", ps], { env: Object.assign({}, process.env, { AA_TO: to || "", AA_SUBJECT: subject || "", AA_BODY: body || "", AA_FILE: file }), windowsHide: true }, err => {
    if (!err) return;
    shell.openExternal("mailto:" + encodeURIComponent(to || "") + "?subject=" + encodeURIComponent(subject || "") + "&body=" + encodeURIComponent(body || ""));
    shell.showItemInFolder(file);
  });
  e.returnValue = "Your email program is opening with your words and the picture. If the picture is not attached, it is " + path.basename(file) + " in the folder " + path.dirname(file) + ": attach it from there. Then press Send.";
});
// voices.js makes the Piper voices in a process of its own, so that the window never has to wait.
function answer(m) { waiting.delete(m.id); if (win && !win.isDestroyed()) win.webContents.send("voice", m.id, m.wav || null, m.ms || 0); }
function startVoices() {
  starts++;
  voices = utilityProcess.fork(path.join(__dirname, "voices.js"), [], { cwd: path.join(__dirname, "voices"), serviceName: "Awesome Blind Artists voices", stdio: "ignore" });
  voices.on("message", answer);
  voices.on("exit", () => {
    voices = null; if (!win || win.isDestroyed()) return;
    if (starts < 6) { startVoices(); waiting.forEach(ask => voices.postMessage(ask)); } else waiting.forEach((_a, id) => answer({ id: id }));
  });
}
ipcMain.on("make", (_e, ask) => { if (!voices) { answer({ id: ask.id }); return; } waiting.set(ask.id, ask); voices.postMessage(ask); });
ipcMain.on("drop", (_e, id) => { waiting.forEach((_a, k) => { if (k <= id) waiting.delete(k); }); if (voices) voices.postMessage({ drop: id }); });
app.whenReady().then(() => {
  startVoices();
  protocol.handle("app", req => {
    const p = path.normalize(path.join(WWW, decodeURIComponent(new URL(req.url).pathname)));
    if (!p.startsWith(WWW + path.sep)) return new Response("Not found", { status: 404 });
    // Read here, not with net.fetch: the rule below that keeps the internet out would block that too.
    return fs.promises.readFile(p).then(b => new Response(b, { headers: { "Content-Type": TYPES[path.extname(p)] || "application/octet-stream" } }), () => new Response("Not found", { status: 404 }));
  });
  session.defaultSession.webRequest.onBeforeRequest((d, done) => done({ cancel: !/^(app|blob|devtools|data):/.test(d.url) }));
  session.defaultSession.setPermissionRequestHandler((_w, _p, done) => done(false));
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: "&File", submenu: [{ role: "quit", label: "E&xit" }] },
    { role: "editMenu" },
    { label: "&View", submenu: [{ role: "zoomIn" }, { role: "zoomOut" }, { role: "resetZoom" }, { role: "togglefullscreen" }] }
  ]));
  win = new BrowserWindow({ width: 1100, height: 860, title: "Awesome Blind Artists", icon: path.join(__dirname, "icon.ico"),
    webPreferences: { preload: path.join(__dirname, "preload.js"), sandbox: true, contextIsolation: true, nodeIntegration: false, backgroundThrottling: false } });
  win.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  win.webContents.on("will-navigate", e => { if (!e.url.startsWith("app://")) e.preventDefault(); });
  win.loadURL("app://drawing/index.html");
});
app.on("window-all-closed", () => app.quit());
