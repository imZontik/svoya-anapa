const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const paths = {
  split:'M9 8l-4 4 4 4M15 8l4 4-4 4',
  plus:'M4 12h16M12 4v16',
  heart:'M20.5 5.5a5.4 5.4 0 0 0-7.7 0l-.8.9-.8-.9a5.45 5.45 0 1 0-7.7 7.7L12 21l8.5-7.8a5.5 5.5 0 0 0 0-7.7Z',
  pin:'M19.5 10c0 5-7.5 12-7.5 12S4.5 15 4.5 10a7.5 7.5 0 1 1 15 0Zm-5 0a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
  down:'M12 3v17m-7-7 7 7 7-7', up:'M12 21V4m-7 7 7-7 7 7',
  left:'M21 12H3m7-7-7 7 7 7', right:'M3 12h18m-7-7 7 7-7 7',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17M15 5v17',
  leaf:'M20.5 2.5C16 6.5 8 3 4.5 10a7.5 7.5 0 0 0 10 10c6.5-3 7-11 6-17.5ZM2 22l12-12',
  history:'M2 8l10-6 10 6v1H2zM5 12v6M10 12v6M14 12v6M19 12v6M3 21h18',
  walk:'M16 4a1.7 1.7 0 1 1-3.4 0A1.7 1.7 0 0 1 16 4ZM5 13l1-4 6-2 4 5 4 1M12 7l-2 8 5 2 1 5M10 15l-2 4-4 3',
  art:'M2.5 4q6-2 9.5 1v16q-4.5-3-9.5-1zM21.5 4Q16 2 12 5v16q4.5-3 9.5-1z',
  photo:'M4 6h3l2-3h6l2 3h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Zm12 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
  menu:'M2 7h20M2 16h20',x:'M5 5l14 14M19 5 5 19',out:'M5 19 19 5M6 5h13v13',
  time:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 2',
  compass:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM17 7l-3 7-7 3 3-7Z'
};
const icon = name => `<svg aria-hidden="true" class="icon" viewBox="0 0 24 24"><path d="${paths[name]}"/></svg>`;
$$('[data-i]').forEach(el => el.outerHTML=icon(el.dataset.i));
const byId = id => places.find(p=>p.id===id);
const pic = id => 'assets/img/'+id+(id==='localMuseum'?'.jpg':'.webp');
const categories = {'Все места':'compass','Природа':'leaf','История':'history','Прогулки':'walk','Культура':'art','Для фото':'photo'};
const all = Object.keys(categories)[0];
let saved = new Set();
try {saved = new Set(JSON.parse(localStorage.getItem('anapa-places') || '[]').filter(byId))} catch {}
let category=all, favorites=false, view='list', expanded=false;
const menu=$('.menu');
function toggleMenu(open){
  menu.setAttribute('aria-expanded',open);
  menu.innerHTML=icon(open?'x':'menu');
  $('#nav').classList.toggle('open',open);
}
menu.onclick=()=>toggleMenu(menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('keydown',e=>{if(e.key==='Escape') toggleMenu(false)});
const saveButton = p=>`<button class="save" data-save="${p.id}" aria-label="Избранное — ${p.name}" aria-pressed="${saved.has(p.id)}">${icon('heart')}</button>`;
function updateSaved(){
  $('#count').hidden=!saved.size;
  $('#count').textContent=saved.size;
  $$('[data-save]').forEach(el=>el.setAttribute('aria-pressed',saved.has(el.dataset.save)));
}
let toastTimer;
function notify(msg){
  $('#toast').textContent=msg;
  $('#toast').classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),2300);
}
function toggleSaved(id){
  if(saved.has(id)) saved.delete(id); else saved.add(id);
  try{
    localStorage.setItem('anapa-places',JSON.stringify([...saved]));
    notify(saved.has(id)?'Добавлено в избранное':'Удалено из избранного');
  }catch{notify('Избранное доступно до обновления страницы')}
  if(favorites) render();
  updateSaved();
}
function card(p){
  return `<article class="card"><button class="card-open" data-open="${p.id}">
    <span class="image"><img loading="lazy" src="${pic(p.id)}" alt=""></span>
    <span class="meta">${p.tags[0]} <span>·</span> ${p.time}</span>
    <span class="name">${p.name} ${icon('out')}</span>
    <span class="blurb">${p.short}</span>
  </button>${saveButton(p)}</article>`;
}
$('#filters').innerHTML=Object.entries(categories).map(([name,i])=>`<button data-cat="${name}">${icon(i)}${name}</button>`).join('');
const visiblePlaces=()=>places.filter(p=>favorites?saved.has(p.id):category===all||p.tags.includes(category));
function render(){
  const data=visiblePlaces(), list=view==='list';
  $('#heading').textContent=favorites?'Избранное':'Другая Анапа';
  $('#catalog-lead').hidden=favorites;
  $('#result').textContent='Найдено мест: '+data.length;
  $('#filters').hidden=favorites;
  $('#reset').hidden=!favorites;
  $$('[data-cat]').forEach(b=>b.setAttribute('aria-pressed',category===b.dataset.cat));
  $$('[data-view]').forEach(b=>b.setAttribute('aria-pressed',view===b.dataset.view));
  $('#empty').hidden=!!data.length;
  $('#cards').hidden=!list||!data.length;
  $('#more').hidden=!list||data.length<=6;
  $('#more').innerHTML=expanded?'Свернуть '+icon('up'):'Показать ещё '+icon('down');
  $('#cards').innerHTML=list?data.slice(0,expanded?data.length:6).map(card).join(''):'';
  $('#map-panel').hidden=list||!data.length;
  if(!list && data.length) drawMap(data);
}
function showCatalog(onlySaved=false,mode='list'){
  category=all;favorites=onlySaved;expanded=onlySaved;view=mode;
  render();
  $('#filters').scrollLeft=0;
  $('#places').scrollIntoView();
}
$('#more').onclick=()=>{
  expanded=!expanded;
  render();
  if(!expanded) $('#places').scrollIntoView();
  else $('#cards article:nth-child(7) button')?.focus({preventScroll:true});
};
$('#reset').onclick=()=>showCatalog();
$('.seasons').innerHTML=seasons.map((s,i)=>`<button data-season="${i}"><img loading="lazy" alt="" src="${pic(s.photo)}"><span>${s.name} ${icon('out')}</span></button>`).join('');
const dialog=$('#detail');
function modal(html){
  $('#content').innerHTML=html;
  if(!dialog.open) dialog.showModal();
  dialog.scrollTop=0;
  $('.close').focus({preventScroll:true});
}
$('.close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
const link = (url,name)=>`<a href="${url}" rel="noopener noreferrer" target="_blank">${name}</a>`;
$$('[data-cite]').forEach(a=>{
  const [title,href]=sources[a.dataset.cite];
  Object.assign(a,{title,href,target:'_blank',rel:'noopener noreferrer'});
  a.setAttribute('aria-label',a.textContent+' — '+title+' (в новой вкладке)');
});
function references(keys){
  return keys.map(key=>{
    const [title,url]=sources[key];
    return '<li>'+link(url,title)+'</li>';
  }).join('');
}
function credit(id){
  const [author,license,url,original]=photos[id];
  return link(original,author)+' · '+(url?link(url,license):'Общественное достояние');
}
const smallCard=p=>`<button class="mini" data-open="${p.id}"><img src="${pic(p.id)}" alt=""><span>${p.name}<small>${p.area}</small></span>${icon('right')}</button>`;
function openPlace(id,fromSeason){
  const p=byId(id);
  const travelMode=['sukko','ozero','utrish','gora','liman'].includes(id)?'auto':'pd';
  const [x,y,mx=x,my=y]=spots[id],detail=details[id];
  const refs=[...new Set([...p.refs,...(eras.find(e=>e.id===id)?.refs||[])])];
  modal(`<div class="cover scene" style="--x:${x}%;--y:${y}%;--mx:${mx}%;--my:${my}%">
    <img src="${pic(id)}" alt="${p.name}">
    ${saveButton(p)}
    <button class="spot" aria-expanded="false" aria-label="Рассмотреть деталь" aria-controls="observation">${icon('plus')}</button>
  </div>
  <div class="observation">
    <button class="discover" aria-expanded="false" aria-controls="observation">${icon('photo')}Что обычно не замечают ${icon('down')}</button>
    <div id="observation" hidden><strong>${detail.title}</strong> ${detail.text}</div>
  </div>
  <div class="body">
    ${fromSeason!==undefined?`<button class="back" data-season="${fromSeason}">${icon('left')} ${seasons[fromSeason].name}</button>`:''}
    <h2 id="modal-heading">${p.name}</h2>
    <div class="info"><span>${icon('pin')}${p.area}</span><span>${icon('time')}${p.time}</span></div>
    <p>${p.story}</p>
    <h3>На заметку</h3><p>${p.tip}</p>
    <a class="dark" href="https://yandex.ru/maps/?rtext=~${p.point.join(',')}&amp;rtt=${travelMode}" target="_blank" rel="noopener noreferrer">${icon('map')} Маршрут в Яндекс Картах ${icon('out')}</a>
    ${id==='port'?'<a class="text-btn to-harbour" href="#harbour">Сравнить виды гавани '+icon('right')+'</a>':''}
    <div class="notes">
      <div>${refs.length===1?'Источник':'Источники'}</div>
      <ul>${references(refs)}</ul>
      Фото · ${credit(id)}
    </div>
  </div>`);
  const note=$('#observation');
  $$('[aria-controls="observation"]').forEach(btn=>btn.onclick=()=>{
    note.hidden=!note.hidden;
    $$('[aria-controls="observation"]').forEach(b=>b.setAttribute('aria-expanded',!note.hidden));
    if(!note.hidden)note.scrollIntoView({block:'nearest'});
  });
}
function openSeason(index){
  const s=seasons[index];
  modal(`<div class="cover"><img src="${pic(s.photo)}" alt=""></div>
  <div class="body" data-season-list="${index}"><div class="eyebrow">${s.name}</div>
  <h2 id="modal-heading">${s.title}</h2><p>${s.text}</p>
  ${s.ids.map(id=>smallCard(byId(id))).join('')}</div>`);
}
const portrait = id => `<span class="portrait" data-portrait="${id}">
  <img loading="lazy" src="assets/people/${id}.jpg" alt="">
</span>`;
$('.profiles').innerHTML=Object.entries(people).map(([id,p])=>`
  <button class="profile" data-person="${id}" aria-haspopup="dialog">
    <span class="portrait-frame">
      ${portrait(id)}
      <span class="years">${p.years}</span><span class="profile-arrow">${icon('out')}</span>
    </span>
    <span class="profile-name">${p.name.replace(' ','<br>')}</span>
    <span class="profile-role">${p.role}</span>
  </button>`).join('');
function openPerson(id){
  const p=people[id], place=byId(p.place);
  const destination=place
    ? `<button data-locate="${place.id}" class="bio-link">${icon('pin')}<span>${place.name}<small>На карте путеводителя</small></span>${icon('right')}</button>`
    : `<a class="bio-link" target="_blank" rel="noopener noreferrer" href="https://yandex.ru/maps/?text=${encodeURIComponent(p.address+', '+p.location)}">${icon('pin')}<span>${p.location}<small>${p.address} · Яндекс Карты</small></span>${icon('out')}</a>`;
  modal(`<div class="body bio">
    <div class="bio-head">${portrait(id)}<div>
      <span class="years">${p.years}</span>
      <h2 id="modal-heading">${p.name}</h2>
      <span class="profile-role">${p.role}</span>
    </div></div>
    <p>${p.story}</p><p>${p.detail}</p>
    ${destination}
    <div class="notes"><ul>${references([id,...(p.refs||[])])}</ul>${p.url===sources[id][1]?'Портрет из первого источника':'Портрет · '+link(p.url,p.credit)}</div>
  </div>`);
}
function openSources(){
  const groups = [
    ['Город и его жители',['people','harvest','region','city','health','san','bud','academy','maria','memorial','localMuseum','hero','street']],
    ['История и культура',['museum','press','walls','exhibitions','light','lighthouse','gates','church','onuf','parish','feast','port','archives','sukko']],
    ['Природа и ресурсы',['mountains','river','flats','liman','mud','reserve','park','coast']]
  ];
  modal(`<div class="body credits"><h2 id="modal-heading">О проекте</h2>
    <p>«Своя Анапа» — тематический путеводитель по Анапе и её окрестностям. Мы создали его в НИУ ВШЭ в рамках проекта «Малая родина» по курсу «Основы российской государственности».</p>
    <h3>Авторы проекта</h3>
    <ul class="project-authors">
      <li>Надиров Эльвин</li>
      <li>Травникова Ксения</li>
      <li>Бережной Александр</li>
      <li>Акопян Саргис</li>
    </ul>
    <p><strong>«Больше, чем море»</strong> — ответ на вопрос, зачем ехать в Анапу после окончания пляжного сезона. Осенью можно увидеть, как меняют цвет кипарисы Сукко, зимой — изучить находки из Горгиппии, весной — проследить, как степь переходит в предгорья Кавказа.</p>
    <p>Прогулка «Один день без пляжа» соединяет шесть мест от античных кварталов до Высокого берега. В разделе «Анапа сквозь время» можно выбрать одну из пяти эпох и узнать, какие её следы сохранились в городе.</p>
    <p>Одна тема проходит через две тысячи лет истории Анапы. Археолог Ирина Кругликова описала, как в Горгиппии давили виноград. По данным администрации, в 2025 году его выращивали 26 крупных предприятий округа и около 30 небольших хозяйств.</p>
    <p>Время на осмотр и точки на карте ориентировочные. Перед поездкой уточните часы работы и доступность мест у организаторов.</p>
    <h3>Материалы и источники</h3>
    ${groups.map(([name,keys])=>`<details><summary>${name}</summary><ul>${references(keys)}</ul></details>`).join('')}
    <h3>Портреты</h3>
    <p>Для биографий использованы фрагменты опубликованных снимков. Открытая лицензия указана только там, где её подтвердил источник.</p>
    <ul class="portrait-credits">${Object.values(people).map(p=>'<li>'+p.name+' — '+link(p.url,p.credit)+'</li>').join('')}</ul>
    <h3>Фотографии мест</h3><p>Wikimedia Commons. Снимки адаптированы для сайта по размеру, формату, цвету и кадрированию. Ссылки ведут к оригиналам и условиям лицензий. Для адаптаций сохранены лицензии оригиналов.</p>
    <ul>${Object.keys(photos).map(id=>'<li>'+(byId(id)?.name||({localMuseum:'Краеведческий музей',pier:'Пристань, 1917',tower:'Маяк',panorama:'Окрестности Утриша',view:'Вид на Анапу',autumn:'Сукко осенью'})[id])+' — '+credit(id)+'</li>').join('')}</ul>
    <h3>Карта и шрифты</h3><p>Пеший путь рассчитан с помощью ${link('https://routing.openstreetmap.de/','OSRM и FOSSGIS')} по данным ${link('https://www.openstreetmap.org/copyright','© участников OpenStreetMap (ODbL)')}. Время остановок и обеда подобрано для самостоятельной прогулки.</p>
    <p>${link('assets/leaflet/leaflet-license.txt','Leaflet')} · ${link('assets/fonts/onest.txt','Onest')} · ${link('assets/fonts/caveat.txt','Caveat')}</p></div>`);
}
const compare=$('#compare');
function setCompare(){
  $('.comparison').style.setProperty('--split',compare.value+'%');
  $('.year-left').hidden=compare.value<24;
  $('.year-right').hidden=compare.value>76;
  compare.setAttribute('aria-valuetext','1917 год — '+compare.value+'%, 2014 год — '+(100-compare.value)+'%');
}
compare.oninput=setCompare;
setCompare();
document.addEventListener('click',e=>{
  if(!e.composedPath().includes(menu)&&$('#nav').classList.contains('open'))toggleMenu(false);
  const el=e.target.closest('button,a');
  if(!el)return;
  const d=el.dataset;
  if('person' in d) openPerson(d.person);
  if('save' in d) toggleSaved(d.save);
  if('open' in d) openPlace(d.open,el.closest('[data-season-list]')?.dataset.seasonList);
  if(el.matches('.to-harbour'))dialog.close();
  if('mapAll' in d)showCatalog(false,'map');
  if('locate' in d){
    if(dialog.open)dialog.close();
    showCatalog(false,'map');
    map.setView(byId(d.locate).point,17,{animate:false});
    const focus=$('#map-list [data-open="'+d.locate+'"]');
    focus.classList.add('located');
    $('#map-list').prepend(focus);
  }
  if('favorites' in d) showCatalog(true);
  if('reset' in d){e.preventDefault();showCatalog()}
  if('sources' in d)openSources();
  if('season' in d)openSeason(Number(d.season));
  if('view' in d){view=d.view;render()}
  if('cat' in d){
    category=d.cat;expanded=false;render();
    if($('#filters').scrollWidth>$('#filters').clientWidth)el.scrollIntoView({block:'nearest',inline:'center'});
  }
});

// Group nearby markers in screen space until the user zooms into the centre.
let map,markers,tileError;
function drawMap(data){
  $('#map-list').innerHTML=data.map(smallCard).join('');
  if(!map){
    map=L.map('map',{scrollWheelZoom:false,zoomControl:false,attributionControl:false});
    L.control.zoom({position:'topright'}).addTo(map);
    L.control.attribution({prefix:false}).addTo(map);
    tileError=L.control({position:'bottomleft'});
    tileError.onAdd=()=>{
      const note=L.DomUtil.create('div','tile-error');
      note.textContent='Не удалось загрузить карту. Места доступны в списке.';
      return note;
    };
    let loaded=false;
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
      maxZoom:19, attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).on('tileload',()=>{loaded=true;tileError.remove()})
      .on('tileerror',()=>{if(!loaded&&!tileError.getContainer())tileError.addTo(map)}).addTo(map);
    markers=L.layerGroup().addTo(map);
    map.on('zoomend',placePins);
  }
  map.invalidateSize();
  map.fitBounds(data.map(p=>p.point),{padding:[42,42],maxZoom:16,animate:false});
  placePins();
  $('#map-list').scrollTop=0;
}
function placePins(){
  markers.clearLayers();
  const groups=[];
  for(const p of visiblePlaces()){
    const xy=map.project(p.point);
    const group=groups.find(g=>g.xy.distanceTo(xy)<(g.items.length>1?55:42));
    if(group) group.items.push(p);
    else groups.push({xy,items:[p]});
  }
  for(const {items} of groups){
    const p=items[0], multi=items.length>1;
    const label=multi?'Приблизить группу мест ('+items.length+')':p.name;
    L.marker(p.point,{title:label,alt:label,icon:L.divIcon({
      className:multi?'marker cluster':'marker',iconSize:multi?[54,36]:[38,38],
      html:multi?icon('grid')+items.length:icon(categories[p.tags[0]])
    })}).on('click',()=>multi?map.setView(p.point,Math.min(19,map.getZoom()+2)):openPlace(p.id)).addTo(markers);
  }
}
// Positions refer to the displayed crop of each photograph.
const spots={
  ozero:[27,21,30,25],gorgippia:[33,48],utrish:[71,29],mayak:[67,64],
  vorota:[51,20,51,25],gora:[37,58],hram:[38,42],bereg:[34,79],
  liman:[56,43],port:[55,37],anapka:[69,50],sukko:[84,38,92,42]
};
const shortPeriods=['Античность','XVIII','XIX','XX','Сегодня'];
const panels=$('#periods');
panels.innerHTML=eras.map((e,i)=>`<button role="tab" id="period-${i}" aria-label="${e.period}" aria-controls="era">
  <span>${e.period}</span><b>${shortPeriods[i]}</b></button>`).join('');
