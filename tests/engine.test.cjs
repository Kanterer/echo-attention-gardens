const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine, CONFIG, attentionWeight, platformState, screenToWorld, center } = require('../game/engine.js');

const player = { x: -16, y: -16, w: 32, h: 32 };
const at = (x, y, layer = 'matter') => ({ id: 'key', x: x - 20, y: y - 7, w: 40, h: 14, layer, permanent: false });
function fixture(extra = {}) {
  return { id: 'unit', name: 'Проверка', width: 1280, height: 720,
    start: { x: 64, y: 528 }, startLens: 'matter', abilities: { lens: true, freeze: true },
    portal: { x: 1140, y: 468, w: 58, h: 92 },
    platforms: [
      { id: 'start', x: 0, y: 560, w: 500, h: 34, permanent: true, layer: 'both' },
      { id: 'p1', x: 550, y: 500, w: 100, h: 14, permanent: false, layer: 'matter' },
      { id: 'p2', x: 675, y: 450, w: 100, h: 14, permanent: false, layer: 'memory' },
      { id: 'finish', x: 800, y: 560, w: 480, h: 34, permanent: true, layer: 'both' }
    ], items: [], relays: [], checkpoints: [], hazards: [], ...extra };
}
function onPlatform(game, id = 'p1') {
  const p = game.level.platforms.find((p) => p.id === id);
  Object.assign(game.state.player, { x: p.x + p.w / 2 - 16, y: p.y - 32, vx: 0, vy: 0, grounded: true, standingOn: p.id, coyote: 6, jumpBuffer: 0 });
  game.setAim(center(p)); return p;
}
function walk(game, x) {
  let n = 0;
  while (Math.abs(game.state.player.x - x) > 2) {
    game.step({ right: game.state.player.x < x, left: game.state.player.x > x });
    assert.equal(game.state.mode, 'play'); if (++n > 1000) throw new Error('walk timeout');
  }
}

