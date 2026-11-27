// Map units are illustrative. Stops and routes are proposed for demonstration.
const STOPS = {
 gate:['LPU Main Gate',432,62], health:['Uni Health Center',425,215],
 auditorium:['Mittal Auditorium',536,201], hospital:['Mittal Hospital',433,294],
 mall:['Uni Mall',444,373], law:['School of Law',156,432],
 park:['Robo Park',290,535], admissions:['Division of Admissions',399,629],
 block:['Block 36',402,732], cs:['School of Computer Science',454,760],
 courts:['Basketball Courts',248,930], food:['N.K Food Court',455,1050],
 agriculture:['School of Agriculture · Block 57',445,1152]
};
const JUNCTIONS={
 gateWest:[407,73], parking:[404,148], gateCircle:[430,147], northWest:[320,291],
 mallReturn:[444,373], hospitalReturn:[433,294], eastEntrance:[522,101], eastAud:[569,170], eastSouth:[548,282], hospitalWest:[380,294],
 mallWest:[302,395], lawNorth:[190,399], lawWest:[132,452], lawSouth:[218,464],
 parkWest:[217,535], parkEast:[409,533], lowerWest:[220,622], admissionsWest:[283,629],
 blockEast:[458,650], southBend:[461,806], southWest:[239,811],
 courtsWest:[232,920], fieldEnd:[247,1158], southEnd:[438,1158],
 mechanical:[347,930], mechSouth:[355,1030], midSouth:[414,1030], central:[410,928],
 housing:[153,815], westLoop:[157,912], eastCourts:[443,924]
};
const coord = k=>STOPS[k]?.slice(1)??JUNCTIONS[k];
function makeRoute(id,name,color,ink,path){
 const keys=path.split(' '),stops=keys.filter(k=>STOPS[k]);
 const segments=stops.map((key,i)=>{
   const start=keys.indexOf(key),end=keys.indexOf(stops[(i+1)%stops.length]);
   return (end>start?keys.slice(start+1,end+1):[...keys.slice(start+1),...keys.slice(0,end+1)]).map(coord);
 });
 return {id,name,color,ink,stops,segments};
}
const ROUTES=[
 makeRoute('A','Gate & Mall Loop','#147c71','#07574f','gate gateCircle health hospital mall mallWest lawNorth law lawWest lawSouth parkWest park parkEast admissions admissionsWest lowerWest parkWest lawSouth lawNorth mallWest mallReturn hospitalReturn eastSouth auditorium eastAud eastEntrance'),
 makeRoute('B','Academic Loop','#8658b4','#633993','mall parkEast admissions block cs southBend southWest lowerWest parkWest lawSouth lawNorth mallWest'),
 makeRoute('C','Sports & Agriculture','#c36e29','#98470c','block cs southBend eastCourts food agriculture southEnd fieldEnd courtsWest courts mechanical central eastCourts southBend southWest admissionsWest admissions'),
];
// The A loop crosses the hospital and mall roads twice. Distinguish return crossings
// from boarding stops so that a stop has exactly one scheduled arrival per lap.
const VEHICLES=[
 {id:'A01',r:0,offset:18,capacity:24},{id:'A02',r:0,offset:163,capacity:24},
 {id:'A03',r:0,offset:306,capacity:24},{id:'A04',r:0,offset:452,capacity:24},
 {id:'B01',r:1,offset:25,capacity:20,delay:true},{id:'B02',r:1,offset:137,capacity:24},
 {id:'B03',r:1,offset:239,capacity:20},{id:'B04',r:1,offset:339,capacity:20},
 {id:'C01',r:2,offset:20,capacity:24},{id:'C02',r:2,offset:157,capacity:24},
 {id:'C03',r:2,offset:287,capacity:20},{id:'C04',r:2,offset:401,capacity:20},
 {id:'C05',r:2,offset:0,capacity:20,offline:true}
];
const START=8*3600+42*60;
const locations=[[397,105,'Main Gate parking'],[180,445,'Law courtyard'],[305,515,'Robo Park lawn'],[424,736,'Block 36 entrance'],[198,996,'Cricket ground'],[462,1148,'Block 57 courtyard']];
const VIEWS=[
 ['north','Main Gate & hospital','55 0 645 345'],
 ['central','Law, mall & Robo Park','20 285 650 372'],
 ['academic','Academic blocks','30 585 625 307'],
 ['south','Courts & Block 57','22 840 636 380'],
 ['all','Entire campus','10 0 680 1220']
];
const distance = (a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
const point = key=> STOPS[key].slice(1);
const pad = n=>String(n).padStart(2,'0');
const formatETA = n=>n===0?'At stop':(n<60?Math.ceil(n)+' sec':Math.floor(n/60)+'m '+pad(Math.ceil(n)%60)+'s');
function service(vehicle){
  let start=0;
  const route=ROUTES[vehicle.r];
  const legs=route.stops.map((key,i)=>{
    const vertices=[point(key),...route.segments[i]];
    const lengths=vertices.slice(1).map((p,j)=>distance(vertices[j],p));
    const length=lengths.reduce((a,b)=>a+b,0);
    const dwell=vehicle.delay&&i===1?48:12;
    const drive=Math.round(length/3);
    const leg={key,vertices,lengths,length,dwell,drive,start};
    start+=dwell+drive;
    return leg;
  });
  return {legs,cycle:start};
}
const schedules=VEHICLES.map(service);
function state(v,time){
  const schedule=schedules[VEHICLES.indexOf(v)], route=ROUTES[v.r];
  const total=time+v.offset, phase=total%schedule.cycle;
  const legIndex=schedule.legs.findIndex(l=>phase<l.start+l.drive+l.dwell);
  const leg=schedule.legs[legIndex], next=(legIndex+1)%schedule.legs.length;
  const elapsed=phase-leg.start, waiting=elapsed<leg.dwell;
  let pos=leg.vertices[0];
  if(!waiting){
    let remaining=leg.length*(elapsed-leg.dwell)/leg.drive;
    for(let i=0;i<leg.lengths.length;i++){
      if(remaining<=leg.lengths[i]||i===leg.lengths.length-1){
        const a=leg.vertices[i],b=leg.vertices[i+1],t=remaining/leg.lengths[i];
        pos=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];break;
      }
      remaining-=leg.lengths[i];
    }
  }
  const load=v.offline?0:Math.round(v.capacity*[0.54,0.83,1,0.46,0.29][(legIndex+Math.floor(total/schedule.cycle)+v.offset)%5]);
  function eta(key) {
    if(v.offline) return Infinity;
    if(waiting&&key===leg.key)return 0;
    const target=schedule.legs.find(l=>l.key===key);
    return target?(target.start-phase+schedule.cycle)%schedule.cycle:Infinity;
  }
  const imminent=eta(route.stops[next])<=15||waiting;
  const status=v.offline?'Out of service':v.delay&&waiting&&legIndex===1?'Delayed':load===v.capacity?'Full':imminent?'Arriving':load>=v.capacity/2?'Moderate occupancy':'Available';
  return {pos,eta,status,load,next:waiting?leg.key:route.stops[next],waiting};
}
const WORLD={width:720,height:1220};
const roadPaths=ROUTES.map(r=>'M'+coord(r.stops[0]).join(' ')+' '+r.segments.flat().map(p=>'L'+p.join(' ')).join(' ')+' Z');
const sideRoads=[
 'M175 -10L126 126 90 269 59 383 0 503','M322 -4Q433 18 503 54T728 159',
 'M407 73L404 148 355 151','M430 147H519L522 101','M430 147L425 177 521 177 569 170',
 'M132 86L183 108 192 180 250 180','M85 267L149 261 153 222 222 217',
 'M433 294L367 293 337 317 326 340','M548 282L597 279 619 228',
 'M55 389L100 394 115 412 156 432','M132 452L122 511 139 573 220 622',
 'M217 535V490L220 399','M302 395L300 535 303 614','M409 533L461 459 498 458',
 'M409 533L485 533 486 629 399 629','M283 629L293 681 402 755 461 806',
 'M283 629L280 808','M239 811L198 807 202 703 173 695 157 718 154 815',
 'M130 672L98 687 21 693','M218 727L135 732 111 701 92 704',
 'M402 732L401 776 424 778','M458 650L508 649 503 764 454 760','M454 760L501 778 499 806',
 'M461 806Q475 826 512 810T560 822L576 864 641 864','M239 811L230 881 148 884 139 833',
 'M232 920L187 908 146 924 68 920','M248 930L251 1028 247 1158','M347 930L350 1007',
 'M414 1030L416 1105 444 1119','M455 1050L485 1041 532 1042 555 1016',
 'M445 1152L491 1170 533 1167 548 1203','M247 1158L131 1160Q112 1161 112 1177',
 'M438 1158L434 1224','M247 1158L251 1226','M92 960L127 962 148 938'];
