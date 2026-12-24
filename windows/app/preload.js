// SPDX-License-Identifier: AGPL-3.0-or-later
// Awesome Blind Artists for Windows: what the app may ask Windows to do.
const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("AppNative", {
  isScreenReaderOn: () => ipcRenderer.sendSync("reader"),
  savePicture: (name, data) => ipcRenderer.sendSync("savePicture", String(name), String(data)),
  setWallpaper: (name, data) => ipcRenderer.sendSync("setWallpaper", String(name), String(data)),
  setScreensaver: (name, data) => ipcRenderer.sendSync("setScreensaver", String(name), String(data)),
  sendPicture: (kind, to, subject, body, name, data) => ipcRenderer.sendSync("sendPicture", String(kind), String(to), String(subject), String(body), String(name), String(data))
});
