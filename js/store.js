/* Everything is saved in this browser only (localStorage). Nothing is ever sent anywhere. */
(function () {
  const K = { settings: 'qw:settings', data: 'qw:data', classes: 'qw:classes', coll: 'qw:collection' };
  const DEF_SETTINGS = {
    scene: 'river', deviceId: '', calibration: null,
    goalPreset: 'independent', goal: 30,
    paceKey: 'normal', paceMin: 5,
    loudMode: 'flee', showMeter: false, showCounter: false, counterMode: 'arrived',
    chances: { common: 70, uncommon: 24, rare: 6 },
    cardSecs: 15, speak: false, lang: 'en', showAll: false
  };
  const GOALS = { silent: 15, independent: 30, partner: 50 };
  const PACES = { relaxed: 8, normal: 5, lively: 2 };
  function read(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage full / blocked */ } }
  const clone = o => JSON.parse(JSON.stringify(o));

  const Store = {
    GOALS, PACES, DEF_SETTINGS,
    settings() { return Object.assign(clone(DEF_SETTINGS), read(K.settings, {})); },
    saveSettings(s) { write(K.settings, s); },
    /* ---- word list ---- */
    defaultData() { return clone(window.WATER_DEFAULT); },
    data() {
      const d = read(K.data, null);
      if (!d || !Array.isArray(d.words) || !Array.isArray(d.scenes)) return Store.defaultData();
      return d;
    },
    saveData(d) { write(K.data, d); },
    resetData() { try { localStorage.removeItem(K.data); } catch (e) {} },
    isCustom() { return !!read(K.data, null); },
    validate(d) {
      if (!d || typeof d !== 'object' || !Array.isArray(d.words)) return 'This file does not look like a word list (no "words").';
      const ids = new Set(); const scenes = (d.scenes || Store.defaultData().scenes).map(s => s.id);
      for (const w of d.words) {
        if (!w || !w.term || !w.def) return 'Every word needs a term and a definition.';
        if (!scenes.includes(w.scene)) return `Word "${w.term}" has an unknown scene "${w.scene}".`;
        if (!['common', 'uncommon', 'rare'].includes(w.rarity)) return `Word "${w.term}" needs rarity common, uncommon or rare.`;
        if (!w.id) w.id = Store.makeId(w.term, ids);
        if (ids.has(w.id)) return `Two words share the id "${w.id}".`;
        ids.add(w.id);
      }
      if (!Array.isArray(d.scenes)) d.scenes = Store.defaultData().scenes;
      return null;
    },
    makeId(term, taken) {
      let base = String(term).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'word', id = base, n = 2;
      while (taken && taken.has(id)) id = base + '-' + n++;
      return id;
    },
    /* ---- classes ---- */
    classes() {
      let c = read(K.classes, null);
      if (!c || !c.list || !c.list.length) c = { list: [{ id: 'c1', name: 'My class' }], current: 'c1' };
      if (!c.list.some(x => x.id === c.current)) c.current = c.list[0].id;
      return c;
    },
    saveClasses(c) { write(K.classes, c); },
    /* ---- collection: { classId: { wordId: {n, first} } } ---- */
    collection(classId) { const all = read(K.coll, {}); return all[classId] || {}; },
    markSeen(classId, wordId) {
      const all = read(K.coll, {}); const cc = all[classId] || (all[classId] = {});
      const e = cc[wordId] || (cc[wordId] = { n: 0, first: Date.now() }); e.n++; e.last = Date.now(); write(K.coll, all);
    },
    resetCollection(classId, sceneWordIds) {
      const all = read(K.coll, {});
      if (!sceneWordIds) delete all[classId];
      else if (all[classId]) for (const id of sceneWordIds) delete all[classId][id];
      write(K.coll, all);
    },
    deleteClassData(classId) { const all = read(K.coll, {}); delete all[classId]; write(K.coll, all); }
  };
  window.Store = Store;
})();
