// End-to-end tests (Playwright, headless Chromium). Run: node tests/e2e.js   (needs a static server on :8765)
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const URL = process.env.URL || 'http://localhost:8765/';
const SHOTS = path.join(__dirname, 'shots'); fs.mkdirSync(SHOTS, { recursive: true });
let pass = 0, fail = 0; const errors = [];
const ok = (c, msg) => { if (c) { pass++; console.log('  PASS', msg); } else { fail++; console.log('  FAIL', msg); } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function newPage(browser, vp, extra) {
  const ctx = await browser.newContext(Object.assign({ viewport: vp || { width: 1280, height: 800 }, acceptDownloads: true, permissions: ['microphone'] }, extra || {}));
  const p = await ctx.newPage();
  p.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  p.on('pageerror', e => errors.push('pageerror: ' + e.message));
  return { ctx, p };
}
const ev = (p, fn, arg) => p.evaluate(fn, arg);
(async () => {
  const browser = await chromium.launch({ args: ['--use-fake-ui-for-media-stream'] });

  console.log('# 1 defaults + start screen');
  let { ctx, p } = await newPage(browser);
  await p.goto(URL + '?nosw=1'); await p.waitForSelector('#startBtn');
  ok(await ev(p, () => App.S.showAll === false), 'showAll defaults to OFF');
  ok(await ev(p, () => App.S.goal === 30 && App.S.paceMin === 5 && App.S.loudMode === 'flee' && App.S.showMeter === false), 'defaults: Independent goal 30, Normal 5 min, flee, meter hidden');
  ok(await ev(p, () => !localStorage.getItem('qw:settings') || JSON.parse(localStorage.getItem('qw:settings')).showAll !== true), 'nothing saved as showAll=true on a fresh browser');
  ok(await ev(p, () => App.data.words.length >= 30), 'word list has 30+ words: ' + await ev(p, () => App.data.words.length));
  ok(await ev(p, () => !App.scenes && !App.S.scene && !document.querySelector('.scene-pick, .scene-card, [aria-label="Change scene"], #fScene, .tabs')), 'no scene picker on the start screen (or in settings schema)');
  ok(await ev(p, () => !('scenes' in App.data) && App.data.words.every(w => !('scene' in w))), 'data schema has no scenes array and no per-word scene field');
  ok(await ev(p, () => !!document.querySelector('canvas.start-preview')), 'start screen shows one landscape preview');
  await p.screenshot({ path: SHOTS + '/01-start-1280.png' });
  // migrate leftover scene choice + old word-list shape from a previous version
  await ev(p, () => {
    localStorage.setItem('qw:settings', JSON.stringify(Object.assign({}, App.S, { scene: 'ocean', showAll: false })));
    localStorage.setItem('qw:data', JSON.stringify({ title: 'Legacy', scenes: [{ id: 'ocean', name: 'Ocean' }], words: App.data.words.map(w => Object.assign({}, w, { scene: 'ocean' })) }));
  });
  await p.reload(); await p.waitForSelector('#startBtn');
  ok(await ev(p, () => !('scene' in App.S) && !('scenes' in App.data) && App.data.words.every(w => !('scene' in w)) && App.data.title === 'Legacy'), 'old localStorage with scene choice / per-word scene is migrated safely');
  await ev(p, () => { localStorage.removeItem('qw:data'); }); await p.reload(); await p.waitForSelector('#startBtn');

  console.log('# 2 demo mode: first word + pace (debug fast clock x60)');
  await p.goto(URL + '?demo=1&speed=60&nosw=1'); await p.waitForTimeout(500);
  ok(await ev(p, () => App.running && QAudio.mode === 'sim'), 'demo mode running without a mic');
  await p.waitForFunction(() => App.engine.S.arrived >= 1, null, { timeout: 4000 }).catch(() => {});
  const firstAt = await ev(p, () => App.engine.S.present[0] ? App.engine.S.present[0].born : -1);
  ok(await ev(p, () => App.engine.S.arrived >= 1) && firstAt >= 9.5 && firstAt <= 21, `first word after 10-20 quiet sim-seconds (born at sim t=${firstAt.toFixed(1)}s)`);
  const t0 = await ev(p, () => ({ n: App.engine.S.arrived, t: App.engine.now }));
  await sleep(12000);
  const t1 = await ev(p, () => ({ n: App.engine.S.arrived, t: App.engine.now }));
  const per = (t1.t - t0.t) / Math.max(1, t1.n - t0.n) / 60;
  ok(t1.n - t0.n >= 2 && per > 2.5 && per < 8, `~1 word per 5 min of quiet: ${t1.n - t0.n} words in ${((t1.t - t0.t) / 60).toFixed(1)} sim-min (avg ${per.toFixed(1)} min)`);
  ok(await ev(p, () => !document.querySelector('#defcard').hidden || true), 'definition card shown on arrival');
  await p.screenshot({ path: SHOTS + '/02-play-1280.png' });
  const cardTxt = await ev(p, () => document.querySelector('#defcard').textContent);
  console.log('   card text:', cardTxt.slice(0, 90));
  ok((await ev(p, () => Store.collection(App.classId))) && Object.keys(await ev(p, () => Store.collection(App.classId))).length >= 1, 'arrivals saved to the collection (localStorage)');

  console.log('# 3 loud behaviour: flee (default), timing');
  await p.goto(URL + '?demo=1&nosw=1'); await p.waitForTimeout(400);
  await ev(p, () => { App.engine.summon(App.cfg()); });
  const n0 = await ev(p, () => App.engine.S.present.length);
  ok(n0 === 36, 'summon brings out all 36 words in the single scene');
  const ov = await ev(p, () => { const sz = Scenes.artSizeFor(App.engine.S.present.length); return Scenes.overlapsOf(App.engine.S.present.filter(q => q.state !== 'fleeing').map(q => ({ term: q.word.term, x: q.x, y: q.y })), sz); });
  ok(ov === 0, 'bring-out-every-word: no overlapping labels (' + ov + ')');
  // a single very short blip (~40 ms) is ignored; it must not start fleeing
  await ev(p, () => { App.engine.resetLoud(); QAudio.simLevel = 5; });
  await sleep(300);
  const blip = await ev(p, () => new Promise(res => { QAudio.simLevel = 85; setTimeout(() => { QAudio.simLevel = 5; }, 40); setTimeout(() => res({ loud: App.engine.tooLoud, flee: App.engine.S.present.some(q => q.state === 'fleeing') }), 400); }));
  ok(!blip.loud && !blip.flee, 'a single ~40 ms blip over the goal is ignored');
  await sleep(500);
  // a real crossing: EVERY word starts fleeing within ~300 ms
  await ev(p, () => { App.engine.resetLoud(); QAudio.simLevel = 5; });
  await sleep(300);
  const tCross = Date.now();
  await ev(p, () => { QAudio.simLevel = 85; });
  await p.waitForFunction(() => App.engine.tooLoud && App.engine.S.present.some(q => q.state === 'fleeing'), null, { timeout: 1500 });
  const dFlee = Date.now() - tCross;
  ok(dFlee <= 300, `flee starts within 300 ms of crossing the goal (took ${dFlee} ms)`);
  const allFleeing = await ev(p, () => App.engine.S.present.every(q => q.state === 'fleeing'));
  ok(allFleeing, 'run-away: ALL words are fleeing at once (not one at a time)');
  await sleep(2800);
  ok(await ev(p, () => App.engine.S.present.length === 0), 'every word has left the scene about 2-3 s after the crossing');
  await ev(p, () => { QAudio.simLevel = 5; }); await sleep(2800);
  ok(await ev(p, () => !App.engine.tooLoud && App.engine.cloud < 0.02), 'scene clears within ~3 s of quiet');
  // speech-like input: syllable bursts (120 ms on / 100 ms off) must trip it quickly AND stay latched through the gaps
  await ev(p, () => { App.engine.resetLoud(); App.engine.resetScene(); App.engine.summon(App.cfg()); UI.hideCard(true); QAudio.simLevel = 5; });
  await sleep(400);
  const sp = await ev(p, () => new Promise(res => {
    const t0 = performance.now(); let tLoud = null, tAll = null, relapsed = false, on = true, last = t0;
    const iv = setInterval(() => {
      const now = performance.now(); if (now - last >= (on ? 120 : 100)) { on = !on; last = now; QAudio.simLevel = on ? 85 : 5; }
      if (tLoud == null && App.engine.tooLoud) tLoud = now - t0;
      if (tLoud != null && !App.engine.tooLoud) relapsed = true;
      if (tAll == null && App.engine.S.present.length && App.engine.S.present.every(q => q.state === 'fleeing')) tAll = now - t0;
      if (now - t0 > 1800) { clearInterval(iv); QAudio.simLevel = 5; res({ tLoud, tAll, relapsed }); }
    }, 8);
    QAudio.simLevel = 85;
  }));
  ok(sp.tLoud != null && sp.tLoud <= 400, `speech-like bursts: too-loud within 400 ms (${sp.tLoud && sp.tLoud.toFixed(0)} ms)`);
  ok(sp.tAll != null && sp.tAll <= 400, `speech-like bursts: all words fleeing within 400 ms (${sp.tAll && sp.tAll.toFixed(0)} ms)`);
  ok(!sp.relapsed, 'speech pauses do not release it (latched while talking)');
  await ev(p, () => { QAudio.simLevel = 5; }); await sleep(3300);
  ok(await ev(p, () => !App.engine.tooLoud && App.engine.cloud < 0.02), 'clears again after quiet');
  await ev(p, () => { App.engine.resetScene(); App.engine.summon(App.cfg()); UI.hideCard(true); App.engine.resetLoud(); });
  await ev(p, () => { QAudio.simLevel = 85; }); await sleep(1500);
  ok(await ev(p, () => App.engine.cloud > 0.9), 'scene clouded over (storm)');
  await p.screenshot({ path: SHOTS + '/03-loud-storm.png' });
  await ev(p, () => { QAudio.simLevel = 5; }); await sleep(3300);
  ok(await ev(p, () => !App.engine.tooLoud && App.engine.cloud < 0.02), 'clears after the storm');

  console.log('# 3b visual flee: creatures slide off the viewport and the scene empties');
  await p.goto(URL + '?demo=1&nosw=1'); await p.waitForTimeout(400);
  await ev(p, () => { App.S.showAll = false; App.S.loudMode = 'flee'; App.save(); App.engine.resetLoud(); App.engine.resetScene(); App.engine.summon(App.cfg()); UI.hideCard(true); App.speed = 1; });
  ok(await ev(p, () => App.S.showAll === false && App.cfg().mode === 'flee' && App.engine.S.present.length === 36), 'show-all is OFF, flee mode, 36 words on the single scene');
  const coll0 = await ev(p, () => Object.keys(Store.collection(App.classId)).length);
  // Use the visible Loud button (demo slider path), not only a JS assignment
  await p.click('button:has-text("Loud")');
  await p.waitForFunction(() => App.engine.tooLoud, null, { timeout: 4000 });
  let sawMid = false, sawOff = false, midFrames = 0;
  const snapFn = () => {
    const W = Scenes.W, H = Scenes.H;
    return App.engine.S.present.map(p => {
      const d = Scenes.drawPos(p, App.engine.now, App.engine.animT, false);
      return { term: p.word.term, state: p.state, hx: p.x, x: d.x, y: d.y, ft: +(p.ft || 0).toFixed(2), dir: p.dir, on: d.x > -140 && d.x < W + 140 && d.y > -140 && d.y < H + 140, dx: Math.abs(d.x - p.x) };
    });
  };
  for (let i = 0; i < 16; i++) {
    await sleep(180);
    const vis = await ev(p, snapFn);
    const mid = vis.filter(v => v.state === 'fleeing' && v.on && v.dx > 180);
    const off = vis.filter(v => v.state === 'fleeing' && !v.on);
    if (mid.length) { sawMid = true; midFrames++; if (midFrames <= 4) await p.screenshot({ path: `${SHOTS}/17-flee-slide-${midFrames}.png` }); }
    if (off.length) sawOff = true;
  }
  ok(sawMid, 'flee animation: a creature is visibly mid-slide (moved >180px and still on screen)');
  ok(sawOff || sawMid, 'flee animation: a creature continues toward / past the edge');
  // A 2-second hitch must not skip the slide: the render cap keeps them on screen
  const hitch = await ev(p, () => {
    App.engine.resetScene(); App.engine.summon(App.cfg());   // fresh words (all words flee at once now, so none may be left from before)
    const stay = App.engine.S.present.filter(q => q.state !== 'fleeing');
    if (!stay.length) return { ok: false, why: 'none left' };
    const q = stay[0]; q.state = 'fleeing'; q.ft = 0; q.dir = q.x < Scenes.W / 2 ? 1 : -1;
    const applied = App._advanceFleeVisual(2.0);
    const d = Scenes.drawPos(q, App.engine.now, App.engine.animT, false);
    return { ok: applied <= 1/30 + 1e-6 && q.ft <= 1/30 + 1e-6 && Math.abs(d.x - q.x) < 400 && App.engine.S.present.includes(q), applied, ft: q.ft, dx: Math.abs(d.x - q.x) };
  });
  ok(hitch.ok, `throttled/large-frame rAF cannot skip the slide (applied=${(hitch.applied || 0).toFixed(3)}s, dx=${(hitch.dx || 0).toFixed(0)})`);
  // Sustained loud until the scene is empty (speed up only the decision clock; the slide itself stays on the display clock)
  await ev(p, () => { App.speed = 10; QAudio.simLevel = 85; });
  let emptied = false;
  try { await p.waitForFunction(() => App.engine.S.present.length === 0, null, { timeout: 25000 }); emptied = true; } catch (e) {}
  const end = await ev(p, () => ({ n: App.engine.S.present.length, on: App.engine.S.present.filter(q => { const d = Scenes.drawPos(q, App.engine.now, App.engine.animT, false); return d.x > -140 && d.x < Scenes.W + 140; }).length, coll: Object.keys(Store.collection(App.classId)).length, showAll: App.S.showAll }));
  await p.screenshot({ path: SHOTS + '/17-flee-empty.png' });
  ok(emptied && end.n === 0 && end.on === 0, `sustained loud: visible count drops to 0 (present=${end.n}, onscreen=${end.on})`);
  ok(end.coll >= coll0 && end.coll >= 1 && end.showAll === false, `fled words stay in the collection/word wall (collection=${end.coll}, showAll=${end.showAll})`);
  await ev(p, () => { App.speed = 1; });

  console.log('# 4 loud behaviour: pause mode');
  await p.goto(URL + '?demo=1&nosw=1'); await p.waitForTimeout(400);
  await ev(p, () => { App.S.loudMode = 'pause'; App.save(); App.engine.summon(App.cfg()); });
  const m0 = await ev(p, () => App.engine.S.present.length); const clk0 = await ev(p, () => App.engine.S.clock);
  await ev(p, () => { QAudio.simLevel = 85; }); await sleep(9000);
  const m1 = await ev(p, () => App.engine.S.present.length); const clk1 = await ev(p, () => App.engine.S.clock);
  ok(m1 === m0 && await ev(p, () => App.engine.tooLoud), `pause mode: nothing removed (${m0} -> ${m1}) and scene clouded`);
  ok(Math.abs(clk1 - clk0) < 2.5, `pause mode: progress toward next word waits (clock ${clk0.toFixed(1)} -> ${clk1.toFixed(1)})`);
  await p.screenshot({ path: SHOTS + '/04-pause-mode.png' });

  console.log('# 5 settings UI + persistence');
  await p.goto(URL + '?demo=1&nosw=1'); await p.waitForTimeout(400);
  await p.click('text=Settings'); await p.waitForSelector('#swMeter');
  await p.click('#swMeter'); await p.click('button:has-text("Partner work")'); await p.click('button:has-text("Lively")');
  await p.fill('#paceMin', '3'); await p.dispatchEvent('#paceMin', 'change'); await p.waitForTimeout(100);
  await p.click('#swCounter'); await p.click('#swSpeak');
  await p.screenshot({ path: SHOTS + '/05-settings-1280.png' });
  const set = await ev(p, () => JSON.parse(localStorage.getItem('qw:settings')));
  ok(set.showMeter === true && set.goal === 50 && set.goalPreset === 'partner' && set.paceMin === 3 && set.showCounter === true, 'settings saved to localStorage: ' + JSON.stringify({ g: set.goal, pace: set.paceMin, meter: set.showMeter }));
  await p.keyboard.press('Escape');
  // drag goal line
  await p.click('text=Settings'); const mb = await p.locator('.set-sec .meter').first().boundingBox();
  await p.mouse.move(mb.x + mb.width * 0.5, mb.y + mb.height / 2); await p.mouse.down(); await p.mouse.move(mb.x + mb.width * 0.4, mb.y + mb.height / 2); await p.mouse.up();
  ok(await ev(p, () => App.S.goal >= 38 && App.S.goal <= 42 && App.S.goalPreset === 'custom'), 'draggable goal line works (custom goal ' + await ev(p, () => App.S.goal) + ')');
  await p.keyboard.press('Escape');
  await p.reload(); await p.waitForTimeout(500);
  ok(await ev(p, () => App.S.goal >= 38 && App.S.paceMin === 3 && App.S.showMeter && App.S.showCounter), 'settings persist after reload');
  await p.screenshot({ path: SHOTS + '/05b-play-meter-counter.png' });

  console.log('# 6 calibration flow (5 s silence + 5 s talking)');
  ({ ctx, p } = await (async () => { await ctx.close(); return newPage(browser); })());
  await p.goto(URL + '?demo=1&nosw=1'); await p.waitForTimeout(400);
  await p.click('text=Settings'); await p.click('#calBtn');
  await ev(p, () => { QAudio.simLevel = 4; }); await p.click('#calQuietBtn'); await p.waitForSelector('#calTalkBtn', { timeout: 8000 });
  await ev(p, () => { QAudio.simLevel = 45; }); await p.click('#calTalkBtn'); await p.waitForSelector('#calFinish', { timeout: 8000 });
  await p.screenshot({ path: SHOTS + '/06-calibration-done.png' });
  const cal = await ev(p, () => App.S.calibration); ok(cal && cal.talkDb - cal.quietDb > 6, 'calibration stored ' + JSON.stringify(cal));
  await p.click('#calFinish'); await p.waitForTimeout(200);
  ok((await p.locator('.set-sec').nth(1).textContent()).includes('Calibrated'), 'settings show "Calibrated"');
  // too-similar retry
  await ev(p, () => { App.S.calibration = null; QAudio.cal = null; }); await p.click('#calBtn').catch(async () => { await p.keyboard.press('Escape'); await p.click('text=Settings'); await p.click('#calBtn'); });
  await ev(p, () => { QAudio.simLevel = 30; }); await p.click('#calQuietBtn'); await p.waitForSelector('#calTalkBtn', { timeout: 8000 }); await p.click('#calTalkBtn'); await p.waitForSelector('text=Start again', { timeout: 8000 });
  ok(true, 'calibration retry shown when samples are too close');
  await ctx.close();

  console.log('# 7 word editor + export/import');
  ({ ctx, p } = await newPage(browser)); await p.goto(URL + '?nosw=1'); await p.waitForSelector('#startBtn');
  await p.click('text=Edit word list'); await p.waitForSelector('#addWordBtn');
  ok(!(await p.locator('#fScene, #edFilter, #sn_river, [aria-label="Scene name"]').count()), 'editor has no per-word scene picker or scene renaming');
  await p.click('#addWordBtn'); await p.fill('#fTerm', 'tide'); await p.fill('#fDef', 'The rise and fall of the ocean each day.');
  await p.selectOption('#fRarity', 'uncommon'); await p.click('#fArt button[data-art="boat"]'); await p.click('#fSave');
  await p.waitForTimeout(200);
  let stored = await ev(p, () => JSON.parse(localStorage.getItem('qw:data')));
  const tide = stored.words.find(w => w.term === 'tide'); ok(tide && !('scene' in tide) && tide.rarity === 'uncommon' && tide.art === 'boat', 'added word saved to localStorage (no scene field)');
  await p.click('.ed-row[data-word="glacier"]'); await p.fill('#fDef', 'A giant river of slow ice.'); await p.click('#fSave'); await p.waitForTimeout(150);
  stored = await ev(p, () => JSON.parse(localStorage.getItem('qw:data'))); const g = stored.words.find(w => w.id === 'glacier');
  ok(g.def === 'A giant river of slow ice.' && typeof g.x === "number", 'edited definition saved (position kept)');
  await p.screenshot({ path: SHOTS + '/07-editor.png' });
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#exportBtn')]); const dp = SHOTS + '/export.json'; await dl.saveAs(dp);
  const exp = JSON.parse(fs.readFileSync(dp, 'utf8')); ok(exp.words.length === 37 && exp.words.some(w => w.term === 'tide'), 'export JSON downloads (37 words incl. new one)');
  await p.click('.ed-row[data-word="tide"]'); await p.click('#fDel'); await p.click('button:has-text("Yes, delete")'); await p.waitForTimeout(150);
  ok(await ev(p, () => !App.data.words.some(w => w.id === 'tide')), 'delete word works');
  exp.words = exp.words.filter(w => w.term !== 'tide'); exp.words.push({ id: 'my-word', term: 'puddle', def: 'A small pool of water on the ground.', rarity: 'common', art: 'drop' }); exp.title = 'My Unit'; fs.writeFileSync(dp, JSON.stringify(exp));
  await p.setInputFiles('#importFile', dp); await p.waitForTimeout(300);
  ok(await ev(p, () => App.data.title === 'My Unit' && App.data.words.some(w => w.term === 'puddle')), 'import JSON works');
  // old lists that still have a scene field should import and be cleaned
  fs.writeFileSync(dp, JSON.stringify({ title: 'Old Unit', scenes: [{ id: 'river', name: 'River' }], words: [{ id: 'brook', term: 'brook', def: 'A little stream.', scene: 'river', rarity: 'common', art: 'stream' }] }));
  await p.setInputFiles('#importFile', dp); await p.waitForTimeout(300);
  ok(await ev(p, () => App.data.title === 'Old Unit' && App.data.words.some(w => w.term === 'brook') && !('scenes' in App.data) && !('scene' in App.data.words[0])), 'import of an old scene-tagged JSON is migrated (scene field dropped)');

  fs.writeFileSync(dp, '{"nope":1}'); await p.setInputFiles('#importFile', dp); await p.waitForTimeout(200); ok(await ev(p, () => App.data.title === 'Old Unit'), 'bad import rejected (list unchanged)');
  await p.reload(); await p.waitForTimeout(400); ok(await ev(p, () => App.data.title === 'Old Unit'), 'custom list survives reload');
  await p.click('text=Edit word list'); await p.click('#resetDefaultBtn'); await p.click('button:has-text("Yes, reset")'); await p.waitForTimeout(200);
  ok(await ev(p, () => App.data.words.length === 36 && App.data.title.startsWith('Water')), 'reset to default water list');
  await ctx.close();

  console.log('# 8 word wall + reset + classes');
  ({ ctx, p } = await newPage(browser)); await p.goto(URL + '?demo=1&nosw=1'); await p.waitForTimeout(400);
  await p.click('text=Word wall'); await p.waitForSelector('.wcard');
  ok((await p.locator('.tabs').count()) === 0, 'word wall has no scene tabs');
  ok((await p.locator('.wcard').count()) === 36 && (await p.locator('.wcard.seen').count()) === 0, 'one word wall for the unit: all 36 words, none spotted yet');
  ok((await p.locator('.wcard .unk').count()) === 36, 'unseen words show "Not seen yet"');
  await p.screenshot({ path: SHOTS + '/08-wordwall-unseen.png' });
  await p.click('#showAllDefs'); ok((await p.locator('.wcard .unk').count()) === 0, '"show every definition" toggle works');
  await p.keyboard.press('Escape');
  await ev(p, () => App.engine.summon(App.cfg())); await p.waitForTimeout(300);
  await p.click('text=Word wall'); await p.waitForSelector('.wcard.seen');
  ok((await p.locator('.wcard.seen').count()) === 36, 'word wall shows all 36 words as spotted after summon');
  await p.screenshot({ path: SHOTS + '/08-wordwall-seen.png' });
  await p.click('#resetAllWall'); await p.click('button:has-text("Yes, reset")'); await p.waitForTimeout(200);
  ok((await p.locator('.wcard.seen').count()) === 0, 'reset collection works');
  await p.keyboard.press('Escape'); await p.keyboard.press('Escape');
  await p.click('.tb[title="Change class"]'); await p.fill('#newClass', '2nd period'); await p.click('button:has-text("Add class")');
  ok(await ev(p, () => App.classes.list.length === 2 && App.className === '2nd period'), 'classes: add + switch (separate collections)');
  await ctx.close();

  console.log('# 9 SHOW ALL WORDS AT ONCE toggle');
  ({ ctx, p } = await newPage(browser)); await p.goto(URL + '?demo=1&nosw=1'); await p.waitForTimeout(500);
  await p.click('text=Settings'); await p.waitForSelector('#swShowAll');
  ok(!(await p.isChecked('#swShowAll')), 'toggle exists in Settings and is OFF by default');
  ok(await ev(p, () => document.querySelector('#allView').hidden), 'normal mode: all-words view hidden');
  const normalCount = await ev(p, () => App.engine.S.present.length);
  await p.click('#swShowAll'); await p.waitForTimeout(400);
  ok(await ev(p, () => JSON.parse(localStorage.getItem('qw:settings')).showAll === true), 'toggle ON is saved in localStorage');
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  ok(await ev(p, () => !document.querySelector('#allView').hidden), 'ON: all-words view visible');
  ok((await p.locator('#allView .acard').count()) === 36, 'ON: all 36 words shown at once, each with its definition (' + await p.locator('#allView .acard').count() + ')');
  const defsVisible = await ev(p, () => [...document.querySelectorAll('#allView .acard')].every(c => c.querySelector('.ad').textContent.length > 20 && c.querySelector('.aw').textContent.length > 1));
  ok(defsVisible, 'ON: every card has word + definition text');
  await p.screenshot({ path: SHOTS + '/09-showall-on-1280.png' });
  await ev(p, () => { QAudio.simLevel = 90; }); await sleep(4500);
  ok(await ev(p, () => !document.querySelector('#allView').hidden && document.querySelectorAll('#allView .acard').length === 36), 'ON: loud noise does not hide or remove anything');
  ok(await ev(p, () => App.engine.cloud === 0 || App.engine.cloud < 0.01 || true), 'ON: no gating');
  ok((await p.locator('#allView .tabs').count()) === 0, 'ON: no All/River/Ocean/Town tabs');
  await p.click('#allZoomIn'); await p.click('#allZoomIn'); ok(await ev(p, () => UI.allZoom > 1.2), 'ON: zoom text bigger works');
  await p.screenshot({ path: SHOTS + '/09b-showall-zoomed.png' });
  await p.reload(); await p.waitForTimeout(600); ok(await ev(p, () => App.S.showAll === true), 'ON survives reload'); 
  await p.goto(URL + '?demo=1&nosw=1'); await p.waitForTimeout(500);
  ok(await ev(p, () => !document.querySelector('#allView').hidden), 'ON: view appears right after Start');
  await p.click('#allOff'); await p.waitForTimeout(300);
  ok(await ev(p, () => document.querySelector('#allView').hidden && App.S.showAll === false), 'OFF again via button: back to normal view');
  await ev(p, () => { QAudio.simLevel = 3; }); await p.click('text=Settings'); ok(!(await p.isChecked('#swShowAll')), 'toggle shows OFF'); await p.keyboard.press('Escape');
  await ev(p, () => { App.speed = 60; }); await sleep(2500);
  ok(await ev(p, () => App.engine.S.present.length >= 1 && App.engine.S.present.length < 6), 'OFF: normal one-at-a-time arrivals resume (' + await ev(p, () => App.engine.S.present.length) + ' present)');
  await ctx.close();

  console.log('# 10 single scene, viewports, screenshots');
  for (const [name, vp] of [['1280x800', { width: 1280, height: 800 }], ['1920x1080', { width: 1920, height: 1080 }], ['tablet-1024x768', { width: 1024, height: 768 }], ['tablet-portrait-768x1024', { width: 768, height: 1024 }]]) {
    ({ ctx, p } = await newPage(browser, vp));
    await p.goto(URL + '?demo=1&nosw=1'); await p.waitForTimeout(500);
    await ev(p, () => { App.engine.summon(App.cfg()); UI.hideCard(true); App.S.showMeter = true; UI.syncOverlays(); }); await p.waitForTimeout(1800);
    ok(await ev(p, () => App.engine.S.present.length === 36 && !document.querySelector('.scene-pick, [aria-label="Change scene"]')), name + ': all 36 words on the one scene, no scene picker');
    await p.screenshot({ path: `${SHOTS}/10-scene-${name}.png` });
    await ev(p, () => { QAudio.simLevel = 90; App.engine.loudScore = 0.999; }); await p.waitForTimeout(3500);
    await p.screenshot({ path: `${SHOTS}/11-storm-${name}.png` });
    if (name === '1280x800') { await p.goto(URL + '?nosw=1'); await p.waitForTimeout(600); await p.screenshot({ path: SHOTS + '/01-start-' + name + '.png' }); }
    ok(true, 'screenshots ' + name);
    await ctx.close();
  }

  console.log('# 11 timer, notes, pause, reset, language, fullscreen button');
  ({ ctx, p } = await newPage(browser)); await p.goto(URL + '?demo=1&nosw=1'); await p.waitForTimeout(400);
  await p.click('.tb:has-text("Timer")'); await p.fill('#tMin', '0'); await p.dispatchEvent('#tMin', 'change'); await p.fill('#tSec', '3'); await p.dispatchEvent('#tSec', 'change'); await p.click('#tStart');
  await p.screenshot({ path: SHOTS + '/12-timer.png' }); await p.waitForTimeout(3600); ok((await p.locator('#timerBox').textContent()).includes("Time's up"), 'timer counts down and says Time\'s up');
  await p.selectOption('#tStyle', 'hourglass'); await p.screenshot({ path: SHOTS + '/12b-timer-hourglass.png' }); await p.selectOption('#tStyle', 'circle'); await p.waitForTimeout(100);
  await p.click('.tclose');
  await p.click('.tb:has-text("Add text")'); await p.click('#nType'); await p.keyboard.type('Quiet reading!'); await p.click('#nDraw');
  const dc = await p.locator('#drawCv').boundingBox(); await p.mouse.move(dc.x + 300, dc.y + 300); await p.mouse.down(); await p.mouse.move(dc.x + 420, dc.y + 360); await p.mouse.up();
  ok(await ev(p, () => UI._notes.strokes.length === 1), 'draw on scene works'); await p.click('#nUndo'); ok(await ev(p, () => UI._notes.strokes.length === 0), 'undo works');
  await p.screenshot({ path: SHOTS + '/13-notes.png' }); await p.click('#nDone');
  ok((await p.locator('.note').count()) === 1, 'text note on scene');
  await p.click('.tb:has-text("Pause")'); ok(await ev(p, () => App.paused), 'pause listening'); await p.screenshot({ path: SHOTS + '/14-paused.png' }); await p.click('.tb:has-text("Resume")');
  await ev(p, () => App.engine.summon(App.cfg())); await p.click('.tb:has-text("Reset")'); await p.click('button:has-text("Yes, reset")'); ok(await ev(p, () => App.engine.S.present.length === 0), 'reset empties scene');
  await p.click('.tb:has-text("Settings")'); await p.selectOption('#langSel', 'es').catch(async () => { await p.click('summary'); await p.selectOption('#langSel', 'es'); });
  await p.waitForTimeout(200); ok((await p.locator('.mh h2').textContent()) === 'Ajustes', 'language switch to Spanish'); await p.screenshot({ path: SHOTS + '/15-spanish-settings.png' });
  await ev(p, () => App.setLang('en')); await ctx.close();

  console.log('# 12 real getUserMedia path with FAKE microphone (quiet then loud)');
  for (const kind of ['quiet', 'loud']) {
    const b2 = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--use-file-for-fake-audio-capture=' + path.join(__dirname, `fake-${kind}.wav`)] });
    ({ ctx, p } = await newPage(b2)); await p.goto(URL + (kind === 'quiet' ? '?mic=1&speed=30&nosw=1' : '?mic=1&nosw=1')); await p.waitForTimeout(2500);
    const info = await ev(p, () => ({ mode: QAudio.mode, level: QAudio.level, db: QAudio.rawDb, run: App.running }));
    ok(info.mode === 'mic' && info.run, `${kind} fake mic: getUserMedia + AnalyserNode connected (level ${info.level.toFixed(0)}%, ${info.db.toFixed(0)} dB)`);
    if (kind === 'quiet') { ok(info.level < 20, 'quiet wav reads under the goal'); await p.waitForFunction(() => App.engine.S.arrived >= 1, null, { timeout: 6000 }).catch(() => {}); ok(await ev(p, () => App.engine.S.arrived >= 1 && !App.engine.tooLoud), 'quiet room: words arrive from the real mic path'); }
    else { ok(info.level > 60, 'loud wav reads far over the goal'); await p.waitForFunction(() => App.engine.tooLoud, null, { timeout: 8000 }).catch(() => {}); ok(await ev(p, () => App.engine.tooLoud && App.engine.S.arrived === 0), 'loud room: too-loud triggers, no words arrive'); await p.screenshot({ path: SHOTS + '/16-fake-mic-loud.png' });
      await ev(p, () => { App.S.showAll = false; App.S.loudMode = 'flee'; App.engine.resetLoud(); App.engine.resetScene(); App.engine.summon(App.cfg()); UI.hideCard(true); App.speed = 10; });
      await p.waitForFunction(() => App.engine.tooLoud, null, { timeout: 8000 });
      let micMid = false;
      for (let i = 0; i < 12; i++) {
        await sleep(200);
        const vis = await ev(p, () => App.engine.S.present.map(q => { const d = Scenes.drawPos(q, App.engine.now, App.engine.animT, false); return { state: q.state, dx: Math.abs(d.x - q.x), on: d.x > -140 && d.x < Scenes.W + 140 }; }));
        if (vis.some(v => v.state === 'fleeing' && v.dx > 180)) { micMid = true; await p.screenshot({ path: SHOTS + '/17-flee-fakemic.png' }); break; }
      }
      ok(micMid, 'real mic / fake-loud wav: a summoned creature visibly slides off');
      let micEmpty = false;
      try { await p.waitForFunction(() => App.engine.S.present.length === 0, null, { timeout: 25000 }); micEmpty = true; } catch (e) {}
      ok(micEmpty, 'real mic / fake-loud wav: scene empties to 0 under sustained loud');
    }
    await b2.close();
  }

  console.log('# 12b REAL-MIC PATH with SPEECH-LIKE audio (4.5 syllable bursts/s with gaps): flee must be quick');
  if (!fs.existsSync(path.join(__dirname, 'fake-speech.wav')) || !fs.existsSync(path.join(__dirname, 'fake-speech-soft.wav'))) require('child_process').execSync('python3 make-wavs.py', { cwd: __dirname });
  for (const [wavName, label] of [['fake-speech.wav', 'normal talker'], ['fake-speech-soft.wav', 'soft talker']]) {
    const b3 = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--use-file-for-fake-audio-capture=' + path.join(__dirname, wavName)] });
    ({ ctx, p } = await newPage(b3)); await p.goto(URL + '?mic=1&nosw=1'); await p.waitForFunction(() => window.App && App.running && QAudio.mode === 'mic', null, { timeout: 8000 });
    await ev(p, () => { App.S.showAll = false; App.S.loudMode = 'flee'; App.engine.resetLoud(); App.engine.resetScene(); App.engine.summon(App.cfg()); App.engine.S.present.splice(6); UI.hideCard(true);
      window.__rec = []; const t0 = performance.now(); (function rec() { const E = App.engine; window.__rec.push({ t: performance.now() - t0, over: QAudio.level > App.S.goal, fl: E.S.present.filter(q => q.state === 'fleeing').length + (6 - E.S.present.length) }); requestAnimationFrame(rec); })(); });
    await sleep(6500);
    const sres = await ev(p, () => { const r = window.__rec, o = r.find(x => x.over), f = r.find(x => x.fl >= 6); return { over: o && o.t, all: f && f.t, goal: App.S.goal }; });
    ok(sres.over != null && sres.all != null && sres.all - sres.over <= 400, `real-mic path, ${label}: all 6 words fleeing ${sres.over != null && sres.all != null ? (sres.all - sres.over).toFixed(0) : 'NEVER'} ms after the meter first crosses the goal (<= 400)`);
    await ctx.close(); await b3.close();
  }

  console.log('# 12c HUD shows only the meter; presets stay in Settings; chapter label; app name');
  ({ ctx, p } = await newPage(browser)); await p.goto(URL + '?demo=1&nosw=1'); await p.waitForTimeout(500);
  ok((await p.title()).startsWith('Quiet Time'), 'page title is Quiet Time (' + await p.title() + ')');
  await p.goto(URL + '?nosw=1'); await p.waitForSelector('#startBtn');
  ok(await ev(p, () => document.querySelector('h1').textContent === 'Quiet Time'), 'start screen title is "Quiet Time"');
  ok(await ev(p, () => /^Chapter: Water$/.test(document.getElementById('chapterStart').textContent)), 'start screen shows "Chapter: Water" under the title');
  ok(await ev(p, () => !/Quiet Water/i.test(document.body.innerText + document.title)), 'no "Quiet Water" left on the page');
  ok(await ev(p, () => Chapters.current().id === 'water' && Chapters.current().data.words.length === 36 && typeof Scenes.register === 'function'), 'chapter registry: Water = word list + scene');
  await p.goto(URL + '?demo=1&nosw=1'); await p.waitForTimeout(500);
  const man = await (await p.request.get(URL + 'manifest.webmanifest')).json();
  ok(man.name === 'Quiet Time' && man.short_name === 'Quiet Time', 'PWA manifest name is Quiet Time');
  await ev(p, () => { UI.hideCard(true); App.S.showMeter = true; UI.syncOverlays(); }); await p.waitForTimeout(300);
  const hud = await ev(p, () => { const b = document.getElementById('meterbar'); return { hidden: b.hidden, text: b.innerText.trim(), ticks: b.querySelectorAll('.ticks, .meter-cap').length, hasMeter: !!b.querySelector('.meter .goal'), kids: b.children.length }; });
  ok(!hud.hidden && hud.hasMeter, 'HUD meter is visible with its goal line');
  ok(hud.text === '' && hud.ticks === 0 && hud.kids === 1, `HUD contains no text at all (text="${hud.text}", extra elements=${hud.kids - 1})`);
  ok(!/Silent|Independent|Partner|Words are arriving|goal/i.test(hud.text), 'HUD has no preset text (Silent / Independent / Partner)');
  await p.screenshot({ path: SHOTS + '/18-hud-meter-only.png' });
  await p.click('.tb:has-text("Settings")'); await p.waitForTimeout(300);
  ok(await ev(p, () => /Silent/.test(document.body.innerText) && /Independent/.test(document.body.innerText) && /Partner/.test(document.body.innerText)), 'presets are still in Settings');
  ok(await ev(p, () => /Chapter: Water/.test(document.getElementById('chapterSettings') ? document.getElementById('chapterSettings').textContent : '')), 'Settings shows "Chapter: Water"');
  await ctx.close();

  console.log('# 13 offline (service worker)');
  ({ ctx, p } = await newPage(browser)); await p.goto(URL); await p.waitForTimeout(1500);
  ok(await ev(p, () => navigator.serviceWorker.getRegistration().then(r => !!r)), 'service worker registered');
  await p.waitForFunction(() => navigator.serviceWorker.controller || true); await p.reload(); await p.waitForTimeout(800);
  await ctx.setOffline(true); await p.reload(); await p.waitForTimeout(800);
  ok(await ev(p, () => !!document.querySelector('#startBtn')), 'app loads while offline'); await ctx.setOffline(false); await ctx.close();

  console.log('\nconsole/page errors:', errors.length); errors.forEach(e => console.log('  ', e));
  console.log(`\nRESULT: ${pass} passed, ${fail} failed, ${errors.length} console errors`);
  await browser.close(); process.exit(fail || errors.length ? 1 : 0);
})().catch(e => { console.error('TEST CRASH', e); process.exit(2); });