test('Attention: границы149/150/300, строгий порог и нулевой вес вне дальности', () => {
  assert.ok(platformState(at(149, 0), player, { x: 200, y: 0 }, 'matter').solid);
  assert.equal(attentionWeight(player, at(150, 0), { x: 200, y: 0 }), 0.5);
  assert.equal(platformState(at(150, 0), player, { x: 200, y: 0 }, 'matter').solid, false);
  assert.equal(attentionWeight(player, at(300, 0), { x: 200, y: 0 }), 0);
  assert.equal(attentionWeight(player, at(301, 0), { x: 200, y: 0 }), 0);
});
test('Attention: косинус угла, противоположный взгляд, нулевой Query', () => {
  assert.ok(Math.abs(attentionWeight(player, at(100, 0), { x: 1, y: 1 }) - 2 / 3 / Math.sqrt(2)) < 1e-10);
  assert.equal(attentionWeight(player, at(100, 0), { x: -1, y: 0 }), 0);
  assert.equal(attentionWeight(player, at(100, 0), { x: 0, y: 0 }), 0);
});
test('Линзы разделяют слои; постоянный остров остается твердым', () => {
  assert.equal(platformState(at(100, 0, 'memory'), player, { x: 200, y: 0 }, 'matter').solid, false);
  assert.equal(platformState(at(100, 0, 'memory'), player, { x: 200, y: 0 }, 'memory').solid, true);
  assert.equal(platformState({ ...at(1000, 0), permanent: true }, player, { x: -1, y: 0 }, 'memory').solid, true);
});
test('Масштаб Canvas и камера преобразуют координаты указателя', () => {
  assert.deepEqual(screenToWorld(330, 200, { left: 10, top: 20, width: 640, height: 360 }, 420), { x: 1060, y: 360 });
});
test('Скорость4, импульс−12, gravity0.6 и вершина114px сохранены', () => {
  const game = new GameEngine(fixture()); game.step({ right: true }); assert.equal(game.state.player.x, 68);
  const startY = game.state.player.y; game.step({ jumpPressed: true });
  assert.ok(Math.abs(game.state.player.vy + 11.4) < 1e-10);
  let peak = game.state.player.y;
  for (let i = 0; i < 40; i++) { game.step(); peak = Math.min(peak, game.state.player.y); }
  assert.ok(Math.abs(startY - peak - 114) < 1e-8); assert.equal(game.state.player.grounded, true);
});
test('Потеря внимания удаляет опору и coyote немедленно', () => {
  const game = new GameEngine(fixture()); onPlatform(game); const y = game.state.player.y;
  game.setAim({ x: game.state.player.x, y: -100 });
  assert.equal(game.state.player.grounded, false); assert.equal(game.state.player.coyote, 0);
  game.step({ jumpPressed: true }); assert.ok(game.state.player.y > y); assert.ok(game.state.player.vy > 0);
});
test('Смена линзы без стабилизации не дает прыжка с исчезнувшей опоры', () => {
  const game = new GameEngine(fixture()); onPlatform(game);
  game.step({ lens: 'memory', jumpPressed: true });
  assert.equal(game.state.player.grounded, false); assert.ok(game.state.player.vy > 0);
});
test('Тонкая платформа принимает быстрое приземление сверху', () => {
  const game = new GameEngine(fixture()), platform = onPlatform(game);
  Object.assign(game.state.player, { y: platform.y - 32 - 5, vy: 18, grounded: false, standingOn: null, coyote: 0 });
  game.step(); assert.equal(game.state.player.y, platform.y - 32); assert.equal(game.state.player.standingOn, platform.id);
});
test('Появление платформы снизу не телепортирует персонажа наверх', () => {
  const game = new GameEngine(fixture()), platform = onPlatform(game);
  Object.assign(game.state.player, { y: platform.y + 3, vy: -8, grounded: false, standingOn: null, coyote: 0 });
  game.step(); assert.equal(game.state.player.grounded, false); assert.ok(game.state.player.y > platform.y - 32);
});
test('Открытие способностей зависит от главы', () => {
  const game = new GameEngine(fixture({ abilities: { lens: false, freeze: false } }));
  assert.equal(game.setLens('memory'), false); assert.equal(game.state.lens, 'matter'); onPlatform(game);
  assert.deepEqual(game.step({ freezePressed: true }).events, []); assert.equal(game.state.freezeId, null);
});
test('Q сохраняет опору при смене линзы и позволяет реальный прыжок', () => {
  const game = new GameEngine(fixture()); const p = onPlatform(game);
  const r = game.step({ freezePressed: true, lens: 'memory', jumpPressed: true, aim: center(p) });
  assert.ok(r.events.some((e) => e.type === 'freeze')); assert.ok(game.state.player.vy < 0);
  assert.equal(game.platformStates.get('p1').frozen, true); assert.equal(game.platformStates.get('p1').solid, true);
});
test('Стабилизация истекает ровно через240 шагов и убирает неверную линзу', () => {
  const game = new GameEngine(fixture()); onPlatform(game); game.step({ freezePressed: true, lens: 'memory' });
  for (let i = 0; i < 239; i++) game.step();
  assert.equal(game.state.freezeFrames, 1); assert.equal(game.state.player.grounded, true);
  game.step(); assert.equal(game.state.freezeFrames, 0); assert.equal(game.platformStates.get('p1').solid, false);
  assert.equal(game.state.player.grounded, false); assert.equal(game.state.player.coyote, 0);
});
test('Q cooldown480 не сокращается паузой, повтор невозможен до границы', () => {
  const game = new GameEngine(fixture()); Object.assign(game.state.player, { x: 450 }); game.setAim(center(game.level.platforms[1]));
  game.step({ freezePressed: true }); assert.equal(game.state.freezeCooldown, 480);
  game.setPaused(true); const before = JSON.stringify(game.state); for (let i = 0; i < 300; i++) game.step({ freezePressed: true });
  assert.equal(JSON.stringify(game.state), before); game.setPaused(false);
  for (let i = 0; i < 479; i++) game.step({ freezePressed: true });
  assert.equal(game.state.freezeCooldown, 1); assert.equal(game.state.freezeId, null);
  assert.ok(game.step({ freezePressed: true }).events.some((e) => e.type === 'freeze'));
});
test('Реле требует близость, направление и правильную линзу', () => {
  const game = new GameEngine(fixture({ relays: [{ id: 'r', x: 150, y: 504, w: 28, h: 56, layer: 'memory' }] }));
  game.step({ interactPressed: true, aim: { x: 164, y: 532 } }); assert.equal(game.state.relays.length, 0);
  game.setLens('memory'); game.step({ interactPressed: true, aim: { x: -100, y: 532 } }); assert.equal(game.state.relays.length, 0);
  Object.assign(game.state.player, { x: 0 }); game.step({ interactPressed: true, aim: { x: 164, y: 532 } }); assert.equal(game.state.relays.length, 0);
  Object.assign(game.state.player, { x: 64 }); const r = game.step({ interactPressed: true, aim: { x: 164, y: 532 } });
  assert.equal(r.events[0].type, 'relay'); assert.deepEqual(game.state.relays, ['r']);
  assert.equal(game.step({ interactPressed: true }).events.length, 0);
});
test('Реле действительно открывает мост и блокировку портала', () => {
  const level = fixture({ relays: [{ id: 'r', x: 120, y: 504, w: 28, h: 56, layer: 'matter' }] });
  level.platforms[1].requiredRelay = 'r'; level.portal.requiredRelays = ['r'];
  const game = new GameEngine(level); game.setAim(center(game.level.platforms[1]));
  assert.equal(game.platformStates.get('p1').relayLocked, true); assert.equal(game.state.portalReady, false);
  game.step({ interactPressed: true, aim: { x: 134, y: 532 } });
  assert.equal(game.platformStates.get('p1').relayLocked, false); assert.equal(game.state.portalReady, true);
});
test('Ключ собирается один раз, память отдельно, портал требует ключ', () => {
  const level = fixture({ items: [
    { id: 'k', type: 'key', x: 180, y: 538, w: 16, h: 20 },
    { id: 'm', type: 'memory', x: 230, y: 538, w: 16, h: 20, storyId: 'memory-1' }
  ] }); level.portal.requiredKeys = 1;
  const game = new GameEngine(level); assert.equal(game.state.portalReady, false);
  const events = []; for (let i = 0; i < 50; i++) events.push(...game.step({ right: true }).events);
  assert.equal(game.state.keys, 1); assert.equal(game.state.memories, 1); assert.equal(game.state.portalReady, true);
  assert.equal(events.filter((e) => e.type === 'collect').length, 2);
  assert.equal(events.find((e) => e.id === 'm').storyId, 'memory-1');
  walk(game, 64); assert.equal(game.state.collected.length, 2);
});
test('Закрытый портал не завершает уровень и не повторяет уведомление каждый шаг', () => {
  const level = fixture(); level.portal.requiredKeys = 1; const game = new GameEngine(level); onPlatform(game, 'finish');
  game.state.player.x = 1140;
  assert.ok(game.step().events.some((e) => e.type === 'portal-locked')); assert.equal(game.state.mode, 'play');
  assert.equal(game.step().events.length, 0);
});
test('Маяк восстанавливает безопасную позицию, найденные предметы и число падений', () => {
  const level = fixture({ items: [{ id: 'k', type: 'key', x: 180, y: 538, w: 16, h: 20 }],
    checkpoints: [{ id: 'c', x: 280, y: 504, w: 24, h: 56, spawn: { x: 280, y: 528 }, platformId: 'start' }] });
  const game = new GameEngine(level); walk(game, 300); assert.equal(game.state.checkpointId, 'c');
  game.state.player.y = 821; game.step(); const elapsed = game.state.frame; assert.equal(game.state.deaths, 1);
  game.reset(); assert.equal(game.state.player.x, 280); assert.equal(game.state.player.y, 528);
  assert.equal(game.state.keys, 1); assert.equal(game.state.deaths, 1); assert.equal(game.state.frame, elapsed);
  game.reset({ full: true }); assert.equal(game.state.player.x, 64); assert.equal(game.state.keys, 0); assert.equal(game.state.deaths, 0); assert.equal(game.state.frame, 0);
});
test('Snapshot сохраняет маяк и реле; координаты тела не сериализуются', () => {
  const level = fixture({ checkpoints: [{ id: 'c', x: 280, y: 504, w: 24, h: 56, spawn: { x: 280, y: 528 }, platformId: 'start' }],
    relays: [{ id: 'r', x: 320, y: 504, w: 28, h: 56, layer: 'both' }] });
  const game = new GameEngine(level); walk(game, 300); game.step({ interactPressed: true, aim: { x: 334, y: 532 } });
  const snapshot = game.getSnapshot(); assert.equal('player' in snapshot, false);
  const restored = new GameEngine(level); assert.equal(restored.restoreSnapshot(JSON.parse(JSON.stringify(snapshot))), true);
  assert.equal(restored.state.player.x, 280); assert.deepEqual(restored.state.relays, ['r']); assert.equal(restored.state.frame, game.state.frame);
});
test('Поврежденный snapshot не принимает неизвестные предметы, маяки, NaN и чужой уровень', () => {
  const game = new GameEngine(fixture({ items: [{ id: 'k', type: 'key', x: 180, y: 538, w: 16, h: 20 }] }));
  assert.equal(game.restoreSnapshot({ version: 3, levelId: 'other' }), false);
  assert.equal(game.restoreSnapshot({ version: 3, levelId: 'unit', collected: ['k', 'k', 'invented', {}], relays: ['r'], checkpointId: 'unsafe', frame: Infinity, deaths: -3, player: { x: 9999 }, lens: 'broken' }), true);
  assert.deepEqual(game.state.collected, ['k']); assert.deepEqual(game.state.relays, []);
  assert.equal(game.state.checkpointId, null); assert.equal(game.state.player.x, 64); assert.equal(game.state.frame, 0); assert.equal(game.state.deaths, 0);
});
test('Движущаяся платформа переносит стоящего персонажа по обеим осям', () => {
  for (const axis of ['x', 'y']) {
    const level = fixture(); level.platforms[1].motion = { axis, amplitude: 18, period: 120, phase: 0 };
    const game = new GameEngine(level), p = onPlatform(game); const offset = game.state.player[axis] - p[axis];
    for (let i = 0; i < 60; i++) { game.step({ aim: center(p) }); assert.equal(game.state.player.standingOn, 'p1'); assert.ok(Math.abs(game.state.player[axis] - p[axis] - offset) < 1e-8); }
  }
});
test('Freeze останавливает движение, затем продолжает с той же фазы без скачка', () => {
  const level = fixture(); level.platforms[1].motion = { axis: 'x', amplitude: 18, period: 120, phase: 0 };
  const game = new GameEngine(level), p = onPlatform(game); game.step({ freezePressed: true, aim: center(p) }); const frozenX = p.x;
  for (let i = 0; i < 239; i++) { game.step({ aim: center(p) }); assert.equal(p.x, frozenX); }
  game.step({ aim: center(p) }); assert.ok(Math.abs(p.x - frozenX) < 1); assert.notEqual(p.x, frozenX);
});
test('Крошащаяся платформа рушится по таймеру и восстанавливается без телепортации', () => {
  const level = fixture(); level.platforms[1].crumble = { standFrames: 3, respawnFrames: 4 };
  const game = new GameEngine(level); onPlatform(game);
  game.step(); game.step(); assert.equal(game.platformStates.get('p1').solid, true);
  game.step(); assert.equal(game.platformStates.get('p1').collapsed, true); assert.equal(game.state.player.grounded, false);
  for (let i = 0; i < 4; i++) game.step();
  assert.equal(game.platformStates.get('p1').collapsed, false); assert.equal(game.state.player.grounded, false); assert.ok(game.state.player.y > 468);
});
test('Стабилизация приостанавливает разрушение платформы', () => {
  const level = fixture(); level.platforms[1].crumble = { standFrames: 3, respawnFrames: 4 };
  const game = new GameEngine(level); const p = onPlatform(game); game.step(); game.step(); game.step({ freezePressed: true });
  for (let i = 0; i < 30; i++) game.step();
  assert.equal(p.standTimer, 2); assert.equal(game.platformStates.get('p1').collapsed, false); assert.equal(game.state.player.grounded, true);
});
test('Импульс опасен только в активной фазе и имеет безопасное окно', () => {
  const level = fixture({ hazards: [{ id: 'h', x: 100, y: 500, w: 40, h: 60, period: 10, onFrames: 4, phase: 0, layer: 'both' }] });
  const danger = new GameEngine(level); danger.state.player.x = 110; assert.equal(danger.step().type, 'fallen'); assert.equal(danger.state.deaths, 1);
  const safe = new GameEngine(level); safe.state.frame = 3; safe.state.player.x = 110; assert.notEqual(safe.step().type, 'fallen');
  assert.equal(safe.level.hazards[0].active, false); assert.equal(safe.level.hazards[0].safeFrames, 6);
});
test('Слой и связанное реле меняют реальную опасность импульса', () => {
  const level = fixture({ hazards: [{ id: 'h', x: 100, y: 500, w: 40, h: 60, period: 10, onFrames: 8, phase: 0, layer: 'memory', disabledByRelay: 'r' }], relays: [{ id: 'r', x: 150, y: 504, w: 28, h: 56, layer: 'both' }] });
  const game = new GameEngine(level); game.state.player.x = 110; assert.notEqual(game.step().type, 'fallen');
  game.setLens('memory'); assert.equal(game.step().type, 'fallen');
  const disabled = new GameEngine(level); disabled.state.player.x = 110;
  disabled.step({ interactPressed: true, aim: { x: 164, y: 532 } }); disabled.setLens('memory');
  assert.notEqual(disabled.step().type, 'fallen'); assert.equal(disabled.level.hazards[0].active, false);
});
test('Pause замораживает весь мир: физику, таймеры, реле и предметы', () => {
  const level = fixture(); level.platforms[1].motion = { axis: 'x', amplitude: 18, period: 120, phase: 0 };
  const game = new GameEngine(level); game.setPaused(true); const before = JSON.stringify({ state: game.state, level: game.level });
  for (let i = 0; i < 100; i++) assert.equal(game.step({ right: true, jumpPressed: true, lens: 'memory', freezePressed: true, interactPressed: true }).type, 'inactive');
  assert.equal(JSON.stringify({ state: game.state, level: game.level }), before);
});
test('Терминальная победа прекращает обновления и новые события', () => {
  const game = new GameEngine(fixture()); onPlatform(game, 'finish'); game.state.player.x = 1140;
  assert.equal(game.step().type, 'won'); const before = JSON.stringify(game.state);
  assert.equal(game.step({ right: true }).type, 'inactive'); assert.equal(JSON.stringify(game.state), before);
});
test('Runtime не меняет исходные карты; повтор команд воспроизводим', () => {
  const level = fixture(); level.platforms[1].motion = { axis: 'x', amplitude: 18, period: 120, phase: 0 };
  const original = JSON.stringify(level), one = new GameEngine(level), two = new GameEngine(level);
  for (let i = 0; i < 50; i++) {
    const input = { right: i < 35, jumpPressed: i === 15, lens: i > 40 ? 'memory' : 'matter' };
    one.step(input); two.step(input);
  }
  assert.deepEqual(one.state, two.state); assert.equal(JSON.stringify(level), original); assert.notEqual(one.level.platforms[1].x, level.platforms[1].x);
});

