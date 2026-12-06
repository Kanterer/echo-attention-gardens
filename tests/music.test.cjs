'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {createMusic, SCORE} = require('../game/music.js');

function audioRig(initialState = 'suspended') {
  const timers = new Map(), nodes = [], contexts = [];
  let nextTimer = 1;
  class Param {
    constructor(value = 0) { this.value = value; this.events = []; }
    setValueAtTime(value, time) { this.value = value; this.events.push(['set', value, time]); }
    linearRampToValueAtTime(value, time) { this.value = value; this.events.push(['linear', value, time]); }
    exponentialRampToValueAtTime(value, time) { this.value = value; this.events.push(['exponential', value, time]); }
    cancelScheduledValues(time) { this.events.push(['cancel', time]); }
  }
  class Node {
    constructor(kind) { this.kind = kind; this.gain = new Param(1); this.frequency = new Param(); this.Q = new Param(); this.disconnected = false; nodes.push(this); }
    connect(node) { this.target = node; }
    disconnect() { this.disconnected = true; }
    start(at) { this.started = at; }
    stop(at) { this.stopped = at === undefined ? 0 : at; }
  }
  const contextFactory = () => {
    const ctx = { currentTime: 0, state: initialState, destination: {}, resumes: 0,
      createGain: () => new Node('gain'), createOscillator: () => new Node('osc'), createBiquadFilter: () => new Node('filter'),
      async resume() { this.state = 'running'; this.resumes++; },
      async close() { this.state = 'closed'; }
    }; contexts.push(ctx); return ctx;
  };
  const music = createMusic({contextFactory, setInterval: fn => { const id = nextTimer++; timers.set(id, fn); return id; }, clearInterval: id => timers.delete(id)});
  function advance(seconds) { contexts[0].currentTime += seconds; for (const fn of timers.values()) fn(); }
  return {music, contexts, nodes, timers, advance};
}

test('music remains silent and creates no AudioContext before an explicit unlock', async () => {
  const rig = audioRig();
  rig.music.setChapter(3); rig.music.setVolume(0.4); rig.music.setDucked(true);
  assert.equal(rig.contexts.length, 0); assert.equal(rig.timers.size, 0);
  assert.equal(rig.music.effect('checkpoint'), false);
  assert.equal(await rig.music.unlock(), true);
  assert.equal(rig.contexts.length, 1); assert.equal(rig.contexts[0].resumes, 1);
  assert.equal(rig.music.getState().playing, true); assert.equal(rig.timers.size, 1);
  rig.music.dispose();
});

test('unlock is idempotent and chapter changes never accumulate scheduling loops or voices', async () => {
  const rig = audioRig();
  await Promise.all([rig.music.unlock(), rig.music.unlock(), rig.music.unlock()]);
  for (let i = 0; i < 80; i++) { rig.music.setChapter(i % 6); await rig.music.unlock(); assert.equal(rig.timers.size, 1); }
  assert.equal(rig.contexts.length, 1);
  assert.ok(rig.music.getState().musicVoices <= SCORE.maxMusicVoices);
  const old = rig.nodes.filter(n => n.kind === 'osc');
  rig.music.dispose();
  assert.equal(rig.timers.size, 0); assert.equal(rig.music.getState().voices, 0);
  assert.ok(old.every(n => n.disconnected)); assert.equal(rig.contexts[0].state, 'closed');
});

test('music mute cleans up score while effects have an independent switch', async () => {
  const rig = audioRig(); await rig.music.unlock();
  rig.music.setEnabled(false);
  assert.equal(rig.music.getState().musicVoices, 0); assert.equal(rig.timers.size, 0);
  assert.equal(rig.music.effect('quest-complete'), true); assert.ok(rig.music.getState().effectVoices > 0);
  rig.music.setEffectsEnabled(false);
  assert.equal(rig.music.effect('checkpoint'), false); assert.equal(rig.music.getState().voices, 0);
  rig.music.setEnabled(true); assert.equal(rig.timers.size, 1);
  rig.music.dispose();
});

test('a context that initially runs can be unlocked again after the browser suspends it', async () => {
  const rig = audioRig('running');
  assert.equal(await rig.music.unlock(), true); assert.equal(rig.contexts[0].resumes, 0);
  rig.contexts[0].state = 'suspended';
  assert.equal(await rig.music.unlock(), true);
  assert.equal(rig.contexts[0].resumes, 1); assert.equal(rig.contexts[0].state, 'running');
  assert.equal(rig.timers.size, 1); rig.music.dispose();
});

test('suspending or zero volume stops scheduling and releases voices', async () => {
  const rig = audioRig(); await rig.music.unlock();
  rig.music.effect('collect'); rig.music.setSuspended(true);
  assert.equal(rig.timers.size, 0); assert.equal(rig.music.getState().voices, 0);
  assert.equal(rig.music.effect('collect'), false);
  rig.music.setSuspended(false); assert.equal(rig.timers.size, 1);
  rig.music.setVolume(0); assert.equal(rig.timers.size, 0); assert.equal(rig.music.getState().playing, false);
  rig.music.setVolume(0.22); assert.equal(rig.timers.size, 1);
  rig.music.dispose();
});

test('a long throttled interval catches up with bounded work and no burst of missed notes', async () => {
  const rig = audioRig(); await rig.music.unlock();
  const before = rig.nodes.filter(n => n.kind === 'osc').length;
  rig.advance(3600);
  const after = rig.nodes.filter(n => n.kind === 'osc').length;
  assert.ok(after - before <= 4, 'does not schedule an hour of missed music');
  for (let i = 0; i < 300; i++) rig.advance(0.5);
  assert.ok(rig.music.getState().musicVoices <= SCORE.maxMusicVoices);
  for (let i = 0; i < 100; i++) rig.music.effect('quest');
  assert.ok(rig.music.getState().effectVoices <= SCORE.maxEffectVoices);
  rig.music.dispose();
});

test('score contains six distinct original arrangements and safe validated volume/chapter controls', async () => {
  assert.equal(SCORE.chapters.length, 6); assert.equal(new Set(SCORE.chapters.map(c => c.melody.join(','))).size, 6);
  const rig = audioRig(); assert.equal(rig.music.getState().volume, 0.22);
  rig.music.setChapter(999); assert.equal(rig.music.getState().chapter, 5);
  rig.music.setChapter(NaN); assert.equal(rig.music.getState().chapter, 5);
  rig.music.setVolume(5); assert.equal(rig.music.getState().volume, 1);
  rig.music.setVolume(-1); assert.equal(rig.music.getState().volume, 0);
  rig.music.setVolume(NaN); assert.equal(rig.music.getState().volume, 0);
  await rig.music.unlock(); rig.music.setVolume(0.22); rig.music.setDucked(true);
  assert.equal(rig.music.getState().ducked, true);
  rig.music.dispose();
});

test('missing or blocked audio API fails gracefully and disposal prevents restarting', async () => {
  const absent = createMusic(); assert.equal(await absent.unlock(), false); assert.equal(absent.effect('win'), false); absent.dispose();
  const blocked = createMusic({contextFactory() { throw new Error('Audio unavailable'); }});
  assert.equal(await blocked.unlock(), false); assert.equal(blocked.getState().available, false); blocked.dispose();
  const rig = audioRig(); await rig.music.unlock(); rig.music.dispose(); rig.music.dispose();
  rig.music.setEnabled(true); rig.music.setSuspended(false);
  assert.equal(await rig.music.unlock(), false); assert.equal(rig.timers.size, 0); assert.equal(rig.music.effect('win'), false);
});
