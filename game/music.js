/* Original procedural score for «Эхо Внимания: Сады памяти». No audio files or network. */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.AttentionMusic = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const SCORE = Object.freeze({
    title: 'Письма в тёплом ветре',
    author: 'Оригинальная процедурная музыка проекта',
    tempo: 64,
    defaultVolume: 0.22,
    maxMusicVoices: 24,
    maxEffectVoices: 8,
    chapters: Object.freeze([
      { name: 'Почтовый сад', root: 50, melody: [0, 7, 4, 9, 7, 4, 2, 4], chords: [[0, 4, 7], [5, 9, 12], [2, 5, 9], [0, 4, 7]] },
      { name: 'Тихие дворы', root: 53, melody: [0, 4, 7, 11, 9, 7, 4, 2], chords: [[0, 4, 7], [2, 5, 9], [5, 9, 12], [0, 4, 7]] },
      { name: 'Мастерская ветра', root: 48, melody: [7, 9, 7, 4, 2, 4, 7, 12], chords: [[0, 4, 7], [7, 11, 14], [5, 9, 12], [0, 4, 7]] },
      { name: 'Листья времени', root: 55, melody: [0, 2, 7, 4, 9, 7, 4, 2], chords: [[0, 4, 7], [5, 9, 12], [0, 4, 7], [7, 11, 14]] },
      { name: 'Ночные фонари', root: 50, melody: [0, 7, 3, 10, 7, 5, 3, 2], chords: [[0, 3, 7], [5, 8, 12], [3, 7, 10], [0, 3, 7]] },
      { name: 'Дорога к рассвету', root: 53, melody: [0, 4, 7, 12, 9, 7, 4, 0], chords: [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]] }
    ])
  });
  const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
  const finite = (n, fallback) => Number.isFinite(Number(n)) ? Number(n) : fallback;
  const hz = midi => 440 * Math.pow(2, (midi - 69) / 12);

  function createMusic(options) {
    options = options || {};
    const host = typeof globalThis !== 'undefined' ? globalThis : {};
    const AudioCtor = options.AudioContext || host.AudioContext || host.webkitAudioContext;
    const contextFactory = options.contextFactory || (AudioCtor ? () => new AudioCtor() : null);
    const every = options.setInterval || host.setInterval?.bind(host);
    const cancelEvery = options.clearInterval || host.clearInterval?.bind(host);
    let context = null, master = null, musicBus = null, effectsBus = null, filter = null;
    let scheduler = null, unlocked = false, disposed = false, failed = false, unlockPromise = null;
    let enabled = options.enabled !== false, effectsEnabled = options.effectsEnabled !== false;
    let volume = clamp(finite(options.volume, SCORE.defaultVolume), 0, 1);
    let chapter = clamp(Math.floor(finite(options.chapter, 0)), 0, 5);
    let ducked = false, suspended = false, beat = 0, nextBeat = 0;
    const voices = new Set();
    const beatLength = 60 / SCORE.tempo;
    const lookAhead = 0.35;

    function ramp(param, target, time, duration) {
      if (!param) return;
      try {
        param.cancelScheduledValues(time);
        param.setValueAtTime(Math.max(0, finite(param.value, target)), time);
        param.linearRampToValueAtTime(target, time + duration);
      } catch (_) { param.value = target; }
    }
    function applyVolume() {
      if (!context) return;
      ramp(master?.gain, volume, context.currentTime, 0.18);
      ramp(musicBus?.gain, enabled ? (ducked ? 0.24 : 0.7) : 0, context.currentTime, 0.24);
      ramp(effectsBus?.gain, effectsEnabled ? 0.7 : 0, context.currentTime, 0.08);
    }
    function releaseVoice(voice, stop) {
      if (!voices.has(voice)) return;
      voices.delete(voice);
      voice.osc.onended = null;
      if (stop) try { voice.osc.stop(); } catch (_) { /* Already stopped. */ }
      try { voice.osc.disconnect(); } catch (_) { /* Best effort audio cleanup. */ }
      try { voice.gain.disconnect(); } catch (_) { /* Best effort audio cleanup. */ }
    }
    function clearVoices(kind) {
      for (const voice of Array.from(voices)) if (!kind || voice.kind === kind) releaseVoice(voice, true);
    }
    function reap() {
      if (!context) return;
      for (const voice of Array.from(voices)) if (voice.end <= context.currentTime) releaseVoice(voice, true);
    }
    function note(midi, start, duration, level, kind, timbre) {
      if (!context || disposed || !unlocked || suspended) return;
      const peers = Array.from(voices).filter(v => v.kind === kind);
      const limit = kind === 'music' ? SCORE.maxMusicVoices : SCORE.maxEffectVoices;
      if (peers.length >= limit) releaseVoice(peers[0], true);
      let osc, gain;
      try {
        osc = context.createOscillator(); gain = context.createGain();
        osc.type = timbre || 'sine'; osc.frequency.setValueAtTime(hz(midi), start);
        const attack = kind === 'music' && timbre === 'sine' ? Math.min(0.7, duration * 0.3) : 0.04;
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(level, start + attack);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        osc.connect(gain); gain.connect(kind === 'music' ? musicBus : effectsBus);
        const voice = { osc, gain, kind, end: start + duration + 0.03 };
        voices.add(voice);
        osc.onended = () => releaseVoice(voice, false);
        osc.start(start); osc.stop(voice.end);
      } catch (_) {
        try { osc?.disconnect(); } catch (_) { /* Audio API may be absent. */ }
        try { gain?.disconnect(); } catch (_) { /* Audio API may be absent. */ }
      }
    }
    function scheduleBeat(index, at) {
      const score = SCORE.chapters[chapter];
      const chord = score.chords[Math.floor(index / 8) % score.chords.length];
      if (index % 8 === 0) {
        for (const interval of chord) note(score.root + interval, at, beatLength * 7.4, 0.045, 'music', 'sine');
      }
      if (index % 2 === 0) {
        const melody = score.melody[Math.floor(index / 2) % score.melody.length];
        note(score.root + 12 + melody, at, beatLength * 2.8, 0.07, 'music', 'triangle');
      }
      if (index % 4 === 3) note(score.root + 24 + chord[Math.floor(index / 4) % chord.length], at, beatLength * 1.9, 0.027, 'music', 'sine');
    }
    function canPlay() { return !!context && unlocked && enabled && volume > 0 && !suspended && !disposed; }
    function tick() {
      reap();
      if (!canPlay()) return;
      const now = context.currentTime;
      // Do not catch up an entire score after background throttling.
      if (nextBeat < now - beatLength) nextBeat = now + 0.04;
      let scheduled = 0;
      while (nextBeat < now + lookAhead && scheduled < 2) {
        scheduleBeat(beat, nextBeat); nextBeat += beatLength; beat = (beat + 1) % 32; scheduled++;
      }
    }
    function stopScheduler() {
      if (scheduler !== null) { cancelEvery?.(scheduler); scheduler = null; }
    }
    function sync() {
      applyVolume();
      if (!canPlay()) { stopScheduler(); clearVoices('music'); return; }
      if (scheduler === null && every) {
        nextBeat = context.currentTime + 0.05;
        tick(); scheduler = every(tick, 100);
      }
    }
    async function unlock() {
      if (disposed || failed || !contextFactory) return false;
      if (unlockPromise) return unlockPromise;
      unlockPromise = (async () => {
        try {
          if (!context) {
            context = contextFactory();
            master = context.createGain(); musicBus = context.createGain(); effectsBus = context.createGain();
            // A soft low-pass keeps the synthesised score gentle on small speakers.
            if (context.createBiquadFilter) {
              filter = context.createBiquadFilter(); filter.type = 'lowpass';
              filter.frequency.value = 2300; filter.Q.value = 0.3;
              musicBus.connect(filter); filter.connect(master);
            } else musicBus.connect(master);
            effectsBus.connect(master); master.connect(context.destination);
            master.gain.value = volume; musicBus.gain.value = 0.7; effectsBus.gain.value = 0.7;
          }
          if (context.state === 'suspended' && context.resume) await context.resume();
          if (disposed || context.state === 'closed') return false;
          unlocked = true; sync(); return true;
        } catch (_) {
          failed = true; unlocked = false; stopScheduler(); clearVoices(); return false;
        }
      })();
      // Await outside the initializer, so a synchronously running context cannot
      // clear the lock before the assignment above stores its resolved promise.
      const pending = unlockPromise;
      try { return await pending; }
      finally { if (unlockPromise === pending) unlockPromise = null; }
    }
    function setEnabled(value) { enabled = !!value; if (!disposed) sync(); }
    function setEffectsEnabled(value) { effectsEnabled = !!value; if (!effectsEnabled) clearVoices('effect'); applyVolume(); }
    function setVolume(value) { volume = clamp(finite(value, volume), 0, 1); if (!disposed) sync(); }
    function setChapter(value) {
      const next = clamp(Math.floor(finite(value, chapter)), 0, 5);
      if (next === chapter) return;
      chapter = next; beat = 0; stopScheduler(); clearVoices('music'); if (!disposed) sync();
    }
    function setDucked(value) { ducked = !!value; applyVolume(); }
    function setSuspended(value) {
      suspended = !!value;
      if (suspended) clearVoices();
      if (!disposed) sync();
    }
    function effect(kind) {
      if (!context || !unlocked || !effectsEnabled || suspended || disposed || volume <= 0) return false;
      const motifs = {
        collect: [74, 81], key: [74, 81], memory: [72, 76, 79],
        checkpoint: [62, 69, 74], relay: [65, 72], freeze: [76, 79],
        quest: [65, 69, 72, 77], 'quest-complete': [65, 69, 72, 77],
        win: [62, 66, 69, 74], jump: [74], click: [69], fall: [57, 53]
      };
      const motif = motifs[kind] || motifs.click;
      const now = context.currentTime + 0.01;
      motif.forEach((midi, i) => note(midi, now + i * 0.11, 0.55, kind === 'jump' ? 0.025 : 0.08, 'effect', 'sine'));
      return true;
    }
    function getState() {
      reap();
      return { available: !!contextFactory && !failed, unlocked, enabled, effectsEnabled, volume, chapter, ducked, suspended, disposed,
        playing: canPlay() && scheduler !== null, schedulerCount: scheduler === null ? 0 : 1,
        voices: voices.size, musicVoices: Array.from(voices).filter(v => v.kind === 'music').length,
        effectVoices: Array.from(voices).filter(v => v.kind === 'effect').length,
        title: SCORE.title, chapterTitle: SCORE.chapters[chapter].name };
    }
    function dispose() {
      if (disposed) return;
      disposed = true; unlocked = false; stopScheduler(); clearVoices();
      for (const node of [filter, musicBus, effectsBus, master]) try { node?.disconnect(); } catch (_) { /* Safe teardown. */ }
      try { const closing = context?.close?.(); closing?.catch?.(() => {}); } catch (_) { /* Already closed. */ }
    }
    return { unlock, setEnabled, setEffectsEnabled, setVolume, setChapter, setDucked, setSuspended, effect, dispose, getState };
  }
  return { createMusic, SCORE };
});
