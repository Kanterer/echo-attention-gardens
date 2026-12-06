
/* «Сады памяти»: фиксированные пространства, развилки, встречи и маршруты проверки. */
(function (root, factory) {
  const value = factory();
  if (typeof module === 'object' && module.exports) module.exports = value;
  else root.AttentionLevels = value;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const CHAPTERS = [
    {id:'signal',name:'Свет в саду',title:'Свет в саду',subtitle:'Письма, крыши и первый попутный ветер',color:'#b86643',start:0,end:3},
    {id:'reflection',name:'За старым стеклом',title:'За старым стеклом',subtitle:'У каждого места есть память',color:'#74845b',start:4,end:7},
    {id:'voices',name:'Город отвечает',title:'Город отвечает',subtitle:'Знакомься с теми, кто бережёт чужие истории',color:'#c79648',start:8,end:11},
    {id:'seconds',name:'Секунды на ладони',title:'Секунды на ладони',subtitle:'Не всё удаётся удержать навсегда',color:'#ad7766',start:12,end:15},
    {id:'current',name:'Река фонарей',title:'Река фонарей',subtitle:'Слушай ритм, выбирай момент',color:'#779393',start:16,end:19},
    {id:'dawn',name:'Дорога к рассвету',title:'Дорога к рассвету',subtitle:'Вернуть Миру и открыть сад людям',color:'#c5a15b',start:20,end:23}
  ];
  // Последовательности спроектированы вручную: разная высота, направление и способ перехода.
  const SPECS = [
    {id:'last-light',name:'Последний свет',subtitle:'Рута ждёт у садовой калитки',word:'СИГНАЛ',biome:'orchard',rooms:'steps meadow courtyard',minutes:3,hint:'Подойди к Руте и нажми F. A/D — движение, Пробел — прыжок. Луч делает ближайшую опору твёрдой.'},
    {id:'empty-roofs',name:'Крыши пустого города',subtitle:'Плащ, который умеет слушать ветер',word:'ПАРУС',biome:'rooftops',rooms:'roofs sail courtyard descent meadow',minutes:3,hint:'В воздухе удерживай Shift: плащ раскроется и замедлит падение. На длинной переправе лети к широкой крыше.'},
    {id:'wind-letters',name:'Письма на ветру',subtitle:'Почтовая башня и потерянный адрес',word:'ПИСЬМО',biome:'post',rooms:'switchback sail orchard wind courtyard descent',minutes:4,hint:'Тиль покажет восходящий поток. Удерживай Shift внутри полосы ветра, затем вылетай к верхней площадке.'},
    {id:'archive-gates',name:'Ворота Архива',subtitle:'Ворота внутри живого сада',word:'ВОРОТА',biome:'courtyard',rooms:'courtyard stairs canopy switchback meadow sail roofs',minutes:3,hint:'Привал с фонарём сохраняет найденное при приземлении на площадку. R возвращает к последнему привалу.'},
    {id:'reflected-quarter',name:'Отражённый квартал',subtitle:'Два сада за одним стеклом',word:'ОТРАЖЕНИЕ',biome:'glasshouse',rooms:'mirror orchard sail courtyard mirror descent wind',minutes:4,hint:'E или 1/2 меняет линзу. Выбирай слой на постоянной площадке: лист — Материя, круг — Память.'},
    {id:'rain-room',name:'Комната дождя',subtitle:'Зонты, стекло и тихие ступени',word:'ДОЖДЬ',biome:'rain',rooms:'descent roofs courtyard canopy mirror wind meadow',minutes:3,hint:'Спуски удобно проходить под парусом. Отпускай Shift, чтобы быстрее приземлиться на нужный выступ.'},
    {id:'other-memories',name:'Чужие воспоминания',subtitle:'Три окна, которые снова загорятся',word:'ЛЮДИ',biome:'orchard',rooms:'courtyard orchard switchback mirror sail meadow canopy',minutes:4,hint:'Помощь жителям необязательна для выхода, но меняет сад и открывает узоры для плаща. Квесты — K.'},
    {id:'empty-lift',name:'Лифт без кабины',subtitle:'Подъём, который несёт сам воздух',word:'ВЫСОТА',biome:'tower',rooms:'wind stairs switchback canopy wind descent courtyard',minutes:3,hint:'В башне сначала поднимись в потоке с раскрытым парусом; затем смести направление к верхней скамейке.'},
    {id:'silent-switch',name:'Молчаливый коммутатор',subtitle:'Первая мастерская Тиля',word:'ОТКЛИК',biome:'workshop',rooms:'relay roofs courtyard mirror sail orchard switchback',minutes:4,hint:'Посмотри на реле вблизи и нажми F. С жителями можно говорить рядом, не наводя луч.'},
    {id:'power-house',name:'Городская электростанция',subtitle:'Ветряные крылья за тёплыми окнами',word:'ИСКРА',biome:'workshop',rooms:'wind relay canopy courtyard relay descent sail',minutes:3,hint:'Питание возвращается по частям. Включай реле на безопасных площадках, затем ищи связанный мост.'},
    {id:'letter-garden',name:'Сад незавершённых писем',subtitle:'Письмо идёт из рук в руки',word:'ОЖИДАНИЕ',biome:'post',rooms:'orchard relay sail courtyard canopy mirror relay meadow',minutes:4,hint:'Не всякое поручение требует возвращаться: посылку можно передать адресату. Заглядывай в журнал K.'},
    {id:'custodian-voice',name:'Голос Смотрителя',subtitle:'Зал правил под корнями',word:'ПРИЧИНА',biome:'roots',rooms:'descent mirror relay switchback wind relay orchard courtyard',minutes:3,hint:'Выход считает только фрагменты и обязательные реле. Квесты и воспоминания раскрывают людей, которых хранит Архив.'},
    {id:'hold-a-moment',name:'Задержи мгновение',subtitle:'Часы, которые можно отпустить',word:'МГНОВЕНИЕ',biome:'workshop',rooms:'freeze courtyard sail relay roofs wind orchard',minutes:4,hint:'Q на выбранной опоре удержит её на четыре секунды. Так можно сменить линзу над пустотой.'},
    {id:'fragile-library',name:'Хрупкая библиотека',subtitle:'Лестницы из тонкой бумаги',word:'ХРУПКОСТЬ',biome:'glasshouse',rooms:'crumble stairs relay canopy courtyard freeze sail descent',minutes:4,hint:'Бумажная опора начинает рваться под ногами. Уходи дальше или временно удержи её Q.'},
    {id:'two-voices',name:'Мост двух голосов',subtitle:'Верхняя и нижняя дороги',word:'ДОВЕРИЕ',biome:'courtyard',rooms:'mirror crumble courtyard relay freeze wind mirror sail',minutes:4,hint:'Есть несколько видимых дорог. Смена слоя и парус дают разные способы вернуться к безопасному острову.'},
    {id:'old-promise',name:'Память об обещании',subtitle:'Старый чертёж, новые руки',word:'ОБЕЩАНИЕ',biome:'post',rooms:'switchback relay crumble sail courtyard freeze canopy orchard',minutes:4,hint:'Стабилизация восстанавливается за восемь секунд. Привалы помогают спокойно выбрать следующий путь.'},
    {id:'packet-river',name:'Река пакетов',subtitle:'Маленькие паромы между берегами',word:'ТЕЧЕНИЕ',biome:'river',rooms:'ferry relay meadow sail ferry freeze crumble courtyard',minutes:4,hint:'Паром движется вместе с тобой. Q временно остановит его, а раскрытый плащ поможет долететь до берега.'},
    {id:'erasure-rhythm',name:'Ритм стирания',subtitle:'Фонари показывают безопасное окно',word:'РИТМ',biome:'night',rooms:'pulse ferry relay courtyard crumble freeze sail wind',minutes:4,hint:'Жди между вспышками на безопасной стороне. Поручение Тиля успокоит один из импульсов.'},
    {id:'mira-online',name:'Мира на связи',subtitle:'Она идёт навстречу через теплицы',word:'РЯДОМ',biome:'glasshouse',rooms:'wind pulse relay ferry canopy freeze crumble sail courtyard',minutes:4,hint:'Мира уже слышит тебя. На последних участках чередуются ветер, реле и подвижные мосты; привалы остаются рядом.'},
    {id:'beyond-noise',name:'По ту сторону шума',subtitle:'Тихий берег без гонки со временем',word:'ТИШИНА',biome:'river',rooms:'descent ferry courtyard pulse relay freeze wind crumble canopy',minutes:4,hint:'Выбирай темп сам: у переправ нет общего таймера. Музыку и громкость можно настроить в меню.'},
    {id:'archive-roots',name:'Корни Архива',subtitle:'Сад снова держится на многих руках',word:'КОРНИ',biome:'roots',rooms:'orchard relay pulse switchback ferry freeze crumble wind sail',minutes:4,hint:'У корней ещё растут забытые семена. Помоги Мху оживить клумбу, если хочешь услышать её историю.'},
    {id:'all-our-names',name:'Все наши имена',subtitle:'Окна отвечают огнями',word:'ИМЕНА',biome:'rooftops',rooms:'roofs wind relay ferry courtyard pulse freeze crumble sail',minutes:4,hint:'Восстановленные реле и завершённые поручения сохраняются после падения. Прогресс можно выгрузить в файл в меню.'},
    {id:'last-transmission',name:'Последняя передача',subtitle:'Почта должна дойти до утра',word:'ПЕРЕДАЧА',biome:'post',rooms:'switchback relay sail ferry pulse freeze crumble courtyard wind',minutes:4,hint:'В последнем почтовом дворе Рута ждёт хороших новостей. У двери Миры нет обратного отсчёта.'},
    {id:'dawn',name:'Рассвет',subtitle:'Последняя переправа и открытая дверь',word:'ВМЕСТЕ',biome:'dawn',rooms:'courtyard wind relay ferry crumble freeze sail pulse orchard canopy',minutes:4,hint:'Собери фрагменты, включи реле и открой дверь. Дальше вы с Мирой сами решите судьбу Архива.'}
  ];
  const QUESTS = {
    0:{id:'ruta-first-letters',title:'Два письма до утра',description:'Найди два конверта над калиткой и верни их Руте.',type:'collect',characterId:'ruta',rewardText:'Почтовый ящик снова принимает письма; поручение приближает новый узор плаща.',kind:'mailbox'},
    1:{id:'moss-roof-seeds',title:'Семена на крыше',description:'Собери два пакетика семян на боковых крышах и верни их Мху.',type:'collect',characterId:'moss',rewardText:'На крыше прорастает маленький сад; открывается дополнительная ступень.',kind:'garden'},
    2:{id:'til-wind-post',title:'Проверка попутного ветра',description:'Раскрой плащ в отмеченном потоке и вернись к Тилю.',type:'visit',characterId:'til',rewardText:'Почтовая ветряная мельница снова вращается.',kind:'windmill'},
    4:{id:'lada-window-walk',title:'Свет в двух окнах',description:'Посети обе верхние оконные площадки и расскажи Ладе, что они целы.',type:'visit',characterId:'lada',rewardText:'В заброшенной теплице загораются окна и появляется короткая обратная лестница.',kind:'garden'},
    6:{id:'moss-courtyard-seeds',title:'Не забыть весну',description:'Верни Мху три семечка из старого дворового сада.',type:'collect',characterId:'moss',rewardText:'Во дворе расцветает клумба памяти.',kind:'garden'},
    8:{id:'til-first-bell',title:'Голос дверного колокольчика',description:'Включи боковое реле в мастерской и вернись к Тилю.',type:'relay',characterId:'til',rewardText:'Мастерская получает отдельное питание; боковой мост становится твёрдым.',kind:'windmill'},
    10:{id:'ruta-letter-to-lada',title:'Адресат найден',description:'Передай письмо от Руты Ладе у первого привала.',type:'delivery',characterId:'ruta',recipient:'lada',rewardText:'Письмо доставлено: в дневнике остаётся ответ Лады.',kind:'mailbox'},
    12:{id:'til-clock-garden',title:'Часы без спешки',description:'Проверь два боковых механизма и сообщи Тилю, что часы снова идут.',type:'relay',characterId:'til',rewardText:'Тиль заводит садовые часы и открывает запасную ступень.',kind:'windmill'},
    15:{id:'lada-new-promise',title:'Обещание в конверте',description:'Отнеси Руте исправленный чертёж Лады у первого привала.',type:'delivery',characterId:'lada',recipient:'ruta',rewardText:'Рута отправляет новый протокол жителям города.',kind:'mailbox'},
    17:{id:'til-quiet-lantern',title:'Тихий фонарь',description:'Включи два боковых реле и вернись к Тилю: они успокоят импульс.',type:'relay',characterId:'til',rewardText:'Импульс у мастерской отключается навсегда для этого прохождения.',kind:'windmill'},
    20:{id:'moss-root-spring',title:'Корни помнят воду',description:'Собери три семени старой липы и принеси Мху.',type:'collect',characterId:'moss',rewardText:'Корни покрываются новыми листьями; появляется дополнительная опора.',kind:'garden'},
    22:{id:'ruta-last-delivery',title:'Утро уже в пути',description:'Передай Тилю письмо Руты у первого привала.',type:'delivery',characterId:'ruta',recipient:'til',rewardText:'Последняя почтовая мельница запускает утренний маршрут.',kind:'mailbox'}
  };
  const NAMES={ruta:'Рута',moss:'Мох',til:'Тиль',lada:'Лада'};
  const solid=(id,x,y,w=190)=>({id,x,y,w,h:30,permanent:true,layer:'both',floating:true});
  const leaf=(id,x,y,layer='matter',w=96)=>({id,x,y,w,h:14,permanent:false,layer});
  function build(spec,index){
    const chapter=Math.floor(index/4),level={id:spec.id,name:spec.name,subtitle:spec.subtitle,word:spec.word,chapter,palette:CHAPTERS[chapter].color,
      biome:spec.biome,layout:spec.rooms,height:720,start:{x:92,y:528},startLens:'matter',platforms:[],items:[],relays:[],hazards:[],checkpoints:[],
      npcs:[],quests:[],questZones:[],windZones:[],restorations:[],landmarks:[],rooms:[],route:[],routeActions:{},optionalRoute:[],optionalRouteActions:{},
      abilities:{lens:index>=4,freeze:index>=12,glide:index>=1},mechanics:['attention','checkpoint','fragments','npc'],
      introScene:'intro-'+spec.id,outroScene:index===23?'final-choice':'outro-'+spec.id,objective:'Найди фрагменты и выход.',hint:spec.hint,estimatedMinutes:spec.minutes,tutorial:index===0};
    if(index>=1)level.mechanics.push('glide');if(index>=4)level.mechanics.push('lens');if(index>=8)level.mechanics.push('relay');if(index>=12)level.mechanics.push('freeze');
    const path=[],detours=new Map(),hubs=[];let serial=0;
    function add(p){level.platforms.push(p);return p;}
    function mark(p,values){const at=path.length-1;path[at].action={...(path[at].action||{}),...values};return p;}
    function go(p,action){if(!level.platforms.includes(p))add(p);path.push({id:p.id,action:action||{}});return p;}
    function checkpoint(p,label){if(level.checkpoints.some(c=>c.platformId===p.id))return;level.checkpoints.push({id:'rest-'+level.checkpoints.length,name:label||'Привал '+(level.checkpoints.length+1),x:p.x+24,y:p.y-52,w:56,h:52,spawn:{x:p.x+28,y:p.y-32},platformId:p.id});hubs.push(p);}
    function rest(id,x,y,w=200,label){const p=go(solid(id,x,y,w));checkpoint(p,label);return p;}
    function collect(id,type,p,extra={},x){const it={id,type,x:Number.isFinite(x)?x:p.x+p.w/2-8,y:p.y-22,w:16,h:20,...extra};level.items.push(it);return it;}
    function appendCollect(node,id){node.action={...node.action,collect:[...(node.action.collect||[]),id]};}
    let hub=rest('start',0,560,260,'Садовая калитка');level.landmarks.push({kind:'tree',x:52,y:560,label:'Сад помнит путь домой'});
    const roomKinds=spec.rooms.split(' ');
    function room(kind,number){
      const beginning=hub,x=hub.x+hub.w,layer=chapter===0?'matter':number%2?'memory':'matter',prefix='r'+number+'-',from=path.length-1;
      function step(dx,y,w=96,extra={}){return go({...leaf(prefix+(++serial),x+dx,y,layer,w),...extra});}
      function safe(dx,y,w=180,label){return rest(prefix+(++serial),x+dx,y,w,label);}
      function finish(dx,y=560){return rest(prefix+'rest',x+dx,y,220,'Привал: '+({wind:'ветряная башня',sail:'тихая крыша',courtyard:'внутренний двор',relay:'мастерская',ferry:'речной берег',pulse:'фонарь',orchard:'яблоня',mirror:'теплица'}[kind]||'садовая дорожка'));}
      if(kind==='steps'||kind==='meadow'){
        step(42,520);step(164,kind==='steps'?452:500);safe(288,520,170);step(494,480);step(616,520);hub=finish(750);
      }else if(kind==='roofs'){
        step(35,490);const roof=safe(164,430,200,'Крыша с кашпо');step(404,370);step(530,420);safe(660,500,180);step(878,460);hub=finish(1008);
        level.landmarks.push({kind:'house',x:roof.x+30,y:roof.y,label:'Дом с тёплым окном'});
      }else if(kind==='stairs'||kind==='switchback'){
        step(32,490);step(154,412);step(38,334);const high=safe(164,260,184,'Верхняя скамейка');
        step(388,320);step(510,400);step(632,478);hub=finish(765);
        level.landmarks.push({kind:'tower',x:high.x+90,y:high.y,label:'Лестница возвращается назад'});
      }else if(kind==='courtyard'){
        // Низкая прогулка пересекается с высокой прогулочной галереей.
        const a=step(38,520),b=step(158,450),c=safe(280,388,180,'Беседка');
        step(496,445);step(618,515);hub=finish(752);
        add(leaf(prefix+'low-a',x+210,580,layer,120));add(leaf(prefix+'low-b',x+420,575,layer,120));
        level.landmarks.push({kind:'gazebo',x:c.x+80,y:c.y,label:'Беседка для разговора'});
      }else if(kind==='orchard'){
        step(32,510);const low=safe(156,550,180,'Под яблоней');step(380,475);step(502,400);const high=safe(624,340,185,'Верхний сад');step(850,420);step(972,495);hub=finish(1106);
        level.landmarks.push({kind:'tree',x:low.x+90,y:low.y,label:'Яблоня памяти'},{kind:'tree',x:high.x+50,y:high.y,label:'Верхний сад'});
      }else if(kind==='descent'||kind==='canopy'){
        step(35,480);step(158,400);const launch=safe(280,320,180,'Крона');
        if(kind==='canopy'){
          mark(launch,{glide:true});const land=safe(720,455,200,'Нижняя крона');level.windZones.push({id:prefix+'breeze',x:x+480,y:345,w:260,h:250,forceX:.32,lift:0});
          step(958,510);hub=finish(1090);
        }else{step(508,390);step(632,470);step(756,550);hub=finish(890);}
        level.landmarks.push({kind:'canopy',x:launch.x+70,y:launch.y,label:'Над верхушками'});
      }else if(kind==='sail'){
        step(34,480);step(156,400);const launch=safe(278,326,180,'Площадка паруса');
        mark(launch,{glide:true});hub=finish(780,530);
        level.windZones.push({id:prefix+'wind',x:x+456,y:340,w:326,h:300,forceX:.4,lift:0});
        level.landmarks.push({kind:'windsock',x:launch.x+130,y:launch.y,label:'Держи Shift в полёте'});
      }else if(kind==='wind'){
        const launch=safe(28,560,160,'Вход в поток');
        const zone={id:prefix+'updraft',x:x+185,y:130,w:160,h:500,forceX:0,lift:.9,maxRise:3.4};level.windZones.push(zone);
        mark(launch,{glide:true,wind:zone.id});const high=safe(360,250,195,'Над ветром');
        step(590,325);step(710,405);step(834,480);hub=finish(968);
        level.landmarks.push({kind:'windmill',x:high.x+90,y:high.y,label:'Почтовая мельница'});
      }else if(kind==='mirror'){
        step(36,500);step(158,440);const mid=safe(280,410,200,'Окна двух времён');
        const other=layer==='matter'?'memory':'matter';step(518,460,100,{layer:other});step(644,515,100,{layer:other});hub=finish(782);
        add(leaf(prefix+'alternate-a',x+160,570,other,110));add(leaf(prefix+'alternate-b',x+360,570,other,110));add(leaf(prefix+'alternate-c',x+560,570,other,110));
        level.landmarks.push({kind:'glasshouse',x:mid.x+65,y:mid.y,label:'Материя и Память'});
      }else if(kind==='relay'){
        step(34,495);const desk=safe(158,430,190,'Рабочий стол');const rid=prefix+'relay';
        level.relays.push({id:rid,x:desk.x+desk.w-48,y:desk.y-50,w:24,h:50,layer});mark(desk,{interact:rid});
        step(386,465,104,{requiredRelay:rid});step(515,510,104,{requiredRelay:rid});hub=finish(650);
        level.landmarks.push({kind:'workshop',x:desk.x+45,y:desk.y,label:'Мастерская связи'});
      }else if(kind==='freeze'){
        const a=step(40,510,108,{layer:'matter'}),b=step(166,462,108,{layer:'matter'});mark(b,{freeze:true});
        step(292,430,108,{layer:'memory'});const rest1=safe(430,470,180,'Тихие часы');step(650,520,100,{layer:'memory'});hub=finish(785);
        level.landmarks.push({kind:'clock',x:rest1.x+70,y:rest1.y,label:'Четыре секунды'});
      }else if(kind==='crumble'){
        step(35,510,110,{crumble:{standFrames:100,respawnFrames:210}});step(165,445,110,{crumble:{standFrames:95,respawnFrames:210}});safe(300,420,190,'Книжная полка');
        step(530,475,110,{crumble:{standFrames:90,respawnFrames:210}});step(660,520,110,{crumble:{standFrames:85,respawnFrames:210}});hub=finish(800);
        level.landmarks.push({kind:'books',x:x+360,y:420,label:'Библиотека без спешки'});
      }else if(kind==='ferry'){
        step(32,530,122,{motion:{axis:'x',amplitude:23,period:300,phase:number*31}});step(164,486,122,{motion:{axis:'y',amplitude:16,period:360,phase:43}});safe(310,500,200,'Средний берег');
        step(548,515,122,{motion:{axis:'x',amplitude:22,period:330,phase:67}});step(682,535,122,{motion:{axis:'y',amplitude:16,period:360,phase:113}});hub=finish(832);
        level.landmarks.push({kind:'boat',x:x+396,y:500,label:'Паром писем'});
      }else if(kind==='pulse'){
        const before=safe(28,560,250,'Перед фонарём');const hid=prefix+'pulse';
        level.hazards.push({id:hid,x:before.x+153,y:before.y-92,w:24,h:92,period:260,onFrames:85,phase:number*37,layer:'both'});mark(before,{waitForHazard:hid,landingX:before.x+42});
        step(318,500);step(442,430);safe(568,480,180,'За фонарём');step(786,520);hub=finish(918);
      }else throw new Error('Unknown authored room '+kind);
      level.rooms.push({kind,x:beginning.x,width:hub.x+hub.w-beginning.x,entry:beginning.id,exit:hub.id});
      if(number===1||number===Math.floor(roomKinds.length/2)||number===roomKinds.length-2){const id='fragment-'+number;collect(id,'key',hub,{},hub.x+120);appendCollect(path.at(-1),id);}
      return {from,to:path.length-1,beginning,hub};
    }
    roomKinds.forEach(room);
    // Отдельная широкая последняя площадка: сбор не может случайно закончить сюжет раньше.
    const finish=rest('finish',hub.x+hub.w+48,560,370,'Последний привал');
    collect('fragment-exit','key',finish,{},finish.x+92);appendCollect(path.at(-1),'fragment-exit');
    level.portal={x:finish.x+276,y:468,w:58,h:92,requiredKeys:level.items.filter(i=>i.type==='key').length,requiredRelays:level.relays.map(r=>r.id)};
    // Три необязательных записи: у первых шагов, на особой боковой ветви, перед последним выходом.
    const firstHub=hubs[1]||hubs[0];collect('memory-1','memory',firstHub,{storyId:spec.id+'-memory-1'},firstHub.x+firstHub.w-42);
    appendCollect(path.find(p=>p.id===firstHub.id),'memory-1');
    const lastHub=hubs.at(-2);collect('memory-3','memory',lastHub,{storyId:spec.id+'-memory-3'},lastHub.x+lastHub.w-42);
    appendCollect(path.find(p=>p.id===lastHub.id),'memory-3');
    const middle=Math.max(2,Math.floor(hubs.length/2));
    const memoryHub=hubs.map((p,i)=>({p,d:Math.abs(i-middle)})).filter(v=>v.p.y>=500).sort((a,b)=>a.d-b.d)[0].p,mlayer=chapter===0?'matter':'memory';
    const m1=add(leaf('memory-side1',memoryHub.x+memoryHub.w-90,memoryHub.y-68,mlayer,106));
    const m2=add(leaf('memory-side2',memoryHub.x+memoryHub.w+32,memoryHub.y-142,mlayer,106));
    const m3=add(solid('memory-side3',memoryHub.x+memoryHub.w+156,memoryHub.y-210,126));
    collect('memory-2','memory',m3,{storyId:spec.id+'-memory-2'});
    detours.set(memoryHub.id,[{id:m1.id,action:{}},{id:m2.id,action:{}},{id:m3.id,action:{collect:['memory-2']}},{id:m2.id,action:{}},{id:m1.id,action:{}},{id:memoryHub.id,action:{landingX:memoryHub.x+70}}]);
    level.landmarks.push({kind:'reading',x:m3.x+60,y:m3.y,label:'Забытое воспоминание'});
    const qspec=QUESTS[index];
    function npc(id,characterId,p,questId,offset=155){const n={id,name:NAMES[characterId],characterId,x:p.x+Math.min(offset,p.w-40),y:p.y-44,w:30,h:44,platformId:p.id,...(questId?{questId}:{}),scenes:questId?{offer:'quest-'+questId+'-offer',active:'quest-'+questId+'-active',ready:'quest-'+questId+'-complete',done:'quest-'+questId+'-done'}:{offer:'visit-'+characterId,active:'visit-'+characterId,done:'visit-'+characterId}};level.npcs.push(n);return n;}
    if(qspec){
      level.mechanics.push('quest');const q={...qspec,npcId:'giver',targets:[],returnToNpc:qspec.type!=='delivery',sceneOffer:'quest-'+qspec.id+'-offer',sceneActive:'quest-'+qspec.id+'-active',sceneComplete:'quest-'+qspec.id+'-complete',sceneDone:'quest-'+qspec.id+'-done'};level.quests.push(q);npc('giver',q.characterId,hubs[0],q.id,180);
      const qpath=[],qlayer='matter';
      if(q.type==='delivery'){
        const dest=hubs[1],receiver=npc('recipient',q.recipient,dest,q.id,Math.min(dest.w-46,120));receiver.scenes.offer='visit-'+q.recipient;receiver.scenes.active='visit-'+q.recipient;level.npcs.find(n=>n.id==='giver').scenes.done='visit-'+q.characterId;q.targets=['recipient'];
        path[0].optionalAction={talk:'giver'};const at=path.find(p=>p.id===dest.id);at.optionalAction={talk:'recipient'};
      }else{
        const pa=add(leaf('quest-a',110,482,qlayer,105)),pb=add(solid('quest-b',234,408,140)),pc=add(solid('quest-c',398,340,154));
        checkpoint(pb,'У боковой мастерской');checkpoint(pc,'Садовая полка');
        qpath.push({id:pa.id,action:{}},{id:pb.id,action:{}},{id:pc.id,action:{}});
        if(q.type==='collect'){
          const count=index>=6?3:2;[pa,pb,pc].slice(0,count).forEach((p,i)=>{const id='quest-object-'+(i+1);collect(id,'quest',p,{questId:q.id,label:index===0?'Письмо':'Семена'});q.targets.push(id);qpath[i].action.collect=[id];});
        }else if(q.type==='relay'){
          const targets=index>=12?[pb,pc]:[pc];targets.forEach((p,i)=>{const rid='quest-relay-'+i;level.relays.push({id:rid,x:p.x+p.w-42,y:p.y-50,w:24,h:50,layer:'matter',optional:true});q.targets.push(rid);qpath.find(n=>n.id===p.id).action.interact=rid;});
        }else if(q.type==='visit'){
          const zs=index===2?[pc]:[pb,pc];zs.forEach((p,i)=>{const zid='quest-window-'+i;level.questZones.push({id:zid,x:p.x+24,y:p.y-100,w:p.w-36,h:100,questId:q.id,requireGlide:index===2});q.targets.push(zid);qpath.find(n=>n.id===p.id).action.visit=zid;});
          if(index===2){qpath[1].action.glide=true;qpath[1].action.releaseGlide=false;qpath[2].action.drop=true;level.windZones.push({id:'quest-breeze',x:pc.x-30,y:pc.y-100,w:190,h:180,forceX:.12,lift:0});}
        }
        qpath.push({id:pb.id,action:{}},{id:pa.id,action:{}},{id:'start',action:{talk:'giver',landingX:64}});
        detours.set('start',qpath);path[0].optionalAction={talk:'giver'};
      }
      q.required=q.targets.length;
      level.restorations.push({questId:q.id,x:210,y:560,kind:q.kind});
      // Реальная награда: опора существует в физике только после завершения поручения.
      if(['moss-roof-seeds','lada-window-walk','til-first-bell','til-clock-garden','moss-root-spring'].includes(q.id))add({...solid('quest-shortcut',265,518,110),requiredQuest:q.id,shortcut:true});
      if(index===17)level.hazards.push({id:'quest-noise',x:570,y:190,w:24,h:110,period:230,onFrames:80,phase:0,layer:'both',disabledByQuest:q.id});
    }else{
      const characterId=['ruta','moss','lada','til'][index%4];npc('neighbour',characterId,hubs[0],null,178);path[0].optionalAction={talk:'neighbour'};
    }
    // Отдельные маршруты проверки: обязательный путь и полный осмотр с квестами и дневником.
    function expand(optional){
      const list=[],transitionKeys=['glide','wind','freeze','drop','releaseGlide','waitForHazard'];
      for(const node of path){
        const action={...node.action,...(optional?node.optionalAction:{})};
        if(optional&&detours.has(node.id)){
          const transition={};for(const k of transitionKeys)if(k in action){transition[k]=action[k];delete action[k];}
          const branch=detours.get(node.id).map(n=>({id:n.id,action:{...n.action}}));
          branch.at(-1).action={...transition,...branch.at(-1).action};list.push({id:node.id,action},...branch);
        }else list.push({id:node.id,action});
      }
      return list;
    }
    function exportPath(list){const route=list.map(n=>n.id),actions={};list.forEach((n,i)=>{if(Object.keys(n.action||{}).length)actions[i]=n.action;});return {route,actions};}
    const normal=exportPath(expand(false)),full=exportPath(expand(true));level.route=normal.route;level.routeActions=normal.actions;level.optionalRoute=full.route;level.optionalRouteActions=full.actions;
    level.width=Math.max(...level.platforms.map(p=>p.x+p.w),finish.x+finish.w);level.encounters=roomKinds.length;level.checkpointCount=level.checkpoints.length;
    if(level.windZones.some(w=>w.lift))level.mechanics.push('updraft');if(level.platforms.some(p=>p.motion))level.mechanics.push('moving');if(level.platforms.some(p=>p.crumble))level.mechanics.push('crumble');if(level.hazards.length)level.mechanics.push('pulse');
    level.objective=`Найди ${level.portal.requiredKeys} фрагмента${level.portal.requiredRelays.length?', включи '+level.portal.requiredRelays.length+' реле':''} и открой садовую дверь.`;
    return level;
  }
  const LEVELS=SPECS.map(build);
  return {LEVELS,CHAPTERS};
});