test('Плащ-парус замедляет падение до2.2; отпускание Shift возвращает гравитацию', () => {
  const game = new GameEngine(fixture({ abilities: { glide: true, lens: true } }));
  Object.assign(game.state.player, { x: 550, y: 120, vy: 12, grounded: false, standingOn: null, coyote: 0 });
  game.step({ glideHeld: true });
  assert.equal(game.state.gliding, true); assert.equal(game.state.player.vy, 2.2);
  const y = game.state.player.y; game.step({ glideHeld: true });
  assert.ok(Math.abs(game.state.player.y - y - 2.2) < 1e-10);
  game.step(); assert.equal(game.state.gliding, false); assert.ok(Math.abs(game.state.player.vy - 2.8) < 1e-10);
  const closed = new GameEngine(fixture({ abilities: { glide: false } }));
  Object.assign(closed.state.player, { x: 550, y: 120, vy: 12, grounded: false, standingOn: null });
  closed.step({ glideHeld: true }); assert.equal(closed.state.gliding, false); assert.ok(closed.state.player.vy > 12);
});

test('Поток действует только на раскрытый парус; подъём и боковой снос ограничены', () => {
  const level = fixture({ abilities: { glide: true }, windZones: [{ id: 'wind', x: 500, y: 0, w: 200, h: 700, forceX: 9, lift: 0.9 }] });
  const game = new GameEngine(level);
  Object.assign(game.state.player, { x: 530, y: 280, vy: 0, grounded: false, standingOn: null, coyote: 0 });
  game.step(); assert.equal(game.state.player.vx, 0); assert.equal(game.state.player.vy, 0.6); assert.deepEqual(game.state.windIds, []);
  for (let i = 0; i < 30; i++) game.step({ glideHeld: true });
  assert.equal(game.state.player.vy, -3.4); assert.equal(game.state.player.vx, 1.2);
  assert.deepEqual(game.state.windIds, ['wind']); assert.ok(game.state.player.y < 280);
  game.setPaused(true); const before = JSON.stringify(game.state);
  for (let i = 0; i < 20; i++) game.step({ glideHeld: false, right: true });
  assert.equal(JSON.stringify(game.state), before);
});

