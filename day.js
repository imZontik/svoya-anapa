// Walking geometry from routing.openstreetmap.de (OSRM), © OpenStreetMap contributors, ODbL.
// Leg endpoints are pedestrian approaches, not building centres.
(()=>{
const path = [
  [44.896544,37.310566],[44.896557,37.311159],[44.896558,37.311314],[44.895595,37.311312],[44.895592,37.311392],
  [44.895595,37.311312],[44.895681,37.309251],[44.895283,37.309216],[44.894563,37.309153],[44.894506,37.30912],
  [44.894113,37.308339],[44.894037,37.308407],[44.893674,37.308738],[44.893398,37.309031],[44.893372,37.309103],
  [44.893317,37.308995],[44.893274,37.308912],[44.893185,37.308988],[44.893091,37.309075],[44.892906,37.308664],
  [44.892715,37.30826],[44.891736,37.306272],[44.891652,37.306103],[44.89161,37.306019],[44.891346,37.305482],
  [44.891026,37.304817],[44.890814,37.305028],[44.890799,37.305006],[44.890782,37.304996],[44.890753,37.304998],
  [44.890735,37.305013],[44.890163,37.303832],[44.88987,37.303233],[44.889687,37.302876],[44.889496,37.302489],
  [44.889242,37.301974],[44.889186,37.301845],[44.88907,37.301963],[44.88902,37.301869],[44.888662,37.301137],
  [44.888577,37.301222],[44.888452,37.300949],[44.888364,37.300757],[44.888193,37.300378],[44.888131,37.300248],
  [44.887636,37.29933],[44.887947,37.299008],[44.887636,37.29933],[44.88758,37.299382],[44.887499,37.299463],
  [44.88726,37.299743],[44.887104,37.299936],[44.887017,37.300041],[44.886819,37.300266],[44.886785,37.300312],
  [44.886655,37.300518],[44.886074,37.301068],[44.885969,37.301199],[44.885781,37.301298],[44.885241,37.301736],
  [44.885031,37.301886],[44.884951,37.301948],[44.884901,37.302031],[44.884858,37.302178],[44.884666,37.302554],
  [44.884431,37.3028],[44.884318,37.303144],[44.884214,37.303365],[44.88406,37.303628],[44.883991,37.303733],
  [44.883881,37.304],[44.883732,37.304219],[44.883659,37.304285],[44.883586,37.304361]
];
const approaches = [0, 4, 7, 41, 46, 73].map(i=>path[i]);
const walk = [
  {at:'10:00',id:'gorgippia',title:'Город под городом',stay:'1 ч 20 мин',next:'170 м',
   text:'Начните у раскопа на Набережной. Найдите каменный желоб между домами и проследите, куда уходила дождевая вода с античной улицы.',
   way:'Выйдите на Астраханскую и пройдите к скверу у ворот.'},
  {at:'11:30',id:'vorota',title:'Вход в крепость',stay:'20 мин',next:'210 м',
   text:'Задержитесь у каменной арки. Могли ли сюда попасть камни из стен Горгиппии? Археолог Ирина Кругликова допускала такую возможность. Это пока гипотеза.',
   way:'Идите по улице Пушкина до Соборной и сверните к храму.'},
  {at:'12:00',id:'hram',title:'Белые арки на бирюзе',stay:'30 мин',next:'1,2 км',
   text:'Вглядитесь в белые арки колокольни. С этой улицы легко представить, как менялся её силуэт. В 1964 году колокольню разобрали, а позже восстановили.',
   way:'Пообедайте в центре. Оставьте около 20 минут на дорогу через сквер Гудовича до улицы Протапова.'},
  {at:'14:30',id:'localMuseum',title:'В гостях у семьи Пиленко',stay:'1 ч 15 мин',next:'200 м',
   text:'Как выглядел дом семьи поэтессы Елизаветы Пиленко в Джемете? В мемориальном зале матери Марии по описаниям 1917 года воссоздали гостиную усадьбы.',
   way:'От музея идите к верхней набережной. Маяк уже совсем рядом.'},
  {at:'16:00',id:'mayak',title:'Ориентир на мысе',stay:'30 мин',next:'660 м',
   text:'Посмотрите на грани башни. На старых открытках их четыре, у нынешнего маяка — восемь. Первую башню разрушили в годы Великой Отечественной войны.',
   way:'Оставайтесь на верхней набережной и идите вдоль берега к фонарям в форме парусов.'},
  {at:'17:00',id:'bereg',title:'Прогулка по рецепту',stay:'До 18:00',
   text:'Пройдите вдоль обрыва и посмотрите, как один мыс сменяет другой. В начале XX века здесь уже гуляли по назначению врача. Так в Анапе начиналась история лечебного курорта.',
   way:'Финиш на верхней набережной. Здесь удобно остановиться и посмотреть на берег в сторону Супсеха.'}
];
const museum={name:'Краеведческий музей',area:'Анапа, ул. Протапова, 1'};
const stops=walk.map(s=>({...s,place:s.id==='localMuseum'?museum:byId(s.id)}));
const routeURL=points=>'https://yandex.ru/maps/?rtext='+points.map(p=>p.join(',')).join('~')+'&rtt=pd';
const fullRoute=routeURL(approaches);
$('#museum-hours').href=sources.localMuseum[1];
const schedule=$('#schedule'),story=$('#day-story');
const mobile=matchMedia('(max-width:760px)');
let current=0;
const lunch='<li class="lunch"><time>13:00</time><span>Перерыв на обед</span></li>';
schedule.innerHTML=stops.map((s,i)=>(i===3?lunch:'')+`
  <li class="day-stop">
    <button class="day-pick" data-step="${i}">
      <time>${s.at}</time><b>${i+1}</b>
      <img loading="lazy" src="${pic(s.id)}" alt="">
      <span>${s.place.name}<small>${s.stay}</small></span>${icon('right')}
    </button>
    <div id="step-${i}" class="inline-story" hidden></div>
  </li>`).join('');
const picks=$$('.day-pick');
function choose(i,allowCollapse=false){
  const closing=mobile.matches&&allowCollapse&&i===current;
  current=closing?-1:i;
  picks.forEach((b,k)=>{
    const selected=k===current;
    b.setAttribute('aria-controls',mobile.matches?'step-'+k:'day-story');
    b.removeAttribute(mobile.matches?'aria-pressed':'aria-expanded');
    b.setAttribute(mobile.matches?'aria-expanded':'aria-pressed',selected);
    const slot=$('#step-'+k);
    slot.hidden=!selected||!mobile.matches;
    slot.replaceChildren();
  });
  story.replaceChildren();
  if(closing)return;
  const s=stops[i];
  const target=mobile.matches?$('#step-'+i):story;
  target.innerHTML=`
    ${mobile.matches?'':`<img class="day-photo" src="${pic(s.id)}" alt="${s.place.name}">`}
    <div class="day-copy">
      <h3>${s.title}</h3>
      <p>${s.text}</p>
      <div class="next-leg"><strong>${s.next?'Дальше · '+s.next:'Конец прогулки'}</strong> ${s.way}</div>
      <div class="day-links">
        <button data-day-info="${i}" aria-haspopup="dialog">О месте ${icon('out')}</button>
        <a href="${routeURL([[],approaches[i]])}" target="_blank" rel="noopener noreferrer">${icon('pin')} Как дойти</a>
      </div>
    </div>`;
}
picks.forEach((button,i)=>button.onclick=()=>{
  choose(i,true);
  if(mobile.matches&&button.getBoundingClientRect().top<0)button.scrollIntoView({block:'start'});
});
mobile.addEventListener('change',()=>choose(Math.max(0,current)));
choose(0);
$('#day').addEventListener('click',e=>{
  const button=e.target.closest('[data-day-info]');
  if(!button)return;
  const s=stops[Number(button.dataset.dayInfo)];
  if(s.id!=='localMuseum'){openPlace(s.id);return}
  modal(`<div class="cover"><img src="${pic(s.id)}" alt="Вход в музей на улице Протапова"></div>
    <div class="body">
      <h2 id="modal-heading">${museum.name}</h2>
      <div class="info"><span>${icon('pin')}${museum.area}</span><span>${icon('time')}${s.stay}</span></div>
      <p>Утром вы прошли по улице античного города. Теперь загляните на выставку «Улица Анапы» и сравните, как изменился город к рубежу XIX и XX веков.</p>
      <p>В зале «Возвращение на Родину» собраны книги и рукописи поэтессы Елизаветы Кузьминой-Караваевой и её семьи. Пиленко — её девичья фамилия.</p>
      <a class="dark" href="${sources.localMuseum[1]}" target="_blank" rel="noopener noreferrer">Часы работы музея ${icon('out')}</a>
      <div class="notes"><div>Источники</div><ul>${references(['exhibitions','maria','localMuseum'])}</ul>Фото · ${credit(s.id)}</div>
    </div>`);
});

// The overview stays usable when map tiles are unavailable.
$('[data-day-map]').onclick=()=>{
  modal(`<div class="route-sheet">
    <h2 id="modal-heading">Один день без пляжа</h2>
    <div id="route-map" role="region" aria-label="Пеший путь по Анапе, шесть остановок"></div>
    <div class="route-stop">
      <button aria-label="Предыдущая остановка" id="route-prev">${icon('left')}</button>
      <button id="route-selected" aria-live="polite"></button>
      <button aria-label="Следующая остановка" id="route-next">${icon('right')}</button>
    </div>
    <a target="_blank" rel="noopener noreferrer" href="${fullRoute}" class="dark">${icon('walk')} Весь путь в Яндекс Картах ${icon('out')}</a>
  </div>`);
  const box=$('#route-map');
  let active=Math.max(0,current),routeMap;
  const markers=[];
  const selected=$('#route-selected');
  const prev=$('#route-prev'),next=$('#route-next');
  function highlight(i){
    active=i;
    const s=stops[i];
    prev.disabled=i===0;next.disabled=i===stops.length-1;
    selected.innerHTML=`<small>${i+1} из 6 · ${s.at}</small>${s.place.name} ${icon('out')}`;
    selected.setAttribute('aria-label',s.at+' · '+s.place.name+' — к плану прогулки');
    markers.forEach((m,k)=>{
      m.getElement().classList.toggle('chosen',k===i);
      m.setZIndexOffset(k===i?500:0);
    });
    if(routeMap)routeMap.panInside(approaches[i],{padding:[50,50],animate:false});
  }
  prev.onclick=()=>highlight(active-1);
  next.onclick=()=>highlight(active+1);
  selected.onclick=()=>{
    dialog.close();
    choose(active);
    picks[active].focus({preventScroll:true});
    (mobile.matches?picks[active]:$('#day')).scrollIntoView({block:'start'});
  };
  if(window.L){
    routeMap=L.map(box,{scrollWheelZoom:false,zoomSnap:.25,attributionControl:false,zoomControl:false});
    L.control.attribution({prefix:false}).addTo(routeMap);
    L.control.zoom({position:'topright'}).addTo(routeMap);
    let loaded=false;
    const warning=L.control({position:'topleft'});
    warning.onAdd=()=>{
      const msg=L.DomUtil.create('div','tile-error');
      msg.textContent='Подложка недоступна. Показана схема пути.';
      return msg;
    };
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
      maxZoom:19, attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> · <a href="https://routing.openstreetmap.de/">OSRM</a> · <a href="https://www.openstreetmap.org/fixthemap">Исправить карту</a>'
    }).on('tileload',()=>{loaded=true;warning.remove()})
      .on('tileerror',()=>{if(!loaded&&!warning.getContainer())warning.addTo(routeMap)}).addTo(routeMap);
    const line=L.polyline(path,{weight:9,color:'#fff',interactive:false}).addTo(routeMap);
    L.polyline(path,{weight:5,color:'#006774',interactive:false}).addTo(routeMap);
    const frame=()=>{
      routeMap.setMinZoom(0);
      routeMap.fitBounds(line.getBounds(),{paddingTopLeft:[42,52],paddingBottomRight:[64,50],animate:false});
      routeMap.setMinZoom(routeMap.getZoom());
    };
    frame();
    // Separate nearby labels only while their footprints overlap.
    const offsets=[[0,-21],[18,4],[-16,9],[18,-8],[-15,8],[0,0]];
    stops.forEach((s,i)=>{
      const label=(i+1)+'. '+s.place.name;
      const marker=L.marker(approaches[i],{title:label,alt:label,icon:L.divIcon({
        className:'route-pin',iconSize:[34,34],html:String(i+1)
      })}).on('click',()=>highlight(i)).addTo(routeMap);
      markers.push(marker);
    });
    const alignPins=()=>{
      const points=approaches.map(coords=>routeMap.latLngToLayerPoint(coords));
      markers.forEach((m,i)=>{
        const distance=Math.min(...points.map((p,j)=>j===i?Infinity:p.distanceTo(points[i])));
        const shift=Math.max(0,Math.min(1,(45-distance)/22));
        const [x,y]=offsets[i];
        m.getElement().style.translate=`${x*shift}px ${y*shift}px`;
      });
    };
    alignPins();
    routeMap.on('zoomend',alignPins);
    routeMap.on('resize',frame);
    dialog.addEventListener('close',()=>routeMap.remove(),{once:true});
  }else box.textContent='Карта недоступна. Используйте список остановок или Яндекс Карты.';
  highlight(active);
};
})();
