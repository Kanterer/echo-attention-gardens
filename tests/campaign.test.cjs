const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { LEVELS } = require('../game/levels.js');
const { GameEngine } = require('../game/engine.js');
const { solveLevel, withOptionalMemories } = require('./route.cjs');
const report = [];

for (const level of LEVELS) {
  test(`Кампания: ${level.name} — действительное прохождение маршрута`, () => {
    const route = withOptionalMemories(level);
    const { game, trace, events } = solveLevel(route);
    assert.equal(game.state.mode, 'won');
    assert.equal(game.state.deaths, 0);
    assert.equal(game.state.portalReady, true);
    for (const id of new Set(route.route)) {
      assert.ok(id === level.route[0] || trace.some((s) => s.support === id), `Visited ${id}`);
    }
    assert.ok(game.state.keys >= (level.portal.requiredKeys || 0));
    assert.equal(game.state.memories, level.items.filter((item) => item.type === 'memory').length, 'All optional memories reachable');
    for (const id of level.portal.requiredRelays || []) assert.ok(game.state.relays.includes(id), `Activated ${id}`);
    if (Object.values(route.routeActions || {}).some((a) => a.glide || a.wind)) assert.ok(trace.some((s) => s.gliding), 'Route really deploys sail');
    if ((level.windZones || []).some((w) => w.lift > 0)) assert.ok(trace.some((s) => s.windIds.length), 'Route really uses wind');
    for (const q of level.quests || []) assert.equal(game.state.quests[q.id], 'done', `Completed optional quest ${q.id}`);
    for (const [index, action] of Object.entries(route.routeActions || {})) {
      for (const id of action.collect || []) assert.ok(game.state.collected.includes(id), `Collected ${id} at route action ${index}`);
    }
    const restored = new GameEngine(level);
    assert.equal(restored.restoreSnapshot(JSON.parse(JSON.stringify(game.getSnapshot()))), true);
    assert.deepEqual(restored.state.completedQuests, game.state.completedQuests, 'Completed quests survive loading');
    assert.equal(restored.state.keys, game.state.keys);
    assert.equal(restored.state.memories, game.state.memories);
    assert.equal(restored.state.player.grounded, true, 'Checkpoint restore lands on safe ground');
    for (const npc of level.npcs || []) assert.ok(events.some((e) => e.type === 'npc' && e.id === npc.id), `Talked to ${npc.id}`);
    report.push({ id: level.id, name: level.name, chapter: level.chapter, frames: game.state.frame,
      deaths: game.state.deaths, keys: game.state.keys, memories: game.state.memories,
      relays: game.state.relays.length, quests: game.state.completedQuests.length,
      glideFrames: trace.filter((s) => s.gliding).length, windFrames: trace.filter((s) => s.windIds.length).length,
      npcsSpoken: [...new Set(events.filter((e) => e.type === 'npc').map((e) => e.id))].length,
      freezes: events.filter((e) => e.type === 'freeze').length,
      checkpoints: events.filter((e) => e.type === 'checkpoint').length,
      routeSteps: route.route.length, platforms: game.level.platforms.length });
  });
}

test.after(() => {
  const out = path.resolve(__dirname, '../tmp/qa-v3');
  fs.mkdirSync(out, { recursive: true });
  const totalFrames = report.reduce((sum, r) => sum + r.frames, 0);
  fs.writeFileSync(path.join(out, 'campaign.json'), JSON.stringify({
    version: '3.0.0', completed: report.length, expected: LEVELS.length, allPassed: report.length === LEVELS.length,
    totalFrames, simulatedMinutes: totalFrames / 60 / 60,
    limitation: 'Это длительность воспроизводимого маршрута со всеми дополнительными воспоминаниями и квестами, не замер первого прохождения человеком и не проверка FPS.',
    levels: report
  }, null, 2));
});