function questFixture(extra = {}) {
  return fixture({
    abilities: { lens: true, freeze: true, glide: true },
    npcs: [{ id: 'ruta', name: 'Рута', x: 120, y: 516, w: 30, h: 44, questId: 'q-letters' }],
    quests: [{ id: 'q-letters', npcId: 'ruta', type: 'collect', targets: ['letter'], returnToNpc: true,
      sceneOffer: 'offer', sceneActive: 'active', sceneComplete: 'complete', sceneDone: 'done', rewardText: 'Мост открыт' }],
    items: [{ id: 'letter', type: 'quest', questId: 'q-letters', x: 230, y: 537, w: 18, h: 23 }],
    ...extra
  });
}

test('NPC виден взаимодействию без направления мыши, но разговор требует близости', () => {
  const game = new GameEngine(questFixture());
  game.setAim({ x: -200, y: -200 }); assert.equal(game.npcTarget().id, 'ruta');
  let events = game.step({ talkPressed: true }).events;
  assert.equal(game.state.quests['q-letters'], 'active');
  assert.equal(events.find((e) => e.type === 'npc').sceneId, 'offer');
  assert.equal(events.filter((e) => e.type === 'quest-accepted').length, 1);
  events = game.step({ talkPressed: true }).events;
  assert.equal(events.find((e) => e.type === 'npc').sceneId, 'active');
  walk(game, 400); assert.equal(game.npcTarget(), null);
  assert.equal(game.step({ talkPressed: true }).events.some((e) => e.type === 'npc'), false);
});

