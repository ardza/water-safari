# Quiet Water: a classroom quiet monitor for a water unit

A free, original web app for the projector. While the class stays under the volume goal, shy **water vocabulary words**
(glacier, evaporation, canal, aquifer…) come out one at a time, each drawn as a little cartoon and shown with a big,
kid-friendly **definition**. Get too loud and the scene clouds over (storm / sea fog / smog) and the words run away or
freeze. It was built to work like a "shy animal" noise monitor, but with the teacher's own vocabulary.
No score, no needle, no red warning, no login, nothing recorded. Everything is drawn in code (no image files),
it works offline after the first visit, and it runs from any static host (GitHub Pages is fine).

## Run it
* Open the GitHub Pages link (HTTPS is needed for the microphone), or run `python3 -m http.server` in this folder and open
  http://localhost:8000 (localhost counts as secure).
* **No microphone?** Press **Try without a microphone (demo)**. A slider (and holding the **Space bar**) pretends the room is loud.
* URL shortcuts for demos/tests: `?demo=1` (start in demo mode), `?mic=1` (start with the mic), `?scene=river|ocean|town`,
  `?speed=30` (fast clock so words arrive quickly), `?nosw=1` (no service worker).

## Scenes and words (36)
| Scene | Words |
|---|---|
| **River Journey** (glacier → sea) | glacier, stream, river, lake, runoff, freshwater, infiltration, groundwater, watershed, erosion, wetland, transpiration, aquifer, flood |
| **Ocean & Sky** (the water cycle) | ocean, saltwater, evaporation, condensation, cloud, rainfall, water vapor, precipitation, atmosphere, collection, ice cap, water cycle |
| **Water Town** | canal, reservoir, pollution, channel, irrigation, conservation, drought, dam, water tower, water treatment |

Words are **common / uncommon / rare**. Rare ones sparkle gold and many sessions will not see them.

## Make your own unit (edit the words)
1. In the app press **Edit word list** (start screen or Settings). Add, edit, duplicate or delete words, definitions, scene, rarity and picture
   (40 pictures to choose from). Rename the three scenes and the unit title. Changes save in the browser automatically.
2. **Export JSON** downloads the list; **Import JSON** loads one (so you can keep one file per unit or share with other teachers).
3. Or edit **`js/words.js`**, the single data file the defaults come from, and re-deploy.
4. **Reset to water unit** restores the original list.

## Settings (all of them are in the ⚙ panel)
Microphone chooser · noise meter on screen · draggable goal line · Silent / Independent / Partner work presets · optional
calibration (5 s silence + 5 s talking) · too-loud behaviour (words run away / pause the scene) · pace Relaxed 8 min / Normal 5 /
Lively 2 + any custom minutes · count words (arrived / here now) · chance of common / uncommon / rare · definition pop-up length ·
read words aloud · language (English, Español, Français) · demo speed · bring out every word ·
**Show all words at once** (preview mode, default OFF: every word and definition appear together, nothing waits for quiet).
Top bar: scene, word wall, timer (numbers / circle / hourglass, movable + resizable), add text / draw on the scene, pause listening,
reset scene, full screen, float over other tabs (Chrome/Edge), classes (each class has its own word wall).

See `docs/RESEARCH-shy-safari-features.md` for the feature research and `docs/PARITY.md` for the checklist.

## Privacy
The microphone is turned into a single volume number on the computer many times a second. Audio is never recorded,
stored or sent anywhere; the code has no network calls at all. Settings, calibration, word list and word walls live in this browser's localStorage.

## Tests
`tests/e2e.js` (Playwright, headless Chromium): run `python3 tests/make-wavs.py`, serve the folder on :8765, then `node tests/e2e.js`.
Uses both the built-in demo mode and a real `getUserMedia` fake microphone (`--use-file-for-fake-audio-capture`).
