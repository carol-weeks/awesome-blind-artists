# Drawing With Sona

A drawing app for blind and sighted people. Draw with a computer keyboard, a mouse or a touch screen, or type what you want and press Draw It. When you are done, Drawing With Sona describes your picture to you: what is in it, where, and the colors.

It runs on Linux, Windows, Android, and in any web browser (iPhone and iPad too). It speaks with your screen reader, or with its own voice.

## Drawing

- **The pen:** the arrow keys move the pen. As it moves you hear a tone: higher near the top of the page, lower near the bottom, and in your left or right ear for the sides. A bump means the edge of the page. A click means the pen crossed something you drew.
- **Space** puts the pen down to draw, or lifts it to move without drawing.
- **Shapes:** circles, squares, triangles, stars, hearts, lines and more, in named colors and sizes. Enter puts the shape where the pen is.
- **Words:** press Insert or slash, type, and press Enter to write the words on the page.
- **Touch:** in Draw mode your finger draws. In Explore mode your finger tells you what is under it.
- **Draw It:** type something like "a red house with a sun and two trees on green grass", press Draw It, and the picture is drawn for you. Then you can keep drawing on it.
- **I'm done:** you hear a description of your picture. Then save it, keep drawing, save it as a picture file, or use it as your wallpaper or in your screen saver.

## Coloring

Every color has its own key. Hold Shift and press it:

- Shift+R red, Shift+O orange, Shift+Y yellow
- Shift+G green, Shift+L light green
- Shift+B blue, Shift+S light blue (like the sky)
- Shift+P purple, Shift+I pink, Shift+N brown
- Shift+A gray, Shift+K black, Shift+W white

Then Drawing With Sona asks "Where do you want red?" and lists the choices:

- First, the things at the pen, or around it. For example, if the pen is inside a circle, the circle comes first.
- Then the whole page, behind everything.
- Then your pen and shapes, so you draw in that color from now on.
- Then every other thing in your picture.

Use the up and down arrows, then Enter, or press the choice's number. Escape goes back without changing anything. A shape, or a closed shape you drew by hand, is colored in and keeps its outline. A line or words change color. Control+Z undoes it. With a touch screen or a mouse, the Color in button does the same.

## Your signature

Artists can sign every drawing.

- Press N on the drawing page, or the Sign my drawing button. It is also on the page you see when you press I'm done.
- Type your signature. Your profile name is filled in for you. Choose a corner and a color, then press Sign it, or press Enter.
- Tick "Sign every drawing for me when I press I'm done" and each new drawing is signed for you.
- The signature is written in handwriting-style letters with a thin edge, so it shows on any background. It is in your picture files, wallpaper and screen saver too.
- Erasing and coloring never touch your signature. The description says who signed it and where, for example: It is signed "Amy" in the bottom right corner.
- Change my signature lets you change it, or take it off.

### Keys on the drawing page

- Arrow keys: move the pen. Shift and an arrow: move further. Home, End, Page Up, Page Down: move slanting. The number pad moves the pen too.
- 1 to 9: jump around the page like a phone keypad (1 top left, 5 the middle, 9 bottom right). 0: the middle.
- Space: pen down or up. Escape: lift the pen, or go back.
- Enter: put the chosen shape at the pen. S: next shape. C: next color. Plus and minus: size. F: filled or not. T: pen thickness. B: page color.
- P: the pen. E: erase. X: explore. W: where am I and what is here.
- Square brackets: jump from one thing you drew to the next. Delete: erase the thing under the pen.
- Shift and a color's key: color something in (see Coloring above). N: sign your drawing.
- Control+Z: undo. Control+Y: redo. D: describe the picture. G: go to Draw It. Insert or slash: write words.

## Wallpaper and screen saver

- **Linux (Sona and other MATE desktops, GNOME, Cinnamon):** Use as my wallpaper sets the desktop picture. Use in my screen saver turns on the Pictures folder slideshow with your drawing. Pictures are saved in your Pictures folder, in "Drawing With Sona".
- **Windows:** Use as my wallpaper sets the desktop picture. Use in my screen saver saves the picture and opens the Screen Saver Settings, where you choose Photos and that folder.
- **Android:** Use as my wallpaper sets the home screen. Pictures go in your Pictures folder. Drawing With Sona is also a screen saver (Daydream): choose it in Settings, Display, Screen saver.
- **Web and iPhone:** Save as a picture file, then choose it in your wallpaper settings.

## Get it

- **Linux:** with Nix: `nix-build`, then `result/bin/sona-drawing`.
- **Windows:** SonaDrawing-Setup.exe on the [release page](https://github.com/sona-groop/sona-drawing/releases).
- **Android:** SonaDrawing.apk on the release page.
- **iPhone, iPad and any web browser:** https://sona-groop.github.io/sona-drawing/ (add it to the Home Screen).

## For developers

- `www/drawing.js`: the page, the pen, shapes, colors, Draw It, the painting steps and the words that describe a picture. Every version shares it.
- `www/app.js`: the phone, Windows and web app. `linux/main.js`: the Linux app (GJS, GTK 3).
- `www/sounds.js`: the sound effects and pen tones, made by a small synthesizer; on Linux saved as 24-bit, 48,000 Hz stereo WAV.
- Tests: `gjs tests/test_drawing.js` (run by nix-build), `tests/web_test.sh` (hidden browser), `tests/linux_selftest.sh` (hidden screen, private settings).
- Android: `cd mobile/android && nix-shell sdk.nix --run ./build.sh`. Windows: `nix-shell -p curl unzip zip nsis librsvg imagemagick python3 --run windows/build.sh`.

## License

Drawing With Sona is free software under the GNU Affero General Public License, version 3 or later. See [LICENSE](LICENSE).

Copyright (C) 2026 Carol and Josh (jhdrummer3).