test('Задание требует предмет и сдачу; награда открывает мост, убирает опасность и не дублируется', () => {
  const level = questFixture({ hazards: [{ id: 'briar', x: 700, y: 400, w: 30, h: 100, period: 10, onFrames: 10, disabledByQuest: 'q-letters' }] });
  level.platforms[1].requiredQuest = 'q-letters';
  const game = new GameEngine(level); game.step({ talkPressed: true });
  assert.equal(game.platformStates.get('p1').questLocked, true); assert.equal(game.level.hazards[0].active, true);
  walk(game, 240); assert.equal(game.state.quests['q-letters'], 'ready');
  assert.deepEqual(game.questProgress('q-letters'), { current: 1, total: 1, status: 'ready' });
  assert.equal(game.state.keys, 0); assert.equal(game.state.memories, 0);
  walk(game, 120); const result = game.step({ talkPressed: true });
  assert.equal(game.state.quests['q-letters'], 'done'); assert.deepEqual(game.state.completedQuests, ['q-letters']);
  assert.equal(game.platformStates.get('p1').questLocked, false); assert.equal(game.level.hazards[0].active, false);
  assert.equal(result.events.filter((e) => e.type === 'quest-complete').length, 1);
  assert.equal(result.events.find((e) => e.type === 'npc').sceneId, 'complete');
  const repeat = game.step({ talkPressed: true });
  assert.equal(repeat.events.some((e) => e.type === 'quest-complete'), false);
  assert.equal(repeat.events.find((e) => e.type === 'npc').sceneId, 'done');
});