const parks=[
 'M0 0H423L406 71 381 152 416 174 405 218 319 287 245 307 227 359 0 387Z',
 'M522 0H720V121L655 107 575 62Z',
 'M710 168L620 181 595 250 574 307 504 392 475 473 438 540 478 621 504 644 517 771 477 813 580 864 644 912 720 939Z',
 'M222 474L295 457 294 409 356 407 415 416 392 513 367 563 304 610 228 604Z',
 'M43 754L100 753 103 814 57 824Z','M0 1025L93 978 157 949 244 944 327 955 356 1078 377 1152 424 1219H0Z',
 'M557 1051L605 1007 672 1023 720 1049V1220H530Z'
];
const footprints=[
 [449,78,33,14,14],[497,76,20,32,16],[543,107,42,17,29],[556,130,26,16,23],
 [450,179,26,20],[437,220,27,18],[441,236,39,21],[480,224,49,25],[496,189,23,14],
 [552,189,28,32,26],[507,253,21,17],[466,262,43,15],[463,301,50,22],[451,330,68,14],
 [353,303,22,24,20],[334,318,23,19,-16],[328,343,27,13],
 [128,415,17,9],[168,419,30,16],[169,440,20,15],[190,412,12,27],[188,449,17,10],
 [117,469,36,13],[123,492,24,17],[151,482,23,12],[146,506,48,13],[145,531,25,19],[163,557,31,16],
 [260,408,23,16],[267,434,21,13],[318,407,58,20],[329,436,30,12],[380,387,40,12],
 [447,439,36,14],[463,475,26,18],[429,481,22,19],[412,556,31,21],
 [224,640,22,15],[252,642,16,21],[307,643,27,22],[346,643,28,31],[418,640,21,17],
 [227,672,25,19],[250,695,16,42],[316,681,19,11,24],[350,692,25,12,25],
 [359,712,31,14,24],[416,688,34,16],[420,711,32,14],[422,737,25,11],[466,729,31,15],
 [310,759,22,22],[345,772,21,18],[205,748,24,48],[161,746,27,47],[94,710,29,21],
 [103,746,34,11],[105,765,31,13],[109,788,22,16],[79,851,27,16],[121,848,28,15],
 [164,827,21,24],[191,826,24,29],[161,866,37,12],[110,892,25,14],[166,900,27,12],
 [253,851,30,11],[290,883,43,13],[252,901,62,10],[338,893,42,15],[369,905,28,9],
 [424,945,13,26],[454,940,19,25],[428,984,14,28],[456,981,20,34],[481,969,16,55],
 [461,1064,24,18,-27],[481,1054,26,13,-24],[448,1098,38,17],[453,1126,29,16],
 [458,1164,33,16,-19],[483,1145,20,12],[488,1097,15,31],[514,1101,14,34],[505,1137,15,28]
];
const trees=[[275,94],[319,134],[238,191],[321,219],[102,343],[663,249],[650,328],[608,461],[562,594],[586,689],[622,737],[568,891],[129,1074],[164,1132],[286,1090],[622,1126],[609,1180],[271,489],[345,565]];
const labels=[
 [343,104,'Main Gate parking'],[480,210,'Sunken Ground'],[368,314,'Hospital Rd'],[102,371,'Chaheru Link Rd'],
 [331,445,'Dept. of Education'],[501,475,'Block 14'],[185,548,'Boys Hostel'],[368,677,'Open Audi Rd'],
 [502,687,'International Affairs'],[130,689,'S Mess Rd'],[588,884,'Boys Studio 11'],[354,985,'Mechanical Link Rd'],
 [410,1090,'Gurudwara Rd'],[140,1009,'University cricket ground']
];
const offsets={gate:[14,-9],health:[-12,5],auditorium:[16,3],hospital:[13,17],mall:[15,-9],law:[-10,-13],park:[-8,23],admissions:[15,-9],block:[-14,0],cs:[11,18],courts:[-14,6],food:[18,3],agriculture:[11,-8]};
function mapSVG(){
 const roads=[...roadPaths,...sideRoads].join(' ');
 const areas=footprints.map(([x,y,w,h,angle=0],i)=>`<g transform="translate(${x} ${y}) rotate(${angle})"><rect x="1.5" y="2.5" width="${w}" height="${h}" rx="1.3" fill="#b7c6bc"/><rect width="${w}" height="${h}" rx="1.3" fill="${i%3===0?'#ebdfd0':'#e6e2d6'}" stroke="#b5b8ab" stroke-width=".9"/><path d="M4 ${h-3}h${w-8}" stroke="#cac8b6" fill="none"/></g>`).join('');
 const groves=trees.map(([x,y],i)=>Array.from({length:8},(_,j)=>`<circle cx="${x+Math.sin(i+j*4)*18}" cy="${y+Math.cos(j*5)*14}" r="${3+(i+j)%4}" fill="${j%2?'#a9c9ac':'#b9d4b4'}"/>`).join('')).join('');
 return `<svg class="ss-map" role="group" aria-label="LPU campus reference diagram. Select a labeled shuttle or a stop." viewBox="${VIEWS[1][2]}">
 <defs><pattern id="ss-contours" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".65" fill="#b8c1b3"/></pattern></defs>
 <rect width="${WORLD.width}" height="${WORLD.height}" fill="#edefe7"/>${parks.map(d=>`<path d="${d}" fill="#d1e6ce"/>`).join('')}<rect width="720" height="1220" fill="url(#ss-contours)" opacity=".5"/>
 <rect x="469" y="199" width="31" height="22" fill="#bad5b9" stroke="#f4f6e9"/><ellipse cx="183" cy="1011" rx="57" ry="46" fill="#bcd9b8" stroke="#dce8d3" stroke-width="3"/><path d="M176 1009h15v4h-15z" fill="#dfd6ad"/>
 ${[0,1].map(i=>`<g transform="translate(263 ${949+i*28})"><rect width="64" height="23" rx="1" fill="#bdd0b7" stroke="#ecf4df"/><path d="M32 1v21M1 7h7v9H1m62-9h-7v9h7" fill="none" stroke="#ecf4df"/><circle cx="32" cy="11.5" r="4" fill="none" stroke="#ecf4df"/></g>`).join('')}
 ${groves}${areas}${[11,7].map((w,i)=>`<path d="${roads}" fill="none" stroke="${i?'#fafaf2':'#c1cbc4'}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`).join('')}
 <path d="M305 -13Q438 14 499 49L720 154" fill="none" stroke="#c2c9c8" stroke-width="16"/><path d="M305 -13Q438 14 499 49L720 154" fill="none" stroke="#fcf6da" stroke-width="10"/>
 ${ROUTES.map((r,i)=>`<path data-line="${i}" d="${roadPaths[i]}" fill="none" stroke="${r.color}" stroke-linejoin="round" stroke-width="3.4" ${i?'stroke-dasharray="'+(i===1?'9 4':'3 4')+'"':''}/>`).join('')}
 <g class="ss-map-poi">${labels.map(([x,y,l])=>`<text x="${x}" y="${y}" text-anchor="middle">${l}</text>`).join('')}</g>
 ${Object.entries(STOPS).map(([key,[label,x,y]])=>{const [dx,dy]=offsets[key];return `<g data-map-stop="${key}" role="button" tabindex="0" aria-label="Show arrivals for ${label}"><circle cx="${x}" cy="${y}" r="5.8" fill="#fff" stroke="#344a49" stroke-width="2"/><circle cx="${x}" cy="${y}" r="1.9" fill="#344a49"/><text class="ss-stop-label" x="${x+dx}" y="${y+dy}" text-anchor="${dx<0?'end':'start'}">${label}</text></g>`;}).join('')}
 <g data-map-pick fill="#204fbd" stroke="#fff" stroke-width="1.6"><circle r="5"/><circle r="1.4" fill="#fff" stroke="none"/></g>
 ${VEHICLES.filter(v=>!v.offline).map(v=>`<g data-bus="${v.id}" role="button" tabindex="0" aria-label="Inspect shuttle ${v.id}"><rect x="-14" y="-7" width="28" height="14" rx="4" fill="${ROUTES[v.r].ink}" stroke="#fff" stroke-width="1.5"/><text text-anchor="middle" y="3.3" fill="white" font-family="system-ui" font-size="9.3" font-weight="750">${v.id}</text></g>`).join('')}
 </svg>`;
}
export function initTracker(root) {
 if(root.dataset.trackerReady)return;
 root.dataset.trackerReady='1';
 root.innerHTML=`<div class="ss-tracker"><div class="ss-title"><div><p class="ss-eyebrow">SMART SHUTTLE</p><h2>Follow the shuttle.</h2><p>Choose a route and stop to see when the next shuttle will arrive.</p></div><span class="ss-pill">Simulation</span></div>
 <p class="ss-notice">Interactive Simulation — Not Connected to Live LPU Shuttle GPS.</p>
 <div class="ss-controls"><label>Route<select data-route>${ROUTES.map((r,i)=>`<option value="${i}">${r.id} · ${r.name}</option>`).join('')}</select></label><label>Shuttle<select data-vehicle></select></label><label>Arrival stop<select data-stop></select></label></div>
 <div class="ss-layout"><div class="ss-mapcard"><div class="ss-mapbar"><div><strong>LPU campus map</strong><small>${VEHICLES.filter(v=>!v.offline).length} active simulated shuttles · ${ROUTES.length} routes</small></div><span data-clock>08:42:00</span></div>
 <div class="ss-view-control"><label>Explore campus<select data-region>${VIEWS.map(([id,name],i)=>`<option value="${id}" ${i===1?'selected':''}>${name}</option>`).join('')}</select></label><span class="ss-compass" aria-label="North is up">↑ N</span></div>
 <div class="ss-map-window">${mapSVG()}</div><div class="ss-legend">${ROUTES.map(r=>`<span><i style="border-color:${r.color}"></i>${r.id} · ${r.name}</span>`).join('')}</div>
 <p class="ss-map-caption">Campus landmarks redrawn from the supplied maps. Routes, boarding points and vehicle positions are illustrative.</p></div>
 <aside class="ss-inspector"><span class="ss-eyebrow">SHUTTLE DETAILS</span><strong class="ss-id" data-id></strong><span class="ss-state" data-status></span><div><small>Arrival at <b data-destination></b></small><strong class="ss-eta" data-eta></strong></div><div><small>On board</small><strong data-occupancy></strong><progress max="100" value="0" aria-label="Shuttle occupancy"></progress></div><small data-next></small><div class="ss-route-fleet"><small>Inspect another shuttle on this route</small><div data-roster></div></div></aside></div>
 <div class="ss-tools"><div><label>Example rider location<select data-position>${locations.map(([,,n],i)=>`<option value="${i}">${n}</option>`).join('')}</select></label><button data-nearest type="button">Find nearest route stop</button></div><div><label>Simulation speed<select data-speed><option value="1">1× normal</option><option value="10">10× faster</option><option value="30">30× faster</option></select></label><button type="button" data-pause>Pause clock</button></div><div class="ss-notify"><label><input type="checkbox" data-alert> Notify me at this stop</label><small>In-page alert within 30 simulated seconds.</small></div></div>
 <p class="ss-message" role="status" data-message></p><div class="ss-footer"><span data-fleet></span><span data-peak></span></div></div>`;
 const get=k=>root.querySelector('[data-'+k+']');
 const route=get('route'), vehicle=get('vehicle'), stop=get('stop'), position=get('position'), alert=get('alert');
 let time=0,prev=performance.now(),paused=false,lastAlert=false;
 const opt=(k,name)=>new Option(name,k);
 function clearAlert(){lastAlert=false;get('message').textContent='';}
 function populate(){
   const r=Number(route.value);
   vehicle.replaceChildren(...VEHICLES.filter(v=>v.r===r).map(v=>opt(v.id,v.id+(v.offline?' · out of service':''))));
   stop.replaceChildren(...ROUTES[r].stops.map(k=>opt(k,STOPS[k][0])));
   get('roster').replaceChildren(...VEHICLES.filter(v=>v.r===r).map(bus=>{
     const button=document.createElement('button');button.type='button';
     button.textContent=bus.id;button.dataset.fleetId=bus.id;
     button.setAttribute('aria-label','Inspect shuttle '+bus.id+(bus.offline?', out of service':''));
     button.onclick=()=>{vehicle.value=bus.id;focusVehicle();clearAlert();render();};
     return button;
   }));
   stop.selectedIndex=1;clearAlert();render();
 }
 function showView(id){
   const view=VIEWS.find(v=>v[0]===id);
   get('region').value=id;
   const svg=root.querySelector('.ss-map');
   svg.setAttribute('viewBox',view[2]);
   svg.classList.toggle('ss-overview',id==='all');
 }
 function viewAt(y){showView(y<315?'north':y<620?'central':y<870?'academic':'south');}
 function focusVehicle(){
   const v=VEHICLES.find(v=>v.id===vehicle.value);
   if(!v.offline)viewAt(state(v,time).pos[1]);
 }
 get('region').onchange=()=>showView(get('region').value);
 function render(){
   const v=VEHICLES.find(v=>v.id===vehicle.value),s=state(v,time),r=Number(route.value),destination=stop.value;
   const arrival=s.eta(destination),t=Math.floor(START+time)%86400;
   get('clock').textContent=[Math.floor(t/3600),Math.floor(t/60)%60,t%60].map(pad).join(':');
   get('id').textContent='Shuttle '+v.id;
   get('status').textContent=s.status;
   get('destination').textContent=STOPS[destination][0];
   get('eta').textContent=v.offline?'Unavailable':formatETA(Math.ceil(arrival));
   get('occupancy').textContent=v.offline?'Out of service':s.load+' / '+v.capacity+' seats';
   root.querySelector('progress').value=s.load/v.capacity*100;
   get('next').textContent=v.offline?'Parked outside the route.':(s.waiting?'Stopped at ':'Next stop · ')+STOPS[s.next][0];
   const routeFleet=VEHICLES.filter(bus=>bus.r===r);
   get('fleet').textContent=ROUTES[r].id+' · '+routeFleet.filter(bus=>!bus.offline).length+' of '+routeFleet.length+' route shuttles operating';
   root.querySelectorAll('[data-fleet-id]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.fleetId===v.id)));
   const busy=(t/3600>=8&&t/3600<10)||(t/3600>=16&&t/3600<18);
   get('peak').textContent=busy?'Peak period · amber rings mark high-demand stops':'Off-peak · typical modeled stop demand';
   get('peak').classList.toggle('ss-busy',busy);
   for(const bus of VEHICLES.filter(b=>!b.offline)){
     const m=root.querySelector('[data-bus="'+bus.id+'"]'),{pos}=state(bus,time);
     m.setAttribute('transform','translate('+pos.join(' ')+')');m.setAttribute('opacity',bus.r===r?'1':'.82');
     m.firstElementChild.setAttribute('stroke',bus===v?'#102326':'#fff');
     m.firstElementChild.setAttribute('stroke-width',bus===v?'2.5':'1.5');
   }
   root.querySelectorAll('[data-line]').forEach((el,i)=>el.setAttribute('opacity',i===r?'1':'.35'));
   root.querySelectorAll('[data-map-stop]').forEach(el=>{
     el.firstElementChild.setAttribute('fill',el.dataset.mapStop===destination?'#fcdc7b':'#fff');
     const congested=busy&&['gate','mall','block','courts'].includes(el.dataset.mapStop);
     el.firstElementChild.setAttribute('stroke',congested?'#ac6818':'#344a49');
     el.firstElementChild.setAttribute('stroke-width',congested?'3':'1.8');
   });
   get('map-pick').setAttribute('transform','translate('+locations[Number(position.value)].slice(0,2).join(' ')+')');
   if(alert.checked&&arrival<=30&&!lastAlert){get('message').textContent='Arrival notification · Shuttle '+v.id+(arrival===0?' is at ':' is approaching ')+STOPS[destination][0]+'.';lastAlert=true;}
   if(arrival>30)lastAlert=false;
 }
 route.onchange=()=>{populate();focusVehicle();};
 stop.onchange=()=>{viewAt(point(stop.value)[1]);clearAlert();render();};
 vehicle.onchange=()=>{focusVehicle();clearAlert();render();};
 alert.onchange=()=>{clearAlert();render();};
 position.onchange=()=>{viewAt(locations[Number(position.value)][1]);clearAlert();render();};
 get('nearest').onclick=()=>{
   const p=locations[Number(position.value)],near=[...ROUTES[Number(route.value)].stops].sort((a,b)=>distance(p,point(a))-distance(p,point(b)))[0];
   stop.value=near;viewAt(point(near)[1]);clearAlert();render();get('message').textContent='The closest stop on this route to '+p[2]+' is '+STOPS[near][0]+'.';
 };
 get('pause').onclick=()=>{tick();paused=!paused;get('pause').textContent=paused?'Resume clock':'Pause clock';};
 let speed=1;get('speed').onchange=()=>{tick();speed=Number(get('speed').value);};
 function tick(){const now=performance.now();if(!paused)time+=(now-prev)*speed/1000;prev=now;render();}
 root.querySelectorAll('[data-map-stop],[data-bus]').forEach(marker=>{
   const selectMarker=()=>{
     const key=marker.dataset.mapStop;
     if(key){
       if(!ROUTES[Number(route.value)].stops.includes(key)){
         route.value=String(ROUTES.findIndex(r=>r.stops.includes(key)));populate();
       }
       stop.value=key;
     }else{
       const v=VEHICLES.find(v=>v.id===marker.dataset.bus);
       if(Number(route.value)!==v.r){route.value=String(v.r);populate();}
       vehicle.value=v.id;
     }
     clearAlert();render();
   };
   marker.addEventListener('click',selectMarker);
   marker.addEventListener('keydown',event=>{
     if(event.key==='Enter'||event.key===' '){event.preventDefault();selectMarker();}
   });
 });
 populate();
 vehicle.value='A02';stop.value='mall';position.value='2';focusVehicle();render();
 const interval=window.setInterval(()=>{if(!root.isConnected){window.clearInterval(interval);return;}if(!document.hidden){tick();}},window.matchMedia('(prefers-reduced-motion: reduce)').matches?1000:250);
}
