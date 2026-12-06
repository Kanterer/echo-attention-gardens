/* DOM/Canvas integration. Native browser layout, native-dialog behavior and FPS remain separate checks. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {JSDOM,VirtualConsole}=require('jsdom');
const {createCanvas}=require('@napi-rs/canvas');
const {LEVELS,CHAPTERS}=require('../game/levels.js');
const {SCENES,MEMORIES}=require('../game/story.js');
const {solveLevel,withOptionalMemories}=require('./route.cjs');
const root=path.resolve(__dirname,'..'),out=path.join(root,'tmp','qa-v3');
fs.mkdirSync(out,{recursive:true});
const html=fs.readFileSync(path.join(root,'PLAY.html'),'utf8'),STORAGE='echo-attention.progress.v3',READING_STORAGE='echo-attention.large-text.v1';
const report={version:require('../package.json').version,websimRevision:6,node:process.version,jsdom:require('jsdom/package.json').version,checks:[],errors:[],routes:[],
 limitation:'DOM и Canvas проверены в jsdom и @napi-rs/canvas. CSS, реальные диалоги браузера, FPS, длительное профилирование памяти и 60–90 минут первого прохождения человеком этим не подтверждаются.'};
const pass=(name)=>{report.checks.push(name);console.log('PASS',name);};
function setup({saved=null,legacy=null,v2=null,largeText=null,blocked=false}={}){
 const errors=[],vc=new VirtualConsole(),images=new Map();vc.on('jsdomError',(e)=>errors.push(String(e)));
 const dom=new JSDOM(html,{url:'https://echo-attention.test.invalid/',runScripts:'outside-only',pretendToBeVisual:true,virtualConsole:vc});
 const w=dom.window;let nextFrame=null;
 w.matchMedia=()=>({matches:true});
 w.HTMLCanvasElement.prototype.getContext=function(){if(!images.has(this))images.set(this,createCanvas(this.width||300,this.height||150));return images.get(this).getContext('2d');};
 w.HTMLCanvasElement.prototype.getBoundingClientRect=()=>({left:10,top:20,width:640,height:360,right:650,bottom:380});
 w.HTMLDialogElement.prototype.showModal=function(){this.setAttribute('open','');};
 w.HTMLDialogElement.prototype.close=function(){this.removeAttribute('open');this.dispatchEvent(new w.Event('close'));};
 w.requestAnimationFrame=(fn)=>{nextFrame=fn;return 1;};
 if(blocked)Object.defineProperty(w,'localStorage',{get(){throw new w.DOMException('Blocked','SecurityError');}});
 else{if(saved!==null)w.localStorage.setItem(STORAGE,saved);if(legacy!==null)w.localStorage.setItem('echo-attention.progress.v1',legacy);if(v2!==null)w.localStorage.setItem('echo-attention.progress.v2',v2);if(largeText!==null)w.localStorage.setItem(READING_STORAGE,largeText);}
 for(const s of w.document.querySelectorAll('script')){assert.equal(s.hasAttribute('src'),false);w.eval(s.textContent);}
 const app=w.EchoAttention;
 const key=(code,type='keydown',repeat=false)=>w.document.dispatchEvent(new w.KeyboardEvent(type,{code,key:code,repeat,bubbles:true,cancelable:true}));
 const click=(selector)=>{const el=w.document.querySelector(selector);assert.ok(el,selector);el.click();};
 const frame=(time)=>{assert.ok(nextFrame);nextFrame(time);};
 const shot=(name,canvasId='gameCanvas')=>{if(canvasId==='gameCanvas')app.render(1800);const im=images.get(w.document.getElementById(canvasId));assert.ok(im,canvasId);fs.writeFileSync(path.join(out,name+'.png'),im.toBuffer('image/png'));};
 const skip=()=>{let n=0;while(app.getState().dialogType==='story'){const btn=w.document.querySelector('[data-dialog="scene-skip"]');if(!btn)break;btn.click();if(++n>20)throw Error('Scene loop');}};
 return {w,app,key,click,frame,shot,skip,errors,images,close:()=>{app.dispose();report.errors.push(...errors);dom.window.close();}};
}
function seed(changes={}){
 return {version:3,hasStarted:true,current:0,unlocked:1,completed:[],best:{},runs:{},memories:[],seenScenes:[],ending:null,
 tutorial:{step:0,done:false},cosmetics:{color:'ice',eyes:'visor',hat:'none',trail:'mist',sail:'linen'},completedQuests:[],glideHint:false,unlocks:[],sound:false,music:true,volume:.22,totalFrames:0,...changes};
}
const ui=setup();
assert.equal(ui.app.version,'3.0.0');assert.equal(ui.app.getState().dialogType,'menu');assert.equal(ui.app.getState().paused,true);
assert.equal(ui.w.document.querySelector('[data-dialog="continue"]'),null);
assert.equal(ui.w.document.querySelectorAll('#contextPips i').length,6);
assert.deepEqual(Array.from(ui.app.diagnostics().canvas),[1280,720]);ui.shot('menu-avatar','menuAvatar');
pass('Автономная версия3.0 открывает главное меню, шесть глав и Canvas без внешних скриптов');

ui.click('[data-dialog="new"]');assert.equal(ui.app.getState().dialogType,'story');
const firstLine=ui.w.document.querySelector('.scene-speech').textContent;
ui.key('Enter','keydown',true);assert.equal(ui.w.document.querySelector('.scene-speech').textContent,firstLine);
ui.key('Enter');assert.notEqual(ui.w.document.querySelector('.scene-speech')?.textContent,firstLine);
ui.skip();assert.equal(ui.app.getState().dialogType,null);assert.equal(ui.app.getProgress().hasStarted,true);
assert.ok(ui.app.getProgress().seenScenes.includes(LEVELS[0].introScene));
assert.equal(ui.w.document.getElementById('tutorialCard').hidden,false);
pass('Новая история показывает диалог; Enter без автоповтора и пропуск сохраняют разговор в журнале');

ui.frame(0);ui.key('KeyD');ui.frame(20);assert.equal(ui.app.getState().player.x,LEVELS[0].start.x+4);
ui.key('KeyD','keyup');ui.frame(40);assert.equal(ui.app.getState().player.x,LEVELS[0].start.x+4);
for(let t=60;t<=500;t+=20){ui.key('KeyD');ui.frame(t);}ui.key('KeyD','keyup');
assert.ok(ui.app.getProgress().tutorial.step>=1);
ui.key('Space');ui.frame(520);assert.ok(ui.app.getState().player.vy<0);
assert.ok(ui.app.getProgress().tutorial.step>=2);
ui.key('Space','keydown',true);ui.frame(540);
assert.ok(ui.app.getState().player.vy>-11.4);
ui.click('[data-tutorial-skip]');assert.equal(ui.w.document.getElementById('tutorialCard').hidden,true);
ui.key('KeyH');assert.equal(ui.app.getState().dialogType,'help');
ui.click('[data-dialog="tutorial"]');assert.equal(ui.app.getProgress().tutorial.done,false);
assert.equal(ui.app.getState().player.x,LEVELS[0].start.x);
pass('Короткий туториал реагирует на движение и прыжок; его можно пропустить и повторить через H');

ui.w.document.getElementById('gameCanvas').dispatchEvent(new ui.w.MouseEvent('pointermove',{clientX:166,clientY:279,bubbles:true}));
assert.equal(ui.app.getState().aim.x,312);assert.equal(ui.app.getState().aim.y,518);
ui.key('Digit2');assert.equal(ui.app.getState().lens,'matter');
ui.key('KeyQ');ui.frame(0);ui.frame(20);assert.equal(ui.app.getState().freezeFrames,0);
ui.app.loadLevel(4,{restore:false,scenes:false});ui.key('KeyE');assert.equal(ui.app.getState().lens,'memory');
ui.click('#matterButton');assert.equal(ui.app.getState().lens,'matter');
pass('Мышь учитывает масштаб; способности закрыты в начале и линза открывается со второй главы');

ui.key('Escape');const paused=JSON.stringify(ui.app.getState());ui.key('KeyD');ui.key('Space');ui.frame(500);
assert.equal(JSON.stringify(ui.app.getState()),paused);
ui.key('Escape');assert.equal(ui.app.getState().paused,false);
ui.w.dispatchEvent(new ui.w.Event('blur'));assert.equal(ui.app.getState().dialogType,'pause');
ui.click('[data-dialog="appearance"]');ui.click('[data-dialog="back"]');assert.equal(ui.app.getState().dialogType,'pause');
const cancelledPosition=JSON.stringify(ui.app.getState().player);
ui.click('[data-dialog="full-confirm"]');assert.equal(ui.app.getState().dialogType,'confirm');
ui.key('Escape');assert.equal(ui.app.getState().dialogType,'pause');
assert.equal(JSON.stringify(ui.app.getState().player),cancelledPosition);
ui.click('[data-dialog="close"]');assert.equal(ui.app.getState().paused,false);
pass('Пауза/потеря фокуса останавливают физику; возврат из мастерской восстанавливает меню паузы');

ui.key('Escape');
const beforeReading=JSON.stringify(ui.app.getProgress());
assert.equal(ui.w.document.getElementById('largeTextToggle').getAttribute('aria-pressed'),'false');
ui.click('#largeTextToggle span');
assert.ok(ui.w.document.documentElement.classList.contains('large-text'));
assert.equal(ui.w.document.getElementById('largeTextState').textContent,'Включён');
assert.equal(ui.w.document.getElementById('largeTextToggle').getAttribute('aria-pressed'),'true');
assert.equal(ui.w.localStorage.getItem(READING_STORAGE),'1');
assert.equal(JSON.stringify(ui.app.getProgress()),beforeReading);
ui.click('[data-dialog="journal"]');ui.click('[data-dialog="back"]');
assert.equal(ui.w.document.getElementById('largeTextToggle').getAttribute('aria-pressed'),'true');
ui.click('#largeTextToggle strong');
assert.equal(ui.w.document.documentElement.classList.contains('large-text'),false);
assert.equal(ui.w.localStorage.getItem(READING_STORAGE),'0');
ui.click('#largeTextToggle');
ui.click('[data-dialog="close"]');
pass('WebSim v6: крупный текст переключается через вложенные элементы и после пересоздания диалога, не меняя игровой прогресс');

const readingReload=setup({saved:ui.w.localStorage.getItem(STORAGE),largeText:ui.w.localStorage.getItem(READING_STORAGE)});
assert.ok(readingReload.w.document.documentElement.classList.contains('large-text'));
readingReload.click('[data-dialog="continue"]');readingReload.skip();readingReload.key('Escape');
assert.equal(readingReload.w.document.getElementById('largeTextToggle').getAttribute('aria-pressed'),'true');
readingReload.click('[data-dialog="menu"]');readingReload.click('[data-dialog="new"]');
readingReload.click('[data-dialog="new-confirm"]');readingReload.skip();
assert.ok(readingReload.w.document.documentElement.classList.contains('large-text'));
assert.equal(readingReload.w.localStorage.getItem(READING_STORAGE),'1');
readingReload.close();
pass('WebSim v6: отдельная настройка крупного текста восстанавливается после загрузки и сохраняется при новой истории');

ui.app.showLevels();assert.equal(ui.w.document.querySelectorAll('.level-option').length,24);
assert.equal(ui.w.document.querySelectorAll('.level-option:disabled').length,23);
ui.click('[data-level="23"]');assert.equal(ui.app.getState().dialogType,'levels');
ui.app.closeDialog();ui.app.loadLevel(0,{restore:false,scenes:false});
for(let i=0;i<20;i++)ui.app.restart(true);
ui.frame(0);ui.key('KeyD');ui.frame(20);ui.key('KeyD','keyup');assert.equal(ui.app.getState().player.x,LEVELS[0].start.x+4);
pass('Карта содержит24сектора и блокирует закрытые;20повторов не дублируют ввод');

ui.key('KeyC');assert.equal(ui.app.getState().dialogType,'appearance');
ui.click('[data-cosmetic-group="color"][data-cosmetic="rose"]');
ui.click('[data-cosmetic-group="eyes"][data-cosmetic="round"]');
ui.click('[data-cosmetic-group="hat"][data-cosmetic="antenna"]');
ui.click('[data-cosmetic-group="trail"][data-cosmetic="none"]');
assert.equal(ui.w.document.querySelector('[data-cosmetic="crown"]').disabled,true);
ui.click('[data-cosmetic="crown"]');assert.equal(ui.app.getProgress().cosmetics.hat,'antenna');
ui.shot('wardrobe-avatar','avatarPreview');ui.click('[data-dialog="back"]');
ui.shot('tutorial-custom-token');ui.app.checkpointSave();
const cosmeticSave=ui.w.localStorage.getItem(STORAGE);
const reload=setup({saved:cosmeticSave});
assert.deepEqual(JSON.parse(JSON.stringify(reload.app.getProgress().cosmetics)),{color:'rose',eyes:'round',hat:'antenna',trail:'none',sail:'linen'});
assert.ok(reload.w.document.querySelector('[data-dialog="continue"]'));reload.close();
pass('Цвет, лицо, аксессуар и след меняются сразу и переживают загрузку; закрытые предметы выбрать нельзя');

ui.app.loadLevel(0,{restore:false,scenes:false});
const oldPhysics=JSON.stringify(ui.app.getState().player);ui.app.showAppearance();
ui.click('[data-cosmetic="amber"]');ui.click('[data-dialog="back"]');
assert.equal(JSON.stringify(ui.app.getState().player),oldPhysics);
pass('Кастомизация меняет отрисовку, сохраняя физические параметры персонажа');

for(const index of [0,2,8,12,17]){
 ui.app.loadLevel(index,{restore:false,scenes:false});
 const level=withOptionalMemories(LEVELS[index]);
 let shot=false;
 const run=solveLevel(level,{onStep(core,input,result){
   ui.app.step(input);ui.skip();
   if(core.state.frame%60===0||core.state.mode==='won'){
     const state=ui.app.getState();assert.equal(state.player.x,core.state.player.x);assert.equal(state.player.y,core.state.player.y);
     assert.equal(state.lens,core.state.lens);assert.equal(state.keys,core.state.keys);
   }
   if(!shot&&(index===0&&core.state.player.standingOn&&!core.level.platforms.find((p)=>p.id===core.state.player.standingOn).permanent||
       index===2&&core.state.windIds?.length||
       index===8&&(result.events||[]).some((e)=>e.type==='relay')||
       index===12&&(result.events||[]).some((e)=>e.type==='freeze')||
       index===17&&core.level.hazards.some((h)=>Math.abs(h.x-core.state.player.x)<400))){
     ui.shot('chapter-'+(Math.floor(index/4)+1)+'-mechanic');shot=true;
   }
 }});
 assert.equal(ui.app.getState().mode,'won');assert.equal(ui.app.getState().dialogType,'win');
 assert.ok(ui.app.getProgress().completed.includes(LEVELS[index].id));
 assert.equal(ui.app.getState().memories,3);
 report.routes.push({id:LEVELS[index].id,frames:run.game.state.frame});
}
pass('Пять представительных маршрутов проходят через standalone UI: обучение, парус/ветер, поручения, реле, Q, движение/пульсы и все записи');

assert.equal(ui.app.getProgress().memories.length,15);
ui.app.showAppearance();assert.equal(ui.w.document.querySelector('[data-cosmetic="halo"]').disabled,false);
assert.equal(ui.w.document.querySelector('[data-cosmetic="stars"]').disabled,false);
ui.click('[data-cosmetic="halo"]');ui.click('[data-dialog="back"]');
assert.equal(ui.app.getState().dialogType,'win');
ui.click('[data-dialog="journal"]');const mid=ui.app.getProgress().memories[0];
ui.click('[data-memory="'+mid+'"]');assert.ok(ui.w.document.querySelector('.memory-reading').textContent.includes(MEMORIES[mid].text));
ui.click('[data-dialog="back"]');assert.equal(ui.app.getState().dialogType,'win');
pass('Найденные записи открывают косметику и читаются в журнале; возврат ведёт к экрану завершения');

ui.app.loadLevel(8,{restore:true,scenes:false});const resumed=ui.app.getState();
assert.ok(resumed.checkpointId);assert.ok(resumed.keys>0);assert.ok(resumed.relays.length>0);
const checkpoint=ui.app.getEngine().level.checkpoints.find((c)=>c.id===resumed.checkpointId);
assert.equal(resumed.player.x,checkpoint.spawn.x);assert.equal(resumed.player.y,checkpoint.spawn.y);
ui.app.getEngine().state.player.y=900;ui.app.step({});
assert.equal(ui.app.getState().dialogType,'fall');ui.click('[data-dialog="help"]');ui.click('[data-dialog="back"]');
assert.equal(ui.app.getState().dialogType,'fall');ui.key('KeyR');
assert.equal(ui.app.getState().player.x,checkpoint.spawn.x);assert.equal(ui.app.getState().keys,resumed.keys);
assert.deepEqual(ui.app.getState().relays,resumed.relays);
assert.equal(ui.app.getState().deaths,resumed.deaths+1);
pass('Продолжение и R возвращают к безопасному маяку с ключами/реле; подсказка не ломает экран падения');

ui.app.loadLevel(12,{restore:true,scenes:false});ui.app.restart(true);
const startMarker=ui.w.document.querySelector('.route-player').getAttribute('style');
ui.app.getEngine().state.freezeCooldown=180;
for(let i=0;i<10;i++)ui.app.step({right:true});
assert.notEqual(ui.w.document.querySelector('.route-player').getAttribute('style'),startMarker);
assert.match(ui.w.document.getElementById('freezeLabel').textContent,/с/);
pass('Полный перезапуск сбрасывает часы интерфейса: путь и перезарядка продолжают обновляться');

const finalSeed=seed({current:23,unlocked:24,completed:LEVELS.slice(0,23).map((l)=>l.id),tutorial:{step:4,done:true}});
const finale=setup({saved:JSON.stringify(finalSeed)});finale.app.loadLevel(23,{restore:false,scenes:true});
finale.skip();
const finalRoute=solveLevel(withOptionalMemories(LEVELS[23]),{onStep(core,input){finale.app.step(input);if(finale.app.getState().mode!=='won')finale.skip();}});
assert.equal(finale.app.getState().dialogType,'story');finale.skip();
assert.equal(finale.w.document.querySelectorAll('[data-choice]').length,2);
finale.shot('final-reunion');
const choice=SCENES['final-choice'].choice.options[0];
finale.w.document.querySelector('[data-choice="'+choice.id+'"]').focus();finale.key('Enter');
assert.equal(finale.app.getProgress().ending,choice.nextScene);
const interrupted=setup({saved:finale.w.localStorage.getItem(STORAGE)});
interrupted.click('[data-dialog="continue"]');
assert.equal(interrupted.app.getState().dialogType,'story');
assert.equal(interrupted.w.document.querySelector('#dialogTitle').textContent,SCENES[choice.nextScene].title);
interrupted.skip();assert.equal(interrupted.app.getState().dialogType,'win');interrupted.close();
pass('Финальный выбор доступен с клавиатуры и сохраняется до окончания сцены; после перезагрузки сцена продолжается');
const returnText=finale.w.document.querySelector('.scene-speech').textContent;finale.skip();
assert.equal(finale.app.getProgress().ending,choice.nextScene);
assert.equal(finale.app.getState().dialogType,'win');
assert.equal(finale.w.document.getElementById('contextPercent').textContent,'100%');
assert.equal(finale.app.getProgress().completed.length,24);
report.routes.push({id:LEVELS[23].id,frames:finalRoute.game.state.frame});
pass('Последний сектор в standalone приводит к выбору судьбы Архива, сохранённой концовке и100%кампании');

finale.app.playScene('final-choice',()=>finale.app.showJournal(),true);finale.skip();
const second=SCENES['final-choice'].choice.options[1];finale.click('[data-choice="'+second.id+'"]');
assert.notEqual(finale.w.document.querySelector('.scene-speech').textContent,returnText);finale.skip();
assert.equal(finale.app.getProgress().ending,choice.nextScene);
assert.equal(finale.app.getState().dialogType,'journal');
pass('Две концовки различаются; пересмотр из журнала не переписывает выбранный финал');

const before=finale.app.getProgress();finale.app.showMenu();finale.click('[data-dialog="new"]');
assert.equal(finale.app.getState().dialogType,'confirm');assert.equal(finale.app.getProgress().completed.length,24);
finale.click('[data-dialog="menu"]');assert.equal(finale.app.getProgress().completed.length,before.completed.length);
pass('Новая игра требует подтверждения; отказ сохраняет пройденную кампанию');

const oldMemory=finale.app.getProgress().memories[0];
finale.app.showJournal(oldMemory);assert.ok(finale.w.document.querySelector('.memory-reading'));
finale.app.showMenu();finale.click('[data-dialog="new"]');finale.click('[data-dialog="new-confirm"]');finale.skip();
finale.app.showJournal();assert.equal(finale.app.getProgress().memories.length,0);
assert.equal(finale.w.document.querySelector('.memory-reading'),null);
pass('Новая история очищает прежнюю выбранную запись журнала и сохраняет открытые аксессуары');

const corrupt=setup({saved:JSON.stringify({version:3,hasStarted:true,current:NaN,unlocked:999,completed:['bad',null],memories:['bad'],seenScenes:['bad'],cosmetics:{color:'<script>',hat:'crown'},runs:{'last-light':{version:2,levelId:'last-light',checkpointId:'fake',collected:['fake'],frame:-100}}})});
assert.equal(corrupt.app.getProgress().current,0);assert.equal(corrupt.app.getProgress().completed.length,0);
assert.equal(corrupt.app.getProgress().cosmetics.color,'ice');assert.equal(corrupt.app.getProgress().cosmetics.hat,'none');
corrupt.app.loadLevel(0,{scenes:false});assert.equal(corrupt.app.getState().player.x,LEVELS[0].start.x);
corrupt.close();
const broken=setup({saved:'{broken'});assert.equal(broken.app.getProgress().hasStarted,false);broken.close();
pass('Повреждённое сохранение и неизвестные IDs/облики безопасно отбрасываются');

const legacyText=JSON.stringify({version:1,unlocked:4,completed:['encoder','attention','memory','decoder'],sound:false});
const legacy=setup({legacy:legacyText});assert.equal(legacy.app.getProgress().unlocked,1);
assert.equal(legacy.w.localStorage.getItem('echo-attention.progress.v1'),legacyText);legacy.close();
pass('Сохранение старой кампании1.0 остаётся целым и не выдаётся за прогресс24новыхкарт');

const denied=setup({blocked:true});denied.click('[data-dialog="new"]');denied.skip();
assert.equal(denied.app.getState().storageAvailable,false);
denied.key('Escape');denied.click('#largeTextToggle');
assert.ok(denied.w.document.documentElement.classList.contains('large-text'));
assert.equal(denied.w.document.getElementById('largeTextState').textContent,'Включён');
denied.click('[data-dialog="journal"]');denied.click('[data-dialog="back"]');denied.click('#largeTextToggle');
assert.equal(denied.w.document.documentElement.classList.contains('large-text'),false);
denied.click('[data-dialog="close"]');
pass('WebSim v6: при запрете localStorage крупный текст работает в текущей вкладке без исключений');
denied.key('KeyC');denied.click('[data-cosmetic="mint"]');denied.click('[data-dialog="back"]');
assert.equal(denied.app.getProgress().cosmetics.color,'mint');
denied.app.step({right:true});assert.equal(denied.app.getState().player.x,LEVELS[0].start.x+4);denied.close();
pass('При запрете localStorage игра и облик работают в текущей вкладке');

const v2Progress=seed({version:2,current:2,unlocked:4,completed:LEVELS.slice(0,3).map((l)=>l.id),
  memories:Object.keys(MEMORIES).slice(0,3),seenScenes:LEVELS.slice(0,3).map((l)=>l.introScene),
  cosmetics:{color:'rose',eyes:'round',hat:'antenna',trail:'none'},best:{[LEVELS[0].id]:123},
  runs:{[LEVELS[2].id]:{version:2,levelId:LEVELS[2].id,checkpointId:'obsolete',frame:888}},sound:true});
const v2Text=JSON.stringify(v2Progress),migration=setup({v2:v2Text});
assert.equal(migration.app.getProgress().version,3);assert.equal(migration.app.getProgress().current,3);
assert.equal(migration.app.getProgress().completed.length,3);assert.equal(migration.app.getProgress().unlocked,4);
assert.equal(migration.app.getProgress().memories.length,3);assert.equal(migration.app.getProgress().cosmetics.color,'rose');
assert.equal(migration.app.getProgress().cosmetics.sail,'linen');assert.equal(migration.app.getProgress().sound,true);
assert.equal(migration.app.getProgress().runs[LEVELS[2].id],undefined);
assert.ok(Object.values(migration.app.getProgress().runs).every((run)=>run.version===3&&run.frame===0&&run.checkpointId===null));
assert.deepEqual(JSON.parse(JSON.stringify(migration.app.getProgress().best)),{});
assert.equal(migration.w.localStorage.getItem('echo-attention.progress.v2'),v2Text);
migration.click('[data-dialog="continue"]');migration.skip();
assert.equal(migration.app.getState().levelIndex,3);assert.equal(migration.app.getState().player.x,LEVELS[3].start.x);
pass('Версия2 переносит три пройденных уровня, журнал и облик; продолжение идёт с четвёртого, старый файл сохранения не меняется');

const exported=migration.app.exportSave(),parsed=JSON.parse(exported);
assert.equal(parsed.format,'echo-attention-save');assert.equal(parsed.progress.version,3);
const transfer=setup();transfer.app.importSave(exported);
assert.equal(transfer.app.getProgress().completed.length,3);assert.equal(transfer.app.getProgress().cosmetics.color,'rose');
assert.equal(transfer.app.getState().dialogType,'menu');
const beforeInvalid=JSON.stringify(transfer.app.getProgress());
assert.throws(()=>transfer.app.importSave('{invalid'));assert.throws(()=>transfer.app.importSave('{"version":99}'));
assert.equal(JSON.stringify(transfer.app.getProgress()),beforeInvalid);
transfer.app.importSave(v2Text);assert.equal(transfer.app.getProgress().current,3);
pass('Экспорт и импорт JSON переносят путь между файлами; версии2/3 принимаются, повреждённый импорт сохраняет текущий путь');
migration.close();transfer.close();

const qUI=setup();qUI.click('[data-dialog="new"]');qUI.skip();
const qid=LEVELS[0].quests[0].id;
assert.equal(qUI.app.getEngine().npcTarget().name,'Рута');
qUI.frame(0);qUI.key('KeyF');qUI.frame(20);
assert.equal(qUI.app.getState().quests[qid],'active');assert.equal(qUI.app.getState().dialogType,'story');
assert.ok(qUI.w.document.body.classList.contains('in-scene'));
qUI.shot('first-npc-portrait','scenePortrait');
const questPaused=JSON.stringify(qUI.app.getState().player);qUI.frame(400);
assert.equal(JSON.stringify(qUI.app.getState().player),questPaused);qUI.skip();
assert.ok(qUI.app.getState().checkpointId);assert.match(qUI.w.document.getElementById('checkpointLabel').textContent,/ПРИВАЛ/);
assert.equal(qUI.w.document.getElementById('questTracker').hidden,false);
qUI.key('KeyK');assert.equal(qUI.app.getState().dialogType,'quests');
assert.ok(qUI.w.document.querySelector('.quest-card.active'));qUI.key('Escape');
assert.equal(qUI.app.getState().dialogType,null);
const activeSave=qUI.w.localStorage.getItem(STORAGE),questReload=setup({saved:activeSave});
questReload.click('[data-dialog="continue"]');questReload.skip();
assert.equal(questReload.app.getState().quests[qid],'active');questReload.close();
pass('NPC виден с первого уровня: F принимает поручение и открывает сцену с портретом; K и перезагрузка сохраняют активную задачу');

qUI.app.restart(true);
solveLevel(withOptionalMemories(LEVELS[0]),{onStep(core,input){qUI.app.step(input);qUI.skip();}});
assert.equal(qUI.app.getState().quests[qid],'done');
assert.ok(qUI.app.getProgress().completedQuests.includes(qid));
assert.equal(qUI.app.getProgress().completedQuests.length,1);
qUI.app.showQuests();assert.ok(qUI.w.document.querySelector('.quest-card.done'));qUI.click('[data-dialog="back"]');
qUI.app.showAppearance();assert.equal(qUI.w.document.querySelector('[data-cosmetic="leaf"]').disabled,false);
qUI.click('[data-cosmetic="leaf"]');assert.equal(qUI.app.getProgress().cosmetics.sail,'leaf');qUI.shot('leaf-sail-avatar','avatarPreview');
const questTransfer=setup({saved:qUI.w.localStorage.getItem(STORAGE)});
assert.equal(questTransfer.app.getProgress().completedQuests.length,1);assert.equal(questTransfer.app.getProgress().cosmetics.sail,'leaf');
questTransfer.close();qUI.close();
pass('Реальный маршрут первого поручения приводит к сдаче и награде; листовой парус открывается и сохраняется вместе с завершённым квестом');

const glider=setup({saved:JSON.stringify(seed({current:1,unlocked:3}))});
glider.app.loadLevel(1,{restore:false,scenes:false});
assert.equal(glider.w.document.getElementById('glideButton').disabled,false);
assert.equal(glider.w.document.getElementById('abilityHint').hidden,false);
glider.frame(0);glider.key('Space');glider.key('ShiftLeft');glider.frame(20);glider.frame(40);
assert.equal(glider.app.getState().gliding,true);assert.equal(glider.app.getProgress().glideHint,true);
assert.equal(glider.w.document.getElementById('abilityHint').hidden,true);
glider.key('ShiftLeft','keyup');glider.frame(60);assert.equal(glider.app.getState().gliding,false);
glider.key('ShiftLeft');glider.frame(80);assert.equal(glider.app.getState().gliding,true);
glider.key('Escape');const parked=JSON.stringify(glider.app.getState().player);glider.frame(1000);
assert.equal(JSON.stringify(glider.app.getState().player),parked);assert.equal(glider.app.getMusicState().suspended,true);
glider.key('Escape');glider.frame(1020);glider.frame(1040);assert.equal(glider.app.getState().gliding,false);
pass('Shift раскрывает парус со второго уровня, отпускание убирает его; пауза замораживает полёт и очищает удерживаемую клавишу');

const audioState=glider.app.getMusicState();assert.equal(audioState.enabled,true);assert.equal(audioState.volume,.22);
glider.click('#musicButton');assert.equal(glider.app.getMusicState().enabled,false);
glider.click('#soundButton');assert.equal(glider.app.getMusicState().effectsEnabled,true);
const slider=glider.w.document.getElementById('musicVolume');slider.value='37';slider.dispatchEvent(new glider.w.Event('input',{bubbles:true}));
assert.equal(glider.app.getMusicState().volume,.37);assert.equal(glider.app.getProgress().volume,.37);
const onSlider=new glider.w.KeyboardEvent('keydown',{code:'ArrowRight',key:'ArrowRight',bubbles:true,cancelable:true});slider.dispatchEvent(onSlider);
assert.equal(onSlider.defaultPrevented,false);const px=glider.app.getState().player.x;glider.frame(1060);assert.equal(glider.app.getState().player.x,px);
const buttonSpace=new glider.w.KeyboardEvent('keydown',{code:'Space',key:' ',bubbles:true,cancelable:true});glider.w.document.getElementById('musicButton').dispatchEvent(buttonSpace);
assert.equal(buttonSpace.defaultPrevented,false);
glider.click('#musicButton');assert.equal(glider.app.getMusicState().enabled,true);
glider.app.playScene(LEVELS[1].introScene);assert.equal(glider.app.getMusicState().ducked,true);glider.skip();
assert.equal(glider.app.getMusicState().ducked,false);
glider.close();
pass('Музыка, громкость и эффекты независимы; сцена приглушает тему, а стрелки на ползунке и Space на кнопке не запускают движение');

ui.close();finale.close();assert.deepEqual(report.errors,[]);
fs.writeFileSync(path.join(out,'ui-report.json'),JSON.stringify(report,null,2));
console.log(JSON.stringify({passed:report.checks.length,routes:report.routes,limitation:report.limitation},null,2));
