import { mkdir, readFile, writeFile, cp, rm, readdir } from 'node:fs/promises';
import { renderEditorial } from './prerender.mjs';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
const defaultOrigin = 'https://lpu-shuttlesync.suryakumar-garikini.chatgpt.site';
const origin = new URL(process.env.SITE_URL || (vercelHost ? 'https://' + vercelHost : defaultOrigin)).origin;
const pages={home:['Campus mobility research','Explore an independent study of campus shuttle waiting at Lovely Professional University, a simulated shuttle tracker and student survey.'],research:['Research overview','Explore the study questions, hypotheses and limitations behind LPU shuttle research.'],experience:['Student experience','Explore illustrative campus commuter personas and the journey of a waiting student.'],analytics:['Mobility analytics','Filter and export synthetic shuttle trips and explore campus waiting time and crowding charts.'],tracker:['Smart shuttle','Explore an interactive campus-inspired route map, shuttle capacity and simulated arrivals.'],survey:['Student survey','Try an anonymous local demonstration of the campus shuttle experience survey.'],methodology:['Methodology','Review the proposed sampling, observation and evaluation methods.'],solutions:['Proposed solutions','Explore GPS tracking, smart stops and scheduling proposals for student transportation.'],about:['About this project','Learn about ShuttleSync, research references, privacy and its independent student project status.']};
await rm('dist',{recursive:true,force:true}); await mkdir('dist');
for(const f of await readdir('src')) if(f!=='template.html') await cp('src/'+f,'dist/'+f,{recursive:true});
const template=await readFile('src/template.html','utf8');
for(const [id,[name,description]] of Object.entries(pages)){
 const path=id==='home'?'/':'/'+id+'/';
 await mkdir('dist'+path,{recursive:true});
 await writeFile('dist'+path+'index.html',template.replace('<section class="view" id="'+id+'"></section>', '<section class="view rs-section" id="'+id+'">'+renderEditorial(id)+'</section>').replaceAll('@@TITLE@@',name+' | ShuttleSync — LPU Smart Mobility').replaceAll('@@DESC@@',description).replaceAll('@@URL@@',origin+path).replaceAll('@@ORIGIN@@',origin).replaceAll('@@PAGE@@',id));
}
await writeFile('dist/robots.txt','User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml\n');
await writeFile('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+Object.keys(pages).map(id=>'<url><loc>'+origin+(id==='home'?'/':'/'+id+'/')+'</loc></url>').join('')+'</urlset>');
