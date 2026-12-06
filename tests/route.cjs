/* Воспроизводимое прохождение обычными командами; координаты не телепортируются. */
const { GameEngine, center } = require('../game/engine.js');

function solveLevel(level, { onStep = () => {}, maxFrames = 30000 } = {}) {
  const game = new GameEngine(level), trace = [];
  const events = [];
  function step(input = {}) {
    const result = game.step(input);
    trace.push({ frame: game.state.frame, x: game.state.player.x, y: game.state.player.y,
      lens: game.state.lens, support: game.state.player.standingOn, result: result.type,
      gliding: game.state.gliding, windIds: [...game.state.windIds] });
    events.push(...(result.events || []));
    onStep(game, input, result);
    if (game.state.mode === 'fallen') throw new Error(`${level.id}: ${result.reason || 'fall'} at frame ${game.state.frame}, x=${game.state.player.x.toFixed(1)}, route support=${trace.at(-2)?.support}, hazard=${result.hazardId || '-'}`);
    if (game.state.frame > maxFrames) throw new Error(`${level.id}: route timeout`);
    return result;
  }
  const byId = Object.fromEntries(game.level.platforms.map((p) => [p.id, p]));
  const steer = (targetX) => {
    const dx = targetX - center(game.state.player).x;
    return { right: dx > 2, left: dx < -2 };
  };
  const bounded = (x, p, inset = 24) => Math.max(p.x + inset, Math.min(p.x + p.w - inset, x));
  function walkTo(x, support, limit = 10000) {
    let walked = 0;
    while (game.state.mode === 'play' && Math.abs(x - center(game.state.player).x) > 2) {
      step({ ...steer(x), aim: center(support) });
      if (++walked > limit) throw new Error(`${level.id}: cannot walk to ${x} on ${support.id}`);
    }
  }
  function safePulse(id, support) {
    const h = game.level.hazards.find((v) => v.id === id);
    if (!h) throw new Error(`Unknown hazard ${id}`);
    if (h.layer && h.layer !== 'both' && h.layer !== game.state.lens || h.disabledByRelay && game.state.relays.includes(h.disabledByRelay) || h.disabledByQuest && game.state.quests[h.disabledByQuest] === 'done') return;
    let waited = 0;
    while (h.active || h.safeFrames < 65) {
      step({ aim: center(support) });
      if (++waited > Math.max(1000, h.period * 2)) throw new Error(`${level.id}: no safe pulse window ${id}`);
    }
  }
  function actionsAt(index, support) {
    const action = level.routeActions?.[index] || {};
    if (action.waitForHazard) safePulse(action.waitForHazard, support);
    for (const id of action.collect || []) {
      const item = game.level.items.find((v) => v.id === id);
      if (!item) throw new Error(`Unknown collectible ${id}`);
      walkTo(bounded(center(item).x, support, 16), support);
      if (!game.state.collected.includes(id)) {
        step({ jumpPressed: true, aim: center(support) });
        let flight = 0;
        while (!game.state.player.grounded && game.state.mode === 'play') { step({ aim: center(support) }); if (++flight > 150) throw new Error('Collectible jump timeout'); }
      }
      if (!game.state.collected.includes(id)) throw new Error(`${level.id}: did not collect ${id}`);
    }
    for (const id of (action.visit ? (Array.isArray(action.visit) ? action.visit : [action.visit]) : [])) {
      if (game.state.visited.includes(id)) continue;
      const zone = game.level.questZones.find((v) => v.id === id);
      if (!zone) throw new Error(`Unknown quest zone ${id}`);
      walkTo(bounded(center(zone).x, support, 16), support);
      if (!game.state.visited.includes(id)) {
        step({ jumpPressed: true, glideHeld: Boolean(zone.requireGlide || zone.requiresGlide), aim: center(support) });
        let flight = 0;
        while (!game.state.player.grounded && game.state.mode === 'play') { step({ glideHeld: Boolean(zone.requireGlide || zone.requiresGlide), aim: center(support) }); if (++flight > 600) throw new Error('Quest viewpoint jump timeout'); }
      }
      if (!game.state.visited.includes(id)) throw new Error(`${level.id}: did not visit ${id}`);
    }
    const talks = action.talk ? (Array.isArray(action.talk) ? action.talk : [action.talk]) : [];
    for (const id of talks) {
      const npc = game.level.npcs.find((v) => v.id === id);
      if (!npc) throw new Error(`Unknown NPC ${id}`);
      walkTo(bounded(center(npc).x, support, 16), support);
      const result = step({ talkPressed: true, aim: center(support) });
      if (!result.events.some((e) => e.type === 'npc' && e.id === id)) throw new Error(`${level.id}: could not talk to ${id}`);
    }
    const relays = action.interact ? (Array.isArray(action.interact) ? action.interact : [action.interact]) : [];
    for (const id of relays) {
      const relay = game.level.relays.find((v) => v.id === id);
      if (!relay) throw new Error(`Unknown relay ${id}`);
      walkTo(bounded(center(relay).x, support), support);
      if (relay.layer && relay.layer !== 'both' && relay.layer !== game.state.lens) {
        if (!support.permanent) throw new Error('Relay layer transition requires safe island');
        step({ lens: relay.layer, aim: center(relay) });
      }
      step({ interactPressed: true, aim: center(relay) });
      if (!game.state.relays.includes(id)) throw new Error(`${level.id}: relay not activated ${id}`);
    }
    for (let i = 0; i < (action.wait || 0); i++) step({ aim: center(support) });
    return action;
  }

  for (let i = 0; i < level.route.length - 1; i += 1) {
    if (game.state.mode !== 'play') break;
    const current = byId[level.route[i]], next = byId[level.route[i + 1]];
    if (!current || !next) throw new Error(`${level.id}: unknown route platform`);
    const action = actionsAt(i, current);
    if (next.requiredRelay && !game.state.relays.includes(next.requiredRelay)) throw new Error(`${level.id}: bridge ${next.id} locked`);
    if (next.requiredQuest && game.state.quests[next.requiredQuest] !== 'done') throw new Error(`${level.id}: quest bridge ${next.id} locked`);
    const takeoffX = current.permanent ? bounded(center(next).x, current, 28) : center(current).x;
    walkTo(takeoffX, current);
    const needsLens = !next.permanent && next.layer !== 'both' && next.layer !== game.state.lens;
    const needsFreeze = action.freeze || needsLens && !current.permanent;
    if (needsFreeze) {
      if (game.state.freezeCooldown > 0) throw new Error(`${level.id}: freeze cooldown before ${current.id}→${next.id}`);
      const result = step({ freezePressed: true, aim: center(current) });
      if (!result.events.some((e) => e.type === 'freeze' && e.id === current.id)) throw new Error(`${level.id}: cannot freeze ${current.id}`);
    }
    if (needsLens) step({ lens: next.layer, aim: center(current) });
    const landingX = level.routeActions?.[i + 1]?.landingX;
    const targetX = () => Number.isFinite(landingX) ? landingX : next.permanent ? bounded(center(current).x, next, 42) : center(next).x;
    const wind = action.wind ? game.level.windZones.find((v) => v.id === action.wind) : null;
    if (action.wind && !wind) throw new Error(`${level.id}: unknown wind ${action.wind}`);
    const useGlide = Boolean(action.glide || wind);
    let lifted = !wind;
    function flightInput() {
      const p = game.state.player;
      if (wind && p.y + p.h < next.y - 20) lifted = true;
      const x = lifted ? targetX() : center(wind).x;
      const overTarget = p.x + p.w > next.x + 12 && p.x < next.x + next.w - 12;
      const release = lifted && overTarget && p.y + p.h < next.y - 3 && action.releaseGlide !== false;
      return { ...steer(x), glideHeld: useGlide && !release, aim: center(next) };
    }
    step({ ...flightInput(), jumpPressed: !action.drop, aim: center(current) });
    let flight = 0;
    while (game.state.player.standingOn !== next.id && game.state.mode === 'play') {
      step(flightInput());
      if (++flight > (useGlide ? 900 : 180)) throw new Error(`${level.id}: missed ${current.id}→${next.id}, at ${game.state.player.x.toFixed(1)},${game.state.player.y.toFixed(1)} support ${game.state.player.standingOn}`);
    }
  }
  const finalSupport = byId[level.route.at(-1)];
  if (game.state.mode === 'play') actionsAt(level.route.length - 1, finalSupport);
  while (game.state.mode !== 'won') {
    if (!game.state.portalReady) throw new Error(`${level.id}: portal still locked (${game.state.keys} keys, ${game.state.relays.length} relays)`);
    step({ ...steer(center(game.level.portal).x), aim: center(finalSupport) });
  }
  return { game, trace, events };
}
function withOptionalMemories(level) {
  const copy = JSON.parse(JSON.stringify(level));
  if (Array.isArray(copy.optionalRoute)) {
    copy.route = copy.optionalRoute; copy.routeActions = copy.optionalRouteActions || {};
    copy.routeIncludesMemories = true; return copy;
  }
  if (copy.routeIncludesMemories) return copy;
  const optional = copy.items.find((item) => item.id === 'memory-2');
  if (!optional) return copy;
  const top = copy.platforms.find((p) => Math.abs(p.x + p.w / 2 - (optional.x + optional.w / 2)) < 1 && Math.abs(p.y - (optional.y + 22)) < 1);
  if (!top || !top.id.endsWith('-side3')) throw new Error(`${level.id}: optional memory has no branch`);
  const prefix = top.id.slice(0, -6), bay = Number(prefix.slice(1));
  const islandId = bay === 0 ? 'start' : `island-${bay}`;
  const at = copy.route.indexOf(islandId);
  if (at < 0) throw new Error(`${level.id}: optional branch source missing`);
  const island = copy.platforms.find((p) => p.id === islandId);
  const inserted = [`${prefix}-side1`, `${prefix}-side2`, top.id, `${prefix}-side2`, `${prefix}-side1`, islandId];
  copy.route.splice(at + 1, 0, ...inserted);
  const actions = {};
  for (const [index, action] of Object.entries(copy.routeActions || {})) actions[Number(index) > at ? Number(index) + inserted.length : Number(index)] = action;
  actions[at + 3] = { collect: [optional.id] };
  actions[at + 6] = { ...(actions[at] || {}), landingX: island.x + 42 };
  copy.routeActions = actions;
  copy.routeIncludesMemories = true;
  return copy;
}
module.exports = { solveLevel, withOptionalMemories };