const tabs=$$('#periods button');
let eraIndex=0;
function selectEra(index,focus=false){
  eraIndex=(index+eras.length)%eras.length;
  tabs.forEach((tab,i)=>{
    tab.setAttribute('aria-selected',i===eraIndex);
    tab.tabIndex=i===eraIndex?0:-1;
  });
  const e=eras[eraIndex],panel=$('#era');
  panel.setAttribute('aria-labelledby',tabs[eraIndex].id);
  panel.innerHTML=`<img class="era-photo" src="${pic(e.id)}" alt="${byId(e.id).name}">
    ${e.id==='port' ? `<a class="harbour-link" href="#harbour">${icon('split')} 1917 и 2014</a>` : ''}
    <div class="era-copy">
      <div class="era-year">${e.period}</div>
      <h3>${e.title}</h3>
      <p>${e.text}</p>
      <div class="era-actions">
        <button data-open="${e.id}">${byId(e.id).name} ${icon('out')}</button>
        <button data-locate="${e.id}">${icon('pin')} На карте</button>
      </div>
    </div>`;
  if(focus)tabs[eraIndex].focus({preventScroll:true});
}
tabs.forEach((tab,i)=>tab.onclick=()=>selectEra(i));
panels.onkeydown=e=>{
  const target={ArrowRight:eraIndex+1,ArrowLeft:eraIndex-1,Home:0,End:eras.length-1}[e.key];
  if(target===undefined)return;
  e.preventDefault();
  selectEra(target,true);
};
$('#older').onclick=()=>selectEra(eraIndex-1);
$('#newer').onclick=()=>selectEra(eraIndex+1);
let start;
$('#era').addEventListener('touchstart',e=>{
  start=e.touches.length===1?e.touches[0]:null;
},{passive:true});
$('#era').addEventListener('touchend',e=>{
  if(!start)return;
  const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
  if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.6)selectEra(eraIndex+(dx>0?-1:1));
  start=null;
},{passive:true});
selectEra(0);

updateSaved();
render();
