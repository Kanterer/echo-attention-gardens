/* Эхо Внимания 3.0 · Сады памяти. Автономная кампания, жители и плащ-парус. */
(function () {
  'use strict';
  const { CONFIG, GameEngine, center } = window.AttentionEngine;
  const { LEVELS, CHAPTERS } = window.AttentionLevels;
  const { SCENES, MEMORIES, CHARACTERS } = window.AttentionStory;
  const $ = (id) => document.getElementById(id);
  const canvas = $('gameCanvas'), ctx = canvas.getContext('2d'), dialog = $('gameDialog');
  const STORAGE = 'echo-attention.progress.v3';
  const LARGE_TEXT_STORAGE = 'echo-attention.large-text.v1';
  const QUESTS = Object.fromEntries(LEVELS.flatMap((l)=>(l.quests||[]).map((q)=>[q.id,{...q,levelId:l.id,levelName:l.name}])));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const keys = new Set(), pad = (n) => String(n).padStart(2, '0');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clamp = (n,a,b) => Math.min(b,Math.max(a,n));
  const timeLabel = (frames) => Math.floor(frames / 3600) + ':' + pad(Math.floor(frames / 60) % 60);
  const CATALOG = {
    color: [
      {id:'ice',name:'Лён',value:'#f5e5bb'}, {id:'mint',name:'Шалфей',value:'#a7bd82'},
      {id:'rose',name:'Шиповник',value:'#d3a092'}, {id:'amber',name:'Мёд',value:'#e4bb68'},
      {id:'blue',name:'Речная галька',value:'#9eafb7',memories:4}, {id:'lilac',name:'Вереск',value:'#b3a1b5',memories:8},
      {id:'coral',name:'Терракота',value:'#cc8664',chapters:3}, {id:'aurora',name:'Рассвет',value:'#e7d7ac',chapters:6}
    ],
    eyes: [{id:'visor',name:'Визор'},{id:'round',name:'Два огонька'},{id:'sleepy',name:'Спокойствие'},{id:'wide',name:'Удивление'}],
    hat: [{id:'none',name:'Без аксессуара'},{id:'antenna',name:'Антенна'},{id:'headphones',name:'Наушники',memories:3},
      {id:'cap',name:'Кепка',chapters:2},{id:'halo',name:'Орбита',memories:12},{id:'crown',name:'Корона',chapters:6}],
    trail: [{id:'mist',name:'Пыльца'},{id:'none',name:'Без следа'},{id:'stars',name:'Светлячки',memories:6},{id:'ribbon',name:'Лента',chapters:4}],
    sail: [{id:'linen',name:'Льняной',value:'#e6c690'},{id:'leaf',name:'Лист',value:'#92ad73',quests:1},{id:'post',name:'Письмо',value:'#eedbbb',quests:3},{id:'sunset',name:'Закат',value:'#cd8564',quests:6}]
  };
  const PALETTES = [
    {top:'#eadcb8',bottom:'#c5c49b',accent:'#65784d',soil:'#b28c65',leaf:'#82935f',word:'ТЁПЛЫЙ ВЕТЕР'},
    {top:'#dfd9c6',bottom:'#b2c6bb',accent:'#567b70',soil:'#9e967c',leaf:'#6f9988',word:'САД ОТРАЖЕНИЙ'},
    {top:'#eed8ab',bottom:'#c4b988',accent:'#8b6749',soil:'#b68761',leaf:'#8d985f',word:'ПИСЬМА'},
    {top:'#e7d4be',bottom:'#c3ae91',accent:'#a26a52',soil:'#ae806b',leaf:'#8d8c68',word:'ТИХИЕ ЧАСЫ'},
    {top:'#374957',bottom:'#728a85',accent:'#ebce8b',soil:'#6c7770',leaf:'#819a83',word:'СВЕТЛЯЧКИ'},
    {top:'#f1d8ae',bottom:'#bfca9b',accent:'#8c684e',soil:'#b28b60',leaf:'#879d69',word:'ВОЗВРАЩЕНИЕ'}
  ];
  const TUTORIAL = [
    {title:'01 / Сделай первый шаг',text:'Нажми A / D или стрелки. Иди вправо по светлой площадке — здесь безопасно.'},
    {title:'02 / Прыжок',text:'Нажми Пробел. Удерживать его не нужно: каждое новое нажатие — один прыжок.'},
    {title:'03 / Посмотри на платформу',text:'Наведи мышь на ближайшую призрачную опору. Подойди ближе: яркая платформа выдержит Токена.'},
    {title:'04 / Прыгни — затем смотри дальше',text:'Приземлись на яркую опору. Для следующего прыжка сначала нажми Пробел и только в воздухе переводи мышь.'},
    {title:'05 / Ты готов',text:'Приземлись на площадку с фонарём и скамейкой: привал сохранит путь. С жителями говорят через F, поручения открывает K.'}
  ];
  let engine, currentLevel = 0, cameraX = 0, jumpQueued = false, freezeQueued = false, interactQueued = false;
  let previousTime = null, accumulator = 0, dialogType = null, returnPanel = 'game', confirmationReturn = 'menu', sceneSession = null;
  let screenAim = {x:340,y:480}, pointerVisible = false, storageAvailable = true, migratedSave = false;
  let victoryHandled = false, scenesEnabled = true, tutorialStartX = 0, toastUntil = 0, toastText = '';
  let fps = 0, samples = 0, sampleTime = 0, lastHUD = -1, lastAutoSave = 0, journalMemory = null;
  const freshProgress = () => ({version:3,hasStarted:false,current:0,unlocked:1,completed:[],best:{},runs:{},
    memories:[],seenScenes:[],completedQuests:[],ending:null,tutorial:{step:0,done:false},glideHint:false,
    cosmetics:{color:'ice',eyes:'visor',hat:'none',trail:'mist',sail:'linen'},
    unlocks:[],sound:false,music:true,volume:.22,totalFrames:0});
  let progress = freshProgress();
  let largeTextEnabled = false;
  try { largeTextEnabled = localStorage.getItem(LARGE_TEXT_STORAGE) === '1'; } catch (_) { largeTextEnabled = false; }
  document.documentElement.classList.toggle('large-text',largeTextEnabled);

  function validIds(list, source) {
    return Array.isArray(list) ? [...new Set(list.filter((id) => typeof id === 'string' && Object.hasOwn(source,id)))] : [];
  }
  function sanitizeProgress(stored) {
    if (!stored || ![2,3].includes(stored.version)) return false;
    progress = freshProgress();
    const migrated=stored.version===2;
    const ids = Object.fromEntries(LEVELS.map((l) => [l.id,true]));
    progress.hasStarted = stored.hasStarted === true;
    progress.current = Number.isInteger(stored.current) ? clamp(stored.current,0,LEVELS.length-1) : 0;
    progress.unlocked = Number.isInteger(stored.unlocked) ? clamp(stored.unlocked,1,LEVELS.length) : 1;
    progress.current = Math.min(progress.current,progress.unlocked-1);
    progress.completed = validIds(stored.completed,ids);
    progress.unlocked=Math.max(progress.unlocked,...progress.completed.map((id)=>Math.min(LEVELS.length,LEVELS.findIndex((l)=>l.id===id)+2)));
    if(migrated&&progress.completed.includes(LEVELS[progress.current].id))progress.current=Math.min(progress.current+1,progress.unlocked-1);
    progress.memories = validIds(stored.memories,MEMORIES);
    progress.seenScenes = validIds(stored.seenScenes,SCENES);
    progress.completedQuests = migrated?[]:validIds(stored.completedQuests,QUESTS);
    progress.ending = ['ending-return','ending-open'].includes(stored.ending) ? stored.ending : null;
    progress.sound = stored.sound === true;
    progress.music = stored.music !== false;
    progress.volume = Number.isFinite(stored.volume)?clamp(stored.volume,0,1):.22;
    progress.glideHint = !migrated&&stored.glideHint===true;
    progress.totalFrames = Number.isSafeInteger(stored.totalFrames) && stored.totalFrames >= 0 ? Math.min(stored.totalFrames,1e9) : 0;
    progress.tutorial = {step:Number.isInteger(stored.tutorial?.step)?clamp(stored.tutorial.step,0,4):0,done:stored.tutorial?.done===true};
    for (const l of LEVELS) {
      if (!migrated&&Number.isSafeInteger(stored.best?.[l.id]) && stored.best[l.id]>0) progress.best[l.id]=stored.best[l.id];
      if (!migrated&&stored.runs?.[l.id]?.version===3) {
        const probe=new GameEngine(l);
        if(probe.restoreSnapshot(stored.runs[l.id]))progress.runs[l.id]=probe.getSnapshot();
      }
    }
    const unlockIds = new Set(Object.entries(CATALOG).flatMap(([group,opts])=>opts.map((o)=>group+':'+o.id)));
    progress.unlocks = Array.isArray(stored.unlocks) ? [...new Set(stored.unlocks.filter((v)=>unlockIds.has(v)))] : [];
    for (const [group,opts] of Object.entries(CATALOG)) {
      const o=opts.find((v)=>v.id===stored.cosmetics?.[group]);
      if (o && isUnlocked(group,o)) progress.cosmetics[group]=o.id;
    }
    return true;
  }
  try {
    let stored=null;
    try { stored=JSON.parse(localStorage.getItem(STORAGE)||'null'); } catch(e) { if(e.name!=='SyntaxError') throw e; }
    if(!sanitizeProgress(stored)) {
      try {
        const old=JSON.parse(localStorage.getItem('echo-attention.progress.v2')||'null');
        if(old?.version===2&&sanitizeProgress(old))migratedSave=true;
        else {const v1=JSON.parse(localStorage.getItem('echo-attention.progress.v1')||'null');progress.sound=v1?.sound===true;}
      } catch (_) {}
    }
  } catch (_) { storageAvailable=false; }
  const music=window.AttentionMusic.createMusic({enabled:progress.music,effectsEnabled:progress.sound,volume:progress.volume});
  function unlockAudio(){music.unlock().catch(()=>{});}
  function syncAudio(){
    music.setEnabled(progress.music);music.setEffectsEnabled(progress.sound);music.setVolume(progress.volume);
    music.setChapter(engine?.level.chapter||0);
    music.setDucked(dialogType==='story');
    music.setSuspended(Boolean(document.hidden)||Boolean(dialogType&&dialogType!=='story'&&dialogType!=='menu'&&dialogType!=='appearance'&&dialogType!=='settings'));
  }

  function isUnlocked(group,option) {
    return progress.unlocks.includes(group+':'+option.id) ||
      (!option.memories || progress.memories.length>=option.memories) &&
      (!option.chapters || progress.completed.length>=option.chapters*4) &&
      (!option.quests || progress.completedQuests.length>=option.quests);
  }
  function awardCosmetics() {
    let found=0;
    for(const [group,opts] of Object.entries(CATALOG)) for(const o of opts) {
      const id=group+':'+o.id;
      if ((o.memories||o.chapters||o.quests) && isUnlocked(group,o) && !progress.unlocks.includes(id)) {progress.unlocks.push(id);found++;}
    }
    if(found) toast('Новый облик открыт — загляни в мастерскую (C).');
  }
  function save() {
    try { localStorage.setItem(STORAGE,JSON.stringify(progress));storageAvailable=true; } catch(_){storageAvailable=false;}
    if(engine) renderHUD();
  }
  function checkpointSave() {
    if(!engine||!progress.hasStarted)return;
    progress.current=currentLevel;
    progress.runs[engine.level.id]=engine.getSnapshot();
    save();
  }
  function sound(kind) {
    music.effect(kind);
  }
  function toast(message) {
    toastText=message;toastUntil=(typeof performance!=='undefined'?performance.now():Date.now())+4300;
    $('gameToast').textContent=message;$('gameToast').hidden=false;
  }
  function clearInput() {keys.clear();jumpQueued=false;freezeQueued=false;interactQueued=false;accumulator=0;previousTime=null;}
  function chapterFor(level) {return CHAPTERS[level.chapter]||{name:'Архив',title:'Архив',subtitle:''};}
  function chapterName(c) {return c.title||c.name||'Архив';}
  function renderHUD() {
    if(!engine)return;
    const s=engine.state,level=engine.level,c=chapterFor(level);
    $('stageNumber').textContent=pad(currentLevel+1);
    $('stageTitle').textContent=level.name;
    $('stageSubtitle').textContent='ГЛАВА '+((level.chapter||0)+1)+' · '+chapterName(c);
    $('objectiveText').textContent=level.objective||'Найди выход из сектора.';
    const required=level.portal.requiredKeys||0;
    const relayCount=(level.portal.requiredRelays||[]).length;
    $('inventoryLabel').textContent=(required?'Фрагменты '+s.keys+'/'+required+'  ·  ':'')+(relayCount?'Реле '+level.portal.requiredRelays.filter((id)=>s.relays.includes(id)).length+'/'+relayCount+'  ·  ':'')+'Память '+s.memories+'/'+(level.items||[]).filter((i)=>i.type==='memory').length;
    $('attemptLabel').textContent='ПОПЫТКА '+pad(s.deaths+1);
    $('layerStatus').textContent=s.lens==='matter'?'МАТЕРИЯ':'ПАМЯТЬ';
    const cp=(level.checkpoints||[]).find((c)=>c.id===s.checkpointId);
    $('checkpointLabel').textContent=cp?'ПРИВАЛ · '+(cp.name||'ПУТЬ СОХРАНЁН'):'НАЧАЛО ПУТИ';
    $('exitStatus').textContent=s.portalReady?'ВЫХОД ОТКРЫТ →':'ВЫХОД ЗАКРЫТ ◇';
    $('signalStatus').textContent=s.paused?'ИСТОРИЯ ПОДОЖДЁТ':s.mode==='fallen'?'ВЕРНЁМСЯ К ПРИВАЛУ':s.mode==='won'?'ПУТЬ ПРОДОЛЖАЕТСЯ':s.gliding?'ПАРУС ЛОВИТ ВЕТЕР':'В ПОИСКАХ МИРЫ';
    document.body.classList.toggle('memory',s.lens==='memory');
    document.body.dataset.chapter=String(level.chapter||0);
    for(const [id,lens] of [['matterButton','matter'],['memoryButton','memory']]){
      $(id).classList.toggle('active',s.lens===lens);$(id).setAttribute('aria-pressed',String(s.lens===lens));
      $(id).disabled=lens==='memory'&&!level.abilities?.lens;
      $(id).title=lens==='memory'&&!level.abilities?.lens?'Откроется во второй главе':'Слой '+(lens==='matter'?'Материя':'Память');
    }
    const freeze=Boolean(level.abilities?.freeze),remaining=s.freezeCooldown||0;
    $('freezeButton').disabled=!freeze||remaining>0;
    $('freezeButton').classList.toggle('charged',freeze&&!remaining);
    $('freezeLabel').textContent=!freeze?'Глава 4':s.freezeFrames>0?'Держу '+Math.ceil(s.freezeFrames/60)+' с':remaining>0?Math.ceil(remaining/60)+' с':'Закрепить';
    $('freezeButton').title=!freeze?'Закрепление откроется в четвёртой главе':'Наведи мышь на яркую опору и нажми Q';
    $('glideButton').disabled=!level.abilities?.glide;
    $('glideButton').classList.toggle('charged',Boolean(s.gliding));
    $('glideLabel').textContent=s.gliding?'Лечу':level.abilities?.glide?'Парус':'Уровень 2';
    $('abilityHint').hidden=!level.abilities?.glide||progress.glideHint||Boolean(dialog.open);
    $('contextPercent').textContent=Math.round(progress.completed.length/LEVELS.length*100)+'%';
    $('contextPips').innerHTML=CHAPTERS.map((chapter,i)=>{
      const count=LEVELS.filter((l)=>l.chapter===i&&progress.completed.includes(l.id)).length;
      return '<i title="Глава '+(i+1)+': '+count+'/4" style="background:linear-gradient(90deg,var(--olive) '+count*25+'%,#d1c5a9 '+count*25+'%)"></i>';
    }).join('');
    $('soundButton').classList.toggle('is-sound',progress.sound);
    $('soundButton').setAttribute('aria-pressed',String(progress.sound));
    $('soundButton').setAttribute('aria-label',progress.sound?'Выключить звуковые эффекты':'Включить звуковые эффекты');
    $('musicButton').setAttribute('aria-pressed',String(progress.music));
    $('musicButton').classList.toggle('is-playing',progress.music);
    $('musicButton').title=progress.music?'Выключить музыку':'Включить музыку';
    $('musicVolume').value=Math.round(progress.volume*100);
    $('saveStatus').innerHTML='<i></i>'+(storageAvailable?'Путь и облик сохранены':'Сохранение недоступно · прогресс в этой вкладке');
    renderRoute();renderTutorial();renderQuestTracker();
  }
  function renderRoute() {
    const l=engine.level,s=engine.state;
    const position=clamp(center(s.player).x/l.width*100,0,100);
    let html='<div class="route-fill" style="width:'+position+'%"></div><i class="route-player" style="left:'+position+'%" title="Ты здесь"></i>';
    for(const p of l.checkpoints||[])html+='<i class="route-marker checkpoint '+(s.checkpointId===p.id?'done':'')+'" style="left:'+(p.x/l.width*100)+'%" title="Контрольная точка"></i>';
    for(const p of l.items||[]) if(p.type==='key'&&!s.collected.includes(p.id))html+='<i class="route-marker key" style="left:'+(p.x/l.width*100)+'%" title="Фрагмент ключа"></i>';
    $('routeTrack').innerHTML=html;
  }
  function questStatus(q){
    const local=engine.level.id===q.levelId||engine.level.quests?.some((v)=>v.id===q.id);
    if(local)return engine.questProgress?.(q.id)||{current:0,total:q.required||q.targets.length,status:'available'};
    const snapshot=progress.runs[q.levelId],status=snapshot?.quests?.[q.id]||(progress.completedQuests.includes(q.id)?'done':'available');
    return {current:status==='done'?(q.required||q.targets.length):0,total:q.required||q.targets.length,status};
  }
  function renderQuestTracker(){
    const quests=engine.level.quests||[],active=quests.find((q)=>['active','ready'].includes(engine.state.quests?.[q.id]));
    const q=active||quests.find((q)=>engine.state.quests?.[q.id]!=='done'),tracker=$('questTracker');
    tracker.hidden=!q||Boolean(dialog.open);
    if(!q)return;
    const stat=questStatus(q),npc=(engine.level.npcs||[]).find((n)=>n.id===q.npcId);
    tracker.innerHTML='<small>ПОБОЧНАЯ ИСТОРИЯ <kbd>K</kbd></small><strong>'+esc(q.title)+'</strong><span>'+(stat.status==='available'?'Поговори: '+esc(npc?.name||'житель сада'):stat.status==='ready'?'Вернись к '+esc(npc?.name||'жителю'):'Выполнено '+stat.current+' / '+stat.total)+'</span>';
  }
  function showQuests(){
    if(dialogType!=='quests')secondaryDestination();
    const current=(engine.level.quests||[]).map((q)=>{
      const state=questStatus(q),labels={available:'ЖИТЕЛЬ ЖДЁТ РАЗГОВОРА',active:'В ПУТИ',ready:'ПОРА ВЕРНУТЬСЯ',done:'СПАСИБО ЗА ПОМОЩЬ'};
      const npc=engine.level.npcs?.find((n)=>n.id===q.npcId);
      return '<article class="quest-card '+state.status+'"><div><span class="quest-stamp">'+(state.status==='done'?'✓':state.status==='ready'?'?':'!')+'</span><div><small>'+labels[state.status]+'</small><h3>'+esc(q.title)+'</h3></div><b>'+state.current+'/'+state.total+'</b></div><p>'+esc(q.description)+'</p><p class="quest-person">'+esc(npc?.name||'Житель')+' · '+(state.status==='available'?'найди и нажми F':state.status==='ready'?'вернись и нажми F':state.status==='done'?'поручение завершено':'задача отмечена на уровне')+'</p><p class="quest-reward">'+esc(q.rewardText||'Новая история и благодарность жителя.')+'</p>'+(state.status!=='done'&&progress.completedQuests.includes(q.id)?'<small>Уже выполнено в прошлом прохождении; награда сохранена.</small>':'')+'</article>';
    }).join('');
    const history=progress.completedQuests.filter((id)=>QUESTS[id]&&!engine.level.quests?.some((q)=>q.id===id)).map((id)=>'<p class="quest-history">✓ <strong>'+esc(QUESTS[id].title)+'</strong><span>'+esc(QUESTS[id].levelName)+'</span></p>').join('');
    openDialog('quests','<div class="dialog-kicker">ПОРУЧЕНИЯ ЖИТЕЛЕЙ '+closeIcon+'</div><h2 id="dialogTitle">Маленькие добрые дела.</h2><p class="subtitle">Необязательные истории открывают короткие пути, оживляют сады и дарят новые паруса. Уникальных поручений выполнено: '+progress.completedQuests.length+'/'+Object.keys(QUESTS).length+'.</p><div class="quest-list">'+(current||'<p class="empty-note">На этом участке можно спокойно идти дальше. Жители встретятся на следующих привалах.</p>')+'</div>'+(history?'<h3>Уже помогли</h3>'+history:'')+'<p class="menu-note">Поговорить с жителем — F рядом с ним. Направлять на него луч не нужно.</p>');
  }
  function exportSave(){
    checkpointSave();
    return JSON.stringify({format:'echo-attention-save',version:1,gameVersion:'3.0.0',savedAt:new Date().toISOString(),progress},null,2);
  }
  function parseSave(text){
    if(typeof text!=='string'||text.length>2e6)throw Error('Файл слишком большой или не является текстовым сохранением.');
    const parsed=JSON.parse(text),data=parsed.format==='echo-attention-save'?parsed.progress:parsed;
    if(!data||![2,3].includes(data.version)||!Array.isArray(data.completed)||!Number.isInteger(data.unlocked))throw Error('Это не сохранение «Эхо Внимания» версии 2 или 3.');
    const previous=progress;
    try {sanitizeProgress(data);return JSON.parse(JSON.stringify(progress));}finally{progress=previous;}
  }
  function importSave(text){
    const value=parseSave(text);progress=value;journalMemory=null;save();syncAudio();
    loadLevel(progress.current,{scenes:false,save:false});showMenu();toast('Путь и облик восстановлены из файла.');
    return true;
  }
  function downloadSave(){
    try{
      const url=URL.createObjectURL(new Blob([exportSave()],{type:'application/json'})),a=document.createElement('a');
      a.href=url;a.download='echo-attention-save.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
      toast('Сохранение подготовлено для скачивания.');
    }catch(_){toast('Браузер не смог скачать сохранение. Попробуй открыть игру в отдельной вкладке.');}
  }
  let pendingImport=null;
  function showSettings(){
    if(!['settings','import'].includes(dialogType))secondaryDestination();
    openDialog('settings','<div class="dialog-kicker">ПУТЕВОЙ РЮКЗАК '+closeIcon+'</div><h2 id="dialogTitle">Забрать путь с собой.</h2><p class="subtitle">Скачай сохранение перед переносом игры в другую папку или браузер. Оно содержит пройденные уровни, записи, поручения и облик.</p><div class="dialog-buttons"><button class="primary-button" data-dialog="save-export">Скачать сохранение ↓</button><button class="secondary-button" data-dialog="save-import">Загрузить сохранение ↑</button></div><div class="current-hint"><strong>Спокойная музыка</strong><p>Кнопка ♫ и ползунок вверху меняют музыку и громкость. Значок динамика отдельно включает звуки действий. Тема начинается после нажатия «Начать» или «Продолжить».</p></div><p class="menu-note">Версия 2 переносится автоматически, когда открыта в том же браузере по прежнему адресу. Уже пройденные уровни сохраняются, а изменённые карты начинают путь от безопасного входа.</p>');
  }
  function renderWeight() {
    let best=0;
    for(const p of engine.level.platforms)if(!p.permanent)best=Math.max(best,engine.platformStates.get(p.id)?.weight||0);
    $('weightValue').textContent=best.toFixed(2);$('weightBar').style.width=Math.round(best*100)+'%';
    $('weightValue').style.color=best>CONFIG.threshold?(engine.state.lens==='matter'?'#577044':'#a45f43'):'#85765f';
    const npc=engine.npcTarget?.(),target=npc||engine.interactionTarget();
    $('interactionPrompt').hidden=!target||Boolean(dialog.open);
    if(target)$('interactionPrompt').innerHTML='<kbd>F</kbd> '+(npc?esc(npc.name)+' · '+(engine.state.quests?.[npc.questId]==='ready'?'завершить поручение':'поговорить'):'включить устройство');
  }
  function renderTutorial() {
    const card=$('tutorialCard');
    card.hidden=!engine.level.tutorial||progress.tutorial.done||Boolean(dialog.open);
    if(card.hidden)return;
    const t=TUTORIAL[progress.tutorial.step]||TUTORIAL[0];
    const html='<div class="tutorial-title"><span>ЭХО · '+t.title+'</span><button data-tutorial-skip aria-label="Пропустить обучение">×</button></div><p>'+t.text+'</p><div class="tutorial-dots">'+TUTORIAL.map((_,i)=>'<i class="'+(i<=progress.tutorial.step?'done':'')+'"></i>').join('')+'</div>';
    if(card.innerHTML!==html)card.innerHTML=html;
  }
  function tutorialTick(result) {
    if(!engine.level.tutorial||progress.tutorial.done)return;
    const p=engine.state.player,t=progress.tutorial;
    let changed=false;
    if(t.step===0&&Math.abs(p.x-tutorialStartX)>=70){t.step=1;changed=true;}
    if(t.step===1&&result.type==='jumped'){t.step=2;changed=true;}
    if(t.step===2&&engine.level.platforms.some((v)=>!v.permanent&&engine.platformStates.get(v.id)?.solid)){t.step=3;changed=true;}
    if(t.step===3&&p.grounded&&p.standingOn&&!engine.level.platforms.find((v)=>v.id===p.standingOn)?.permanent){t.step=4;changed=true;}
    if(t.step===4&&((result.events||[]).some((e)=>e.type==='checkpoint')||result.type==='won')){t.done=true;changed=true;toast('Отлично! Основы освоены. Подсказка всегда на H.');}
    if(changed)save();
  }
  function hideDialog() {
    if(dialog.open)dialog.close();dialogType=null;sceneSession=null;
    document.body.classList.remove('in-scene');engine.setPaused(false);clearInput();syncAudio();renderHUD();
  }
  function setLargeText(enabled) {
    largeTextEnabled=Boolean(enabled);
    document.documentElement.classList.toggle('large-text',largeTextEnabled);
    try { localStorage.setItem(LARGE_TEXT_STORAGE,largeTextEnabled?'1':'0'); } catch (_) {}
    const state=$('largeTextState');
    if(state) state.textContent=largeTextEnabled?'Включён':'Выключен';
    const toggle=$('largeTextToggle');
    if(toggle) toggle.setAttribute('aria-pressed',String(largeTextEnabled));
  }
  function openDialog(type,html) {
    dialogType=type;engine.setPaused(true);clearInput();dialog.dataset.kind=type;
    document.body.classList.toggle('in-scene',type==='story');
    $('dialogContent').innerHTML=html;
    if(!dialog.open){if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');}
    syncAudio();renderHUD();
  }
  const closeIcon='<button class="dialog-close" data-dialog="back" aria-label="Вернуться">×</button>';
  function returnFromPanel() {
    const destination=returnPanel;returnPanel='game';
    if(destination==='menu')showMenu();else if(destination==='pause')showPause();else if(destination==='fall')showFall();else if(destination==='win')showWin();else hideDialog();
  }
  function secondaryDestination() {returnPanel=['menu','pause','fall','win'].includes(dialogType)?dialogType:'game';}
  function loadLevel(index,options={}) {
    if(!Number.isInteger(index)||index<0||index>=LEVELS.length)return false;
    if(dialog.open)dialog.close();dialogType=null;sceneSession=null;
    currentLevel=index;engine=new GameEngine(LEVELS[index]);
    if(options.restore!==false&&progress.runs[engine.level.id])engine.restoreSnapshot(progress.runs[engine.level.id]);
    cameraX=clamp(center(engine.state.player).x-CONFIG.width*.36,0,engine.level.width-CONFIG.width);
    screenAim={x:center(engine.state.player).x-cameraX+140,y:engine.state.player.y+60};
    engine.setAim({x:screenAim.x+cameraX,y:screenAim.y});
    clearInput();victoryHandled=false;scenesEnabled=options.scenes!==false;tutorialStartX=engine.state.player.x;
    lastHUD=-1;lastAutoSave=engine.state.frame;progress.current=index;
    document.body.classList.remove('in-scene');syncAudio();
    $('liveState').textContent='Сектор '+(index+1)+': '+engine.level.name;
    renderHUD();renderWeight();
    if(options.save!==false&&progress.hasStarted)checkpointSave();
    const scene=engine.level.introScene;
    if(scenesEnabled&&scene&&!progress.seenScenes.includes(scene))playScene(scene,()=>{hideDialog();toast(engine.level.hint||'H — подсказка по текущему сектору.');});
    return true;
  }
  function startNew(confirmed=false) {
    unlockAudio();
    if(progress.hasStarted&&!confirmed){
      confirmationReturn='menu';
      openDialog('confirm','<div class="dialog-kicker">НОВАЯ ИСТОРИЯ</div><h2 id="dialogTitle">Снова услышать сигнал?</h2><p class="subtitle">Путь по главам и контрольные точки начнутся заново. Выбранный облик и уже открытые аксессуары сохранятся.</p><div class="dialog-buttons"><button class="primary-button" data-dialog="new-confirm">Начать заново</button><button class="secondary-button" data-dialog="menu">Вернуться</button></div>');return;
    }
    const keep={cosmetics:{...progress.cosmetics},unlocks:[...progress.unlocks],sound:progress.sound,music:progress.music,volume:progress.volume};
    progress={...freshProgress(),...keep,hasStarted:true};journalMemory=null;save();loadLevel(0,{restore:false});
  }
  function continueGame() {
    unlockAudio();
    progress.hasStarted=true;
    const pending=progress.ending&&!progress.seenScenes.includes(progress.ending)&&progress.completed.includes(LEVELS[LEVELS.length-1].id);
    loadLevel(Math.min(progress.current,progress.unlocked-1),{scenes:!pending});
    if(migratedSave){toast('Путь из версии 2 сохранён. Новые маршруты начинаются с безопасного входа.');migratedSave=false;}
    if(pending){engine.state.mode='won';victoryHandled=true;playScene(progress.ending,showWin);}
  }
  function restart(full=false) {
    if(dialog.open)dialog.close();dialogType=null;sceneSession=null;
    document.body.classList.remove('in-scene');syncAudio();
    engine.reset(full?{full:true}:undefined);clearInput();victoryHandled=false;
    lastHUD=-1;lastAutoSave=engine.state.frame;tutorialStartX=engine.state.player.x;
    cameraX=clamp(center(engine.state.player).x-CONFIG.width*.36,0,engine.level.width-CONFIG.width);
    screenAim={x:center(engine.state.player).x-cameraX+130,y:engine.state.player.y+60};
    engine.setAim({x:screenAim.x+cameraX,y:screenAim.y});checkpointSave();renderWeight();
    toast(full?'Сектор начат заново.':engine.state.checkpointId?'Возвращение к последнему привалу.':'Возвращение к точке входа.');
  }
  function setLens(lens) {
    if(dialog.open||engine.state.mode!=='play')return false;
    if(lens===engine.state.lens)return true;
    const ok=engine.setLens(lens);if(ok){sound('lens');renderHUD();}else toast('Линза памяти откроется во второй главе.');
    return ok;
  }
  function showMenu() {
    checkpointSave();
    openDialog('menu','<div class="dialog-kicker">ЭХО ВНИМАНИЯ · 3.0<span>6 ГЛАВ / 24 СЕКТОРА</span></div><div class="menu-layout"><div><p class="menu-eyebrow">Тёплый ветер. Чужие письма. Дорога домой.</p><h2 id="dialogTitle" class="hero-title">Сады<br><em>памяти.</em></h2><p class="menu-description">Мира исчезла в садах Архива. Раскрой парус, слушай истории жителей и следуй за её письмами сквозь мир, который держится на твоём внимании.</p><div class="menu-buttons">'+(progress.hasStarted?'<button class="primary-button" data-dialog="continue">Продолжить · сектор '+pad(progress.current+1)+' <span>→</span></button>':'')+'<button class="'+(progress.hasStarted?'secondary-button':'primary-button')+'" data-dialog="new">Начать историю <span>→</span></button></div><p class="menu-note">Первое прохождение: ориентир 60–90 минут.<br>Поручения необязательны. Привалы сохраняют путь.</p></div><div class="menu-signal"><canvas id="menuAvatar" width="260" height="250" aria-label="Твой Токен"></canvas><span class="signal-caption">ИЛЬЯ / В ПОИСКАХ МИРЫ</span><button class="text-button" data-dialog="appearance">Настроить облик →</button></div></div><div class="menu-bottom"><button class="text-button" data-dialog="levels">Карта садов</button><button class="text-button" data-dialog="quests">Поручения</button><button class="text-button" data-dialog="settings">Сохранение ↗</button><button class="text-button" data-dialog="journal">Журнал · '+progress.memories.length+' записей</button><button class="text-button" data-dialog="help">Как играть</button><span>Внимание меняет мир.</span></div>');
    drawPreview('menuAvatar',true);
  }
  function showPause() {
    if(engine.state.mode!=='play')return;
    checkpointSave();returnPanel='game';
    openDialog('pause','<div class="dialog-kicker">ПАУЗА '+closeIcon+'</div><h2 id="dialogTitle">Сигнал подождёт.</h2><p class="subtitle">'+esc(engine.level.name)+' · '+timeLabel(engine.state.frame)+'<br>'+(engine.state.checkpointId?'Путь сохранён у последнего привала.':'Продолжение будет с начала сектора.')+'</p><div class="reading-pref"><button id="largeTextToggle" type="button" class="large-text-toggle" data-dialog="toggle-large-text" aria-pressed="'+largeTextEnabled+'"><span>Крупный текст</span><strong id="largeTextState">'+(largeTextEnabled?'Включён':'Выключен')+'</strong></button><p class="large-text-preview">Так будет выглядеть текст истории</p></div><div class="pause-grid"><button class="primary-button" data-dialog="close">Продолжить →</button><button class="secondary-button" data-dialog="restart">К привалу <kbd>R</kbd></button><button class="secondary-button" data-dialog="appearance">Облик <kbd>C</kbd></button><button class="secondary-button" data-dialog="journal">Журнал <kbd>J</kbd></button><button class="secondary-button" data-dialog="quests">Поручения <kbd>K</kbd></button><button class="secondary-button" data-dialog="settings">Перенести сохранение</button><button class="secondary-button" data-dialog="help">Подсказка <kbd>H</kbd></button><button class="secondary-button" data-dialog="levels">Карта глав</button></div><div class="pause-bottom"><button class="text-button" data-dialog="full-confirm">Сектор с начала</button><button class="text-button" data-dialog="menu">Главное меню</button></div>');
  }
  function showLevels() {
    if(!['levels','story'].includes(dialogType))secondaryDestination();
    const chapters=CHAPTERS.map((c,ci)=>{
      const buttons=LEVELS.map((l,i)=>({l,i})).filter(({l})=>l.chapter===ci).map(({l,i})=>'<button class="level-option '+(i===currentLevel?'active':'')+'" data-level="'+i+'" '+(i>=progress.unlocked?'disabled':'')+'><span>'+pad(i+1)+'</span><span><strong>'+esc(l.name)+'</strong><small>'+esc(l.subtitle)+'</small></span><span>'+(progress.completed.includes(l.id)?'✓':i>=progress.unlocked?'◇':'→')+'</span></button>').join('');
      return '<section class="chapter-card"><div class="chapter-heading"><span>ГЛАВА '+(ci+1)+'</span><h3>'+esc(chapterName(c))+'</h3></div>'+buttons+'</section>';
    }).join('');
    openDialog('levels','<div class="dialog-kicker">КАРТА АРХИВА '+closeIcon+'</div><h2 id="dialogTitle">Шесть глав до дома.</h2><p class="subtitle">Пройденные сектора можно исследовать снова. Новая глава открывает следующее правило мира.</p><div class="chapter-grid">'+chapters+'</div>');
  }
  function showHelp() {
    if(dialogType!=='help')secondaryDestination();
    const mechanics=[
      ['Плащ-парус · Shift','Со второго уровня удерживай Shift в воздухе: плащ замедлит падение. В полосах ветра парус поднимает героя. Отпусти Shift, чтобы опуститься.'],
      ['Жители и поручения · F / K','Подойди к жителю и нажми F. Знак ! — новое поручение, ? — пора вернуться, ✓ — помощь принята. Клавиша K открывает текущие задачи. За помощь восстанавливаются сады, открываются обходы и новые паруса.'],
      ['Внимание','Смотри на близкую опору. Если она яркая — на неё можно встать. Сначала прыгай с текущей, затем переводи взгляд.'],
      ['Линзы · E / 1 / 2','Со второй главы переключай Материю и Память. Меняй линзу на постоянном острове или закреплённой опоре.'],
      ['Ретрансляторы · F','С третьей главы подойди к устройству, выбери его слой, посмотри на него и нажми F. Это включает связанные мосты.'],
      ['Закрепление · Q','С четвёртой главы наведи мышь на яркую опору и нажми Q: она останется твёрдой на 4 секунды, даже при смене линзы. Перезарядка — 8 секунд.'],
      ['Нестабильные опоры','Трескающиеся платформы разрушаются, если задержаться. Закрепление останавливает их таймер.'],
      ['Течение и помехи','Движущаяся платформа несёт тебя; закрепление останавливает её. Красная зона опасна во время импульса. Дождись спокойной фазы или отключи её ретранслятор.'],
      ['Фрагменты и привалы','Медовые фрагменты нужны для выхода. Терракотовые письма раскрывают историю и открывают облики. Фонарь со скамейкой — привал: встань на его площадку, и путь сохранится. R возвращает к последнему привалу.']
    ];
    openDialog('help','<div class="dialog-kicker">ЭХО НА СВЯЗИ '+closeIcon+'</div><h2 id="dialogTitle">Небольшая подсказка.</h2><div class="current-hint"><strong>Сейчас: '+esc(engine.level.name)+'</strong><p>'+esc(engine.level.hint||engine.level.objective)+'</p></div><div class="key-guide"><span><kbd>A</kbd><kbd>D</kbd> движение</span><span><kbd>Пробел</kbd> прыжок</span><span>Мышь — внимание</span><span><kbd>R</kbd> к привалу</span><span><kbd>Esc</kbd> пауза</span><span><kbd>C</kbd> облик</span></div><div class="mechanics-guide">'+mechanics.map(([title,text])=>'<section><h3>'+title+'</h3><p>'+text+'</p></section>').join('')+'</div>'+(currentLevel===0?'<button class="secondary-button" data-dialog="tutorial">Повторить короткое обучение</button>':''));
  }
  function showAppearance() {
    if(dialogType!=='appearance')secondaryDestination();
    const titles={color:'Цвет корпуса',eyes:'Взгляд',hat:'Аксессуар',trail:'След движения',sail:'Плащ-парус'};
    const groups=Object.entries(CATALOG).map(([group,options])=>'<section class="cosmetic-section"><h3>'+titles[group]+'</h3><div class="cosmetic-grid">'+options.map((o)=>{
      const unlocked=isUnlocked(group,o),requirement=o.memories?o.memories+' записей':o.chapters?o.chapters+' глав':o.quests?o.quests+' поручений':'';
      return '<button class="cosmetic-option '+(progress.cosmetics[group]===o.id?'selected':'')+'" data-cosmetic-group="'+group+'" data-cosmetic="'+o.id+'" '+(!unlocked?'disabled':'')+' aria-pressed="'+(progress.cosmetics[group]===o.id)+'" title="'+esc(unlocked?o.name:'Откроется: '+requirement)+'">'+(o.value?'<i style="background:'+o.value+'"></i>':'')+'<span>'+esc(o.name)+'</span>'+(!unlocked?'<small>'+requirement+'</small>':'')+'</button>';
    }).join('')+'</div></section>').join('');
    openDialog('appearance','<div class="dialog-kicker">МАСТЕРСКАЯ ТОКЕНА '+closeIcon+'</div><h2 id="dialogTitle">В дорогу — в любимом плаще.</h2><div class="wardrobe-layout"><div class="avatar-preview"><canvas id="avatarPreview" width="240" height="220" aria-label="Предпросмотр внешности"></canvas><span>ТВОЙ ТОКЕН</span><p>Облик сохраняется сразу.<br>Способности остаются прежними.</p><div class="wardrobe-stats">'+progress.memories.length+' записей · '+Math.floor(progress.completed.length/4)+' глав</div></div><div>'+groups+'</div></div>');
    drawPreview('avatarPreview',false);
  }
  function showJournal(memoryId=null) {
    if(dialogType!=='journal'&&dialogType!=='story')secondaryDestination();
    if(memoryId)journalMemory=memoryId;
    const memories=progress.memories.map((id)=>{
      const m=MEMORIES[id];return '<button class="journal-entry '+(journalMemory===id?'selected':'')+'" data-memory="'+esc(id)+'"><span>◇</span><span><strong>'+esc(m.title||m.name||'Запись Миры')+'</strong><small>'+esc(m.author||m.speaker||'ФРАГМЕНТ ПАМЯТИ')+'</small></span></button>';
    }).join('');
    const scenes=progress.seenScenes.filter((id)=>SCENES[id]).map((id)=>'<button class="journal-entry" data-scene="'+esc(id)+'"><span>▷</span><span><strong>'+esc(SCENES[id].title)+'</strong><small>'+esc(SCENES[id].location||'РАЗГОВОР')+'</small></span></button>').join('');
    const memory=progress.memories.includes(journalMemory)?MEMORIES[journalMemory]:null;
    const memoryText=memory?(Array.isArray(memory.lines)?memory.lines.map((l)=>typeof l==='string'?l:l.text).join('\n\n'):memory.text||memory.body||''):'';
    openDialog('journal','<div class="dialog-kicker">ЖУРНАЛ СИГНАЛОВ '+closeIcon+'</div><h2 id="dialogTitle">То, что мы помним.</h2><p class="subtitle">Разговоры можно пересмотреть. Найденные фрагменты остаются здесь после падения.</p>'+(memory?'<article class="memory-reading"><span>ВОССТАНОВЛЕННАЯ ЗАПИСЬ</span><h3>'+esc(memory.title||memory.name)+'</h3><p>'+esc(memoryText).replace(/\n/g,'<br>')+'</p></article>':'')+'<div class="journal-columns"><section><h3>Записи · '+progress.memories.length+'/'+Object.keys(MEMORIES).length+'</h3>'+(memories||'<p class="empty-note">Ищи терракотовые письма на боковых маршрутах. Они открывают воспоминания и новые облики.</p>')+'</section><section><h3>Разговоры</h3>'+(scenes||'<p class="empty-note">История появится здесь после начала путешествия.</p>')+'</section></div>');
  }
  function playScene(id,onDone,replay=false) {
    const scene=SCENES[id];
    if(!scene){onDone?.();return;}
    sceneSession={id,index:0,onDone,replay};
    const focus=engine.level.npcs?.find((n)=>n.id===scene.visual?.focusNpc||n.characterId===scene.visual?.focusNpc);
    if(focus)cameraX=clamp(focus.x-CONFIG.width*.55,0,Math.max(0,engine.level.width-CONFIG.width));
    if(currentLevel===LEVELS.length-1&&['final-choice','ending-return','ending-open'].includes(id))cameraX=Math.max(0,engine.level.width-CONFIG.width);
    renderScene();
  }
  function renderScene() {
    const session=sceneSession;if(!session)return;
    const scene=SCENES[session.id],lines=scene.lines||[],line=lines[Math.min(session.index,Math.max(0,lines.length-1))]||{speaker:'narrator',text:''};
    const speaker=CHARACTERS[line.speaker]||{name:line.speaker||'Архив',color:'#73744c'};
    const name=typeof speaker==='string'?speaker:speaker.name||line.speaker;
    const color=(typeof speaker==='object'&&speaker.color)||'#73744c';
    const atChoice=Boolean(scene.choice)&&session.index>=lines.length;
    const choices=atChoice?'<div class="story-choice"><p>'+esc(scene.choice.prompt)+'</p>'+scene.choice.options.map((o)=>'<button class="choice-button" data-choice="'+esc(o.id)+'"><strong>'+esc(o.label)+'</strong><span>→</span></button>').join('')+'</div>':'';
    const nextLabel=session.index>=lines.length-1?(scene.choice?'Решить, что дальше':'Продолжить путь'):'Дальше';
    openDialog('story','<div class="scene-heading"><div class="dialog-kicker">'+esc(scene.location||'САДЫ ПАМЯТИ')+'<span>'+pad(Math.min(session.index+1,lines.length))+' / '+pad(lines.length)+'</span></div><h2 id="dialogTitle">'+esc(scene.title)+'</h2></div><div class="scene-conversation" style="--speaker:'+esc(color)+'"><div class="scene-portrait"><canvas id="scenePortrait" width="120" height="120" aria-label="'+esc(name)+'"></canvas><span>'+esc(name)+'</span></div><div class="scene-main">'+(atChoice?choices:'<div class="scene-speech"><strong>'+esc(name)+'</strong><p>'+esc(line.text)+'</p></div><div class="story-nav"><button class="text-button" data-dialog="scene-skip">Пропустить разговор</button><button class="primary-button" data-dialog="scene-next">'+nextLabel+' <span>→</span></button></div>')+'</div></div><p class="scene-footnote">'+(atChoice?'Tab — выбрать вариант · Enter / Пробел — подтвердить':'Enter / Пробел — дальше · разговор останется в журнале')+'</p>');
    sceneSession=session;drawPortrait(line.speaker);
  }
  function markScene(id,replay) {
    if(!replay&&!progress.seenScenes.includes(id))progress.seenScenes.push(id);
    if(!replay&&['ending-return','ending-open'].includes(id))progress.ending=id;
    save();
  }
  function finishScene() {
    const session=sceneSession;if(!session)return;
    markScene(session.id,session.replay);sceneSession=null;
    if(session.onDone)session.onDone();else hideDialog();
  }
  function nextSceneLine() {
    if(!sceneSession)return;
    const scene=SCENES[sceneSession.id];
    sceneSession.index++;
    if(sceneSession.index>=(scene.lines||[]).length&&!scene.choice)finishScene();else renderScene();
  }
  function skipScene() {
    if(!sceneSession)return;
    const scene=SCENES[sceneSession.id];
    if(scene.choice){sceneSession.index=(scene.lines||[]).length;renderScene();}else finishScene();
  }
  function chooseScene(id) {
    if(!sceneSession)return;
    const session=sceneSession,scene=SCENES[session.id],option=scene.choice?.options.find((o)=>o.id===id);
    if(!option)return;
    if(!session.replay&&['ending-return','ending-open'].includes(option.nextScene))progress.ending=option.nextScene;
    markScene(session.id,session.replay);
    if(option.nextScene)playScene(option.nextScene,session.onDone,session.replay);else finishScene();
  }
  function showWin() {
    const final=currentLevel===LEVELS.length-1,level=engine.level;
    const title=final?'Мира больше не одна.':'Сигнал стал ближе.';
    openDialog('win','<div class="dialog-kicker">'+(final?'ИСТОРИЯ ЗАВЕРШЕНА':'СЕКТОР '+pad(currentLevel+1)+' ПРОЙДЕН')+'</div><div class="dialog-art"><span>✓</span></div><h2 id="dialogTitle">'+title+'</h2><p class="subtitle">'+(final?'Ты прошёл все шесть глав. В Архиве остались записи и облики — к ним можно вернуться с карты.':esc(level.name)+' → '+esc(LEVELS[currentLevel+1].name))+'</p><div class="dialog-meta"><span>'+timeLabel(engine.state.frame)+'</span><span>ПАДЕНИЯ: '+engine.state.deaths+'</span><span>ЗАПИСИ: '+engine.state.memories+'</span></div><div class="dialog-buttons"><button class="primary-button" data-dialog="'+(final?'menu':'next')+'">'+(final?'Вернуться в меню':'Следующий сектор')+' →</button><button class="secondary-button" data-dialog="journal">Журнал</button></div>');
  }
  function terminal(result) {
    if(result.type==='jumped')sound('jump');
    if(result.type==='fallen') {
      checkpointSave();sound('fall');
      $('liveState').textContent='Связь прервана. Нажми R для возврата к привалу.';
      showFall();
    }
    if(result.type==='won'&&!victoryHandled){
      victoryHandled=true;const l=engine.level;
      if(!progress.completed.includes(l.id))progress.completed.push(l.id);
      progress.unlocked=Math.max(progress.unlocked,Math.min(LEVELS.length,currentLevel+2));
      if(!progress.best[l.id]||engine.state.frame<progress.best[l.id])progress.best[l.id]=engine.state.frame;
      awardCosmetics();checkpointSave();sound('won');
      const scene=l.outroScene;
      const final=currentLevel===LEVELS.length-1,pending=final&&progress.ending&&!progress.seenScenes.includes(progress.ending);
      if(scenesEnabled&&pending)playScene(progress.ending,showWin);
      else if(scenesEnabled&&scene&&(!progress.seenScenes.includes(scene)||(final&&!progress.ending)))playScene(scene,showWin);
      else showWin();
    }
  }
  function showFall() {
    openDialog('fall','<div class="dialog-kicker">ЭХО ДЕРЖИТ СВЯЗЬ</div><div class="dialog-art lost"><span>↶</span></div><h2 id="dialogTitle">Попробуем ещё раз.</h2><p class="subtitle">'+(engine.state.checkpointId?'Ты вернёшься к последнему привалу.':'Ты вернёшься к началу сектора.')+' Найденные фрагменты и включённые мосты сохранятся.</p><div class="dialog-buttons"><button class="primary-button" data-dialog="restart">К привалу <kbd>R</kbd></button><button class="secondary-button" data-dialog="help">Подсказка</button></div>');
  }
  function handleEvents(events) {
    let changed=false;
    for(const e of events||[]){
      if(e.type==='collect'){
        if(e.itemType==='memory'){
          const item=engine.level.items.find((i)=>i.id===e.id),id=e.storyId||item?.storyId;
          if(id&&MEMORIES[id]&&!progress.memories.includes(id))progress.memories.push(id);
          toast('Запись восстановлена. Открой журнал: J.');awardCosmetics();
        }else if(e.itemType==='quest')toast('Находка для поручения. Подробности — K.');
        else toast('Фрагмент найден · '+engine.state.keys+'/'+(engine.level.portal.requiredKeys||0));
        changed=true;sound('collect');
      }else if(e.type==='checkpoint'){toast('Привал сохранён. Здесь можно перевести дух.');changed=true;sound('collect');}
      else if(e.type==='relay'){toast('Ретранслятор включён. Связанный мост восстановлен.');changed=true;sound('lens');}
      else if(e.type==='freeze'){toast('Опора закреплена на 4 секунды.');sound('lens');}
      else if(e.type==='npc'){
        changed=true;
        if(e.sceneId)playScene(e.sceneId,()=>{hideDialog();renderWeight();});
      }
      else if(e.type==='quest-ready'){toast('Всё готово! Вернись к жителю: F.');changed=true;}
      else if(e.type==='quest-progress'){changed=true;}
      else if(e.type==='quest-complete'){
        if(!progress.completedQuests.includes(e.id))progress.completedQuests.push(e.id);
        awardCosmetics();toast(e.rewardText||'Поручение завершено. В саду стало немного теплее.');sound('won');changed=true;
      }
      else if(e.type==='portal-locked')toast('Выход ждёт все фрагменты и ретрансляторы. Сверь цель или нажми H.');
    }
    if(changed)checkpointSave();
  }
  function step(input={}) {
    const active=!engine.state.paused&&engine.state.mode==='play';
    const result=engine.step(input);
    if(engine.state.gliding&&!progress.glideHint){progress.glideHint=true;save();}
    if(active)progress.totalFrames++;
    const target=clamp(center(engine.state.player).x-CONFIG.width*.36,0,engine.level.width-CONFIG.width);
    cameraX+=(target-cameraX)*(reducedMotion?1:.14);if(Math.abs(target-cameraX)<.01)cameraX=target;
    handleEvents(result.events);tutorialTick(result);terminal(result);renderWeight();
    if(engine.state.frame-lastHUD>=6||result.type==='won'||result.type==='fallen'){renderHUD();lastHUD=engine.state.frame;}
    if(active&&engine.state.frame-lastAutoSave>=300){checkpointSave();lastAutoSave=engine.state.frame;}
    return result;
  }

  $('matterButton').addEventListener('click',()=>setLens('matter'));
  $('memoryButton').addEventListener('click',()=>setLens('memory'));
  $('touchLens').addEventListener('click',()=>setLens(engine.state.lens==='matter'?'memory':'matter'));
  $('freezeButton').addEventListener('click',()=>{if(!dialog.open)freezeQueued=true;});
  $('touchFreeze').addEventListener('click',()=>{if(!dialog.open)freezeQueued=true;});
  $('touchInteract').addEventListener('click',()=>{if(!dialog.open)interactQueued=true;});
  $('restartButton').addEventListener('click',()=>restart());
  $('pauseButton').addEventListener('click',showPause);
  $('levelsButton').addEventListener('click',showLevels);
  $('brandLink').addEventListener('click',(e)=>{e.preventDefault();showMenu();});
  $('journalButton').addEventListener('click',()=>showJournal());
  $('questsButton').addEventListener('click',showQuests);
  $('questTracker').addEventListener('click',showQuests);
  $('appearanceButton').addEventListener('click',showAppearance);
  $('helpButton').addEventListener('click',showHelp);
  $('soundButton').addEventListener('click',()=>{progress.sound=!progress.sound;syncAudio();save();if(progress.sound){unlockAudio();sound('lens');}});
  $('musicButton').addEventListener('click',()=>{progress.music=!progress.music;syncAudio();save();if(progress.music)unlockAudio();});
  $('musicVolume').addEventListener('input',()=>{progress.volume=clamp(Number($('musicVolume').value)/100,0,1);syncAudio();save();unlockAudio();});
  $('abilityHint').addEventListener('click',(e)=>{if(e.target.closest('[data-glide-close]')){progress.glideHint=true;save();}});
  $('glideButton').addEventListener('pointerdown',(e)=>{e.preventDefault();if(!dialog.open&&engine.level.abilities?.glide){keys.add('glide');$('glideButton').setPointerCapture?.(e.pointerId);}});
  for(const type of ['pointerup','pointercancel','lostpointercapture'])$('glideButton').addEventListener(type,()=>keys.delete('glide'));
  $('saveFileInput').addEventListener('change',async()=>{
    const file=$('saveFileInput').files?.[0];if(!file)return;
    try{
      if(file.size>2e6)throw Error('Сохранение должно быть меньше 2 МБ.');
      const text=await file.text(),preview=parseSave(text);pendingImport=text;
      openDialog('import','<div class="dialog-kicker">ВОССТАНОВЛЕНИЕ ПУТИ</div><h2 id="dialogTitle">Загрузить это путешествие?</h2><p class="subtitle">Уровней пройдено: '+preview.completed.length+' из 24. Записей: '+preview.memories.length+'. Поручений: '+preview.completedQuests.length+'.<br>Текущий путь в этом браузере будет заменён. При необходимости сначала скачай его копию.</p><div class="dialog-buttons"><button class="primary-button" data-dialog="import-confirm">Загрузить</button><button class="secondary-button" data-dialog="settings">Отмена</button></div>');
    }catch(error){toast(error.message||'Не удалось прочитать файл сохранения.');}finally{$('saveFileInput').value='';}
  });
  $('tutorialCard').addEventListener('click',(e)=>{if(e.target.closest('[data-tutorial-skip]')){progress.tutorial.done=true;save();}});
  $('dialogContent').addEventListener('click',(event)=>{
    const target=event.target;
    const level=target.closest('[data-level]');
    if(level&&!level.disabled){const i=Number(level.dataset.level);if(i<progress.unlocked){progress.hasStarted=true;loadLevel(i);}return;}
    const cosmetic=target.closest('[data-cosmetic]');
    if(cosmetic&&!cosmetic.disabled){
      const group=cosmetic.dataset.cosmeticGroup,o=CATALOG[group]?.find((v)=>v.id===cosmetic.dataset.cosmetic);
      if(o&&isUnlocked(group,o)){progress.cosmetics[group]=o.id;save();showAppearance();}return;
    }
    const mem=target.closest('[data-memory]');if(mem){showJournal(mem.dataset.memory);return;}
    const scene=target.closest('[data-scene]');if(scene){playScene(scene.dataset.scene,()=>showJournal(),true);return;}
    const choice=target.closest('[data-choice]');if(choice){chooseScene(choice.dataset.choice);return;}
    const action=target.closest('[data-dialog]')?.dataset.dialog;
    if(action==='toggle-large-text')setLargeText(!largeTextEnabled);
    else if(action==='close')hideDialog();
    else if(action==='back')returnFromPanel();
    else if(action==='restart')restart();
    else if(action==='full-reset')restart(true);
    else if(action==='full-confirm'){
      confirmationReturn='pause';
      openDialog('confirm','<div class="dialog-kicker">СЕКТОР С НАЧАЛА</div><h2 id="dialogTitle">Вернуться к точке входа?</h2><p class="subtitle">Привалы, ключи и переключатели этого сектора начнутся заново. Записи в журнале и открытые облики останутся.</p><div class="dialog-buttons"><button class="primary-button" data-dialog="full-reset">Начать сектор</button><button class="secondary-button" data-dialog="pause">Отмена</button></div>');
    }
    else if(action==='levels')showLevels();
    else if(action==='next')loadLevel(currentLevel+1,{restore:false});
    else if(action==='menu')showMenu();
    else if(action==='pause')showPause();
    else if(action==='new')startNew();
    else if(action==='new-confirm')startNew(true);
    else if(action==='continue')continueGame();
    else if(action==='appearance')showAppearance();
    else if(action==='journal')showJournal();
    else if(action==='quests')showQuests();
    else if(action==='settings'){pendingImport=null;showSettings();}
    else if(action==='save-export')downloadSave();
    else if(action==='save-import')$('saveFileInput').click();
    else if(action==='import-confirm'&&pendingImport){const data=pendingImport;pendingImport=null;importSave(data);}
    else if(action==='help')showHelp();
    else if(action==='scene-next')nextSceneLine();
    else if(action==='scene-skip')skipScene();
    else if(action==='tutorial'){progress.tutorial={step:0,done:false};save();hideDialog();restart(true);}
  });
  function escapeDialog() {
    if(dialogType==='story'){skipScene();return;}
    if(dialogType==='pause'){hideDialog();return;}
    if(['levels','help','appearance','journal','quests','settings'].includes(dialogType)){returnFromPanel();return;}
    if(dialogType==='import'){pendingImport=null;showSettings();return;}
    if(dialogType==='confirm'){if(confirmationReturn==='pause')showPause();else showMenu();}
  }
  dialog.addEventListener('cancel',(e)=>{e.preventDefault();escapeDialog();});
  document.addEventListener('keydown',(event)=>{
    if(event.ctrlKey||event.metaKey||event.altKey)return;
    const code=event.code;
    if(!dialog.open&&event.target.closest?.('input,select,textarea,[contenteditable="true"]')&&code!=='Escape')return;
    if(!dialog.open&&event.target.closest?.('button,a')&&['Space','Enter'].includes(code))return;
    if(dialog.open){
      if(dialogType==='story'&&['Enter','Space'].includes(code)){
        const scene=SCENES[sceneSession?.id];
        const atChoice=sceneSession&&scene?.choice&&sceneSession.index>=(scene.lines||[]).length;
        if(atChoice){
          const focused=document.activeElement?.closest('[data-choice]');
          if(focused){event.preventDefault();if(!event.repeat)chooseScene(focused.dataset.choice);}
        }else{event.preventDefault();if(!event.repeat&&sceneSession)nextSceneLine();}
        return;
      }
      if(code==='Escape'){event.preventDefault();if(!event.repeat)escapeDialog();return;}
      if(code==='KeyR'&&['pause','fall'].includes(dialogType)&&!event.repeat){event.preventDefault();restart();}
      return;
    }
    if(!['KeyA','KeyD','ArrowLeft','ArrowRight','Space','ShiftLeft','ShiftRight','KeyR','KeyE','Digit1','Digit2','KeyQ','KeyF','KeyH','KeyJ','KeyK','KeyC','Escape','KeyP'].includes(code))return;
    event.preventDefault();
    if(code==='KeyA'||code==='ArrowLeft')keys.add('left');
    if(code==='KeyD'||code==='ArrowRight')keys.add('right');
    if(code==='ShiftLeft'||code==='ShiftRight')keys.add('glide');
    if(event.repeat)return;
    if(code==='Space')jumpQueued=true;
    else if(code==='KeyQ')freezeQueued=true;
    else if(code==='KeyF')interactQueued=true;
    else if(code==='KeyR')restart();
    else if(code==='KeyE')setLens(engine.state.lens==='matter'?'memory':'matter');
    else if(code==='Digit1')setLens('matter');
    else if(code==='Digit2')setLens('memory');
    else if(code==='KeyH')showHelp();
    else if(code==='KeyJ')showJournal();
    else if(code==='KeyK')showQuests();
    else if(code==='KeyC')showAppearance();
    else if(code==='Escape'||code==='KeyP')showPause();
  });
  document.addEventListener('keyup',(e)=>{
    if(e.code==='KeyA'||e.code==='ArrowLeft')keys.delete('left');
    if(e.code==='KeyD'||e.code==='ArrowRight')keys.delete('right');
    if(e.code==='ShiftLeft'||e.code==='ShiftRight')keys.delete('glide');
  });
  function point(event){
    const rect=canvas.getBoundingClientRect();if(!rect.width||!rect.height)return;
    screenAim={x:(event.clientX-rect.left)*CONFIG.width/rect.width,y:(event.clientY-rect.top)*CONFIG.height/rect.height};
    pointerVisible=true;
    if(!dialog.open){engine.setAim({x:screenAim.x+cameraX,y:screenAim.y});renderWeight();}
  }
  canvas.addEventListener('pointermove',point);
  canvas.addEventListener('pointerdown',(e)=>{point(e);canvas.focus({preventScroll:true});if(e.pointerType==='touch')canvas.setPointerCapture?.(e.pointerId);});
  canvas.addEventListener('pointerleave',()=>{pointerVisible=false;});
  document.querySelectorAll('[data-touch]').forEach((button)=>{
    button.addEventListener('pointerdown',(e)=>{e.preventDefault();button.setPointerCapture?.(e.pointerId);if(dialog.open)return;if(button.dataset.touch==='jump')jumpQueued=true;else keys.add(button.dataset.touch);});
    for(const type of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(type,()=>keys.delete(button.dataset.touch));
  });
  window.addEventListener('blur',()=>{clearInput();if(!dialog.open&&progress.hasStarted)showPause();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){checkpointSave();if(!dialog.open&&progress.hasStarted)showPause();}syncAudio();});
  window.addEventListener('pagehide',()=>{checkpointSave();music.setSuspended(true);});
  window.addEventListener('pageshow',syncAudio);

  function roundOn(c,x,y,w,h,r=4){
    r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);
    c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);c.lineTo(x+r,y+h);
    c.quadraticCurveTo(x,y+h,x,y+h-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath();
  }
  function drawToken(c,x,y,scale,time,look={x:.4,y:0},air=false,vx=0,vy=0) {
    const outfit=progress.cosmetics,color=CATALOG.color.find((o)=>o.id===outfit.color)?.value||'#edf9ff';
    c.save();c.translate(x,y);c.scale(scale,scale);
    if(air&&outfit.trail!=='none'){
      const direction=vx>=0?-1:1;
      for(let i=1;i<=5;i++){
        c.globalAlpha=.16*(1-i/6);c.fillStyle=color;
        if(outfit.trail==='stars'){
          const xx=16+direction*i*8,yy=18+Math.sin(i*1.6+time*3)*8;
          c.fillRect(xx-1,yy-3,2,6);c.fillRect(xx-3,yy-1,6,2);
        }else if(outfit.trail==='ribbon'){roundOn(c,direction*i*5,10-i*vy*.15,26,12,5);c.fill();}
        else{roundOn(c,direction*i*3,5-i*vy*.3,28-i*2,28-i*2,3);c.fill();}
      }c.globalAlpha=1;
    }
    c.shadowColor='#86745130';c.shadowBlur=3; c.fillStyle=color;roundOn(c,0,0,32,32,5);c.fill();c.shadowBlur=0;
    const sheen=c.createLinearGradient(0,0,0,32);sheen.addColorStop(0,'#ffffff60');sheen.addColorStop(1,'#ffffff00');
    c.fillStyle=sheen;roundOn(c,1,1,30,30,4);c.fill();
    c.strokeStyle=color;c.globalAlpha=.2;c.lineWidth=.8;roundOn(c,-4,-4,40,40,7);c.stroke();c.globalAlpha=1;
    const ex=16+look.x*4,ey=16+look.y*3;
    c.fillStyle='#5a4932';
    if(outfit.eyes==='round'||outfit.eyes==='wide'){
      const r=outfit.eyes==='wide'?3.2:2.4;
      for(const dx of [-5,5]){c.beginPath();c.arc(ex+dx,ey,r,0,Math.PI*2);c.fill();c.fillStyle='#fff';c.fillRect(ex+dx,ey-1,1,1);c.fillStyle='#5a4932';}
      if(outfit.eyes==='wide'){c.beginPath();c.arc(ex,ey+8,2,0,Math.PI*2);c.fill();}
    }else if(outfit.eyes==='sleepy'){
      c.strokeStyle='#5a4932';c.lineWidth=2;c.beginPath();c.moveTo(ex-8,ey);c.lineTo(ex-2,ey+1);c.moveTo(ex+2,ey+1);c.lineTo(ex+8,ey);c.stroke();
    }else{
      roundOn(c,ex-8,ey-3,16,7,2);c.fill();c.fillStyle=engine?.state.lens==='memory'?'#bc7754':'#8f9a5c';c.fillRect(ex+2,ey-1,3,2);
    }
    c.fillStyle='#675638';c.globalAlpha=.24;c.fillRect(6,28,5,3);c.fillRect(21,28,5,3);c.globalAlpha=1;
    c.strokeStyle='#a1aabc';c.fillStyle='#997753';c.lineWidth=2;
    if(outfit.hat==='antenna'){
      c.beginPath();c.moveTo(16,0);c.lineTo(16,-8);c.stroke();c.fillStyle='#ffe0a2';c.beginPath();c.arc(16,-10,3,0,Math.PI*2);c.fill();
    }else if(outfit.hat==='headphones'){
      c.beginPath();c.arc(16,10,19,Math.PI,0);c.stroke();roundOn(c,-5,9,6,12,2);c.fill();roundOn(c,31,9,6,12,2);c.fill();
    }else if(outfit.hat==='cap'){
      c.fillStyle='#a77855';roundOn(c,0,-6,32,10,5);c.fill();c.fillRect(19,1,20,3);c.fillStyle='#d9bd87';c.fillRect(8,-3,6,2);
    }else if(outfit.hat==='crown'){
      c.fillStyle='#f8cb78';c.beginPath();c.moveTo(2,0);c.lineTo(0,-11);c.lineTo(10,-6);c.lineTo(16,-16);c.lineTo(22,-6);c.lineTo(32,-11);c.lineTo(30,0);c.closePath();c.fill();
      c.fillStyle='#f68fb5';c.fillRect(14,-6,4,4);
    }else if(outfit.hat==='halo'){
      c.strokeStyle='#fff1b1';c.lineWidth=1.5;c.shadowColor='#ffe6a1';c.shadowBlur=8;c.beginPath();c.ellipse(16,-9,16,5,0,0,Math.PI*2);c.stroke();
    }
    c.restore();
  }
  function drawSail(c,x,y,scale,time){
    const option=CATALOG.sail.find((o)=>o.id===progress.cosmetics.sail)||CATALOG.sail[0];
    c.save();c.translate(x+16*scale,y+12*scale);c.scale(scale,scale);
    const sway=reducedMotion?0:Math.sin(time*2.7)*2;
    c.strokeStyle='#756344';c.lineWidth=1;
    c.beginPath();c.moveTo(-11,0);c.lineTo(-38,-40+sway);c.moveTo(11,0);c.lineTo(38,-40+sway);c.stroke();
    c.fillStyle=option.value;c.beginPath();c.moveTo(-41,-39+sway);c.quadraticCurveTo(-25,-75,0,-68+sway);c.quadraticCurveTo(25,-75,41,-39+sway);c.quadraticCurveTo(21,-47,0,-37+sway);c.quadraticCurveTo(-21,-47,-41,-39+sway);c.closePath();c.fill();c.stroke();
    c.globalAlpha=.5;c.strokeStyle='#fff5d5';c.beginPath();c.moveTo(0,-68+sway);c.lineTo(0,-38+sway);c.moveTo(-22,-59);c.lineTo(-20,-42);c.moveTo(22,-59);c.lineTo(20,-42);c.stroke();c.globalAlpha=1;
    if(option.id==='post'){c.strokeStyle='#bb7756';c.strokeRect(-8,-57,16,12);c.beginPath();c.moveTo(-8,-57);c.lineTo(0,-49);c.lineTo(8,-57);c.stroke();}
    if(option.id==='leaf'){c.strokeStyle='#5e7040';c.beginPath();c.moveTo(0,-61);c.lineTo(0,-44);c.moveTo(-9,-54);c.lineTo(0,-49);c.lineTo(9,-54);c.stroke();}
    if(option.id==='sunset'){c.fillStyle='#edcf87';c.beginPath();c.arc(0,-51,7,0,Math.PI*2);c.fill();}
    c.restore();
  }
  function drawNpcSprite(c,n,time,scale=1,speaking=false){
    const id=n.characterId||n.id,colors={ruta:['#b97758','#f0d8a2'],moss:['#7a8c53','#bac389'],til:['#8c7863','#cc9b64'],mira:['#c08262','#e8d0ad'],custodian:['#6d7561','#bdab80'],echo:['#cbb874','#f5e8bb'],narrator:['#a88e6b','#dfc99e']};
    const [coat,hat]=colors[id]||['#88926a','#e0cba3'];
    c.save();c.translate(n.x,n.y);c.scale(scale,scale);const bob=reducedMotion?0:Math.sin(time*2+(n.x||0))*.7;c.translate(0,bob);
    c.fillStyle='#493d2d';roundOn(c,5,39,7,5,2);c.fill();roundOn(c,19,39,7,5,2);c.fill();
    c.fillStyle=coat;roundOn(c,3,18,26,23,7);c.fill();
    c.strokeStyle='#594d36';c.lineWidth=2;c.beginPath();c.moveTo(3,24);c.lineTo(-1,speaking?17:34);c.moveTo(29,24);c.lineTo(34,speaking?18:32);c.stroke();
    c.fillStyle='#edd2a4';roundOn(c,6,2,20,20,7);c.fill();c.fillStyle='#51432c';c.fillRect(11,11,2,3);c.fillRect(20,11,2,3);
    c.strokeStyle='#966b4d';c.lineWidth=1;c.beginPath();c.moveTo(14,18);c.quadraticCurveTo(17,20,20,17);c.stroke();
    if(id==='moss'){
      c.fillStyle=hat;roundOn(c,-3,1,38,5,3);c.fill();roundOn(c,7,-8,18,12,4);c.fill();c.fillStyle='#657f43';c.beginPath();c.ellipse(20,-8,4,8,.7,0,Math.PI*2);c.fill();
    }else if(id==='ruta'){
      c.fillStyle=hat;roundOn(c,5,-4,23,9,4);c.fill();c.fillRect(21,3,10,3);c.strokeStyle='#78563c';c.lineWidth=3;c.beginPath();c.moveTo(4,21);c.lineTo(26,37);c.stroke();c.fillStyle='#e2bc82';roundOn(c,22,28,12,12,2);c.fill();
    }else if(id==='til'){
      c.fillStyle=hat;roundOn(c,5,-5,24,9,4);c.fill();c.fillStyle='#b7664d';c.fillRect(8,21,21,4);c.beginPath();c.moveTo(28,21);c.lineTo(40+Math.sin(time*2)*3,19);c.lineTo(36,25);c.lineTo(28,25);c.fill();
    }else if(id==='mira'){
      c.fillStyle='#664632';c.beginPath();c.arc(16,6,11,Math.PI,0);c.fill();c.fillRect(5,5,4,16);c.fillRect(24,5,4,16);c.fillStyle=hat;c.fillRect(7,23,20,3);
    }else if(id==='custodian'){
      c.strokeStyle='#897148';c.lineWidth=2;c.beginPath();c.moveTo(37,7);c.lineTo(37,44);c.stroke();c.fillStyle='#d5bc72';c.beginPath();c.arc(37,4,5,0,Math.PI*2);c.fill();
    }else if(id==='echo'){
      c.globalAlpha=.6;c.fillStyle=hat;for(const dx of [-5,35]){c.beginPath();c.ellipse(dx,19,8,15,dx<0?-.3:.3,0,Math.PI*2);c.fill();}c.globalAlpha=1;
    }
    c.fillStyle='#eed6aa';c.fillRect(14,27,3,3);c.restore();
  }
  function drawPortrait(id){
    const portrait=$('scenePortrait');if(!portrait)return;const c=portrait.getContext('2d');if(!c)return;
    c.clearRect(0,0,120,120);c.fillStyle='#e9dcba';c.beginPath();c.arc(60,60,55,0,Math.PI*2);c.fill();
    c.strokeStyle='#b5aa84';c.lineWidth=1;c.beginPath();c.arc(60,60,51,0,Math.PI*2);c.stroke();
    if(id==='ilya')drawToken(c,29,39,2,0,{x:.2,y:.1},false);
    else drawNpcSprite(c,{x:29,y:31,characterId:id},0,2,true);
  }
  function drawPreview(id,menu){
    const preview=$(id);if(!preview)return;const c=preview.getContext('2d');if(!c)return;
    const w=preview.width,h=preview.height;c.clearRect(0,0,w,h);
    c.fillStyle='#e6d9b8';roundOn(c,7,7,w-14,h-14,70);c.fill();
    c.fillStyle='#c2c69a';c.beginPath();c.ellipse(w*.5,h*.84,w*.43,h*.22,0,0,Math.PI*2);c.fill();
    c.fillStyle='#f8eaca';c.beginPath();c.arc(w*.75,h*.25,20,0,Math.PI*2);c.fill();
    for(let i=0;i<8;i++){c.strokeStyle='#9ca574';c.beginPath();c.moveTo(20+i*30,h*.85);c.lineTo(24+i*30,h*.85-15-(i%3)*9);c.stroke();}
    const scale=2.2,x=w/2-16*scale,y=h*.62;drawSail(c,x,y,scale,0);drawToken(c,x,y,scale,0,{x:.2,y:.1},false);
    c.font='10px Georgia, serif';c.textAlign='center';c.fillStyle='#746448';c.fillText(menu?'С попутным ветром.':'Твой плащ, твоя история.',w/2,h-12);
  }
  function drawTree(c,x,y,scale,palette,seed=0){
    c.save();c.translate(x,y);c.scale(scale,scale);c.strokeStyle='#8c7754';c.lineWidth=8;c.lineCap='round';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-4,-38,3,-80);c.moveTo(0,-33);c.lineTo(-24,-62);c.moveTo(1,-45);c.lineTo(26,-75);c.stroke();
    for(let i=0;i<7;i++){const a=i*2.4,r=i%2?25:38;c.fillStyle=i%3===0?palette.leaf:'#a2ac78';c.beginPath();c.ellipse(Math.cos(a)*r,-90+Math.sin(a)*r*.55,30,27,a,0,Math.PI*2);c.fill();}
    c.fillStyle='#bf7955';for(let i=0;i<4;i++){c.beginPath();c.arc(Math.cos(i*2.6+seed)*31,-93+Math.sin(i*2.8)*20,3.5,0,Math.PI*2);c.fill();}c.restore();
  }
  function drawBackground(time,level,palette){
    const t=reducedMotion?0:time*.001,night=level.chapter===4;
    const bg=ctx.createLinearGradient(0,0,0,720);bg.addColorStop(0,palette.top);bg.addColorStop(1,palette.bottom);ctx.fillStyle=bg;ctx.fillRect(0,0,1280,720);
    const sunX=1020-cameraX*.025;ctx.fillStyle=night?'#f0ddb0':'#fff0c8';ctx.beginPath();ctx.arc(sunX,115,night?31:47,0,Math.PI*2);ctx.fill();
    if(night){ctx.fillStyle=palette.top;ctx.beginPath();ctx.arc(sunX-13,105,29,0,Math.PI*2);ctx.fill();}
    for(let i=0;i<5;i++){const x=((i*317+150-cameraX*.04+t*3)%1650+1650)%1650-180,y=80+i%3*60;ctx.fillStyle=night?'#d7e6da14':'#fff5da65';ctx.beginPath();ctx.ellipse(x,y,95,16,0,0,Math.PI*2);ctx.ellipse(x+58,y-13,62,20,0,0,Math.PI*2);ctx.fill();}
    for(let layer=0;layer<3;layer++){
      ctx.fillStyle=night?['#78988b25','#72908232','#79947c38'][layer]:['#afb98b30','#a7b38340','#9ba77742'][layer];ctx.beginPath();ctx.moveTo(0,720);
      for(let x=0;x<=1320;x+=30){const y=365+layer*90+Math.sin((x+cameraX*(.04+layer*.025))*.004+layer*2)*48+Math.sin(x*.009+layer)*18;ctx.lineTo(x,y);}ctx.lineTo(1320,720);ctx.closePath();ctx.fill();
    }
    ctx.save();ctx.globalAlpha=night?.14:.24;
    for(let i=0;i<8;i++){const x=i*210-(cameraX*.12)%210,y=505+(i%3)*31;drawTree(ctx,x,y,.7+(i%3)*.14,palette,i);}
    ctx.restore();
    for(let i=0;i<35;i++){let x=((i*139+cameraX*.02+t*(i%2?4:-3))%1320+1320)%1320,y=125+(i*89)%500+Math.sin(t*.6+i)*7;ctx.fillStyle=night?'#f3d98299':'#fff2cd80';ctx.fillRect(x,y,night?2:1,night?2:1);}
    if(['river','rain','night'].includes(level.biome)){
      ctx.strokeStyle=night?'#b0c7ba25':'#eef1d850';ctx.lineWidth=1;
      for(let j=0;j<7;j++){ctx.beginPath();for(let x=0;x<1300;x+=20){const y=625+j*12+Math.sin(x*.012+t*.6+j)*3;if(!x)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.stroke();}
    }
  }
  function drawLandmark(mark,time,palette){
    const x=mark.x,y=mark.y,kind=mark.kind;ctx.save();ctx.globalAlpha=.8;
    if(kind==='tree'||kind==='canopy'){drawTree(ctx,x,y,kind==='canopy'?1.5:1,palette);}
    else if(kind==='windsock'||kind==='windmill'){
      ctx.strokeStyle='#8e7853';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y-88);ctx.stroke();ctx.fillStyle='#bd7954';
      if(kind==='windsock'){ctx.beginPath();ctx.moveTo(x,y-86);ctx.quadraticCurveTo(x+38,y-97+Math.sin(time*2)*4,x+74,y-78);ctx.lineTo(x+67,y-70);ctx.quadraticCurveTo(x+28,y-79,x,y-70);ctx.closePath();ctx.fill();ctx.strokeStyle='#f1d9a1';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x+23,y-87);ctx.lineTo(x+22,y-74);ctx.moveTo(x+46,y-84);ctx.lineTo(x+44,y-72);ctx.stroke();}
      else {ctx.translate(x,y-84);ctx.rotate(reducedMotion?0:time*.45);for(let i=0;i<4;i++){ctx.rotate(Math.PI/2);ctx.fillStyle=i%2?'#b7b17e':'#d5bd85';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(40,8);ctx.lineTo(40,25);ctx.lineTo(8,15);ctx.closePath();ctx.fill();}}
    }else if(kind==='house'||kind==='workshop'||kind==='tower'){
      const h=kind==='tower'?165:90,w=kind==='tower'?62:116;ctx.fillStyle='#c4aa7f';roundOn(ctx,x-w/2,y-h,w,h,4);ctx.fill();ctx.strokeStyle='#9e8760';ctx.stroke();ctx.fillStyle='#b77356';ctx.beginPath();ctx.moveTo(x-w/2-13,y-h+2);ctx.lineTo(x,y-h-40);ctx.lineTo(x+w/2+13,y-h+2);ctx.closePath();ctx.fill();
      for(let i=0;i<(kind==='tower'?3:1);i++){ctx.fillStyle='#f6d88c';roundOn(ctx,x-11,y-h+20+i*39,22,25,7);ctx.fill();ctx.strokeStyle='#a08558';ctx.stroke();}
      ctx.fillStyle='#907e5b';roundOn(ctx,x+25,y-33,19,33,8);ctx.fill();
    }else if(kind==='gazebo'||kind==='glasshouse'){
      ctx.strokeStyle='#ad956e';ctx.lineWidth=3;ctx.fillStyle='#f1dfaa35';ctx.beginPath();ctx.moveTo(x-72,y);ctx.lineTo(x-72,y-80);ctx.quadraticCurveTo(x,y-165,x+72,y-80);ctx.lineTo(x+72,y);ctx.closePath();ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y-120);ctx.moveTo(x-72,y-62);ctx.lineTo(x+72,y-62);ctx.stroke();
    }else if(kind==='boat'){
      ctx.fillStyle='#9f7d55';ctx.beginPath();ctx.moveTo(x-65,y-22);ctx.lineTo(x+65,y-22);ctx.lineTo(x+43,y+8);ctx.lineTo(x-42,y+8);ctx.closePath();ctx.fill();ctx.strokeStyle='#746444';ctx.stroke();
    }else if(kind==='books'||kind==='reading'){
      for(let i=0;i<4;i++){ctx.fillStyle=['#a57554','#9ba37b','#d3ba88','#bc906e'][i];roundOn(ctx,x-32+(i%2)*3,y-i*10-10,64,9,2);ctx.fill();ctx.fillStyle='#eee0b7';ctx.fillRect(x-25+(i%2)*3,y-i*10-8,50,5);}
    }else if(kind==='clock'){
      ctx.strokeStyle='#99835c';ctx.lineWidth=6;ctx.fillStyle='#e9d8b0';ctx.beginPath();ctx.arc(x,y-52,42,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y-52);ctx.lineTo(x+17,y-68);ctx.moveTo(x,y-52);ctx.lineTo(x-12,y-72);ctx.stroke();
    }
    ctx.restore();
  }
  function drawCheckpoint(cp,time){
    const active=engine.state.checkpointId===cp.id,cx=cp.x+cp.w/2,cy=cp.y+cp.h;
    ctx.save();ctx.strokeStyle='#796747';ctx.lineWidth=3;ctx.fillStyle='#aa8a5d';roundOn(ctx,cx-17,cy-19,50,6,2);ctx.fill();roundOn(ctx,cx-17,cy-33,50,9,3);ctx.fill();ctx.beginPath();ctx.moveTo(cx-10,cy-16);ctx.lineTo(cx-10,cy);ctx.moveTo(cx+26,cy-16);ctx.lineTo(cx+26,cy);ctx.moveTo(cx-30,cy);ctx.lineTo(cx-30,cy-62);ctx.quadraticCurveTo(cx-29,cy-72,cx-17,cy-70);ctx.stroke();
    const glow=ctx.createRadialGradient(cx-17,cy-54,2,cx-17,cy-54,active?37:16);glow.addColorStop(0,active?'#ffe0a2b0':'#ffe3ad40');glow.addColorStop(1,'#ffe0a200');ctx.fillStyle=glow;ctx.fillRect(cx-60,cy-95,85,85);
    ctx.fillStyle=active?'#f4cd76':'#cfb37a';roundOn(ctx,cx-23,cy-64,13,19,3);ctx.fill();ctx.strokeStyle='#7d6843';ctx.lineWidth=1.5;ctx.stroke();ctx.beginPath();ctx.moveTo(cx-26,cy-66);ctx.lineTo(cx-7,cy-66);ctx.stroke();
    ctx.font='12px Georgia, serif';ctx.textAlign='center';ctx.fillStyle=engine.level.chapter===4?'#f0dfb8':'#615337';if(cx>cameraX-5&&cx<cameraX+1285)ctx.fillText(active?'Путь сохранён':'Привал',clamp(cx+5,cameraX+65,cameraX+1215),cy-82);ctx.restore();
  }
  function render(time){
    if(!engine||!ctx)return;
    const s=engine.state,p=s.player,q=center(p),level=engine.level,t=reducedMotion?0:time*.001,palette=PALETTES[level.chapter||0]||PALETTES[0];
    ctx.clearRect(0,0,1280,720);drawBackground(time,level,palette);ctx.save();ctx.translate(-cameraX,0);
    const visible=(o)=>(o.x+(o.w||200)>=cameraX-120&&o.x<=cameraX+1420);
    for(const mark of level.landmarks||[])if(visible(mark))drawLandmark(mark,t,palette);
    for(const wind of level.windZones||[]){
      if(!visible(wind))continue;ctx.save();const up=wind.lift>0;ctx.fillStyle=up?'#f3ebc11b':'#f3ebc10b';ctx.fillRect(wind.x,wind.y,wind.w,wind.h);ctx.strokeStyle='#fff4c997';ctx.lineWidth=1.5;
      for(let i=0;i<13;i++){const xx=wind.x+(i*59+t*(up?2:44))%wind.w,yy=wind.y+((i*71-t*(up?52:4))%wind.h+wind.h)%wind.h;ctx.beginPath();ctx.moveTo(xx,yy);ctx.quadraticCurveTo(xx+(up?3:12),yy-(up?13:3),xx+(up?0:24),yy-(up?30:0));ctx.stroke();}
      ctx.font='9px Georgia, serif';ctx.textAlign='center';ctx.fillStyle=level.chapter===4?'#f5dfb2':'#647849';ctx.fillText(up?'↑ Восходящий ветер · Shift':'→ Попутный ветер · Shift',wind.x+wind.w/2,wind.y+wind.h-12);ctx.restore();
    }
    for(const hazard of level.hazards||[]){
      if(!visible(hazard))continue;const disabled=(hazard.disabledByRelay&&s.relays.includes(hazard.disabledByRelay))||(hazard.disabledByQuest&&s.quests?.[hazard.disabledByQuest]==='done');
      const active=hazard.active&&!disabled;ctx.save();ctx.fillStyle=active?'#b66b4b28':'#79895b10';ctx.fillRect(hazard.x,hazard.y,hazard.w,hazard.h);ctx.strokeStyle=disabled?'#8b9b66':active?'#ae6246':'#b49a67';ctx.lineWidth=1.5;
      for(let xx=hazard.x+8;xx<hazard.x+hazard.w;xx+=16){ctx.beginPath();ctx.moveTo(xx,hazard.y+hazard.h);ctx.quadraticCurveTo(xx+8,hazard.y+hazard.h*.5,xx+(active?Math.sin(t*5+xx)*8:0),active?hazard.y:hazard.y+hazard.h-12);ctx.stroke();}
      ctx.font='8px Georgia, serif';ctx.textAlign='center';ctx.fillStyle=level.chapter===4?(active?'#f1b18c':'#dce4ad'):(active?'#9e4c35':'#6d754d');ctx.fillText(disabled?'Снова тихо':active?'ОПАСНЫЙ ПОРЫВ':'Тихая фаза',hazard.x+hazard.w/2,hazard.y-10);ctx.restore();
    }
    for(const platform of level.platforms){
      if(!visible(platform))continue;const view=engine.platformStates.get(platform.id)||{},k=center(platform),gate=view.relayLocked||view.questLocked;
      if(platform.motion){const m=platform.motion,bx=(platform.baseX??platform.x)+platform.w/2,by=(platform.baseY??platform.y)+platform.h/2;ctx.strokeStyle='#89795540';ctx.setLineDash([3,5]);ctx.beginPath();if(m.axis==='y'){ctx.moveTo(bx,by-m.amplitude);ctx.lineTo(bx,by+m.amplitude);}else{ctx.moveTo(bx-m.amplitude,by);ctx.lineTo(bx+m.amplitude,by);}ctx.stroke();ctx.setLineDash([]);}
      if(platform.permanent&&!gate){
        const depth=platform.floating||platform.relayAlcove?24:Math.min(66,30+platform.w*.1);ctx.fillStyle=palette.soil;ctx.strokeStyle='#8c775233';ctx.lineWidth=1;
        ctx.beginPath();ctx.moveTo(platform.x,platform.y+3);ctx.lineTo(platform.x+platform.w,platform.y+3);ctx.lineTo(platform.x+platform.w-9,platform.y+depth-10);ctx.quadraticCurveTo(k.x,platform.y+depth+20,platform.x+10,platform.y+depth-5);ctx.closePath();ctx.fill();ctx.stroke();
        ctx.fillStyle=palette.leaf;roundOn(ctx,platform.x-1,platform.y,platform.w+2,7,3);ctx.fill();ctx.fillStyle='#b6bd80';ctx.fillRect(platform.x+3,platform.y,platform.w-6,2);
        for(let xx=platform.x+14;xx<platform.x+platform.w-12;xx+=37){ctx.strokeStyle='#73854d';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(xx,platform.y);ctx.lineTo(xx-3,platform.y-6);ctx.moveTo(xx,platform.y);ctx.lineTo(xx+3,platform.y-4);ctx.stroke();if(xx%3<1){ctx.fillStyle='#e6c785';ctx.fillRect(xx-4,platform.y-7,3,3);}}
        if(!platform.floating&&platform.w>110){ctx.strokeStyle='#8d79534f';ctx.beginPath();ctx.moveTo(k.x,platform.y+depth);ctx.quadraticCurveTo(k.x+13,platform.y+depth+19,k.x-4,platform.y+depth+34);ctx.stroke();}
      }else{
        const base=gate?'#bba46d':platform.crumble?'#c28a61':platform.layer==='memory'?'#bd7b62':'#869761';
        ctx.save();ctx.strokeStyle=base;ctx.globalAlpha=gate?.4:view.collapsed?.14:view.activeLayer?.5:.2;ctx.setLineDash(gate?[7,3]:[3,5]);roundOn(ctx,platform.x,platform.y,platform.w,platform.h,3);ctx.stroke();ctx.setLineDash([]);ctx.restore();
        if(!gate&&!view.collapsed&&(view.weight>0||view.frozen)){
          ctx.save();ctx.globalAlpha=view.frozen?1:Math.max(.06,view.weight);ctx.fillStyle=view.frozen?'#ddb870':base;roundOn(ctx,platform.x,platform.y,platform.w,platform.h,3);ctx.fill();ctx.strokeStyle=view.solid?'#fff0c3':'#d4c18e';ctx.lineWidth=view.solid?2:1;ctx.stroke();ctx.fillStyle='#f3dfb18a';ctx.fillRect(platform.x+3,platform.y+3,platform.w-6,2);
          ctx.strokeStyle='#66583f45';ctx.lineWidth=1;for(let xx=platform.x+20;xx<platform.x+platform.w;xx+=28){ctx.beginPath();ctx.moveTo(xx,platform.y+3);ctx.lineTo(xx-2,platform.y+platform.h-2);ctx.stroke();}
          if(platform.crumble){ctx.strokeStyle='#784a31';ctx.beginPath();ctx.moveTo(k.x-14,platform.y);ctx.lineTo(k.x-3,platform.y+7);ctx.lineTo(k.x+5,platform.y+4);ctx.lineTo(k.x+14,platform.y+platform.h);ctx.stroke();ctx.fillStyle='#b8734b';ctx.fillRect(platform.x,platform.y+platform.h+4,platform.w*(1-clamp(view.crumbleRatio||0,0,1)),2);}
          if(view.frozen){ctx.strokeStyle='#f8e4a4';roundOn(ctx,platform.x-4,platform.y-4,platform.w+8,platform.h+8,5);ctx.stroke();}ctx.restore();
        }
        ctx.font='10px Georgia, serif';ctx.textAlign='center';ctx.fillStyle=level.chapter===4?'#e7d4a9':'#7b6e4c';ctx.fillText(gate?(platform.requiredQuest?'ПОМОГИ ЖИТЕЛЮ':'НУЖНО УСТРОЙСТВО'):view.frozen?'ЗАКРЕПЛЕНО':platform.motion?'ПЕРЕПРАВА':platform.crumble?'ХРУПКАЯ':platform.layer==='memory'?'ПАМЯТЬ':'МАТЕРИЯ',k.x,platform.y+platform.h+18);
      }
    }
    for(const r of level.restorations||[]){
      if(!visible(r))continue;const done=s.quests?.[r.questId]==='done';ctx.save();ctx.globalAlpha=done?1:.4;
      if(r.kind==='garden'){for(let i=0;i<7;i++){ctx.strokeStyle=done?'#698143':'#8c805b';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(r.x+i*12,r.y);ctx.lineTo(r.x+i*12,r.y-(done?14+i%3*6:7));ctx.stroke();if(done){ctx.fillStyle=i%2?'#d29a63':'#e5c586';ctx.beginPath();ctx.arc(r.x+i*12,r.y-14-i%3*6,4,0,Math.PI*2);ctx.fill();}}}
      else if(r.kind==='mailbox'){ctx.fillStyle='#99744f';ctx.fillRect(r.x+12,r.y-30,4,30);ctx.fillStyle=done?'#bb7754':'#95846a';roundOn(ctx,r.x,r.y-50,30,23,6);ctx.fill();ctx.fillStyle='#edd5a2';ctx.fillRect(r.x+5,r.y-40,20,3);if(done){ctx.fillStyle='#728a4b';ctx.fillRect(r.x+30,r.y-57,3,23);ctx.fillRect(r.x+31,r.y-57,10,7);}}
      else drawLandmark({...r,kind:'windmill'},done?t:0,palette);ctx.restore();
    }
    for(const cp of level.checkpoints||[])if(visible(cp))drawCheckpoint(cp,t);
    for(const relay of level.relays||[]){
      if(!visible(relay))continue;const active=s.relays.includes(relay.id),color=active?'#8eac5f':relay.layer==='memory'?'#b4785b':'#ad9864';ctx.save();ctx.fillStyle='#a88e66';ctx.strokeStyle='#786443';ctx.lineWidth=1.5;roundOn(ctx,relay.x,relay.y,relay.w,relay.h,4);ctx.fill();ctx.stroke();ctx.fillStyle='#e9d6a5';ctx.beginPath();ctx.arc(relay.x+relay.w/2,relay.y+relay.h/2,Math.min(relay.w,relay.h)*.3,0,Math.PI*2);ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(relay.x+relay.w/2,relay.y+relay.h/2);ctx.lineTo(relay.x+relay.w/2+(active?7:-6),relay.y+relay.h/2-7);ctx.stroke();ctx.font='8px Georgia, serif';ctx.textAlign='center';ctx.fillStyle=level.chapter===4?'#efd8a7':'#6e623f';ctx.fillText(active?'РАБОТАЕТ':'F · УСТРОЙСТВО',relay.x+relay.w/2,relay.y-12);ctx.restore();
    }
    for(const item of level.items||[]){
      if(s.collected.includes(item.id)||!visible(item))continue;const cx=item.x+item.w/2,cy=item.y+item.h/2+Math.sin(t*2+item.x)*2,isMemory=item.type==='memory',quest=item.type==='quest';ctx.save();ctx.translate(cx,cy);ctx.lineWidth=1.5;
      if(isMemory||quest){ctx.fillStyle=quest?'#c4cf91':'#e8c1a0';ctx.strokeStyle=quest?'#6c7d43':'#a35f48';roundOn(ctx,-10,-8,20,16,2);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(-9,-7);ctx.lineTo(0,0);ctx.lineTo(9,-7);ctx.stroke();ctx.fillStyle=quest?'#748447':'#b37455';ctx.fillRect(-2,-1,4,4);}
      else {ctx.fillStyle='#e4bc6c';ctx.strokeStyle='#a37d3c';ctx.beginPath();ctx.moveTo(0,-11);ctx.lineTo(9,0);ctx.lineTo(0,11);ctx.lineTo(-9,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#fff0c1';ctx.fillRect(-2,-5,2,7);}
      ctx.restore();
    }
    for(const zone of level.questZones||[]){
      if(!visible(zone)||s.visited?.includes(zone.id))continue;ctx.save();ctx.strokeStyle='#a78451';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(zone.x+zone.w/2,zone.y+zone.h/2+18);ctx.lineTo(zone.x+zone.w/2,zone.y+zone.h/2-18);ctx.stroke();ctx.fillStyle='#c48c60';ctx.beginPath();ctx.moveTo(zone.x+zone.w/2,zone.y+zone.h/2-18);ctx.lineTo(zone.x+zone.w/2+18,zone.y+zone.h/2-12);ctx.lineTo(zone.x+zone.w/2,zone.y+zone.h/2-6);ctx.closePath();ctx.fill();ctx.restore();
    }
    for(const npc of level.npcs||[]){
      if(!visible(npc))continue;const status=s.quests?.[npc.questId],focus=sceneSession&&SCENES[sceneSession.id]?.lines?.[sceneSession.index]?.speaker===npc.characterId;
      drawNpcSprite(ctx,npc,t,1,focus);const marker=status==='done'?'✓':status==='ready'?'?':status==='active'?'…':npc.questId?'!':'••';
      ctx.save();ctx.textAlign='center';ctx.fillStyle='#f3e7c8';roundOn(ctx,npc.x+4,npc.y-30,25,22,6);ctx.fill();ctx.strokeStyle='#aa9064';ctx.stroke();ctx.font='bold 14px Georgia, serif';ctx.fillStyle=status==='done'?'#66814a':'#ab6947';ctx.fillText(marker,npc.x+16,npc.y-14);ctx.font='11px Georgia, serif';ctx.fillStyle=level.chapter===4?'#f3dfb4':'#5f5036';ctx.fillText(npc.name,npc.x+16,npc.y-40);ctx.restore();
    }
    const exit=level.portal,ex=exit.x+exit.w/2,ey=exit.y+exit.h/2;
    if(currentLevel===LEVELS.length-1&&sceneSession&&['final-choice','ending-return','ending-open'].includes(sceneSession.id))drawNpcSprite(ctx,{x:Math.min(exit.x+exit.w+27,level.width-45),y:exit.y+exit.h-44,characterId:'mira'},t,1,true);
    ctx.save();ctx.fillStyle=s.portalReady?'#f4dfaa4d':'#9d876f1a';roundOn(ctx,exit.x,exit.y,exit.w,exit.h,Math.min(28,exit.w/2));ctx.fill();ctx.strokeStyle=s.portalReady?'#879153':'#a18c61';ctx.lineWidth=5;ctx.stroke();
    ctx.lineWidth=1;ctx.strokeStyle='#c9b17a';roundOn(ctx,exit.x-7,exit.y-6,exit.w+14,exit.h+10,Math.min(32,exit.w/2));ctx.stroke();for(let i=0;i<5;i++){ctx.fillStyle=i%2?'#a1a970':'#7f955c';ctx.beginPath();ctx.ellipse(exit.x-5+(i%2)*(exit.w+10),exit.y+12+i*13,4,8,i%2?-.4:.4,0,Math.PI*2);ctx.fill();}
    ctx.font='9px Georgia, serif';ctx.textAlign='center';ctx.fillStyle=level.chapter===4?'#f1dab0':'#6b6742';ctx.fillText(s.portalReady?(currentLevel===LEVELS.length-1?'МИРА РЯДОМ':'ДОРОГА ДАЛЬШЕ'):'НУЖНЫ ФРАГМЕНТЫ',ex,exit.y-25);ctx.font='26px Georgia';ctx.fillText(s.portalReady?'→':'◇',ex,ey+8);ctx.restore();
    const ax=s.aim.x-q.x,ay=s.aim.y-q.y,len=Math.hypot(ax,ay)||1,angle=Math.atan2(ay,ax),beamColor=s.lens==='memory'?'#bc7a59':'#829449';
    ctx.save();ctx.translate(q.x,q.y);ctx.rotate(angle);const cone=ctx.createLinearGradient(0,0,300,0);cone.addColorStop(0,beamColor+'19');cone.addColorStop(1,beamColor+'00');ctx.fillStyle=cone;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(290,-95);ctx.quadraticCurveTo(320,0,290,95);ctx.closePath();ctx.fill();ctx.strokeStyle=beamColor;ctx.globalAlpha=.4;ctx.setLineDash([3,6]);ctx.beginPath();ctx.moveTo(22,0);ctx.lineTo(Math.min(CONFIG.range,len),0);ctx.stroke();ctx.restore();
    if(s.mode!=='fallen'){if(s.gliding)drawSail(ctx,p.x,p.y,1,t);drawToken(ctx,p.x,p.y,1,t,{x:ax/len,y:ay/len},!p.grounded,p.vx,p.vy);}
    if(pointerVisible&&!dialog.open){ctx.save();ctx.strokeStyle=beamColor;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(s.aim.x,s.aim.y,7,0,Math.PI*2);ctx.stroke();ctx.fillStyle=beamColor;ctx.fillRect(s.aim.x-1,s.aim.y-1,2,2);ctx.restore();}
    ctx.restore();
    if(sceneSession){ctx.fillStyle='#4b453417';ctx.fillRect(0,0,1280,35);ctx.fillRect(0,685,1280,35);const scene=SCENES[sceneSession.id];ctx.font='italic 15px Georgia, serif';ctx.fillStyle=level.chapter===4?'#ead9b6':'#6e6245';ctx.textAlign='left';ctx.fillText(scene?.visual?.caption||scene?.location||'',25,24);}
    const now=typeof performance!=='undefined'?performance.now():Date.now();if(toastText&&now>toastUntil){$('gameToast').hidden=true;toastText='';}
  }
  function frame(time) {
    if(previousTime===null)previousTime=time;
    const delta=Math.min(100,Math.max(0,time-previousTime));previousTime=time;
    if(!engine.state.paused&&engine.state.mode==='play'){
      accumulator+=delta;
      while(accumulator>=1000/CONFIG.fps){
        const talk=interactQueued&&Boolean(engine.npcTarget?.());
        step({left:keys.has('left'),right:keys.has('right'),jumpPressed:jumpQueued,glideHeld:keys.has('glide'),freezePressed:freezeQueued,talkPressed:talk,interactPressed:interactQueued&&!talk,aim:{x:screenAim.x+cameraX,y:screenAim.y}});
        jumpQueued=false;freezeQueued=false;interactQueued=false;accumulator-=1000/CONFIG.fps;
        if(engine.state.mode!=='play'||engine.state.paused){accumulator=0;break;}
      }
    }else accumulator=0;
    render(time);samples++;sampleTime+=delta;if(sampleTime>=1000){fps=samples*1000/sampleTime;samples=0;sampleTime=0;}
    requestAnimationFrame(frame);
  }
  loadLevel(progress.current,{scenes:false,save:false});showMenu();requestAnimationFrame(frame);
  window.EchoAttention={
    version:'3.0.0',getState:()=>JSON.parse(JSON.stringify({levelIndex:currentLevel,...engine.state,cameraX,storageAvailable,dialogType})),
    getProgress:()=>JSON.parse(JSON.stringify(progress)),getEngine:()=>engine,
    loadLevel,step,restart,setLens,render,showMenu,showHelp,showAppearance,showJournal,showQuests,showSettings,showLevels,closeDialog:hideDialog,
    playScene,skipScene,nextSceneLine,chooseScene,checkpointSave,exportSave,importSave,
    getMusicState:()=>music.getState(),dispose:()=>music.dispose(),
    diagnostics:()=>({fps,fixedStepHz:CONFIG.fps,canvas:[canvas.width,canvas.height],cameraX}),
    catalog:JSON.parse(JSON.stringify(CATALOG))
  };
})();