test('Найденное до разговора письмо засчитывается после принятия квеста', () => {
  const game = new GameEngine(questFixture());
  walk(game, 240); assert.equal(game.state.quests['q-letters'], 'available');
  walk(game, 120); game.step({ talkPressed: true });
  assert.equal(game.state.quests['q-letters'], 'ready'); assert.equal(game.state.completedQuests.length, 0);
  game.step({ talkPressed: true }); assert.equal(game.state.quests['q-letters'], 'done');
});

test('Доставка требует разговора с получателем после принятия, проход мимо не засчитывается', () => {
  const game = new GameEngine(questFixture({
    npcs: [{ id: 'ruta', x: 120, y: 516, w: 30, h: 44, questId: 'q-mail' },
      { id: 'moss', x: 360, y: 516, w: 30, h: 44, questId: 'q-mail' }],
    quests: [{ id: 'q-mail', npcId: 'ruta', type: 'delivery', targets: ['moss'], returnToNpc: false, sceneOffer: 'give', sceneComplete: 'arrived' }],
    items: []
  }));
  walk(game, 360); game.step({ talkPressed: true });
  assert.equal(game.state.quests['q-mail'], 'available'); assert.equal(game.state.visited.length, 0);
  walk(game, 120); game.step({ talkPressed: true }); assert.equal(game.state.quests['q-mail'], 'active');
  walk(game, 360); assert.equal(game.state.quests['q-mail'], 'active');
  const result = game.step({ talkPressed: true });
  assert.equal(game.state.quests['q-mail'], 'done'); assert.deepEqual(game.state.visited, ['moss']);
  assert.equal(result.events.filter((e) => e.type === 'quest-complete').length, 1);
  assert.equal(result.events.find((e) => e.type === 'npc').sceneId, 'arrived');
});

