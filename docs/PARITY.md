# Parity checklist vs the reference noise-monitor (Shy Safari)
Legend: ✅ matched · ➕ extra · ◐ differs · ✖ not built

| Feature | Status | Notes |
|---|---|---|
| Pick a scene, press Start, browser asks for mic | ✅ | 3 water scenes instead of 7 animal scenes |
| Mic loudness only, never recorded/sent | ✅ | no network code at all |
| Goal presets Silent / Independent / Partner work | ✅ | meter 15 / 30 / 50 |
| Draggable goal line on the meter | ✅ | mouse, touch, arrow keys |
| Meter optional on screen ("Show on screen") | ✅ | default off |
| Optional calibration 5 s silence + 5 s talking, retry if too close, "Calibrated", Recalibrate, "what the mic hears" | ✅ | |
| Microphone chooser | ✅ | |
| First item after 10-20 quiet s, then ~1 per 5 min | ✅ | jittered ±25 % |
| Pace Relaxed 8 / Normal 5 / Lively 2 + custom minutes | ✅ | |
| Short noises ignored (6 s if just over, 1 s if much louder) | ✅ | continuous blend between the two |
| Clears within 3 s of quiet | ✅ | 1.5 s calm + 1.4 s fade |
| Too loud: scene clouds over, nothing new arrives | ✅ | storm (river), sea fog (ocean), smog (town) |
| Too loud choice: run away (one, then a few every 5 s) / pause scene | ✅ | |
| Common / uncommon / rare + chance sliders | ✅ | |
| Per-scene collection that remembers everything | ✅ | "Word wall", per class, with reset |
| Classes (separate collections) | ✅ | |
| Counter "arrived" vs "here now" | ✅ | |
| "Bring out every animal" | ✅ | "Bring out every word" |
| Timer (numbers/circle/hourglass, movable, resizable) | ✅ | |
| Add text / draw on scene (ink colours, undo, clear) | ✅ | |
| Pause listening, Reset scene (confirm) | ✅ | |
| Full screen · float over other tabs (Document PiP) | ✅ | float needs Chrome/Edge; untested headless |
| Languages EN / ES / FR | ✅ | UI only; your words stay as you typed them |
| Projector friendly, no score/needle/red | ✅ | |
| No login, free, offline | ✅ ➕ | works offline (service worker) |
| Word + definition per item | ➕ | the point of this version; read-aloud option |
| Editable word list, JSON export/import | ➕ | |
| Demo mode without a mic | ➕ | |
| **Show all words at once** preview | ➕ | requested extra, default off |
| Seasonal/limited-time scenes, daily unlock | ✖ | not needed |
| Analytics | ✖ | none, on purpose |
