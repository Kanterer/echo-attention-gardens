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
