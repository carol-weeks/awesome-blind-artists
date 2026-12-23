// SPDX-License-Identifier: AGPL-3.0-or-later
// Awesome Blind Artists for Windows: shows the app (www) in a window that NVDA, JAWS and Narrator can read.
// It never uses the internet. It can save pictures, set the desktop wallpaper, and put drawings in the
// Photos screen saver's folder.
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
"use strict";
const { app, BrowserWindow, Menu, ipcMain, session, protocol, net, shell } = require("electron");
const path = require("path");
const fs = require("fs");
const { execFile } = require("child_process");
const { pathToFileURL } = require("url");
protocol.registerSchemesAsPrivileged([{ scheme: "app", privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);
if (!app.requestSingleInstanceLock()) app.quit();
let win = null;
app.on("second-instance", () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
const WWW = path.join(__dirname, "www");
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
app.whenReady().then(() => {
  protocol.handle("app", req => {
    const p = path.normalize(path.join(WWW, decodeURIComponent(new URL(req.url).pathname)));
    if (!p.startsWith(WWW + path.sep)) return new Response("Not found", { status: 404 });
    return net.fetch(pathToFileURL(p).toString());
  });
  session.defaultSession.webRequest.onBeforeRequest((d, done) => done({ cancel: !/^(app|blob|devtools|data):/.test(d.url) }));
  session.defaultSession.setPermissionRequestHandler((_w, _p, done) => done(false));
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: "&File", submenu: [{ role: "quit", label: "E&xit" }] },
    { role: "editMenu" },
    { label: "&View", submenu: [{ role: "zoomIn" }, { role: "zoomOut" }, { role: "resetZoom" }, { role: "togglefullscreen" }] }
  ]));
  win = new BrowserWindow({ width: 1100, height: 860, title: "Awesome Blind Artists", icon: path.join(__dirname, "icon.ico"),
    webPreferences: { preload: path.join(__dirname, "preload.js"), sandbox: true, contextIsolation: true, nodeIntegration: false } });
  win.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  win.webContents.on("will-navigate", e => { if (!e.url.startsWith("app://")) e.preventDefault(); });
  win.loadURL("app://drawing/index.html");
});
app.on("window-all-closed", () => app.quit());
