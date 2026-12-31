// SPDX-License-Identifier: AGPL-3.0-or-later
// The Piper voices, made on this computer with sherpa-onnx.
// The working folder is the voices folder, so paths are short and plain letters only
// (a Windows user name with other letters in it would stop the voice files from opening).
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
"use strict";
const os = require("os"), sherpa = require("sherpa-onnx-node");
try { os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) {}      // never take time from the screen reader
const made = {}, todo = []; let dropped = 0, busy = false;
function voice(who) {
  who = who === "joe" ? who : "kristin";
  return made[who] = made[who] || new sherpa.OfflineTts({ model: { vits: { model: who + "/voice.onnx", tokens: who + "/tokens.txt", dataDir: "espeak-ng-data", noiseScale: 0.5, noiseScaleW: 0.333, lengthScale: 1 }, numThreads: 2, provider: "cpu", debug: false }, maxNumSentences: 1, silenceScale: 1 });
}
// 16-bit sound, with a very short silence first, so that the first sound is never clipped.
function wav(samples, rate) {
  const quiet = Math.round(rate * 0.06), n = quiet + samples.length, b = Buffer.alloc(44 + n * 2);
  b.write("RIFF", 0); b.writeUInt32LE(36 + n * 2, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < samples.length; i++) b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(samples[i] * 32767))), 44 + (quiet + i) * 2);
  return b;
}
function next() {
  const ask = todo.shift(); if (!ask) { busy = false; return; }
  busy = true;
  if (ask.id > dropped) {
    try { const a = voice(ask.who).generate({ text: ask.text, sid: 0, speed: ask.speed, enableExternalBuffer: false }); process.parentPort.postMessage({ id: ask.id, wav: new Uint8Array(wav(a.samples, a.sampleRate)), ms: 1000 * a.samples.length / a.sampleRate }); }
    catch (e) { console.error("voice:", e); process.parentPort.postMessage({ id: ask.id }); }
  }
  setImmediate(next);
}
process.parentPort.on("message", e => { const m = e.data; if (m.drop) { dropped = Math.max(dropped, m.drop); return; } todo.push(m); if (!busy) { busy = true; setImmediate(next); } });
setImmediate(() => { try { voice("kristin"); voice("joe"); } catch (e) { console.error("voices:", e); } });
