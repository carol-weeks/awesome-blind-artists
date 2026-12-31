# SPDX-License-Identifier: AGPL-3.0-or-later
# Awesome Blind Artists. Copyright (C) 2026 Carol and Josh (jhdrummer3).
{ lib, stdenv, gjs, gtk3, gobject-introspection, wrapGAppsHook3, gst_all_1, at-spi2-core
, gsettings-desktop-schemas, python3, espeak-ng, procps, curl }:

stdenv.mkDerivation {
  pname = "awesome-blind-artists";
  version = "1.2.0";
  src = lib.cleanSource ./.;
  nativeBuildInputs = [ wrapGAppsHook3 gobject-introspection ];
  buildInputs = [ gjs gtk3 at-spi2-core gsettings-desktop-schemas gst_all_1.gstreamer gst_all_1.gst-plugins-base gst_all_1.gst-plugins-good ];
  dontBuild = true;
  doCheck = true;
  checkPhase = ''
    ${gjs}/bin/gjs tests/test_drawing.js
  '';
  installPhase = ''
    runHook preInstall
    d=$out/share/awesome-blind-artists
    mkdir -p $d/www $d/linux $out/bin
    cp www/drawing.js www/sounds.js www/bookkit.js www/animals.js www/animals2.js www/people.js www/newbooks.js www/scenes.js $d/www/
    cp linux/main.js linux/makesounds.js linux/speak_helper.py linux/app_voices.py $d/linux/
    cat > $out/bin/awesome-blind-artists <<SH
    #!${stdenv.shell}
    exec ${gjs}/bin/gjs $d/linux/main.js "\$@"
    SH
    chmod +x $out/bin/awesome-blind-artists
    install -Dm644 data/org.sona.AwesomeArtists.desktop $out/share/applications/org.sona.AwesomeArtists.desktop
    install -Dm644 data/org.sona.AwesomeArtists.svg $out/share/icons/hicolor/scalable/apps/org.sona.AwesomeArtists.svg
    runHook postInstall
  '';
  preFixup = ''
    gappsWrapperArgs+=(--prefix PATH : ${lib.makeBinPath [ python3 espeak-ng procps gjs curl ]})
  '';
  meta = {
    description = "Awesome Blind Artists: draw with a keyboard or a touch screen, or describe what to draw, and hear what your picture shows";
    license = lib.licenses.agpl3Plus;
    mainProgram = "awesome-blind-artists";
    platforms = lib.platforms.linux;
  };
}
