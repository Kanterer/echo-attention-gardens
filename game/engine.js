/* Детерминированная физика 3.0. Один step() равен 1/60 секунды. */
(function (root, factory) {
  const value = factory();
  if (typeof module === 'object' && module.exports) module.exports = value;
  else root.AttentionEngine = value;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const CONFIG = Object.freeze({ width: 1280, height: 720, fps: 60, playerSize: 32,
    speed: 4, jump: 12, gravity: 0.6, maxFall: 18, range: 300, threshold: 0.5,
    coyoteFrames: 6, bufferFrames: 6, fallMargin: 100,
    freezeFrames: 240, freezeCooldown: 480, relayRange: 110, npcRange: 110,
    glideFall: 2.2, windRise: 3.4, maxWindX: 1.2 });
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const center = (r) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });
  const overlaps = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  const clone = (x) => JSON.parse(JSON.stringify(x));
  const integer = (x, fallback = 0, maximum = 1e9) => Number.isInteger(x) && x >= 0 && x <= maximum ? x : fallback;

  function attentionWeight(player, platform, aim) {
    const q = center(player), k = center(platform);
    const dx = k.x - q.x, dy = k.y - q.y, distance = Math.hypot(dx, dy);
    const ax = aim.x - q.x, ay = aim.y - q.y, aimLength = Math.hypot(ax, ay);
    if (distance >= CONFIG.range || aimLength < 1e-9) return 0;
    const angleFactor = distance < 1e-9 ? 1 : clamp((ax * dx + ay * dy) / (aimLength * distance), 0, 1);
    return Math.max(0, 1 - distance / CONFIG.range) * angleFactor;
  }

  function platformState(platform, player, aim, lens) {
    if (platform.permanent) return { weight: 1, solid: true, activeLayer: true };
    const activeLayer = platform.layer === 'both' || platform.layer === lens;
    const weight = activeLayer ? attentionWeight(player, platform, aim) : 0;
    return { weight, solid: weight > CONFIG.threshold, activeLayer };
  }

  function screenToWorld(clientX, clientY, rect, cameraX = 0) {
    return { x: (clientX - rect.left) * CONFIG.width / rect.width + cameraX,
      y: (clientY - rect.top) * CONFIG.height / rect.height };
  }

  class GameEngine {
    constructor(level) {
      if (!level || !Array.isArray(level.platforms) || !Number.isFinite(level.width) || level.width < CONFIG.width ||
          !level.start || ![level.start.x, level.start.y].every(Number.isFinite)) throw new Error('Некорректный уровень');
      const ids = new Set();
      for (const p of level.platforms) {
        if (!p.id || ids.has(p.id) || ![p.x, p.y, p.w, p.h].every(Number.isFinite) || p.w <= 0 || p.h <= 0) throw new Error('Некорректная платформа');
        if (p.motion && (!['x', 'y'].includes(p.motion.axis) || !Number.isFinite(p.motion.amplitude) || p.motion.amplitude < 0 || !Number.isFinite(p.motion.period) || p.motion.period < 2)) throw new Error('Некорректное движение платформы');
        ids.add(p.id);
      }
      this.definition = clone(level);
      this.deaths = 0;
      this.platformStates = new Map();
      this.reset({ full: true });
    }

    initialiseRuntime() {
      this.level = clone(this.definition);
      for (const key of ['checkpoints', 'items', 'relays', 'hazards', 'npcs', 'quests', 'questZones', 'windZones']) this.level[key] ||= [];
      this.level.height ||= CONFIG.height;
      this.platformById = new Map();
      for (const p of this.level.platforms) {
        p.baseX = p.x; p.baseY = p.y; p.previousX = p.x; p.previousY = p.y;
        p.motionClock = 0; p.standTimer = 0; p.collapsedTimer = 0;
        if (p.motion) {
          const offset = p.motion.amplitude * Math.sin(Number(p.motion.phase) || 0);
          p[p.motion.axis] += offset;
          p.previousX = p.x; p.previousY = p.y;
        }
        this.platformById.set(p.id, p);
      }
      this.itemById = new Map(this.level.items.map((v) => [v.id, v]));
      this.relayById = new Map(this.level.relays.map((v) => [v.id, v]));
      this.checkpointById = new Map(this.level.checkpoints.map((v) => [v.id, v]));
      this.questById = new Map(this.level.quests.map((v) => [v.id, v]));
      this.npcById = new Map(this.level.npcs.map((v) => [v.id, v]));
      this.zoneById = new Map(this.level.questZones.map((v) => [v.id, v]));
      this.visitableById = new Map([...this.zoneById, ...this.npcById]);
      this._questProgress = new Map();
      this._portalTouching = false;
    }

    validCheckpoint(id) {
      const cp = this.checkpointById.get(id), p = cp && this.platformById.get(cp.platformId);
      if (!cp || !p?.permanent || p.motion || p.crumble || !cp.spawn || ![cp.spawn.x, cp.spawn.y].every(Number.isFinite)) return null;
      if (p.requiredRelay && !this.state.relays.includes(p.requiredRelay)) return null;
      if (p.requiredQuest && this.state.quests[p.requiredQuest] !== 'done') return null;
      if (Math.abs(cp.spawn.y + CONFIG.playerSize - p.y) > 0.1 || cp.spawn.x < p.x || cp.spawn.x + CONFIG.playerSize > p.x + p.w) return null;
      const spawnBody = { ...cp.spawn, w: CONFIG.playerSize, h: CONFIG.playerSize };
      if (this.level.hazards.some((h) => overlaps(spawnBody, h) &&
          !(h.disabledByRelay && this.state.relays.includes(h.disabledByRelay)) &&
          !(h.disabledByQuest && this.state.quests[h.disabledByQuest] === 'done'))) return null;
      return cp;
    }

    reset({ full = false } = {}) {
      const old = this.state;
      const collected = full ? [] : [...(old?.collected || [])];
      const relays = full ? [] : [...(old?.relays || [])];
      const visited = full ? [] : [...(old?.visited || [])];
      const quests = full ? {} : { ...(old?.quests || {}) };
      const checkpointId = full ? null : old?.checkpointId || null;
      const frame = full ? 0 : old?.frame || 0;
      if (full) this.deaths = 0;
      this.initialiseRuntime();
      for (const quest of this.level.quests) quests[quest.id] ||= 'available';
      this.state = { collected, relays, visited, quests, completedQuests: [], gliding: false, windIds: [], checkpointId, keys: 0, memories: 0, portalReady: false,
        freezeId: null, freezeFrames: 0, freezeCooldown: 0,
        lens: this.level.startLens || 'matter', mode: 'play', paused: false, frame, deaths: this.deaths };
      const cp = this.validCheckpoint(checkpointId);
      if (!cp) this.state.checkpointId = null;
      const spawn = cp?.spawn || this.level.start;
      const support = cp?.platformId || this.level.platforms.find((p) => p.permanent && spawn.x + CONFIG.playerSize > p.x && spawn.x < p.x + p.w && Math.abs(spawn.y + CONFIG.playerSize - p.y) < 0.1)?.id || null;
      this.state.player = { x: spawn.x, y: spawn.y, w: CONFIG.playerSize, h: CONFIG.playerSize, vx: 0, vy: 0,
        grounded: Boolean(support), standingOn: support, coyote: support ? CONFIG.coyoteFrames : 0, jumpBuffer: 0 };
      this.state.aim = { x: spawn.x + 180, y: spawn.y - 30 };
      this.refreshQuests(); this.refreshInventory(); this.refreshPlatforms(); this.refreshHazards();
      return this.state;
    }

    getSnapshot() {
      const s = this.state;
      return { version: 3, levelId: this.level.id, checkpointId: s.checkpointId, collected: [...s.collected], relays: [...s.relays],
        quests: { ...s.quests }, visited: [...s.visited], completedQuests: [...s.completedQuests],
        frame: s.frame, deaths: s.deaths, lens: s.lens };
    }

    restoreSnapshot(snapshot) {
      if (!snapshot || snapshot.version !== 3 || snapshot.levelId !== this.level.id) return false;
      const ids = (values, map) => Array.isArray(values) ? [...new Set(values.filter((id) => typeof id === 'string' && map.has(id)))] : [];
      this.state.collected = ids(snapshot.collected, this.itemById);
      this.state.relays = ids(snapshot.relays, this.relayById);
      this.state.visited = ids(snapshot.visited, this.visitableById);
      this.state.quests = {};
      for (const q of this.level.quests) {
        const status = snapshot.quests?.[q.id];
        const valid = ['active', 'ready', 'done'].includes(status);
        this.state.quests[q.id] = valid ? 'active' : 'available';
        if (valid && this.questProgress(q.id).current >= this.questProgress(q.id).total) {
          this.state.quests[q.id] = status === 'done' ? 'done' : 'ready';
        }
      }
      this.state.checkpointId = typeof snapshot.checkpointId === 'string' ? snapshot.checkpointId : null;
      this.state.frame = integer(snapshot.frame);
      this.deaths = integer(snapshot.deaths, 0, 1e7);
      this.reset();
      if (snapshot.lens === 'matter' || snapshot.lens === 'memory') this.setLens(snapshot.lens);
      return true;
    }

    refreshInventory() {
      const s = this.state;
      s.keys = s.collected.filter((id) => this.itemById.get(id)?.type === 'key').length;
      s.memories = s.collected.filter((id) => this.itemById.get(id)?.type === 'memory').length;
      const needed = Math.max(0, Number(this.level.portal.requiredKeys) || 0);
      s.portalReady = s.keys >= needed && (this.level.portal.requiredRelays || []).every((id) => s.relays.includes(id));
    }

    refreshPlatforms() {
      const s = this.state;
      for (const p of this.level.platforms) {
        const view = platformState(p, s.player, s.aim, s.lens);
        view.frozen = s.freezeId === p.id && s.freezeFrames > 0;
        view.collapsed = p.collapsedTimer > 0;
        view.crumbleRatio = p.crumble ? clamp(p.standTimer / Math.max(1, p.crumble.standFrames || 45), 0, 1) : 0;
        view.relayLocked = Boolean(p.requiredRelay && !s.relays.includes(p.requiredRelay));
        view.questLocked = Boolean(p.requiredQuest && s.quests[p.requiredQuest] !== 'done');
        if (view.frozen) { view.solid = true; view.weight = 1; }
        if (view.collapsed || view.relayLocked || view.questLocked) { view.solid = false; view.weight = 0; }
        this.platformStates.set(p.id, view);
      }
    }

    refreshHazards() {
      for (const h of this.level.hazards) {
        const period = Math.max(2, Number(h.period) || 180), phase = ((this.state.frame + (Number(h.phase) || 0)) % period + period) % period;
        h.phaseRatio = phase / period;
        h.active = phase < clamp(Number(h.onFrames) || 0, 0, period) &&
          (!h.layer || h.layer === 'both' || h.layer === this.state.lens) &&
          !(h.disabledByRelay && this.state.relays.includes(h.disabledByRelay)) &&
          !(h.disabledByQuest && this.state.quests[h.disabledByQuest] === 'done');
        h.safeFrames = phase >= (Number(h.onFrames) || 0) ? period - phase : 0;
      }
    }

    setLens(lens) {
      if (lens !== 'matter' && lens !== 'memory') return false;
      if (this.level.abilities?.lens === false && lens !== (this.level.startLens || 'matter')) return false;
      this.state.lens = lens;
      this.refreshPlatforms(); this.refreshHazards(); this.validateSupport();
      return true;
    }

    setAim(aim) {
      if (aim && Number.isFinite(aim.x) && Number.isFinite(aim.y)) this.state.aim = { x: aim.x, y: aim.y };
      this.refreshPlatforms(); this.validateSupport();
    }

    validateSupport() {
      const p = this.state.player;
      if (!p.standingOn) return;
      const platform = this.platformById.get(p.standingOn), solid = this.platformStates.get(p.standingOn)?.solid;
      if (!solid || !platform) { p.grounded = false; p.standingOn = null; p.coyote = 0; return; }
      if (!(p.x < platform.x + platform.w && p.x + p.w > platform.x) || Math.abs(p.y + p.h - platform.y) > 0.1) {
        p.grounded = false; p.standingOn = null;
      }
    }

    setPaused(value) { this.state.paused = Boolean(value); }

    questProgress(id) {
      const quest = this.questById.get(id);
      if (!quest) return null;
      const s = this.state;
      const values = quest.type === 'relay' ? s.relays :
        quest.type === 'visit' || quest.type === 'delivery' ? s.visited : s.collected;
      const targets = [...new Set(quest.targets || [])];
      const total = Math.max(1, Math.min(targets.length || 1, integer(quest.required, targets.length || 1, targets.length || 1)));
      return { current: Math.min(total, targets.filter((target) => values.includes(target)).length), total,
        status: s.quests[id] || 'available' };
    }

    completeQuest(quest, events) {
      const s = this.state;
      if (s.quests[quest.id] === 'done') return;
      s.quests[quest.id] = 'done';
      if (!s.completedQuests.includes(quest.id)) s.completedQuests.push(quest.id);
      events.push({ type: 'quest-complete', id: quest.id, rewardText: quest.rewardText || '' });
    }

    refreshQuests(events = []) {
      const s = this.state;
      for (const quest of this.level.quests) {
        const progress = this.questProgress(quest.id), before = this._questProgress.get(quest.id);
        if (s.quests[quest.id] !== 'available' && before !== undefined && before !== progress.current) {
          events.push({ type: 'quest-progress', id: quest.id, current: progress.current, total: progress.total });
        }
        this._questProgress.set(quest.id, progress.current);
        if (s.quests[quest.id] === 'active' && progress.current >= progress.total) {
          s.quests[quest.id] = 'ready'; events.push({ type: 'quest-ready', id: quest.id });
        }
        if (s.quests[quest.id] === 'ready' && quest.returnToNpc === false) this.completeQuest(quest, events);
      }
      s.completedQuests = this.level.quests.filter((q) => s.quests[q.id] === 'done').map((q) => q.id);
    }

    npcTarget() {
      const q = center(this.state.player);
      let best = null, distance = Infinity;
      for (const npc of this.level.npcs) {
        const point = center(npc), d = Math.hypot(point.x - q.x, point.y - q.y);
        if (d <= CONFIG.npcRange && d < distance) { best = npc; distance = d; }
      }
      return best;
    }

    talkToNpc(events) {
      const npc = this.npcTarget();
      if (!npc) return;
      const s = this.state;
      // A delivery is a conversation, not walking through the recipient's sprite.
      for (const delivery of this.level.quests) {
        if (delivery.type === 'delivery' && ['active', 'ready'].includes(s.quests[delivery.id]) &&
            (delivery.targets || []).includes(npc.id) && !s.visited.includes(npc.id)) {
          s.visited.push(npc.id);
        }
      }
      const quest = this.questById.get(npc.questId) || this.level.quests.find((q) => q.npcId === npc.id);
      let sceneId = npc.scenes?.offer || npc.sceneId || null;
      if (quest) {
        const oldStatus = s.quests[quest.id];
        if (oldStatus === 'available' && quest.npcId === npc.id) {
          s.quests[quest.id] = 'active'; sceneId = npc.scenes?.offer || quest.sceneOffer || sceneId;
          events.push({ type: 'quest-accepted', id: quest.id });
          this.refreshQuests(events);
        } else {
          this.refreshQuests(events);
          const status = s.quests[quest.id];
          const turnIn = quest.turnInNpcId || quest.npcId;
          if (status === 'ready' && npc.id === turnIn) {
            this.completeQuest(quest, events); sceneId = npc.scenes?.ready || quest.sceneComplete || sceneId;
          } else if (status === 'done') {
            sceneId = oldStatus === 'done' ? (npc.scenes?.done || quest.sceneDone || quest.sceneComplete || sceneId) :
              (npc.scenes?.ready || quest.sceneComplete || sceneId);
          } else sceneId = npc.scenes?.active || quest.sceneActive || sceneId;
        }
      } else this.refreshQuests(events);
      events.push({ type: 'npc', id: npc.id, questId: quest?.id || null, sceneId,
        status: quest ? s.quests[quest.id] : null });
    }

    interactionTarget() {
      const s = this.state, q = center(s.player), ax = s.aim.x - q.x, ay = s.aim.y - q.y, al = Math.hypot(ax, ay);
      if (al < 1e-9) return null;
      let best = null, bestDistance = Infinity;
      for (const relay of this.level.relays) {
        if (s.relays.includes(relay.id) || (relay.layer && relay.layer !== 'both' && relay.layer !== s.lens)) continue;
        const target = center(relay), dx = target.x - q.x, dy = target.y - q.y, distance = Math.hypot(dx, dy);
        const alignment = distance < 1e-9 ? 1 : (dx * ax + dy * ay) / (distance * al);
        if (distance <= CONFIG.relayRange && alignment >= 0.6 && distance < bestDistance) { best = relay; bestDistance = distance; }
      }
      return best;
    }

    freezeTarget() {
      if (this.level.abilities?.freeze === false || !this.level.abilities?.freeze || this.state.freezeCooldown > 0) return null;
      let best = null, score = Infinity;
      for (const p of this.level.platforms) {
        if (p.permanent || !this.platformStates.get(p.id)?.solid) continue;
        const k = center(p), distance = Math.hypot(k.x - this.state.aim.x, k.y - this.state.aim.y);
        if (distance < score) { best = p; score = distance; }
      }
      return best;
    }

    updateWorld() {
      const s = this.state, player = s.player, supportId = player.standingOn;
      if (s.freezeCooldown > 0) s.freezeCooldown -= 1;
      if (s.freezeFrames > 0) s.freezeFrames -= 1;
      if (s.freezeFrames <= 0) s.freezeId = null;
      for (const p of this.level.platforms) {
        p.previousX = p.x; p.previousY = p.y;
        const frozen = s.freezeId === p.id && s.freezeFrames > 0;
        if (p.motion && !frozen) {
          p.motionClock += 1;
          const offset = p.motion.amplitude * Math.sin(p.motionClock * Math.PI * 2 / p.motion.period + (Number(p.motion.phase) || 0));
          p.x = p.baseX + (p.motion.axis === 'x' ? offset : 0);
          p.y = p.baseY + (p.motion.axis === 'y' ? offset : 0);
        }
        if (p.collapsedTimer > 0 && !frozen) p.collapsedTimer -= 1;
        if (p.id === supportId && player.grounded) {
          player.x = clamp(player.x + p.x - p.previousX, 0, this.level.width - player.w);
          player.y += p.y - p.previousY;
        }
      }
    }

    updateCrumble() {
      for (const p of this.level.platforms) {
        if (!p.crumble || p.collapsedTimer > 0 || (this.state.freezeId === p.id && this.state.freezeFrames > 0)) continue;
        if (this.state.player.grounded && this.state.player.standingOn === p.id) {
          p.standTimer += 1;
          if (p.standTimer >= Math.max(1, p.crumble.standFrames || 45)) {
            p.collapsedTimer = Math.max(1, p.crumble.respawnFrames || 180); p.standTimer = 0;
          }
        } else p.standTimer = 0;
      }
    }

    collectAndCheckpoint(events) {
      const s = this.state;
      for (const item of this.level.items) {
        if (!s.collected.includes(item.id) && overlaps(s.player, item)) {
          s.collected.push(item.id); events.push({ type: 'collect', id: item.id, itemType: item.type, storyId: item.storyId });
        }
      }
      for (const zone of this.level.questZones) {
        if (!s.visited.includes(zone.id) && overlaps(s.player, zone) && (!(zone.requireGlide || zone.requiresGlide) || s.gliding)) {
          s.visited.push(zone.id); events.push({ type: 'visit', id: zone.id, questId: zone.questId });
        }
      }
      // A landing anywhere on the safe island saves progress; a wide jump cannot skip a bench.
      const candidates = this.level.checkpoints.filter((cp) =>
        ((s.player.grounded && s.player.standingOn === cp.platformId) || overlaps(s.player, cp)) && this.validCheckpoint(cp.id));
      candidates.sort((a, b) => Math.abs(center(a).x - center(s.player).x) - Math.abs(center(b).x - center(s.player).x));
      const cp = candidates[0];
      if (cp && s.checkpointId !== cp.id) {
        s.checkpointId = cp.id; events.push({ type: 'checkpoint', id: cp.id, name: cp.name || 'Привал' });
      }
      this.refreshQuests(events); this.refreshInventory(); this.refreshPlatforms(); this.refreshHazards();
    }

    fail(reason, events, hazardId) {
      this.state.mode = 'fallen'; this.deaths += 1; this.state.deaths = this.deaths;
      return { type: 'fallen', reason, hazardId, events };
    }

    step(input = {}) {
      const s = this.state, p = s.player, events = [];
      if (s.paused || s.mode !== 'play') return { type: 'inactive', events };
      s.frame += 1; this.updateWorld();
      if (input.aim) this.setAim(input.aim); else { this.refreshPlatforms(); this.validateSupport(); }
      if (input.freezePressed) {
        const target = this.freezeTarget();
        if (target) { s.freezeId = target.id; s.freezeFrames = CONFIG.freezeFrames; s.freezeCooldown = CONFIG.freezeCooldown; events.push({ type: 'freeze', id: target.id }); this.refreshPlatforms(); }
      }
      if (input.lens) this.setLens(input.lens);
      if (input.talkPressed) this.talkToNpc(events);
      else if (input.interactPressed) {
        const target = this.interactionTarget();
        if (target) { s.relays.push(target.id); events.push({ type: 'relay', id: target.id }); this.refreshQuests(events); this.refreshPlatforms(); this.refreshInventory(); }
        else this.talkToNpc(events);
      }
      this.updateCrumble(); this.refreshPlatforms(); this.validateSupport();
      if (input.jumpPressed) p.jumpBuffer = CONFIG.bufferFrames;
      else p.jumpBuffer = Math.max(0, p.jumpBuffer - 1);
      if (!p.grounded) p.coyote = Math.max(0, p.coyote - 1);
      const supportBeforeJump = p.standingOn;
      let jumped = false;
      if (p.jumpBuffer > 0 && (p.grounded || p.coyote > 0)) {
        p.vy = -CONFIG.jump; p.grounded = false; p.standingOn = null; p.coyote = 0; p.jumpBuffer = 0; jumped = true;
      }
      s.gliding = Boolean(input.glideHeld && this.level.abilities?.glide && !p.grounded);
      s.windIds = [];
      p.vx = (Boolean(input.right) - Boolean(input.left)) * CONFIG.speed;
      p.vy = Math.min(CONFIG.maxFall, p.vy + CONFIG.gravity);
      if (s.gliding) {
        p.vy = Math.min(p.vy, CONFIG.glideFall);
        let forceX = 0, lift = 0, maxRise = CONFIG.windRise;
        for (const wind of this.level.windZones) {
          if (!overlaps(p, wind)) continue;
          s.windIds.push(wind.id);
          forceX += Number(wind.forceX) || 0;
          lift += Math.max(0, Number(wind.lift) || 0);
          maxRise = Math.max(maxRise, clamp(Number(wind.maxRise) || CONFIG.windRise, 0, 6));
        }
        p.vx += clamp(forceX, -CONFIG.maxWindX, CONFIG.maxWindX);
        if (lift > 0 && p.vy >= -maxRise) p.vy = Math.max(-maxRise, p.vy - lift);
      }
      p.x = clamp(p.x + p.vx, 0, this.level.width - p.w);
      const previousBottom = p.y + p.h;
      p.y += p.vy; p.grounded = false; p.standingOn = null;
      this.refreshPlatforms();
      let landing = null;
      if (p.vy >= 0) {
        for (const platform of this.level.platforms) {
          if (!this.platformStates.get(platform.id).solid) continue;
          if (p.x + p.w <= platform.x || p.x >= platform.x + platform.w) continue;
          const previousTop = supportBeforeJump === platform.id ? platform.y : platform.previousY;
          if (previousBottom <= previousTop + 0.1 && p.y + p.h >= platform.y) {
            if (!landing || platform.y < landing.y) landing = platform;
          }
        }
      }
      if (landing) {
        p.y = landing.y - p.h; p.vy = 0; p.grounded = true; p.standingOn = landing.id;
        p.coyote = CONFIG.coyoteFrames; s.gliding = false; s.windIds = [];
      }
      this.refreshPlatforms(); this.validateSupport(); this.refreshHazards();
      this.collectAndCheckpoint(events);
      if (p.y > this.level.height + CONFIG.fallMargin) return this.fail('fall', events);
      const hit = this.level.hazards.find((h) => h.active && overlaps(p, h));
      if (hit) return this.fail('hazard', events, hit.id);
      const atPortal = overlaps(p, this.level.portal);
      if (atPortal && s.portalReady) { s.mode = 'won'; return { type: 'won', events }; }
      if (atPortal && !this._portalTouching) events.push({ type: 'portal-locked' });
      this._portalTouching = atPortal;
      return { type: jumped ? 'jumped' : landing ? 'landed' : 'moved', platform: landing?.id || null, events };
    }
  }
  return { CONFIG, GameEngine, attentionWeight, platformState, screenToWorld, center, overlaps };
});
