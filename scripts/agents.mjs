// ایجنت‌های پشت‌صحنه (بدون API پولی): سلامت فید، خلاصه‌ی روزانه، تقویم ICS، sitemap
import fs from 'node:fs';
const SITE=(process.env.SITE||'').replace(/\/?$/,'/');
const rd=(f,d)=>{try{return JSON.parse(fs.readFileSync(f,'utf8'))}catch(e){return d}};
const feed=rd('feed.json',null),now=Date.now(),problems=[];
// ۱) ایجنت سلامت
if(!feed)problems.push('feed.json missing');else{
  if(now-feed.updated>3*36e5)problems.push('feed stale: '+Math.round((now-feed.updated)/36e5)+'h');
  for(const k of['season','today','recent']){const a=feed[k];if(!Array.isArray(a)||!a.length){problems.push(k+' empty');continue}
    for(const x of a){if(!x.id||!x.title)problems.push(k+': bad item');else if(!/^https?:|^img\//.test(x.image||''))problems.push(k+': no image '+x.id);
      else if(x.image.startsWith('img/')&&!fs.existsSync(x.image))problems.push('missing file '+x.image)}}}
fs.writeFileSync('health.json',JSON.stringify({checked:now,ok:!problems.length,problems:problems.slice(0,50)}));
// ۲) ایجنت خلاصه
if(feed){const prev=rd('digest.json',{ids:[]}),all=[...feed.season,...feed.today,...feed.recent],ids=[...new Set(all.map(x=>x.id))];
  const top=[...feed.today].sort((a,b)=>b.score-a.score).slice(0,5).map(({id,title,score,epn})=>({id,title,score,epn}));
  fs.writeFileSync('digest.json',JSON.stringify({updated:feed.updated,counts:{season:feed.season.length,today:feed.today.length,recent:feed.recent.length},top,newIds:ids.filter(i=>!prev.ids.includes(i)).slice(0,30),ids}));
// ۳) ایجنت تقویم
  const f=t=>new Date(t).toISOString().replace(/[-:]/g,'').replace(/\.\d+/,''),e=t=>String(t).replace(/[\\,;]/g,'\\$&');
  const ev=[...feed.today,...feed.season].filter(x=>x.target>now).map(x=>`BEGIN:VEVENT\r\nUID:${x.id}-${x.epn||0}@anitracker\r\nDTSTAMP:${f(now)}\r\nDTSTART:${f(x.target)}\r\nDTEND:${f(x.target+18e5)}\r\nSUMMARY:${e(x.title+(x.epn?' - EP '+x.epn:''))}\r\nEND:VEVENT`);
  fs.writeFileSync('calendar.ics',`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//AniTracker//FA\r\nX-WR-CALNAME:AniTracker\r\n${ev.join('\r\n')}\r\nEND:VCALENDAR\r\n`)}
// ۴) ایجنت سئو
fs.writeFileSync('robots.txt',`User-agent: *\nAllow: /\nSitemap: ${SITE}sitemap.xml\n`);
fs.writeFileSync('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${SITE}</loc><lastmod>${new Date().toISOString().slice(0,10)}</lastmod></url></urlset>`);
console.log(problems.length?'WARN '+problems.join(' | '):'healthy');
if(process.argv.includes('--fail-if-unhealthy')&&problems.length)process.exitCode=1; // ایمیل خطای Actions = هشدار