test('Обзорная точка с условием паруса требует реального полёта; обычный проход не считается', () => {
  const game = new GameEngine(questFixture({
    quests: [{ id: 'q-wind', npcId: 'ruta', type: 'visit', targets: ['outlook'], returnToNpc: false }],
    npcs: [{ id: 'ruta', x: 120, y: 516, w: 30, h: 44, questId: 'q-wind' }],
    questZones: [{ id: 'outlook', x: 180, y: 350, w: 80, h: 210, questId: 'q-wind', requireGlide: true }], items: []
  }));
  game.step({ talkPressed: true }); walk(game, 200);
  assert.equal(game.state.visited.length, 0); assert.equal(game.state.quests['q-wind'], 'active');
  const result = game.step({ jumpPressed: true, glideHeld: true });
  assert.equal(game.state.gliding, true); assert.deepEqual(game.state.visited, ['outlook']);
  assert.equal(game.state.quests['q-wind'], 'done');
  assert.ok(result.events.some((e) => e.type === 'quest-complete'));
});

test('Релейный квест проверяет реальные активированные реле и сохраняется после падения', () => {
  const game = new GameEngine(questFixture({
    quests: [{ id: 'q-water', npcId: 'ruta', type: 'relay', targets: ['valve'], returnToNpc: false }],
    npcs: [{ id: 'ruta', x: 120, y: 516, w: 30, h: 44, questId: 'q-water' }],
    relays: [{ id: 'valve', x: 300, y: 504, w: 28, h: 56, layer: 'memory' }], items: []
  }));
  game.step({ talkPressed: true }); walk(game, 280);
  game.step({ interactPressed: true, aim: { x: 314, y: 532 } }); assert.equal(game.state.quests['q-water'], 'active');
  game.step({ lens: 'memory', interactPressed: true, aim: { x: 314, y: 532 } }); assert.equal(game.state.quests['q-water'], 'done');
  game.state.player.y = 821; game.step(); game.reset();
  assert.equal(game.state.quests['q-water'], 'done'); assert.deepEqual(game.state.relays, ['valve']);
  game.reset({ full: true }); assert.equal(game.state.quests['q-water'], 'available'); assert.equal(game.state.relays.length, 0);
});

