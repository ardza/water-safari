# Quiet Time: a classroom quiet monitor (Chapter 1: Water)

A free, original web app for the projector. While the class stays under the volume goal, shy **water vocabulary words**
(glacier, evaporation, canal, aquifer…) come out one at a time, each drawn as a little cartoon and shown with a big,
kid-friendly **definition**. Get too loud and the scene clouds over (a storm across the whole landscape) and the words immediately
run away or freeze. It was built to work like a "shy animal" noise monitor, but with the teacher's own vocabulary.

There is **one continuous scene**: a glacier and mountain on the left, a river through the valley, a town
(reservoir, dam, water tower, treatment plant, canal, channel) in the middle, the ocean on the right, and sky,
atmosphere and clouds above. All 36 words appear in the part of the landscape where they belong. There is no
scene picker.

No score, no needle, no red warning, no login, nothing recorded. Everything is drawn in code (no image files),
it works offline after the first visit, and it runs from any static host (GitHub Pages is fine).

## Run it
* Open the GitHub Pages link (HTTPS is needed for the microphone), or run `python3 -m http.server` in this folder and open
  http://localhost:8000 (localhost counts as secure).
* **No microphone?** Press **Try without a microphone (demo)**. A slider (and holding the **Space bar**) pretends the room is loud.
* URL shortcuts for demos/tests: `?demo=1` (start in demo mode), `?mic=1` (start with the mic),
  `?speed=30` (fast clock so words arrive quickly), `?nosw=1` (no service worker).

## The 36 words
They all live in the same view, in the place that matches the idea:

* **Mountain and river:** glacier, watershed, stream, runoff, freshwater, transpiration, erosion, river, infiltration, groundwater, aquifer, lake, wetland, flood
* **Sky and cycle:** water cycle, atmosphere, cloud, water vapor, condensation, precipitation, rainfall, evaporation
* **Town:** reservoir, dam, water tower, water treatment, conservation, irrigation, pollution, drought, canal, channel
* **Ocean:** ocean, saltwater, collection, ice cap

Words are **common / uncommon / rare**. Rare ones sparkle gold and many sessions will not see them.

## Make your own unit (edit the words)
1. In the app press **Edit word list**. Add, edit, duplicate or delete words, definitions, rarity and picture
   (40 pictures to choose from). You can rename the unit title. Changes save in the browser automatically.
2. **Export JSON** downloads the list; **Import JSON** loads one (so you can keep one file per unit or share with other teachers).
   Older lists that still have a "scene" field are accepted; that field is ignored.
3. Or edit **`js/words.js`**, the single data file the defaults come from, and re-deploy.
4. **Reset to water unit** restores the original list.

## Settings (all of them are in the ⚙ panel)
Microphone chooser · noise meter on screen · draggable goal line · Silent / Independent / Partner work presets · optional
calibration (5 s silence + 5 s talking) · too-loud behaviour (words run away / pause the scene) · pace Relaxed 8 min / Normal 5 /
Lively 2 + any custom minutes · count words (arrived / here now) · chance of common / uncommon / rare · definition pop-up length ·
read words aloud · language (English, Español, Français) · demo speed · bring out every word ·
**Show all words at once** (preview mode, default OFF: every word and its definition appear together, nothing waits for quiet;
the tiled view has zoom, but no scene tabs).
Top bar: word wall (one collection for the whole unit), timer (numbers / circle / hourglass, movable + resizable), add text / draw on the scene, pause listening,
reset scene, full screen, float over other tabs (Chrome/Edge), classes (each class has its own word wall).

See `docs/RESEARCH-shy-safari-features.md` for the feature research and `docs/PARITY.md` for the checklist.

## Privacy
The microphone is turned into a single volume number on the computer many times a second. Audio is never recorded,
stored or sent anywhere; the code has no network calls at all. Settings, calibration, word list and word walls live in this browser's localStorage.

## Tests
`tests/e2e.js` (Playwright, headless Chromium): run `python3 tests/make-wavs.py`, serve the folder on :8765, then `node tests/e2e.js`.
Uses both the built-in demo mode and a real `getUserMedia` fake microphone (`--use-file-for-fake-audio-capture`).


## Chapters (adding more later)
Quiet Time is the app; **Water** is its first chapter. A chapter is a word list plus a scene:

* word list: `window.WATER_DEFAULT` in `js/words.js`, registered with `Chapters.add({ id, name, scene, data })`
* scene: a draw function for the 1920x1080 stage, registered with `Scenes.register(id, fn)` in `js/scenes.js`
* names: add `chapter_<id>` to `js/i18n.js` (EN/ES/FR). The app shows "Chapter: Water" under the title and at the top of Settings.

There is intentionally no chapter picker yet; `Chapters.current()` returns the chapter in use (Water). Saved data
keeps its old `qw:*` storage keys so nothing a teacher saved is lost by the rename. The web address stays `/water-safari/`.

## Meter on screen
With "Show on screen" on, the HUD shows only the meter and its goal line (no words). Silent / Independent / Partner
presets live in Settings.
