/* Проверки фиксированного контента «Садов памяти»: связь правил, мест и истории. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { LEVELS, CHAPTERS } = require('../game/levels.js');
const { SCENES, MEMORIES, CHARACTERS } = require('../game/story.js');
const unique = (items) => new Set(items).size === items.length;
const values=(v)=>v===undefined?[]:[].concat(v);
const expectedIds=['last-light','empty-roofs','wind-letters','archive-gates','reflected-quarter','rain-room','other-memories','empty-lift','silent-switch','power-house','letter-garden','custodian-voice','hold-a-moment','fragile-library','two-voices','old-promise','packet-river','erasure-rhythm','mira-online','beyond-noise','archive-roots','all-our-names','last-transmission','dawn'];

test('Кампания сохраняет 24 идентификатора и шесть глав для переноса прогресса', () => {
  assert.deepEqual(LEVELS.map(l=>l.id),expectedIds);
  assert.equal(CHAPTERS.length,6);assert.ok(unique(LEVELS.map(l=>l.name)));
  for(const [i,c] of CHAPTERS.entries()){assert.equal(c.start,i*4);assert.equal(c.end,i*4+3);assert.equal(LEVELS.filter(l=>l.chapter===i).length,4);}
  assert.ok(LEVELS[0].tutorial);assert.ok(LEVELS.slice(1).every(l=>!l.tutorial));
  assert.ok(LEVELS.reduce((n,l)=>n+l.estimatedMinutes,0)>=60);
  assert.ok(LEVELS.reduce((n,l)=>n+l.estimatedMinutes,0)<=90);
});

test('Способности открываются постепенно и имеют настоящие объекты на картах',()=>{
  assert.equal(LEVELS[0].abilities.glide,false);assert.ok(LEVELS.slice(1).every(l=>l.abilities.glide));
  assert.ok(LEVELS.slice(0,4).every(l=>!l.abilities.lens));assert.ok(LEVELS.slice(4).every(l=>l.abilities.lens));
  assert.ok(LEVELS.slice(0,12).every(l=>!l.abilities.freeze));assert.ok(LEVELS.slice(12).every(l=>l.abilities.freeze));
  assert.ok(LEVELS.slice(0,8).every(l=>l.relays.length===0));assert.ok(LEVELS.slice(8).every(l=>l.relays.length>0));
  assert.ok(LEVELS.slice(16).every(l=>l.platforms.some(p=>p.motion)));
  assert.ok(LEVELS.slice(17).every(l=>l.hazards.length>0));
  assert.ok(LEVELS.slice(13).every(l=>l.platforms.some(p=>p.crumble)));
  assert.ok(LEVELS.slice(1).every(l=>Object.values(l.routeActions).some(a=>a.glide)));
});

test('Все ссылки в обязательных и исследовательских маршрутах существуют',()=>{
  for(const l of LEVELS){
    const platforms=new Map(l.platforms.map(p=>[p.id,p])),relays=new Set(l.relays.map(r=>r.id)),items=new Set(l.items.map(i=>i.id));
    const npcs=new Set(l.npcs.map(n=>n.id)),zones=new Set(l.questZones.map(z=>z.id));
    for(const arr of [l.platforms,l.items,l.relays,l.npcs,l.quests,l.questZones,l.windZones,l.checkpoints])assert.ok(unique(arr.map(o=>o.id)),l.id);
    for(const p of l.platforms){assert.ok(p.x>=0&&p.x+p.w<=l.width&&p.y>=0&&p.y<l.height,`${l.id}/${p.id}`);if(p.requiredRelay)assert.ok(relays.has(p.requiredRelay));if(p.requiredQuest)assert.ok(l.quests.some(q=>q.id===p.requiredQuest));}
    for(const [route,actions] of [[l.route,l.routeActions],[l.optionalRoute,l.optionalRouteActions]]){
      assert.ok(route.every(id=>platforms.has(id)),l.id);assert.equal(route[0],'start');assert.equal(route.at(-1),'finish');
      for(const [index,a] of Object.entries(actions)){
        assert.ok(Number(index)>=0&&Number(index)<route.length);
        for(const id of values(a.collect))assert.ok(items.has(id),`${l.id}/collect/${id}`);
        for(const id of values(a.interact))assert.ok(relays.has(id),`${l.id}/relay/${id}`);
        for(const id of values(a.talk))assert.ok(npcs.has(id),`${l.id}/talk/${id}`);
        for(const id of values(a.visit))assert.ok(zones.has(id),`${l.id}/visit/${id}`);
        if(a.waitForHazard)assert.ok(l.hazards.some(h=>h.id===a.waitForHazard));
        if(a.wind)assert.ok(l.windZones.some(w=>w.id===a.wind));
      }
    }
    assert.equal(l.portal.requiredKeys,l.items.filter(i=>i.type==='key').length);
    for(const id of l.portal.requiredRelays)assert.ok(relays.has(id));
  }
});

test('Каждый привал подписан, стоит на безопасной постоянной опоре и покрывает все главные площадки',()=>{
  for(const l of LEVELS){
    for(const cp of l.checkpoints){
      const p=l.platforms.find(p=>p.id===cp.platformId);assert.ok(p?.permanent,l.id);assert.ok(cp.name.length>3);assert.equal(cp.spawn.y+32,p.y);
      assert.ok(cp.spawn.x>=p.x&&cp.spawn.x+32<=p.x+p.w);
      assert.ok(l.hazards.every(h=>cp.spawn.x+32<=h.x||cp.spawn.x>=h.x+h.w||cp.spawn.y+32<=h.y||cp.spawn.y>=h.y+h.h),`${l.id}/${cp.id}`);
    }
    const safe=l.route.map(id=>l.platforms.find(p=>p.id===id)).filter(p=>p.permanent);
    assert.ok(safe.every(p=>l.checkpoints.some(cp=>cp.platformId===p.id)),l.id);
    assert.ok(l.checkpoints.length>=9,l.id);
    let run=0;for(const id of l.route){const p=l.platforms.find(p=>p.id===id);run=p.permanent?0:run+1;assert.ok(run<=4,`${l.id}: ${run} jumps without a rest`);}
  }
});

test('72 уникальные записи остаются привязаны к тем же уровням и главам',()=>{
  assert.equal(Object.keys(MEMORIES).length,72);const used=[];
  for(const l of LEVELS){const memories=l.items.filter(i=>i.type==='memory');assert.equal(memories.length,3,l.id);
    for(const it of memories){const e=MEMORIES[it.storyId];assert.ok(e&&e.title&&e.text.length>60);assert.equal(e.levelId,l.id);assert.equal(e.chapter,l.chapter);used.push(it.storyId);}
  }
  assert.equal(new Set(used).size,72);
});

test('102 сцены и все реплики имеют персонажей и визуальную постановку',()=>{
  assert.equal(Object.keys(SCENES).length,102);
  assert.equal(Object.values(SCENES).reduce((n,s)=>n+s.lines.length,0),293);
  for(const l of LEVELS){assert.ok(SCENES[l.introScene],l.id);assert.ok(SCENES[l.outroScene],l.id);}
  for(const s of Object.values(SCENES)){
    assert.equal(SCENES[s.id],s);assert.ok(s.title&&s.location&&s.lines.length>=2);assert.equal(s.cinematic,true);assert.ok(s.visual?.kind&&s.visual.caption);
    for(const line of s.lines)assert.ok(CHARACTERS[line.speaker]&&line.text.trim().length>0,s.id);
  }
});

test('Обе концовки завершают спасение Миры и различаются решением о саде',()=>{
  const finale=SCENES[LEVELS.at(-1).outroScene];assert.equal(finale.choice.options.length,2);
  const endings=finale.choice.options.map(o=>SCENES[o.nextScene]);assert.ok(endings.every(s=>s&&s.ending&&!s.choice));
  assert.ok(unique(endings.map(s=>s.ending)));assert.notDeepEqual(endings[0].lines,endings[1].lines);
  assert.ok(endings.every(s=>s.lines.some(l=>l.speaker==='mira')));
});

test('12 поручений четырёх видов имеют реальные цели, сцены и необязательные условия',()=>{
  const quests=LEVELS.flatMap(l=>l.quests);assert.equal(quests.length,12);assert.ok(unique(quests.map(q=>q.id)));
  const counts={};for(const q of quests)counts[q.type]=(counts[q.type]||0)+1;
  assert.deepEqual(counts,{collect:4,visit:2,relay:3,delivery:3});
  for(const l of LEVELS)for(const q of l.quests){
    assert.ok(l.npcs.some(n=>n.id===q.npcId));assert.ok(q.targets.length>0);assert.equal(q.required,q.targets.length);assert.ok(q.rewardText.length>25);
    for(const stage of ['sceneOffer','sceneActive','sceneComplete','sceneDone'])assert.ok(SCENES[q[stage]],`${q.id}/${stage}`);
    for(const id of q.targets){
      if(q.type==='collect')assert.ok(l.items.some(it=>it.id===id&&it.type==='quest'&&it.questId===q.id));
      if(q.type==='visit')assert.ok(l.questZones.some(z=>z.id===id&&z.questId===q.id));
      if(q.type==='relay'){assert.ok(l.relays.some(r=>r.id===id&&r.optional));assert.ok(!l.portal.requiredRelays.includes(id));}
      if(q.type==='delivery')assert.ok(l.npcs.some(n=>n.id===id&&n.id!==q.npcId));
    }
    assert.equal(q.returnToNpc,q.type!=='delivery');
  }
});

test('NPC и короткие квесты видны с первых трёх уровней, жители стоят на опорах',()=>{
  for(const l of LEVELS){
    assert.ok(l.npcs.length>=1,l.id);const first=l.npcs[0];assert.ok(Math.abs(first.x-l.start.x)<110,l.id);
    for(const n of l.npcs){const p=l.platforms.find(p=>p.id===n.platformId);assert.ok(p?.permanent);assert.equal(n.y+n.h,p.y);assert.ok(n.x>=p.x&&n.x+n.w<=p.x+p.w);assert.ok(CHARACTERS[n.characterId]);
      for(const id of Object.values(n.scenes))assert.ok(SCENES[id]);
      assert.ok(l.relays.every(r=>Math.abs((r.x+r.w/2)-(n.x+n.w/2))>40||Math.abs(r.y-n.y)>80));
    }
    assert.ok(Object.values(l.optionalRouteActions).some(a=>a.talk),l.id);
  }
  for(const l of LEVELS.slice(0,3))assert.equal(l.quests.length,1);
  assert.equal(SCENES['intro-last-light'].visual.focusNpc,'giver');
  assert.equal(SCENES['intro-empty-roofs'].visual.kind,'sail');
  assert.equal(LEVELS[2].questZones[0].requireGlide,true);
});

test('Разнообразие меняет геометрию: обратные ходы, длинные полёты, подъём ветром и паромы',()=>{
  const types=new Set(LEVELS.flatMap(l=>l.rooms.map(r=>r.kind)));assert.ok(types.size>=16);
  assert.equal(new Set(LEVELS.map(l=>l.layout)).size,24);
  let reverse=0,glides=0,lifts=0;
  for(const l of LEVELS){const p=Object.fromEntries(l.platforms.map(p=>[p.id,p]));
    for(let i=0;i<l.route.length-1;i++){const a=p[l.route[i]],b=p[l.route[i+1]],action=l.routeActions[i]||{};
      if(b.x<a.x-60)reverse++;
      if(action.glide&&!action.wind&&b.x-(a.x+a.w)>220)glides++;
      if(action.wind){assert.ok(a.y-b.y>=250);const w=l.windZones.find(w=>w.id===action.wind);assert.ok(w.lift>=.8&&w.maxRise<=4);lifts++;}
    }
  }
  assert.ok(reverse>=8);assert.ok(glides>=20);assert.ok(lifts>=10);
  assert.ok(LEVELS.slice(16).every(l=>l.platforms.filter(p=>p.motion).length>=4));
  assert.ok(LEVELS.every(l=>l.landmarks.length>=3&&l.biome));
});

test('Поручения оставляют видимый результат и открывают физические награды',()=>{
  for(const l of LEVELS)for(const q of l.quests)assert.ok(l.restorations.some(r=>r.questId===q.id&&['garden','mailbox','windmill'].includes(r.kind)));
  const shortcuts=LEVELS.flatMap(l=>l.platforms.filter(p=>p.requiredQuest));assert.equal(shortcuts.length,5);
  const hazards=LEVELS.flatMap(l=>l.hazards.filter(h=>h.disabledByQuest));assert.equal(hazards.length,1);
  assert.equal(hazards[0].disabledByQuest,'til-quiet-lantern');
  assert.ok(LEVELS.every(l=>l.portal.requiredQuests===undefined));
});