test('Привал активируется при посадке далеко от узкого фонаря; опасная точка восстановления отклоняется', () => {
  const level = fixture({ checkpoints: [{ id: 'bench', x: 820, y: 504, w: 24, h: 56, spawn: { x: 830, y: 528 }, platformId: 'finish' }] });
  const game = new GameEngine(level);
  Object.assign(game.state.player, { x: 1000, y: 520, vy: 8, grounded: false, standingOn: null, coyote: 0 });
  const result = game.step(); assert.equal(game.state.player.standingOn, 'finish');
  assert.equal(game.state.checkpointId, 'bench'); assert.ok(result.events.some((e) => e.type === 'checkpoint'));
  const unsafe = new GameEngine({ ...level, hazards: [{ id: 'spikes', x: 830, y: 520, w: 32, h: 40, period: 20, onFrames: 1 }] });
  assert.equal(unsafe.validCheckpoint('bench'), null);
});

test('Snapshot3 сохраняет квест и посещение; подделанное done без целей не открывает награду', () => {
  const game = new GameEngine(questFixture());
  game.step({ talkPressed: true }); walk(game, 240); walk(game, 120); game.step({ talkPressed: true });
  const snapshot = game.getSnapshot(); assert.equal(snapshot.version, 3);
  const restored = new GameEngine(questFixture()); assert.equal(restored.restoreSnapshot(snapshot), true);
  assert.equal(restored.state.quests['q-letters'], 'done'); assert.deepEqual(restored.state.completedQuests, ['q-letters']);
  const fake = { ...snapshot, collected: [], quests: { 'q-letters': 'done', fake: 'done' }, visited: ['fake'], completedQuests: ['q-letters', 'fake'] };
  assert.equal(restored.restoreSnapshot(fake), true);
  assert.deepEqual(restored.state.quests, { 'q-letters': 'active' }); assert.equal(restored.state.completedQuests.length, 0);
  assert.equal(restored.state.visited.length, 0);
  assert.equal(restored.restoreSnapshot({ ...snapshot, version: 2 }), false);
});
