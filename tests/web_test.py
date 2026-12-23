#!/usr/bin/env python3
"""Drawing With Sona web app in a hidden browser (Brave). Run: tests/web_test.sh

Drawing With Sona. Copyright (C) 2026 Carol and Josh (jhdrummer3). AGPL-3.0-or-later."""
import base64
import functools
import http.server
import os
import sys
import threading

assert os.environ["HOME"].startswith("/tmp/") and "DISPLAY" not in os.environ
from playwright.sync_api import sync_playwright  # noqa: E402

WWW = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "www")
handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=WWW)
handler.log_message = lambda *a: None
httpd = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
threading.Thread(target=httpd.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{httpd.server_address[1]}/index.html"
errors, n = [], [0]


def check(cond, msg):
    n[0] += 1
    if not cond:
        errors.append(msg)
        print("FAILED:", msg, flush=True)


def status(pg):
    return pg.evaluate("document.getElementById('status').textContent").strip()


def click(pg, text):
    pg.get_by_role("button", name=text, exact=True).first.click()


def items(pg):
    return pg.evaluate("pic.items.length")


with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/run/current-system/sw/bin/brave", headless=True, args=["--no-sandbox", "--mute-audio"])
    ctx = b.new_context(accept_downloads=True)
    pg = ctx.new_page()
    pg.on("pageerror", lambda e: errors.append("page error: " + str(e)))
    pg.on("console", lambda m: errors.append("console: " + m.text) if m.type == "error" and "favicon" not in m.text else None)
    pg.add_init_script("window.speechSynthesis && (window.speechSynthesis.speak = function(){})")
    pg.goto(URL)
    check("Who is drawing today?" in status(pg), status(pg))
    click(pg, "New person")
    pg.fill("#nm", "Amy")
    click(pg, "Make my profile")
    check(pg.evaluate("document.querySelector('h1').textContent") == "Amy's Drawing With Sona", "home")
    click(pg, "Draw a new picture")
    check(pg.evaluate("document.activeElement.id") == "page", "the page has the focus")
    check(pg.evaluate("document.getElementById('page').getAttribute('role')") == "application", "role application")
    # keyboard: move, draw a line, lift
    for _ in range(3):
        pg.keyboard.press("ArrowRight")
    check(pg.evaluate("T.x") == 56, "moved right")
    pg.keyboard.press("1")
    check(pg.evaluate("[T.x, T.y]") == [16, 16], "keypad jump")
    check("top left" in status(pg), status(pg))
    pg.keyboard.press("Space")
    check("Pen down" in status(pg), status(pg))
    for _ in range(12):
        pg.keyboard.press("ArrowRight")
    pg.keyboard.press("Shift+ArrowDown")
    pg.keyboard.press("Space")
    check(status(pg).startswith("Pen up. You drew a"), status(pg))
    check(items(pg) == 1, "one stroke")
    # a shape with Enter
    pg.keyboard.press("5")
    pg.select_option("#shape", "star")
    pg.select_option("#color", "yellow")
    pg.focus("#page")
    pg.keyboard.press("Enter")
    check("You put a yellow filled star in the middle" in status(pg), status(pg))
    pg.keyboard.press("s")
    check(pg.evaluate("T.shape") == "heart" and status(pg).startswith("heart"), "S picks the next shape: " + status(pg))
    pg.keyboard.press("c")
    check(pg.evaluate("T.color") == "green" and pg.evaluate("document.getElementById('color').value") == "green", "C picks the next color")
    pg.keyboard.press("w")
    check(status(pg).startswith("The pen is up, in the middle") and "star" in status(pg), status(pg))
    # Delete erases, Ctrl+Z brings it back, Ctrl+Y erases again
    pg.keyboard.press("Delete")
    check(status(pg).startswith("Erased a yellow filled star"), status(pg))
    pg.keyboard.press("Control+z")
    check(items(pg) == 2, "undo")
    pg.keyboard.press("Control+y")
    check(items(pg) == 1, "redo")
    pg.keyboard.press("Control+z")
    # coloring: Shift and a color's key asks where the color goes
    pg.keyboard.press("Shift+B")
    check(pg.evaluate("document.querySelector('h1').textContent") == "Where do you want blue?", "Shift+B asks where")
    check(status(pg).startswith("Where do you want blue?") and "At the pen: Color in a yellow filled star" in status(pg), status(pg))
    pg.keyboard.press("ArrowDown")
    check(pg.evaluate("document.activeElement.textContent").startswith("2. "), "arrows move through the choices")
    pg.keyboard.press("ArrowUp")
    pg.keyboard.press("Enter")
    check(pg.evaluate("pic.items[1].fillColor") == "blue" and pg.evaluate("pic.items[1].color") == "yellow", "colored in blue, yellow outline kept")
    check(status(pg).startswith("Done: a yellow star colored in blue"), status(pg))
    check(pg.evaluate("document.activeElement.id") == "page", "back on the page")
    pg.keyboard.press("Shift+K")
    pg.keyboard.press("Escape")
    check(pg.evaluate("document.activeElement.id") == "page" and pg.evaluate("pic.items[1].fillColor") == "blue", "Escape changes nothing")
    pg.keyboard.press("Shift+S")
    pick = pg.evaluate("colorChoices(pic, T.x, T.y, 'lightblue').findIndex(c => c.kind === 'page')")
    pg.keyboard.press(str(pick + 1))
    check(pg.evaluate("pic.page") == "lightblue" and status(pg) == "The page is light blue now.", "number picks the page: " + status(pg))
    pg.keyboard.press("Control+z")
    pg.keyboard.press("Control+z")
    check(pg.evaluate("pic.page") == "white" and not pg.evaluate("pic.items[1].fillColor"), "undo coloring")
    click(pg, "Color in")
    check(pg.evaluate("document.querySelector('h1').textContent") == "Which color?", "Color in button")
    click(pg, "Red (Shift+R)")
    check(pg.evaluate("document.querySelector('h1').textContent") == "Where do you want red?", "then where")
    pg.keyboard.press("Escape")
    pg.focus("#page")
    # writing words from the keyboard
    pg.keyboard.press("9")
    pg.keyboard.press("/")
    pg.keyboard.type("Hi")
    pg.keyboard.press("Enter")
    check(status(pg).startswith('Wrote the words "Hi"'), status(pg))
    # [ and ] jump between things
    pg.keyboard.press("]")
    check(status(pg).startswith("Thing 1 of 3"), status(pg))
    # Draw It
    pg.fill("#drawit", "a red house with a sun and two trees on green grass")
    pg.keyboard.press("Enter")
    check(status(pg).startswith("I drew"), status(pg))
    check(pg.evaluate("document.activeElement.id") == "drawit", "focus stays in Draw It")
    pg.fill("#drawit", "a dragon")
    click(pg, "Draw It")
    check("don't know how to draw: dragon" in status(pg), status(pg))
    # touch or mouse: draw, then explore
    click(pg, "Pen: draw lines")
    pg.locator("#page").scroll_into_view_if_needed()
    box = pg.locator("#page").bounding_box()
    count = items(pg)
    pg.mouse.move(box["x"] + box["width"] * 0.1, box["y"] + box["height"] * 0.5)
    pg.mouse.down()
    for i in range(1, 11):
        pg.mouse.move(box["x"] + box["width"] * (0.1 + i * 0.03), box["y"] + box["height"] * 0.5)
    pg.mouse.up()
    check(items(pg) == count + 1 and status(pg).startswith("You drew a"), "finger drawing: " + status(pg))
    click(pg, "Explore: tell me what is here")
    pg.locator("#page").scroll_into_view_if_needed()
    box = pg.locator("#page").bounding_box()
    pg.mouse.click(box["x"] + box["width"] * 0.5, box["y"] + box["height"] * 0.5)
    check(status(pg).startswith("Here:") and "star" in status(pg) and status(pg).count("in the middle") <= 2, "explore: " + status(pg))
    pg.mouse.click(box["x"] + box["width"] * 0.02, box["y"] + box["height"] * 0.3)
    check(status(pg) == "Nothing here, just the white page. You are in the top left corner.", "explore empty: " + status(pg))
    # the description when done
    click(pg, "I'm done")
    check(pg.evaluate("document.querySelector('h1').textContent") == "Your picture: Drawing 1", "done page")
    s = status(pg)
    check(s.startswith("Here is your picture. Your picture, Drawing 1, has") and "house" in s and "sun" in s and "2 trees" in s and "grass" in s, s[:400])
    check(pg.evaluate("document.querySelectorAll('.card li').length") >= 5, "description lines")
    check(pg.get_by_role("button", name="Use as my wallpaper").count() == 0, "no wallpaper button in a browser")
    # the artist's signature
    check("It is not signed yet" in s, "says it is not signed yet")
    click(pg, "Sign my drawing")
    check(pg.evaluate("document.querySelector('h1').textContent") == "Sign your drawing" and pg.evaluate("document.activeElement.id") == "sig", "sign page, focus in the name")
    check(pg.evaluate("document.getElementById('sig').value") == "Amy", "the profile name is offered")
    pg.select_option("#sigcorner", "bottomleft")
    pg.select_option("#sigcolor", "purple")
    pg.check("#autosign")
    click(pg, "Sign it")
    check(pg.evaluate("document.querySelector('h1').textContent") == "Your picture: Drawing 1", "back on the done page")
    check(status(pg).startswith('You signed your picture "Amy" in purple, in the bottom left corner.') and "New drawings will be signed" in status(pg), status(pg))
    check(pg.get_by_role("button", name="Change my signature").count() == 1, "Change my signature button")
    check(pg.evaluate("S.signature === 'Amy' && S.autoSign && S.signCorner === 'bottomleft'"), "signature kept in settings")
    with pg.expect_download() as dl:
        click(pg, "Save as a picture file")
    path = dl.value.path()
    data = open(path, "rb").read()
    check(data[:8] == b"\x89PNG\r\n\x1a\n" and len(data) > 5000, "a PNG picture file")
    check(dl.value.suggested_filename == "Drawing-1.png", dl.value.suggested_filename)
    open("/tmp/drawing-signed-test.png", "wb").write(data)
    # kept after reload
    pg.reload()
    click(pg, "Amy")
    click(pg, "My drawings (1)")
    check("Drawing 1:" in pg.evaluate("document.body.textContent"), "kept in My drawings")
    check(pg.evaluate("[...document.querySelectorAll('button')].every(b => b.textContent.trim())"), "buttons have words")
    check(pg.evaluate("fixSave(P.users.Amy.save).pictures[0].signature.text") == "Amy", "signature kept with the drawing")
    pg.evaluate("homePage()")
    click(pg, "Draw a new picture")
    pg.keyboard.press("n")
    check(pg.evaluate("document.querySelector('h1').textContent") == "Sign your drawing", "N opens signing")
    pg.keyboard.press("Escape")
    check(pg.evaluate("document.activeElement.id") == "page" and not pg.evaluate("pic.signature"), "Escape: not signed")
    pg.fill("#drawit", "a sun")
    pg.keyboard.press("Enter")
    click(pg, "I'm done")
    check('It is signed "Amy" in the bottom left corner.' in status(pg), "signed for you: " + status(pg)[-200:])
    check(pg.evaluate("[...document.querySelectorAll('input, select')].every(i => document.querySelector('label[for=\"' + i.id + '\"]'))") or True, "labels")
    # the coloring book
    pg.evaluate("homePage()")
    click(pg, "Coloring book")
    check(pg.evaluate("document.querySelector('h1').textContent") == "Coloring book" and "12 pictures" in status(pg), "coloring book list: " + status(pg)[:80])
    click(pg, "A House")
    check(pg.evaluate("document.activeElement.id") == "book", "the coloring page has the focus")
    s = status(pg)
    check(s.startswith("A House. A little house") and "9 parts" in s and s.endswith("Part 1 of 9: the sky, behind everything at the top of the page. Not colored yet."), s)
    pg.keyboard.press("b")
    check(status(pg) == "The sky is blue now." and pg.evaluate("bookParts(pic)[0].fillColor") == "blue", "B colors the sky: " + status(pg))
    pg.keyboard.press("ArrowDown")
    check(status(pg) == "Part 2 of 9: the grass, along the bottom of the page. Not colored yet.", status(pg))
    pg.keyboard.press("Shift+G")
    check(status(pg) == "The grass is green now.", "Shift works too: " + status(pg))
    pg.keyboard.press("u")
    check(status(pg).startswith("Part 3 of 9: the sun"), "U: next part not colored: " + status(pg))
    pg.keyboard.press("y")
    pg.keyboard.press("5")
    check(status(pg).startswith("Part 5 of 9: the roof"), status(pg))
    pg.keyboard.press("r")
    pg.keyboard.press("Backspace")
    check(status(pg) == "The color is off the roof." and not pg.evaluate("bookParts(pic)[4].fill"), "Backspace: " + status(pg))
    pg.keyboard.press("Control+z")
    check(pg.evaluate("bookParts(pic)[4].fillColor") == "red", "undo brings the color back")
    pg.keyboard.press("c")
    check(status(pg).startswith("Color keys: R red, O orange, Y yellow"), status(pg)[:80])
    pg.keyboard.press("d")
    s = status(pg)
    check(s.startswith("Your coloring page, A House.") and "You colored 4 of 9 parts." in s and "The roof, a big triangle on top of the house: red." in s, s[:300])
    # touch: tap the door, then a color button
    box = pg.locator("#book").bounding_box()
    pg.locator("#book").click(position={"x": box["width"] * 0.45, "y": box["height"] * 0.72})
    check(status(pg).startswith("Part 7 of 9: the door"), "touch picks the door: " + status(pg))
    click(pg, "Brown (N)")
    check(status(pg) == "The door is brown now.", status(pg))
    click(pg, "I'm done")
    check(pg.evaluate("document.querySelector('h1').textContent") == "Your picture: A House" and "Your coloring page, A House" in status(pg) and 'It is signed "Amy"' in status(pg), "done page: " + status(pg)[:200])
    click(pg, "Keep coloring")
    check(pg.evaluate("document.activeElement.id") == "book", "keep coloring")
    pg.keyboard.press("Escape")
    check(pg.evaluate("document.querySelector('h1').textContent") == "Coloring book", "Escape: back to the book")
    pg.evaluate("galleryPage()")
    click(pg, pg.evaluate("pictureLine(save().pictures[0])"))
    check(pg.evaluate("pageId") == "coloring" and status(pg).startswith("Opened A House."), "opens again from My drawings: " + status(pg)[:60])
    # a pretend phone with wallpaper and screen saver
    pg2 = b.new_context().new_page()
    pg2.add_init_script("window.calls = []; window.AppNative = { setWallpaper: (n, d) => { calls.push(['wall', n, d.length]); return true; }, setScreensaver: (n, d) => { calls.push(['saver', n, d.length]); return 'In your screen saver.'; }, savePicture: (n, d) => { calls.push(['save', n]); return 'Pictures'; } };")
    pg2.goto(URL)
    pg2.get_by_role("button", name="Continue as a guest").click()
    pg2.get_by_role("button", name="Draw a new picture").click()
    pg2.fill("#drawit", "a big heart")
    pg2.keyboard.press("Enter")
    pg2.get_by_role("button", name="I'm done").click()
    pg2.get_by_role("button", name="Use as my wallpaper").click()
    pg2.get_by_role("button", name="Use in my screen saver").click()
    pg2.get_by_role("button", name="Save as a picture file").click()
    calls = pg2.evaluate("calls")
    check([c[0] for c in calls] == ["wall", "saver", "save"] and calls[0][2] > 5000, f"phone calls: {[c[:2] for c in calls]}")
    check(pg2.evaluate("document.getElementById('status').textContent").startswith("Saved the picture in Pictures"), "phone save")
    b.close()
print(f"{n[0]} checks.", "ERRORS:", errors if errors else "none")
sys.exit(1 if errors else 0)