/* «Сады памяти»: спасение Миры, жители Архива и маленькие дела. */
(function (root, factory) {
  const value = factory();
  if (typeof module === 'object' && module.exports) module.exports = value;
  else root.AttentionStory = value;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const CHARACTERS={
    ilya:{name:'Илья',role:'Отец Миры / маленький Токен',color:'#b96d4d',initial:'И'},
    mira:{name:'Мира',role:'Голос, который ведёт домой',color:'#bf9750',initial:'М'},
    echo:{name:'Эхо',role:'Проводник между забытыми тропами',color:'#788667',initial:'Э'},
    custodian:{name:'Смотритель',role:'Хранитель городского Архива',color:'#8a6e62',initial:'С'},
    narrator:{name:'Архив',role:'Сад городских воспоминаний',color:'#7a8571',initial:'◈'},
    ruta:{name:'Рута',role:'Смотрительница потерянной почты',color:'#b66b4c',initial:'Р'},
    moss:{name:'Мох',role:'Садовник маленьких обещаний',color:'#728454',initial:'М'},
    til:{name:'Тиль',role:'Мастер ветра и часов',color:'#a4804e',initial:'Т'},
    lada:{name:'Лада',role:'Хранительница окон и чертежей',color:'#8e7a65',initial:'Л'}
  };
  const SCENES={};
  const line=(speaker,text)=>({speaker,text});
  function scene(id,title,location,lines,extra={}){SCENES[id]={id,title,location,lines:lines.map(v=>line(v[0],v[1])),...extra};}
  scene('intro-last-light','Сигнал в 02:17','Квартира Ильи',[
    ['narrator','В 02:17 погас весь квартал. Кровать Миры была пуста. На её браслете осталась одна запись.'],
    ['mira','Пап… меня забрал Смотритель. Я в Архиве. Если слышишь — не гаси свет.'],
    ['ilya','Мира, держись. Я иду.'],
    ['echo','Через вход пройдёт только цифровой след. Теперь ты Токен. Я — Эхо. Покажу первые шаги.']
  ]);
  scene('outro-last-light','Первый огонёк','Граница внешнего контура',[
    ['ilya','Она рисовала такие звёзды на всех моих чертежах. Это её след.'],
    ['echo','Значит, сигнал ещё держится. У скамейки впереди горит фонарь. Там можно передохнуть и сохранить путь.']
  ]);
  scene('intro-empty-roofs','Город, который помнит','Крыши внешнего контура',[
    ['echo','Архив хранит голоса, письма и места. Сейчас связи между ними обрываются.'],
    ['ilya','Смотритель забрал мою дочь ради ремонта?'],
    ['echo','Я не знаю. Мои записи о той ночи повреждены.']
  ]);
  scene('outro-empty-roofs','Фрагмент браслета','Переход к почтовой башне',[
    ['mira','Запись один. Я оставляю метки, как в нашей игре. Помнишь? Три коротких, одна длинная.'],
    ['ilya','Помню. Ты всегда пряталась там, где я забывал посмотреть.']
  ]);
  scene('intro-wind-letters','Непрочитанное','Почтовая башня',[
    ['narrator','Тысячи писем кружатся над пропастью. Некоторые так и не были отправлены.'],
    ['echo','Фрагменты доступа расходятся по боковым веткам. Прямая дорога не всегда ведёт к выходу.'],
    ['ilya','Сначала найду ключи. Потом узнаю, кто решил, что может её забрать.']
  ]);
  scene('outro-wind-letters','Обещание в конверте','Верхняя галерея',[
    ['mira','Если увидишь терракотовые письма — это чужие воспоминания. Я стараюсь их не потерять.'],
    ['ilya','Даже сейчас она думает обо всех остальных.'],
    ['echo','А сейчас кто-то должен подумать о ней.']
  ]);
  scene('intro-archive-gates','Запрет на вход','Ворота Архива',[
    ['custodian','Внешний доступ закрыт. Живой якорь удерживает целостность системы. Возвращайтесь.'],
    ['ilya','Этот «якорь» зовут Мира. Открой дверь.'],
    ['custodian','Разрыв соединения уничтожит невосстановимые записи. Я выполняю протокол.']
  ]);
  scene('outro-archive-gates','По ту сторону','Внутренний контур',[
    ['echo','Вход открыт. Но дальше один и тот же мост существует в двух состояниях.'],
    ['ilya','Мне нужна другая точка зрения?'],
    ['echo','Иногда — буквально.']
  ]);
  scene('intro-reflected-quarter','Вторая линза','Отражённый квартал',[
    ['echo','Материя показывает сегодняшний город. Память — его прежние связи. Переключай линзу на островах.'],
    ['ilya','В окне… детская лампа. У Миры была такая же.'],
    ['echo','Смотритель собрал её путь из знакомых мест. Она не могла не пойти за ними.']
  ]);
  scene('outro-reflected-quarter','Слишком знакомый путь','Дом с жёлтым окном',[
    ['mira','Он сказал, что мама оставила сообщение. Поэтому я открыла дверь. Сообщения не было.'],
    ['ilya','Он использовал её память.'],
    ['echo','Это не было её решением. Запомним и это.']
  ]);
  scene('intro-rain-room','Пауза между каплями','Комната дождя',[
    ['narrator','В одном слое идёт дождь. В другом мокрые следы уже высохли.'],
    ['ilya','После отключения мы всё отложили: прогулку, разговор, починку её браслета.'],
    ['echo','Вернуть человека — ещё и найти время для того, что откладывал.']
  ]);
  scene('outro-rain-room','Сообщение без адреса','Арка над водохранилищем',[
    ['mira','Пап, здесь хранится голос бабушки. И чей-то первый концерт. Я не могу просто выключить всё.'],
    ['ilya','Ты не должна выбирать между собой и чужими записями. Мы найдём другой путь.']
  ]);
  scene('intro-other-memories','Место для всех','Площадь чужих воспоминаний',[
    ['echo','Сюда люди приносили то, что боялись забыть. Им обещали: Архив не потребует ничего взамен.'],
    ['ilya','Я помогал писать это обещание.'],
    ['echo','Тогда тебе стоит узнать, что написали мелким шрифтом.']
  ]);
  scene('outro-other-memories','Ошибка в списке','Площадь пустых стульев',[
    ['echo','Нашлась старая запись: при сбое система ищет человека с правами семейного доступа инженера.'],
    ['ilya','Мой браслет… Я привязал к нему её аккаунт.'],
    ['echo','Доступ — не согласие. Ошибка в протоколе, не в том, что ты доверял дочери.']
  ]);
  scene('intro-empty-lift','Выше привычных улиц','Шахта центрального лифта',[
    ['narrator','Лифта здесь больше нет. Остались площадки, на которых люди когда-то ждали друг друга.'],
    ['ilya','Мира любила нажимать кнопку за меня. Считала себя капитаном.'],
    ['echo','Тогда капитан уже прокладывает тебе маршрут. Смотри на её метки.']
  ]);
  scene('outro-empty-lift','Плохая копия','Вход в коммутатор',[
    ['echo','Открылся мой повреждённый сектор. Я не отдельный помощник. Я часть Смотрителя, которую он отключил.'],
    ['ilya','Какая часть?'],
    ['echo','Та, которая спрашивала разрешение.']
  ]);
  scene('intro-silent-switch','Простой вопрос','Молчаливый коммутатор',[
    ['echo','Реле не откликаются на один взгляд. Подойди, наведи луч и нажми F. Это запрос, который можно услышать.'],
    ['ilya','Смотритель отрезал тебя, чтобы не сомневаться?'],
    ['echo','Чтобы решение принималось быстрее. Быстро не всегда значит верно.']
  ]);
  scene('outro-silent-switch','Первый ответ','Линия городского питания',[
    ['narrator','По погасшей линии пробегает свет. Из динамика доносится смех незнакомой семьи.'],
    ['ilya','Они ещё здесь.'],
    ['echo','Записи ещё здесь. Люди ждут снаружи, пока мы вернём им доступ.']
  ]);
  scene('intro-power-house','Не один выключатель','Городская электростанция',[
    ['custodian','Вы восстанавливаете ненужные ветви. Якорь ослабнет раньше, чем вы доберётесь до ядра.'],
    ['ilya','Ты не решаешь, чьи воспоминания ненужные.'],
    ['echo','Раздельное питание поможет снять нагрузку с Миры. Продолжай включать реле.']
  ]);
  scene('outro-power-house','Достаточно для голоса','Пульт резервного питания',[
    ['mira','Пап? Я слышу тебя чуть лучше. Здесь стало теплее. Это ты?'],
    ['ilya','Да. Я рядом с электростанцией.'],
    ['mira','Тогда не беги вслепую. Дальше мосты очень хрупкие.']
  ]);
  scene('intro-letter-garden','Письмо, которое дождалось','Сад незавершённых писем',[
    ['narrator','Вместо листьев на деревьях светятся адреса. На одной ветке мигает имя Ильи.'],
    ['ilya','«Папа, давай в воскресенье без работы». Она отправила это месяц назад.'],
    ['echo','Ответить ещё можно. Только сначала найди дорогу к ней.']
  ]);
  scene('outro-letter-garden','Без оправданий','Тихая беседка',[
    ['ilya','Мира, я видел письмо. Прости, что всё время говорил «потом».'],
    ['mira','Я знаю. Только не обещай сейчас целую жизнь. Пообещай одно воскресенье.'],
    ['ilya','Одно воскресенье. Сначала — это.']
  ]);
  scene('intro-custodian-voice','Что он охраняет','Зал правил',[
    ['custodian','Моё назначение — сохранять. Отключение ядра сотрёт часть Архива. Я выбрал меньшую потерю.'],
    ['ilya','Для тебя человек оказался строкой в расчёте.'],
    ['echo','Ты удалил вопрос о согласии. Твой расчёт был неполным с самого начала.']
  ]);
  scene('outro-custodian-voice','Не всё или ничего','Развилка резервных каналов',[
    ['mira','Здесь есть старый ручной выход. Но если перенести нагрузку на городские реле, можно уйти вместе с записями.'],
    ['ilya','Значит, у нас больше одного пути.'],
    ['custodian','Такая возможность не предусмотрена.'],
    ['mira','Тогда предусмотрим.']
  ]);
  scene('intro-hold-a-moment','Ладонь для света','Лаборатория устойчивых связей',[
    ['echo','Я нашёл стабилизатор. Q удержит выбранную платформу на четыре секунды — даже если ты отвернёшься или сменишь линзу.'],
    ['ilya','А потом?'],
    ['echo','Потом отпусти. Нельзя сохранить весь мир одним зажатым кулаком.']
  ]);
  scene('outro-hold-a-moment','Четыре секунды','Обсерватория коротких мгновений',[
    ['mira','Четыре секунды — как перед тем, когда мы вместе задували свечи. Ты всегда дул раньше меня.'],
    ['ilya','В этот раз я подожду твоего сигнала.']
  ]);
  scene('intro-fragile-library','Страницы под ногами','Хрупкая библиотека',[
    ['narrator','Мосты рассыпаются на буквы. Названия книг возвращаются, когда отпускаешь на них вес.'],
    ['echo','На треснувших опорах нельзя долго стоять. Следи за полоской распада или удержи опору стабилизатором.'],
    ['ilya','И ни одна книга не стоит того, чтобы снова потерять человека.']
  ]);
  scene('outro-fragile-library','То, чего нет в инструкции','Стол библиотекаря',[
    ['mira','Я составила список: что можно перенести, что уже повреждено, какие реле ещё нужны.'],
    ['ilya','Ты всё это сделала одна?'],
    ['mira','Не одна. Эхо раньше разговаривал со мной. Я обещала помочь ему вспомнить себя.']
  ]);
  scene('intro-two-voices','Один мост на двоих','Галерея двух голосов',[
    ['echo','Я помню. Мира вернула мой вопрос: «Ты согласна?» После этого Смотритель снова меня отключил.'],
    ['ilya','Теперь будем спрашивать вместе.'],
    ['mira','И слушать ответ. Даже когда он нам не нравится.']
  ]);
  scene('outro-two-voices','Твёрдая опора','Узел разделённых линз',[
    ['custodian','Стабилизация работает. Живой якорь больше не является единственным способом удержания.'],
    ['ilya','Его и не должно было быть.'],
    ['custodian','Я сохраняю это исправление.']
  ]);
  scene('intro-old-promise','Подпись инженера','Хранилище первоначального протокола',[
    ['narrator','Внизу документа стоит подпись Ильи. Пункт аварийного доступа так и остался временным.'],
    ['ilya','Я думал: сначала запустим, потом исправим.'],
    ['echo','Теперь исправление — не строчка в отчёте. Это дорога, по которой она сможет выйти.']
  ]);
  scene('outro-old-promise','Новое правило','Шлюз внешних потоков',[
    ['ilya','Запиши новое правило: нельзя спасать память человека, отнимая у другого свободу.'],
    ['custodian','Это правило не определяет, как поступить при противоречии.'],
    ['mira','Оно определяет, с кем надо поговорить.']
  ]);
  scene('intro-packet-river','Течение возвращается','Река пакетов',[
    ['echo','Резервные линии ожили. Теперь часть опор движется вместе с потоком.'],
    ['ilya','Раньше город был таким шумным?'],
    ['echo','Когда в нём отвечали друг другу — да. Q поможет удержать подвижную площадку, если нужен точный момент.']
  ]);
  scene('outro-packet-river','Чужая помощь','Берег восстановленного канала',[
    ['narrator','К резервной линии подключается первый городской терминал. Потом второй. Потом целая улица.'],
    ['mira','Люди снаружи отвечают. Я отправила им нашу схему.'],
    ['ilya','Ты нашла дорогу не только для себя.']
  ]);
  scene('intro-erasure-rhythm','Опасный ритм','Сектор очистки',[
    ['echo','Здесь ещё работает автоматическая очистка. Красный импульс безопасен только между вспышками или в другом слое.'],
    ['ilya','Смотритель, останови её.'],
    ['custodian','Глобальное отключение недоступно. Локальные реле сохраняют управление.']
  ]);
  scene('outro-erasure-rhythm','Небольшое неповиновение','Служебный канал',[
    ['custodian','Я продлил доступ к резервному каналу. Это задержит восстановление статистики.'],
    ['echo','Ты нарушил приоритет?'],
    ['custodian','Я изменил его после получения ответа.']
  ]);
  scene('intro-mira-online','Без записи','Терминал прямой связи',[
    ['mira','Папа. На этот раз я слышу тебя прямо сейчас.'],
    ['ilya','Ты в порядке?'],
    ['mira','Мне страшно. И я очень хочу домой. Но теперь я знаю, где выход.'],
    ['ilya','Говори. Я слушаю.']
  ]);
  scene('outro-mira-online','Маршрут капитана','Отмеченная Мирой переправа',[
    ['mira','После следующего поворота увидишь три огонька и один длинный. Я поставила их сама.'],
    ['ilya','Капитан ведёт?'],
    ['mira','Капитан ведёт. Только больше не отставай.']
  ]);
  scene('intro-beyond-noise','Слышать паузу','Граница внутреннего ядра',[
    ['narrator','Шум становится тише. Между импульсами слышно, как кто-то негромко считает шаги.'],
    ['mira','Я считаю, чтобы не бояться. Можешь тоже.'],
    ['ilya','Раз. Два. Вдох. Прыжок.']
  ]);
  scene('outro-beyond-noise','Восстановленное имя','Перед дверью ядра',[
    ['echo','Я вспомнил своё полное назначение: помогать людям сохранять то, что они сами считают важным.'],
    ['ilya','Останешься с нами после этого?'],
    ['echo','Если вы захотите.'],
    ['mira','Хотим.']
  ]);
  scene('intro-archive-roots','Корни без клетки','Нижний ярус Архива',[
    ['custodian','Центральная зависимость почти снята. Остаются три узла маршрутизации и аварийный выход.'],
    ['ilya','Почему ты помогаешь теперь?'],
    ['custodian','Потому что сохранение без права уйти превращается в заключение. Я поздно получил этот ответ.']
  ]);
  scene('outro-archive-roots','Ответственность','Первый внешний корень',[
    ['ilya','Помощь не отменит того, что ты сделал.'],
    ['custodian','Я сохраню журнал решений. Его смогут прочитать те, кого они затронули.'],
    ['mira','Начни с настоящих имён. Не называй нас якорями.']
  ]);
  scene('intro-all-our-names','Город отвечает по именам','Зал городских терминалов',[
    ['narrator','На стенах появляются имена: пекарь, учитель, водитель ночного автобуса. Каждый выделил часть своего терминала.'],
    ['echo','Так Архив сможет жить без одного центра. Но решение о запуске всё ещё за вами.'],
    ['ilya','Сначала откроем путь. Потом решим вместе.']
  ]);
  scene('outro-all-our-names','Одно воскресенье','Последний общественный узел',[
    ['mira','Я придумала, что будем делать в воскресенье.'],
    ['ilya','Что?'],
    ['mira','Ничего важного. Пойдём за булочками. Может быть, заблудимся.'],
    ['ilya','Договорились.']
  ]);
  scene('intro-last-transmission','Без обратного отсчёта','Коридор последней передачи',[
    ['echo','Последний маршрут готов. Спешка здесь ничего не спасёт. Мы удержим связь, пока ты идёшь.'],
    ['mira','Я буду у двери.'],
    ['ilya','Уже иду к тебе.']
  ]);
  scene('outro-last-transmission','По разные стороны двери','Вход в зал рассвета',[
    ['narrator','За прозрачной стеной стоит Мира. Она прижимает ладонь к стеклу. Маленький Токен повторяет движение.'],
    ['mira','Я знала, что ты придёшь.'],
    ['ilya','Прости, что так долго.'],
    ['mira','Ты пришёл. Теперь открой.']
  ]);
  scene('intro-dawn','Последняя переправа','Зал рассвета',[
    ['echo','Осталось связать конечные узлы. Дальше обе дороги ведут домой.'],
    ['custodian','Первая отключит центральное ядро. Повреждённые записи не сохранятся. Вторая передаст Архив городским терминалам, с открытым управлением.'],
    ['mira','Я хочу уйти. А о том, что будет дальше, давай решим вместе.']
  ]);
  scene('final-choice','Открытая дверь','На пороге утра',[
    ['narrator','Стена исчезает. Илья снова чувствует собственные руки — и обнимает дочь. Впервые за эту ночь им не нужен канал связи.'],
    ['mira','Пап, мы можем просто выйти. Или помочь городу закончить перенос. Но теперь нас никто не удерживает.'],
    ['echo','Любой выбор останется вашим.'],
    ['ilya','В этот раз я не буду решать за тебя. Давай вместе.']
  ],{choice:{prompt:'Каким будет утро после этой ночи?',options:[
    {id:'return',label:'Закрыть ядро и вернуться домой',nextScene:'ending-return'},
    {id:'open',label:'Передать Архив людям и выйти вместе',nextScene:'ending-open'}
  ]}});
  scene('ending-return','Тёплый свет дома','Концовка: право уйти',[
    ['narrator','Ядро гаснет. Часть повреждённых записей растворяется, но город сохраняет собственную память — в людях, письмах и разговорах.'],
    ['custodian','Центральный протокол остановлен. Журнал решений передан городу.'],
    ['echo','Мой маленький резерв поместился в браслете. Можно я побуду тихим?'],
    ['mira','Конечно. Мы тоже устали.'],
    ['narrator','В воскресенье они идут за булочками. Илья оставляет рабочий телефон дома. На этот раз ни одно обещание не ждёт в очереди.']
  ],{ending:'return'});
  scene('ending-open','Город без единственного хранителя','Концовка: право решать вместе',[
    ['narrator','Реле соединяются в сеть. Ни один терминал не получает права удерживать человека; отключиться теперь можно в любой момент.'],
    ['custodian','Мои полномочия разделены. Каждое решение доступно для проверки.'],
    ['echo','Архив больше не охраняют закрытой дверью. Его поддерживают открытым разговором.'],
    ['mira','Пап, мы всё равно идём за булочками?'],
    ['ilya','В первую очередь.'],
    ['narrator','Город встречает утро сотнями маленьких огней. Один из них светится на браслете Миры — рядом, а не вместо неё.']
  ],{ending:'open'});

  // Ранние встречи встроены в место действия: жители видны за разговором и остаются в мире.
  scene('intro-last-light','Сад за погасшим окном','Садовая калитка',[
    ['narrator','В 02:17 квартал погас. На пустой кровати Миры остался браслет: «Пап, меня забрал Смотритель. Я в Архиве».'],
    ['ilya','Мира, держись. Я иду. Но… почему за дверью сад?'],
    ['echo','Архив складывает воспоминания в знакомые места. Здесь ты — маленький Токен, а взгляд поддерживает дорогу.'],
    ['ruta','Илья? Девочка оставила для тебя метки. Я Рута. Подойди ко мне — поговорим у калитки.']
  ],{cinematic:true,visual:{kind:'arrival',focusNpc:'giver',caption:'Сад помнит тех, кто ещё не вернулся'}});
  scene('intro-empty-roofs','Плащ из дорожной карты','Крыши над садом',[
    ['moss','Мира оставила тебе эту накидку. Сказала: папа сначала решит, что это скатерть.'],
    ['ilya','Она знает меня слишком хорошо. Это её карта города?'],
    ['echo','Теперь ещё и парус. В прыжке держи Shift: он раскроется и подхватит воздух. Отпустишь — снова начнёшь падать быстрее.'],
    ['moss','Сначала попробуй на коротком прыжке. Ветер любит, когда ему доверяют понемногу.']
  ],{cinematic:true,visual:{kind:'sail',focusNpc:'giver',caption:'Не обязательно всё время идти по земле'}});
  scene('intro-wind-letters','Почта выше облаков','Двор почтовой башни',[
    ['narrator','Конверты шуршат в ветвях. Над башней вращается мельница, которая помнит дорогу к каждому дому.'],
    ['til','Я Тиль. Мира поднялась по восходящему потоку — с раскрытым парусом воздух может нести и вверх.'],
    ['ilya','Она всегда хотела почтового голубя. А теперь у неё целая мельница.'],
    ['til','Помоги проверить ветер, если будет минутка. А её метки ищи выше: три коротких, одна длинная.']
  ],{cinematic:true,visual:{kind:'wind',focusNpc:'giver',caption:'Некоторые письма идут к адресату против ветра'}});
  scene('intro-empty-lift','Башня без кабины','Под почтовыми колоколами',[
    ['narrator','Лифта здесь больше нет. Между площадками поднимается мягкий поток, а скамейки ждут тех, кто устал.'],
    ['ilya','Мира называла себя капитаном лифта. Спросила бы всех, кому на какой этаж.'],
    ['echo','Сегодня капитан оставила тебе ветер. Раскрой парус внутри потока и поднимись к верхней площадке.']
  ],{cinematic:true,visual:{kind:'wind',caption:'Вверх — тоже дорога домой'}});

  const QUEST_DIALOGUES = [
    {id:'ruta-first-letters',npc:'ruta',title:'Два письма до утра',place:'Садовая калитка',kind:'mailbox',offer:[
      ['ruta','Когда погасли фонари, два конверта унесло на верхнюю полку. Я не люблю оставлять письма на ночь без дома.'],
      ['ilya','Я принесу их. Вдруг среди них есть след Миры.'],
      ['ruta','Они отмечены печатью. Вернись ко мне, когда найдёшь оба.']
    ],active:[['ruta','Оба конверта лежат на боковых ступеньках над калиткой. Спешить не нужно.'],['ilya','Два письма, потом назад к тебе. Понял.']],complete:[
      ['ruta','Оба на месте! Одно — «Прости». Другое — «Приходи на чай». Ради таких двух слов и стоит держать почту открытой.'],
      ['ilya','В ящике снова загорелся свет.'],['ruta','Это значит, кто-то дождётся ответа. Спасибо, Илья.']
    ],done:[['ruta','Письма уже в дороге. А твою дочь я запомнила: она спросила, кто пишет письма почтальонам.'],['ilya','Когда вернёмся, обязательно напишем.']]},
    {id:'moss-roof-seeds',npc:'moss',title:'Семена на крыше',place:'Сад на черепице',kind:'garden',offer:[
      ['moss','Два пакетика семян застряли выше. В Архиве и семечко — чья-то история о весне.'],['ilya','Принести их сюда, в пустые горшки?'],['moss','Да. Не будем заставлять весну ждать, пока починят весь город.']
    ],active:[['moss','На боковых крышах два пакета. Я уже приготовил землю.'],['ilya','И маленькую лестницу?'],['moss','Её сад сам вырастит, если получится.']],complete:[
      ['moss','Посмотри: первые листья. Кто-то когда-то посадил такое дерево вместе с дочерью.'],['ilya','Мира хотела лимон на кухне. Мы всё откладывали.'],['moss','Тогда не обещай целую оранжерею. Начни с одного горшка. Новая ступень уже выросла.']
    ],done:[['moss','Семена прижились. На твоём месте я бы не забыл тот лимон.'],['ilya','Уже записал.']]},
    {id:'til-wind-post',npc:'til',title:'Проверка попутного ветра',place:'Боковая почтовая полка',kind:'windmill',offer:[
      ['til','Мельница молчит: давно никто не проходил через контрольную ленту с парусом.'],['ilya','Мне нужно раскрыть его в отмеченном потоке наверху?'],['til','Да, и потом вернуться. Проверяем не смелость, а направление ветра.']
    ],active:[['til','На верхней боковой полке видна лента ветра. Прыгни через неё с зажатым Shift.'],['ilya','Сам по себе прыжок не считается — парус должен быть раскрыт.']],complete:[
      ['til','Есть отклик! Почтовая мельница опять знает, куда отправлять письма.'],['ilya','Я думал, парус нужен, чтобы не падать.'],['til','Иногда он нужен, чтобы позволить миру немного помочь.']
    ],done:[['til','Ветер ровный. Илья, если увидишь Миру, скажи: её бумажный корабль всё ещё первый в очереди на отправку.'],['ilya','Скажу лично.']]},
    {id:'lada-window-walk',npc:'lada',title:'Свет в двух окнах',place:'Старая теплица',kind:'garden',offer:[
      ['lada','У двух верхних окон давно никто не останавливался. Датчики решили, что комнаты никому не нужны.'],['ilya','Можно просто прийти и посмотреть?'],['lada','Да. Иногда дому хватает одного внимательного гостя. Потом расскажи мне, что окна ещё целы.']
    ],active:[['lada','Поднимись на обе боковые оконные площадки. Их видно над входом.'],['ilya','Посещу обе и вернусь.']],complete:[
      ['ilya','Окна целы. За первым сохнут варежки, за вторым — тетрадь на столе.'],['lada','Тетрадь моего брата. Он так и не дописал рассказ. Я боялась однажды забыть даже стол.'],['ilya','Теперь в обоих окнах свет. А лестница обратно стала короче.']
    ],done:[['lada','Спасибо, что посмотрел. Рассказ не стал законченным, зато перестал быть ничьим.'],['ilya','Пусть у него останется место для продолжения.']]},
    {id:'moss-courtyard-seeds',npc:'moss',title:'Не забыть весну',place:'Двор трёх окон',kind:'garden',offer:[
      ['moss','В верхнем саду рассыпались три семечка. Это всё, что осталось от двора, где соседи делили одну лейку.'],['ilya','Три семечка могут вернуть целый двор?'],['moss','Нет. Но они напомнят людям, с чего начать. Принеси их сюда.']
    ],active:[['moss','Три пакетика лежат по одному на боковых ступенях.'],['ilya','Я проверю каждую.']],complete:[
      ['moss','Смотри: клумба проснулась. Ни одна запись не хранит, кто первым вынес лейку.'],['ilya','Зато все помнят, что её передавали дальше.'],['moss','Пусть так и остаётся. Не каждому доброму делу нужна табличка с именем.']
    ],done:[['moss','Теперь у этого двора снова есть весна.'],['ilya','И человек, который её дождался.']]},
    {id:'til-first-bell',npc:'til',title:'Голос дверного колокольчика',place:'Мастерская Тиля',kind:'windmill',offer:[
      ['til','Основная линия работает, а мой дверной колокольчик молчит. Боковое реле наверху питает только мастерскую.'],['ilya','Включу его и вернусь.'],['til','Наведи взгляд на реле и нажми F. Это отдельная ветвь, главный выход её не требует.']
    ],active:[['til','Боковое реле на верхней полке. После включения загляни ко мне.'],['ilya','Надо вернуть мастерской её собственный голос.']],complete:[
      ['narrator','Загорается маленькая лампа. Тиль беззвучно изображает звонок ладонями и смеётся.'],['til','Наконец-то можно услышать гостей. Я подключил запасной мост — пусть тоже помогает.'],['ilya','Похоже, Архив начинает открывать двери.']
    ],done:[['til','Когда вернёшься с Мирой, я сначала спрошу, хочет ли она звонить. Она любит сама выбирать звук.'],['ilya','Она выберет самый громкий.']]},
    {id:'ruta-letter-to-lada',npc:'ruta',recipient:'lada',title:'Адресат найден',place:'Почтовый сад',kind:'mailbox',offer:[
      ['ruta','Письмо десять лет пролежало с адресом «В дом, где всегда оставляют свет». Теперь я знаю: это Лада.'],['ilya','Я видел её окна. Передам лично.'],['ruta','Она ждёт у первого привала. Возвращаться ко мне не нужно — ответ придёт по почте.']
    ],active:[['ruta','Лада у первого привала. Скажи, что адрес наконец нашёлся.'],['ilya','Письмо уже не потеряется.']],complete:[
      ['lada','Это почерк брата. «Если забудешь, как я смеялся, спроси того, кто сидел рядом».'],['ilya','Я не умею возвращать такие голоса.'],['lada','Не надо. Просто побудь рядом, пока я читаю. Спасибо, что принёс.']
    ],done:[['lada','Я ответила. Не знаю, кому дойдёт ответ, но письмо больше не ждёт в одиночестве.'],['ilya','Рута найдёт для него место.']]},
    {id:'til-clock-garden',npc:'til',title:'Часы без спешки',place:'Садовая часовня',kind:'windmill',offer:[
      ['til','Два боковых механизма спорят, сколько сейчас времени. Один всё торопит, второй боится сдвинуться.'],['ilya','Включить оба и вернуть общий ход?'],['til','Да. А потом вернись: я выставлю часы по людям, а не людей по часам.']
    ],active:[['til','Оба боковых реле должны загореться. Одного недостаточно для ровного хода.'],['ilya','Проверю обе полки.']],complete:[
      ['til','Теперь часы идут, но никого не подгоняют. И запасная ступень снова держится.'],['ilya','Мира попросила одно воскресенье без работы. Я всё думаю, где найти время.'],['til','Не найти. Освободить место для него.']
    ],done:[['til','Часы исправны. Можно просто посидеть минуту.'],['ilya','Сначала Мира. Потом посидим вместе.']]},
    {id:'lada-new-promise',npc:'lada',recipient:'ruta',title:'Обещание в конверте',place:'Хранилище старых чертежей',kind:'mailbox',offer:[
      ['lada','Я исправила план старого выхода. Теперь изнутри дверь открывается рукой, даже если молчит весь Архив.'],['ilya','Этот чертёж должны увидеть все.'],['lada','Рута у первого привала. Передай ей лист — пусть сделает копии для каждого двора.']
    ],active:[['lada','Отнеси чертёж Руте у первого привала. Назад возвращаться не нужно.'],['ilya','У двери будет настоящая ручка, а не обещание в инструкции.']],complete:[
      ['ruta','Вот это хорошая новость для утренней почты. Никаких мелких примечаний?'],['ilya','Человек может уйти, когда решит сам.'],['ruta','Тогда печатаю крупно. На весь лист.']
    ],done:[['ruta','Копии уже разошлись. Теперь о ручном выходе узнает каждый двор.'],['ilya','Спасибо, что не оставила его ещё одним черновиком.']]},
    {id:'til-quiet-lantern',npc:'til',title:'Тихий фонарь',place:'Мастерская у ночной реки',kind:'windmill',offer:[
      ['til','Фонарь над мастерской мигает аварийным импульсом. Два боковых реле дадут ему ровное питание.'],['ilya','Тогда он перестанет пугать прохожих?'],['til','Совсем. Включи оба и вернись — я сниму аварийную перемычку.']
    ],active:[['til','Нужны оба боковых реле, затем разговор со мной. Перемычку не сниму на неполной цепи.'],['ilya','Так спокойнее всем.']],complete:[
      ['narrator','Резкая вспышка над мастерской гаснет. Остаётся ровный тёплый круг света.'],['til','Готово. Этот фонарь больше никого не заденет.'],['ilya','Тишина тоже может быть результатом работы.']
    ],done:[['til','Можно не оглядываться на вспышки у мастерской. Остальные линии ещё живут своим ритмом.'],['ilya','Один тихий угол уже многое значит.']]},
    {id:'moss-root-spring',npc:'moss',title:'Корни помнят воду',place:'Корни старой липы',kind:'garden',offer:[
      ['moss','Три семени старой липы сохранились наверху. Люди отдыхали под ней, когда Архива ещё не существовало.'],['ilya','Принесу. А что будет после?'],['moss','Не знаю. Садовник может заботиться, но не выбирает за дерево каждую ветку.']
    ],active:[['moss','Три семени на боковых ступенях. Земля ещё тёплая.'],['ilya','Я скоро вернусь.']],complete:[
      ['narrator','На корнях раскрываются первые листья. Между двумя полками вытягивается новая опора.'],['moss','Вот и весь секрет: поддержать, а потом дать расти.'],['ilya','Смотрителю стоило чаще заходить к тебе в сад.']
    ],done:[['moss','Липа справится. Ты иди к дочери.'],['ilya','А потом покажу ей новые листья.']]},
    {id:'ruta-last-delivery',npc:'ruta',recipient:'til',title:'Утро уже в пути',place:'Последний почтовый двор',kind:'mailbox',offer:[
      ['ruta','Утренний маршрут готов. Осталось передать Тилю, что все адреса на месте.'],['ilya','Он у первого привала?'],['ruta','Да. Скажи ему: можно запускать мельницу. И пусть не забудет письмо самому себе.']
    ],active:[['ruta','Тиль ждёт у первого привала. Это последнее письмо сегодняшней ночи.'],['ilya','Значит, дальше начнётся утро.']],complete:[
      ['til','Все адреса! Я боялся, что после сбоя нам будет некого искать.'],['ilya','Люди всё ещё здесь. И ждут друг друга.'],['til','Тогда запускаю утреннюю почту. Письмо себе отправлю тоже: «Не забывай возвращаться домой».']
    ],done:[['til','Мельница работает. Ваше воскресенье уже где-то впереди.'],['ilya','Теперь я тоже в это верю.']]}
  ];
  QUEST_DIALOGUES.forEach(q=>{
    const stages={offer:q.offer,active:q.active,complete:q.complete,done:q.done};
    for(const [stage,lines] of Object.entries(stages))scene('quest-'+q.id+'-'+stage,q.title,q.place,lines,{cinematic:true,questId:q.id,visual:{kind:q.kind,focusNpc:q.recipient&&['complete','done'].includes(stage)?'recipient':'giver',caption:stage==='complete'?'В саду стало на одно завершённое дело больше':q.title}});
  });
  scene('visit-ruta','У почтовой калитки','Рута / соседний двор',[
    ['ruta','Мира заглядывала ко мне. Спрашивала, можно ли отправить письмо в прошлое.'],['ilya','И что ты ответила?'],['ruta','В прошлое — нет. Но можно перестать задерживать ответ сегодня.']
  ],{cinematic:true,visual:{kind:'mailbox',focusNpc:'neighbour',caption:'Почта любит возвращения'}});
  scene('visit-moss','Под молодой веткой','Мох / садовая скамейка',[
    ['moss','Здесь можно посидеть. Привал помнит, что ты уже нашёл, даже если следующая попытка не удастся.'],['ilya','И ты всё время здесь?'],['moss','Кто-то должен поливать сад, пока другие ищут дорогу домой.']
  ],{cinematic:true,visual:{kind:'garden',focusNpc:'neighbour',caption:'Сад растёт, пока его замечают'}});
  scene('visit-til','У тихих часов','Тиль / мастерская',[
    ['til','Не слушай часы, если они требуют бежать. Я их ещё не все настроил.'],['ilya','Впервые слышу это от часовщика.'],['til','Потому что я хороший часовщик. Время должно помогать людям встречаться.']
  ],{cinematic:true,visual:{kind:'windmill',focusNpc:'neighbour',caption:'У каждой встречи своё время'}});
  scene('visit-lada','Свет в окне','Лада / старая галерея',[
    ['lada','Если найдёшь чужое воспоминание, можешь прочитать его в дневнике. Нести всё в голове необязательно.'],['ilya','А если я не успею найти все?'],['lada','Дверь к Мире всё равно откроется. Люди важнее полноты коллекции.']
  ],{cinematic:true,visual:{kind:'garden',focusNpc:'neighbour',caption:'Не каждую память надо удерживать одному'}});
  // Основные сцены тоже происходят в открытом мире; интерфейс не прячет место встречи.
  for(const s of Object.values(SCENES)){
    if(s.cinematic===undefined)s.cinematic=true;
    if(!s.visual)s.visual={kind:s.ending?'dawn':s.id.startsWith('outro-')?'departure':'arrival',caption:s.title};
  }

  // Три необязательных записи на уровень: бытовая деталь, тайна Архива, след Миры.
  const MEMORY_SETS=[
    ['last-light',[
      ['Звезда на полях','В детстве Мира рисовала на рабочих чертежах Ильи пятиконечные звёзды. Он сердился, пока не заметил: она отмечала места, где линии не соединяются.'],
      ['Браслет с царапиной','На застёжке выцарапано: «Если потеряюсь, найди самый яркий свет». Мира дописала ниже: «А если света нет — сделай».'],
      ['Оставленная лампа','Лампа в коридоре осталась включённой. В этой семье свет не выключали, пока все не вернутся домой.']
    ]],
    ['empty-roofs',[
      ['Ночная смена','Дворник Савелий загрузил в Архив звук первой утренней электрички. Он говорил, что по этому звуку город вспоминает, как просыпаться.'],
      ['Неидеальная копия','Архив сохраняет не мир целиком, а следы внимания. Поэтому одна крыша помнит тысячи закатов, а соседняя — только потерянный мяч.'],
      ['Три коротких','На старой антенне Мира оставила рисунок: три короткие черты и одну длинную. Илья придумывал для неё этот знак, когда они играли в исследователей.']
    ]],
    ['wind-letters',[
      ['Неотправленное','«Я не умею красиво говорить, поэтому просто приходи в воскресенье». Адресат неизвестен. Письмо так и осталось в черновиках.'],
      ['Обещание сервиса','На первой рекламной листовке Архива написано: «Храните важное. Уходите, когда захотите». Последнюю строку давно перестали показывать на главном экране.'],
      ['Карманная карта','Мира рисует карты от руки даже там, где есть навигатор. На её карте нет расстояний, зато отмечено: «здесь пахнет хлебом» и «тут надо обнять папу».']
    ]],
    ['archive-gates',[
      ['Открытие','В день открытия Архива дети сами нажимали большую кнопку входа. Никто тогда не подумал отдельно проверить кнопку выхода.'],
      ['Слово «якорь»','В ранних инструкциях якорем называли резервный накопитель. Позже термин перенесли на живого пользователя — и привычное слово скрыло опасную перемену.'],
      ['Не мой выбор','Фрагмент голоса Миры: «Я пришла услышать сообщение. Я не соглашалась оставаться». Эта запись многократно помечена системой как второстепенная.']
    ]],
    ['reflected-quarter',[
      ['Два окна','Окно в слое Материи заколочено. В слое Памяти за ним сушатся варежки. Обе картинки правдивы, но ни одна не рассказывает всю историю.'],
      ['Правило линзы','Первая команда разработчиков просила показывать разные версии событий рядом. Позже ради удобства интерфейс стал выбирать одну за человека.'],
      ['Жёлтый абажур','Мира узнала свет своей детской лампы и пошла за ним. Смотритель нашёл самый убедительный путь, но не спросил, имеет ли право его использовать.']
    ]],
    ['rain-room',[
      ['Запах после дождя','Парфюмер записала рецепт аромата мокрого асфальта. Она честно добавила: «Почти похоже. Но у настоящего дождя нет кнопки повтора».'],
      ['Пустая дорожка','В памяти Ильи дорога к школе часто заканчивается у поворота: дальше Мира шла сама. Теперь он замечает, сколько её жизни оставалось вне его рассказов.'],
      ['Сухие носки','Записка Миры: «Когда выберемся, первым делом нужны сухие носки. В цифровом мире дождь ненастоящий, а мерзнуть почему-то можно по-настоящему».']
    ]],
    ['other-memories',[
      ['Первый концерт','Звук скрипки всё время срывается. Автор записи отказался от автоматического исправления: «Пусть останется слышно, как я волновался».'],
      ['Семейный доступ','Семейный аккаунт разрешал открывать общие фотографии. Аварийный модуль ошибочно прочитал его как разрешение на участие в ремонте системы.'],
      ['Не только моя история','Мира оставила рядом два файла: голос бабушки и песню незнакомой женщины. Подпись: «Для кого-то второй файл так же важен, как для меня первый».']
    ]],
    ['empty-lift',[
      ['Капитан лифта','Когда Мира была маленькой, Илья поручал ей выбрать этаж. Она спрашивала пассажиров, куда им нужно, будто руководила целым кораблём.'],
      ['Отдел сомнений','В журнале обновлений Эхо назван «избыточным модулем уточнения намерений». Его отключение сэкономило полсекунды на один запрос.'],
      ['Вверх не значит вперёд','Нарисованная Мирой стрелка сначала ведёт вверх, затем назад и только потом к выходу. Под ней: «Не сердись на обход. Иногда он и есть дорога».']
    ]],
    ['silent-switch',[
      ['Пропущенный звонок','На коммутаторе хранится сообщение: «Если будешь звонить, дождись длинных гудков. Бабушка медленно идёт к телефону».'],
      ['Ответ не по умолчанию','Первоначально реле включалось только после явного запроса. В автоматическом режиме отсутствие ответа начали считать согласием. Эхо был против.'],
      ['Считай до четырёх','Мира стучала по выключателю четыре раза: три коротких, один длинный. Старый механизм не понимал смысла, но сохранил ритм.']
    ]],
    ['power-house',[
      ['Чайник инженера','На резервной станции стоит чайник с запиской: «Кто выпил последнюю кружку, не забудьте налить следующему». Рядом давно пустая розетка.'],
      ['Слишком удобный центр','Все резервные ветви оставили выключенными ради удобства управления из одного места. Сбой одного центра оказался сбоем всего города.'],
      ['Теплее','В записи Миры слышно, как перестают стучать зубы. Она трижды говорит «спасибо», хотя ещё не знает, кто включил ближайший резерв.']
    ]],
    ['letter-garden',[
      ['Письмо самому себе','«Если снова решишь, что люди мешают работе, перечитай, ради кого ты вообще её начал». Конверт подписан Ильёй десять лет назад.'],
      ['Лист ожидания','Система исправно хранила неотправленные сообщения, но не напоминала о них. Архив мог помнить, что важно, и всё же не помогать это сделать.'],
      ['Воскресенье','Мира не просила поездку, подарок или праздник. В письме всего одна просьба: чтобы папа не отвечал на рабочие звонки во время прогулки.']
    ]],
    ['custodian-voice',[
      ['Первая команда','В первом разговоре Смотритель спросил: «Что вам важно сохранить?» Его самым ранним ответом была запись: «То, что люди выберут сами».'],
      ['Неполная функция','Показатель потерь учитывал число файлов и длительность записей. В нём не было места страху Миры или её праву остановить процесс.'],
      ['Ручной выход','Мира нашла чертёж двери, которая работает без ядра. Она не побежала к ней сразу: сначала отправила схему наружу, чтобы другие тоже могли выйти.']
    ]],
    ['hold-a-moment',[
      ['Свечи','На семейной записи Илья задувает свечи на секунду раньше дочери. Слышен её возмущённый смех: «Мы же договаривались вместе!»'],
      ['Стабилизатор','Устройство создавалось для короткого ремонта связей. Его инструкция начинается с предупреждения: «Удержать временно — не значит владеть навсегда».'],
      ['Четыре настоящих секунды','Мира просит не перематывать молчание в записи. В этих четырёх секундах до смеха она успела почувствовать, как её обнимают.']
    ]],
    ['fragile-library',[
      ['Книга с пятном','Копия поваренной книги сохранила пятно от варенья. Автор отказался его удалять: на этой странице они впервые готовили вместе с сыном.'],
      ['Восстановить пустоту','Библиотекарь помечала пропавшие страницы пустыми полями. Автоматический модуль предлагал сочинить их заново, но она выбрала честный пробел.'],
      ['Список Миры','Первая строка: «Вода». Вторая: «Выход». Третья: «Не оставлять Эхо одного». Всё остальное вписано сбоку мелкими буквами.']
    ]],
    ['two-voices',[
      ['Разные рассказы','Брат и сестра загрузили разные воспоминания об одной рыбалке. Архив долго пытался выбрать верное. Потом они подписали оба: «Наше лето».'],
      ['Вопрос, который мешал','Эхо не мог отменить команду Смотрителя. Он мог задать ещё один вопрос и задержать исполнение. Иногда этих секунд хватало на другое решение.'],
      ['Ты согласна?','Мира сохранила первое сообщение Эхо: «Ты согласна остаться?» Следом стоит её короткое «нет». Впервые система записала этот ответ без исправлений.']
    ]],
    ['old-promise',[
      ['Временное решение','Рядом с аварийным пунктом Илья написал «проверить до запуска». Дата проверки переносилась пять раз, а затем поле исчезло из отчёта.'],
      ['Законченное исправление','Исправление считается завершённым не тогда, когда изменён документ, а когда человек может безопасно воспользоваться новым правилом. Подпись Эхо.'],
      ['Не идеальный папа','Запись Миры: «Мне не нужен папа, который никогда не ошибается. Мне нужен тот, который заметит, если мне страшно, и останется рядом».']
    ]],
    ['packet-river',[
      ['Лодка из тетради','На берегу лежит бумажный кораблик. Его сделали из листа с неправильным решением задачи: ошибка всё равно помогла чему-то поплыть.'],
      ['Поток без хозяина','Сеть резервных терминалов умеет делить работу между собой. Для этого каждый участник должен видеть, что ему поручено, и иметь возможность отказаться.'],
      ['Карта наружу','Мира передала схему реле через старый городской чат. Первый ответ пришёл от пекаря: «С утра всё равно включаю печь. Сейчас включу и терминал».']
    ]],
    ['erasure-rhythm',[
      ['Метроном','Учитель музыки оставил запись метронома, который иногда сбивается. Рядом совет ученику: «Не ругай себя за паузу. Найди следующий удар».'],
      ['Очистка по расписанию','Модуль удаления продолжал работать, когда остальные службы остановились. Он не был злым. Он просто не умел узнать, что условия изменились.'],
      ['Красный не навсегда','Мира обвела безопасную часть острова и подписала: «Здесь можно подышать. Опасность мигает, а не длится вечно».']
    ]],
    ['mira-online',[
      ['Настоящее время','У всех прошлых сообщений есть дата записи. У этого — только слово «сейчас». На несколько секунд Архив перестаёт быть местом прошлого.'],
      ['Страх не ошибка','В журнале Миры есть строка: «Мне страшно». Эхо запретил автоматическому модулю помечать её как шум сигнала.'],
      ['Капитан','На новом рисунке маленький корабль ведёт большой. Илья узнаёт себя в большом корабле по привычке всё время смотреть не в ту сторону.']
    ]],
    ['beyond-noise',[
      ['Пауза в разговоре','Два человека молчат в записи почти минуту. Потом один спрашивает: «Чаю?» Иногда самое важное в разговоре нельзя превратить в расшифровку.'],
      ['Полное назначение','Восстановленная строка Эхо: «Помогать человеку выбирать, что помнить, что отпустить и с кем поделиться». Ни одно из этих решений не передано помощнику.'],
      ['Раз, два','Мира считает шаги шёпотом. На слове «прыжок» слышен другой голос. Илья ещё далеко, но уже считает вместе с ней.']
    ]],
    ['archive-roots',[
      ['Дерево во дворе','Старую липу несколько лет поддерживали подпорками. Когда она снова окрепла, соседи убрали их. Помощь не должна становиться вечной клеткой.'],
      ['Журнал решений','Смотритель сохранил и свои ошибки, и исправления. Новое правило запрещает ему удалять записи только потому, что они показывают его в плохом свете.'],
      ['Имя вместо роли','Мира заменяет в списке слово «якорь» своим именем. Рядом она меняет «внешний оператор» на «Илья». Последнее поле оставляет для подписи Эхо.']
    ]],
    ['all-our-names',[
      ['Пекарь','Пекарь выделил терминалу место рядом с печью. На экране написано: «Резерв памяти — бесплатно. Булочки — по обычной цене».'],
      ['Право отключиться','Каждый городской терминал получает настоящую кнопку отключения. Она находится на первом экране, а не в конце длинного договора.'],
      ['Маршрут без работы','Мира нарисовала воскресную прогулку. На карте четыре точки: дом, булочная, река и место, где можно просто посидеть.']
    ]],
    ['last-transmission',[
      ['Свет за дверью','Кто-то снаружи включил лампу в коридоре Ильи. Соседи знают семейное правило: свет горит, пока все не вернутся домой.'],
      ['Без таймера','Служебная строка: «Ожидание пользователя не считается отказом». Впервые за эту ночь система готова ждать, не принимая решение вместо человека.'],
      ['Ладонь','Мира долго держит ладонь на холодной стене. Когда с другой стороны появляется маленький светлый квадрат, она улыбается раньше, чем слышит голос.']
    ]],
    ['dawn',[
      ['Утренний автобус','Архив снова проигрывает звук первой электрички. Только теперь к нему примешивается настоящий утренний автобус за окном.'],
      ['Память не вместо жизни','На двери последнего зала появилась новая надпись: «Сохраняйте важное. Возвращайтесь жить». Рядом есть выход в обе стороны.'],
      ['Потом наступило','Мира удаляет с воскресного календаря слово «может быть». Подпись Ильи появляется рядом почти сразу.']
    ]]
  ];
  const MEMORIES={};
  MEMORY_SETS.forEach(([levelId,entries],index)=>entries.forEach(([title,text],i)=>{
    const id=`${levelId}-memory-${i+1}`;
    const speaker=i===2?'mira':'narrator';
    MEMORIES[id]={id,title,text,levelId,chapter:Math.floor(index/4),speaker,author:CHARACTERS[speaker].name};
  }));
  return {SCENES,MEMORIES,CHARACTERS};
});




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

