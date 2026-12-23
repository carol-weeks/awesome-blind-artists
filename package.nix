# SPDX-License-Identifier: AGPL-3.0-or-later
# Drawing With Sona. Copyright (C) 2026 Carol and Josh (jhdrummer3).
{ lib, stdenv, gjs, gtk3, gobject-introspection, wrapGAppsHook3, gst_all_1, at-spi2-core
, gsettings-desktop-schemas, python3, espeak-ng, procps }:

stdenv.mkDerivation {
  pname = "sona-drawing";
  version = "1.0.0";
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
    d=$out/share/sona-drawing
    mkdir -p $d/www $d/linux $out/bin
    cp www/drawing.js www/sounds.js $d/www/
    cp linux/main.js linux/makesounds.js linux/speak_helper.py linux/app_voices.py $d/linux/
    cat > $out/bin/sona-drawing <<SH
    #!${stdenv.shell}
    exec ${gjs}/bin/gjs $d/linux/main.js "\$@"
    SH
    chmod +x $out/bin/sona-drawing
    install -Dm644 data/org.sona.Drawing.desktop $out/share/applications/org.sona.Drawing.desktop
    install -Dm644 data/org.sona.Drawing.svg $out/share/icons/hicolor/scalable/apps/org.sona.Drawing.svg
    runHook postInstall
  '';
  preFixup = ''
    gappsWrapperArgs+=(--prefix PATH : ${lib.makeBinPath [ python3 espeak-ng procps gjs ]})
  '';
  meta = {
    description = "Drawing With Sona: draw with a keyboard or a touch screen, or describe what to draw, and hear what your picture shows";
    license = lib.licenses.agpl3Plus;
    mainProgram = "sona-drawing";
    platforms = lib.platforms.linux;
  };
}
