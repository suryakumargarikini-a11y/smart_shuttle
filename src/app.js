import { initTheme } from './theme.js';
const paths={home:['Home','/'],research:['Research','/research/'],experience:['Student Experience','/experience/'],analytics:['Analytics','/analytics/'],tracker:['Smart Shuttle','/tracker/'],survey:['Survey','/survey/'],methodology:['Methodology','/methodology/'],solutions:['Solutions','/solutions/'],about:['About','/about/']};
const glyph={sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>',menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',book:'<path d="M3 4c4-1 6 0 9 2 3-2 5-3 9-2v14c-4-1-6 0-9 2-3-2-5-3-9-2zm9 2v14"/>',route:'<circle cx="5" cy="18" r="2"/><circle cx="19" cy="6" r="2"/><path d="M5 16V9a3 3 0 0 1 6 0v6a3 3 0 0 0 6 0V8"/>',pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="2.5"/>',people:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6m1 3c3 0 4 2 4 5"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 11h18"/>',scan:'<path d="M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5"/>',chart:'<path d="M3 3v18h18M7 16v-4m5 4V7m5 9v-6"/>',spark:'<path d="m12 3 2 6 6 2-6 3-2 6-3-6-6-3 6-2zm7-2 1 3 3 1-3 1-1 3-1-3-3-1 3-1z"/>',list:'<path d="M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1"/>'};
const get=id=>document.getElementById(id);
const page=document.body.dataset.page;
const drawer=get('drawer');
for (const [name,href] of Object.values(paths)){const a=document.createElement('a');a.href=href;a.textContent=name;drawer.append(a);}
document.querySelectorAll('.top nav a').forEach(a=>{if(a.pathname===paths[page][1])a.setAttribute('aria-current','page');});
get('menu').onclick=()=>{drawer.hidden=!drawer.hidden;get('menu').setAttribute('aria-expanded',String(!drawer.hidden));};
document.addEventListener('click',event=>{if(!drawer.hidden&&!event.target.closest('#drawer,#menu'))get('menu').click();});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!drawer.hidden){get('menu').click();get('menu').focus();}});
const tiles=[['analytics','chart','Mobility analytics','Explore waiting times, crowding and demand across a synthetic week.'],['tracker','route','Smart shuttle','Follow a campus loop and inspect the next simulated arrival.'],['experience','people','Student experience','Trace a commute from the hostel queue to the classroom.'],['methodology','list','Study methodology','See how the seven-day observation and survey would work.'],['solutions','spark','Proposed solutions','Compare seven interventions and their evaluation criteria.'],['about','book','Research notes','Read the references, project background and privacy notice.']];
get('tiles').innerHTML=tiles.map(([id,icon,name,desc])=>'<a href="'+paths[id][1]+'"><span class="tileicon"><i data-icon="'+icon+'"></i></span><strong>'+name+'</strong><small>'+desc+'</small></a>').join('');
document.querySelectorAll('[data-icon]').forEach(el=>{el.innerHTML='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+glyph[el.dataset.icon]+'</svg>';});
initTheme(get('theme'));
const dialog=get('ai-dialog');dialog.setAttribute('aria-label','Shuttle AI');
get('ai-button').onclick=async()=>{const {initAssistant}=await import('./survey.js');initAssistant(get('assistant'));dialog.showModal();};
get('ai-close').onclick=()=>dialog.close();
const initializers={
 home:async()=>{const {initHero}=await import('./hero.js');initHero(get('hero-art'));},
 tracker:async()=>{const {initTracker}=await import('./tracker.js');initTracker(get(page));},
 analytics:async()=>{const {initAnalytics}=await import('./analytics.js');initAnalytics(get(page));},
 survey:async()=>{const {initSurvey}=await import('./survey.js');initSurvey(get(page));}
};
try {
 if(initializers[page]) await initializers[page](); else{const {initResearch}=await import('./research.js');initResearch();}
 if(page!=='home'){
  const root=get(page),heading=root.querySelector('h2,h3');
  if(heading&&!root.querySelector('h1')){const h=document.createElement('h1');h.className=heading.className+' page-heading';h.textContent=heading.textContent;heading.replaceWith(h);}
  if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView();
 }
}catch(error){console.error(error);const msg=document.createElement('p');msg.textContent='This interactive view could not load. Refresh the page to try again.';get(page).append(msg);}
