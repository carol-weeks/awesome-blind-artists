#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-or-later
# Awesome Blind Artists: the voices on Linux.
# Copyright (C) 2026 Carol and Josh (jhdrummer3).
#
# Two Piper voices, on this computer, no internet: Kristin (a woman) and Joe (a man).
# The app writes one JSON line for each piece it wants to say:
#   {"id": 7, "who": "kristin", "speed": 100, "text": "..."}   make this
#   {"drop": 7}                                               forget all up to 7
# and gets back {"id": 7, "path": "/.../7.wav"}, with an empty path if it failed.
# First it answers {"voices": "natural"} or {"voices": "espeak"}.
# Without Piper, eSpeak NG talks instead.
#
# Usage: voice_helper.py FOLDER [KRISTIN_MODEL JOE_MODEL]
#        voice_helper.py --check KRISTIN_MODEL JOE_MODEL
import collections
import io
import json
import os
import subprocess
import sys
import threading
import wave


WHO = {"kristin": 0.95, "joe": 1.02}      # how slowly each one talks
SMALL = 60      # short lines ("Middle.") are kept ready, up to 400 of them
KEEP = 400      # sound files kept in the folder: more than the longest page needs

def quiet_start(wav, seconds=0.06):
    """A very short silence first, so that the first sound is never clipped."""
    with wave.open(io.BytesIO(wav)) as r:
        params, frames = r.getparams(), r.readframes(r.getnframes())
    out = io.BytesIO()
    with wave.open(out, "wb") as w:
        w.setparams(params)
        w.writeframes(bytes(int(params.framerate * seconds) * params.nchannels * params.sampwidth) + frames)
    return out.getvalue()


class Piper:
    def __init__(self, kristin, joe):
        import onnxruntime
        real = onnxruntime.SessionOptions

        def gentle():       # two quiet threads: leave the rest to the screen reader
            o = real()
            o.intra_op_num_threads = 2
            o.inter_op_num_threads = 1
            o.add_session_config_entry("session.intra_op.allow_spinning", "0")
            return o
        onnxruntime.SessionOptions = gentle
        from piper import PiperVoice, SynthesisConfig
        self.config = SynthesisConfig
        self.voices = {"kristin": PiperVoice.load(kristin), "joe": PiperVoice.load(joe)}
        self.ready = collections.OrderedDict()

    def make(self, who, speed, text):
        key = (who, speed, text)
        if key in self.ready:
            self.ready.move_to_end(key)
            return self.ready[key]
        length, best = WHO[who] * 100.0 / speed, None
        for _ in range(3):
            out = io.BytesIO()
            with wave.open(out, "wb") as w:
                self.voices[who].synthesize_wav(text, w, syn_config=self.config(
                    length_scale=length, noise_scale=0.5, noise_w_scale=0.333))
            wav = out.getvalue()
            if best is None or len(wav) < len(best):
                best = wav
            # Short lines that come out much too long are made again.
            if len(text) > 25 or len(best) / 44100 / length < 0.9 + 0.09 * len(text):
                break
        best = quiet_start(best)
        if len(text) <= SMALL:
            self.ready[key] = best
            while len(self.ready) > 400:
                self.ready.popitem(last=False)
        return best


class Espeak:
    def make(self, who, speed, text):
        voice = "en-us+f3" if who == "kristin" else "en-us+m3"
        return subprocess.run(["espeak-ng", "-v", voice, "-s", str(int(165 * speed / 100)), "--stdout", "--", text],
                              stdout=subprocess.PIPE, check=True).stdout


def main():
    if sys.argv[1] == "--check":
        engine = Piper(sys.argv[2], sys.argv[3])
        for who in WHO:
            assert len(engine.make(who, 100, "Hello! Welcome to Awesome Blind Artists.")) > 30000, who
        print("voices ok")
        return
    folder = sys.argv[1]
    os.nice(5)      # making voices must never take time from the screen reader
    todo, wake, dropped = collections.deque(), threading.Condition(), [0]
    ended = [False]

    def listen():
        for line in sys.stdin:
            try:
                item = json.loads(line)
            except ValueError:
                continue
            with wake:
                if "drop" in item:
                    dropped[0] = max(dropped[0], item["drop"])
                else:
                    todo.append(item)
                wake.notify()
        with wake:
            ended[0] = True
            wake.notify()

    threading.Thread(target=listen, daemon=True).start()

    def answer(item):
        print(json.dumps(item), flush=True)

    engine = Espeak()
    if len(sys.argv) == 4:
        try:
            engine = Piper(sys.argv[2], sys.argv[3])
        except Exception as e:  # noqa: BLE001 - eSpeak talks instead
            print("Piper did not start:", e, file=sys.stderr)
    answer({"voices": "natural" if isinstance(engine, Piper) else "espeak"})
    files = collections.deque()
    while True:
        with wake:
            while not todo and not ended[0]:
                wake.wait()
            if ended[0]:
                break
            item = todo.popleft()
        if item["id"] <= dropped[0]:
            continue
        path = ""
        try:
            who = item["who"] if item["who"] in WHO else "kristin"
            wav = engine.make(who, min(250, max(40, int(item["speed"]))), item["text"])
            path = os.path.join(folder, "%d.wav" % item["id"])
            with open(path, "wb") as f:
                f.write(wav)
            files.append(path)
            while len(files) > KEEP:
                old = files.popleft()
                if os.path.exists(old):
                    os.unlink(old)
        except Exception as e:  # noqa: BLE001 - the app goes on with the next piece
            print("voice:", e, file=sys.stderr)
            path = ""
        answer({"id": item["id"], "path": path})
    for path in files:
        try:
            os.unlink(path)
        except OSError:
            pass
    try:
        os.rmdir(folder)
    except OSError:
        pass


if __name__ == "__main__":
    main()
