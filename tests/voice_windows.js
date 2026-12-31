// SPDX-License-Identifier: AGPL-3.0-or-later
// Tests the real Windows program and its voice engine, on Linux, on a hidden display, with no sound:
//   mkdir T; cp -r windows/app/. T; cp -r www T/www; tools/get_voices.sh linux T
//   electron tests/voice_windows.js T      (WAVS=folder keeps what was said)
const { app } = require("electron"), fs = require("fs"), os = require("os"), path = require("path");
const dir = path.resolve(process.argv[process.argv.length - 1]), wavs = process.env.WAVS;
app.commandLine.appendSwitch("mute-audio");
app.setPath("userData", fs.mkdtempSync(path.join(os.tmpdir(), "aab-")));
const end = m => { console.log(m); app.exit(/^VOICE OK/.test(m) ? 0 : 1); };
setTimeout(() => end("VOICE FAIL too slow"), 50000);
app.on("browser-window-created", (_e, win) => {
  const send = win.webContents.send.bind(win.webContents); let count = 0;
  win.webContents.send = (name, id, wav, ms) => { if (name === "voice" && wav) { count++; if (wavs) fs.writeFileSync(path.join(wavs, "win" + String(id).padStart(3, "0") + ".wav"), Buffer.from(wav)); } send(name, id, wav, ms); };
  win.webContents.on("did-finish-load", async () => {
    try {
      const out = await win.webContents.executeJavaScript(`(async () => {
        const tick = ms => new Promise(r => setTimeout(r, ms)), until = async (f, m) => { for (let i = 0; i < 400; i++) { if (f()) return; await tick(50); } throw new Error(m + " " + JSON.stringify([AAVoice.said, AAVoice.state()])); };
        if (!PIPER) throw new Error("no Piper"); await until(() => AAVoice.said.length > 0, "the first page speaks");
        S.rate = 1.6; settingsPage(); const v = document.getElementById("s_voice"); if (!v || v.options.length !== 2) throw new Error("no voice choice"); v.selectedIndex = 1; v.dispatchEvent(new Event("change")); if (S.voice !== "joe") throw new Error("joe not chosen");
        await until(() => AAVoice.said.some(t => t.includes("my name is Joe")), "Joe speaks");
        AAVoice.said.length = 0; let t = performance.now(); say("Middle.", true); await until(() => AAVoice.said.includes("Middle!"), "a new word"); say("Middle.", true); t = performance.now(); await until(() => AAVoice.said.filter(x => x === "Middle!").length > 1, "a known word"); const again = performance.now() - t;
        say("This is a long sentence that is stopped when the voice is turned off.", true); [...document.querySelectorAll("button")].find(b => b.textContent.startsWith("The app's voice")).click(); await tick(700); if (S.speech) throw new Error("voice not off"); const s = AAVoice.state(); if (s.playing || s.waiting) throw new Error("turning the voice off does not stop it"); if (s.failed) throw new Error(s.failed + " pieces failed");
        return "a known word was heard in full after " + Math.round(again) + " ms, " + s.kept + " short lines kept"; })()`);
      end("VOICE OK " + count + " pieces made. " + out);
    } catch (e) { end("VOICE FAIL " + e.message); }
  });
});
require(path.join(dir, "main.js"));
