import {ref, shallowRef, triggerRef} from 'vue';
import {amount, advance, buy, observe, preview, resume} from '../engine/game.ts';
import type {Preview} from '../engine/game.ts';
import {decode, defaults, encode, newGame} from './save.ts';

export function createController() {
  const developer = import.meta.env.DEV && new URLSearchParams(location.search).get('dev') === '1';
  const key = 'infinite-theorem:expression:' + (developer ? 'developer' : 'player');
  const state = shallowRef(newGame());
  const settings = ref({...defaults});
  const started = ref(false);
  const ready = ref(false);
  const recovery = ref(false);
  const ownsSave = ref(false);
  const status = ref('');
  const speed = ref(1);
  const offline = ref<{elapsed: number; credited: number; gain: bigint; discoveries: number}>();
  let lastSaved = 0;
  let displayedEvents = 0;
  let activeMs = 0;
  let offlineMs = 0;
  let lastInteraction = -Infinity;
  let buyOne = 0;
  let buyMax = 0;
  const statistics = () => ({activeMs, offlineMs, buyOne, buyMax});

  function save(backup = true) {
    if (!ownsSave.value || recovery.value) return;
    try {
      const previous = localStorage.getItem(key);
      if (previous && backup) localStorage.setItem(key + ':backup', previous);
      localStorage.setItem(key, encode(state.value, settings.value, started.value, developer, statistics()));
      lastSaved = Date.now();
      status.value = 'Saved';
    } catch {
      status.value = 'Save failed. Export a copy from Settings.';
    }
  }
  function tick(offlineReport = false) {
    if (!ownsSave.value || !started.value || recovery.value) return;
    const now = Date.now();
    const s = state.value;
    const elapsed = Math.max(0, now - (s.wallCursor ?? now));
    const previous = s.balance;
    const discoveries = s.discovered.size;
    const credited = resume(s, now);
    if (developer && speed.value > 1 && !offlineReport && credited < 2000) advance(s, credited * (speed.value - 1));
    if (elapsed >= 5000) {
      offlineMs += credited;
      offline.value = {elapsed, credited, gain: s.balance - previous, discoveries: s.discovered.size - discoveries};
    } else if (!document.hidden && now-lastInteraction <= 30_000) activeMs += credited;
    if (s.events.length !== displayedEvents || now - lastSaved >= 20_000) {
      displayedEvents = s.events.length;
      save();
    }
    triggerRef(state);
  }
  function load(text: string) {
    const result = decode(text, developer);
    state.value = result.state;
    settings.value = result.settings;
    started.value = result.started;
    displayedEvents = result.state.events.length;
    ({activeMs, offlineMs, buyOne, buyMax} = result.statistics);
    recovery.value = false;
  }
  function restoreBackup() {
    try {
      const backup = localStorage.getItem(key + ':backup');
      if (!backup) throw new Error('No backup is available.');
      load(backup);
      tick(true);
      save(false);
    } catch (error) {status.value = String(error);}
  }
  function initialize() {
    if (!navigator.locks) {
      status.value = 'Open the game on localhost or HTTPS in a browser with Web Locks support.';
      ready.value = true;
      return;
    }
    void navigator.locks.request(key, {ifAvailable: true}, async lock => {
      ready.value = true;
      if (!lock) {status.value = 'This save is open in another tab. Close that tab and reload.'; return;}
      ownsSave.value = true;
      try {
        const raw = localStorage.getItem(key);
        if (raw) load(raw);
      } catch {
        recovery.value = true;
        status.value = 'This save could not be read. Restore a backup, import a save, or reset.';
      }
      lastSaved = Date.now();
      tick(true);
      if (started.value && !recovery.value) save();
      const timer = setInterval(() => {if (!document.hidden) tick();}, 200);
      const visibility = () => {tick(!document.hidden); if (document.hidden) save();};
      const pagehide = () => {tick(); save();};
      document.addEventListener('visibilitychange', visibility);
      window.addEventListener('pagehide', pagehide);
      await new Promise<void>(resolve => window.addEventListener('unload', () => resolve(), {once:true}));
      clearInterval(timer);
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('pagehide', pagehide);
    }).catch(() => {ready.value = true; status.value = 'This browser could not open the save lock.';});
  }
  function act(action: () => boolean) {
    if (!ownsSave.value || !started.value || recovery.value) return;
    tick();
    lastInteraction = Date.now();
    if (action()) {
      displayedEvents = state.value.events.length;
      triggerRef(state);
      save();
    }
  }
  function reset() {
    if (!ownsSave.value) return;
    try {
      localStorage.removeItem(key + ':backup');
      localStorage.removeItem(key);
    } catch {status.value = 'The save could not be removed.'; return;}
    state.value = newGame();
    settings.value = {...defaults};
    started.value = false;
    recovery.value = false;
    offline.value = undefined;
    speed.value = 1;
    activeMs = offlineMs = buyOne = buyMax = 0;
    status.value = '';
  }
  function begin() {
    if (!ownsSave.value || recovery.value) return;
    state.value.wallCursor = Date.now();
    started.value = true;
    save();
  }
  function importSave(raw: string) {
    const result = decode(raw, developer);
    if (!ownsSave.value || !window.confirm('Replace your current progress with this save?')) return;
    const previous = localStorage.getItem(key);
    if (previous && !recovery.value) localStorage.setItem(key + ':backup', previous);
    state.value = result.state;
    settings.value = result.settings;
    started.value = result.started;
    recovery.value = false;
    ({activeMs, offlineMs, buyOne, buyMax} = result.statistics);
    offline.value = undefined;
    // Imported saves resume from the import time, so older exports cannot replay offline credit.
    state.value.wallCursor = Date.now();
    save(false);
  }
  initialize();
  return {state, settings, ready, recovery, ownsSave, started, status, offline, developer, speed,
    save, begin, reset, restoreBackup, importSave,
    exportSave: () => encode(state.value, settings.value, started.value, developer, statistics()),
    observe: () => act(() => observe(state.value)),
    purchase: (id: Preview['id'], mode: Preview['mode']) => act(() => {
      if (!buy(state.value, preview(state.value,id,mode))) return false;
      if (mode === 'max') buyMax++;
      else buyOne++;
      return true;
    }),
    ...(import.meta.env.DEV ? { grant: () => {if (developer) act(() => {state.value.balance += amount(1000); state.value.run += amount(1000); state.value.lifetime += amount(1000); state.value.revision++; return true;});},
    loadCheckpoint: (raw: string) => {
      if (!developer || !ownsSave.value) return;
      load(raw);
      state.value.wallCursor = Date.now();
      offline.value = undefined;
      save();
    },
    advanceTest: (ms: number) => {if (developer) act(() => {advance(state.value, ms); return true;});}, } : {}),
  };
}
