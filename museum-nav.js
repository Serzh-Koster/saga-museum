(function museumNavigation(){
 const allowed=new Set(['index.html','theories.html','seasons.html','meadow.html','instruments.html','place.html','neighbours.html','placement.html','in-hand.html','sun.html','coincidence.html','people.html','coda.html','workshop.html','pokazy-2027-avensh.html','pokazy-2027-vienne.html']);
 const langs=new Set(['uk','en','de','fr','it']),here=location.pathname.split('/').pop()||'index.html';
 const labels={uk:['Головна зала','Наукова галерея','Оглядова галерея'],en:['Entrance hall','Research gallery','Visitor gallery'],de:['Eingangshalle','Forschungsgalerie','Besuchergalerie'],fr:['Hall d’entrée','Galerie scientifique','Galerie de visite'],it:['Sala d’ingresso','Galleria scientifica','Galleria dei visitatori']};
 const SMALL='not all and (min-width:900px) and (min-height:560px)';
 const query=()=>new URLSearchParams(location.search);
 const get=k=>{try{return localStorage.getItem(k)}catch(_){return null}};
 const put=(k,v)=>{try{localStorage.setItem(k,v)}catch(_){}};
 // Стежка гостя: які зали пройдено, яку відкрито останньою. Музей, відкритий просто з диска, несе її ще й в адресі, бо не всякий браузер ділить пам'ять між файлами.
 const HALL={'theories.html':'theories','meadow.html':'luka','instruments.html':'instr','place.html':'mistse','neighbours.html':'susidy','in-hand.html':'ruka','sun.html':'sontse','placement.html':'pravylo','workshop.html':'maisternia','seasons.html':'sezony','coincidence.html':'vypadok','people.html':'lyudy','coda.html':'koda','pokazy-2027-avensh.html':'readings-avensh','pokazy-2027-vienne.html':'readings-vienne'};
 const IDS=Object.values(HALL),disk=location.protocol==='file:',num=x=>{x=parseFloat(x);return x>=0&&x<=1?x:null};
 let trail={passed:[],last:'',n:0},sunWas=num(get('saga-sun'));
 const load=()=>{try{const t=JSON.parse(get('saga-trail')||'null');if(t&&Array.isArray(t.passed)&&(t.n||0)>=trail.n)trail={passed:IDS.filter(i=>t.passed.includes(i)),last:IDS.includes(t.last)?t.last:'',n:t.n||0}}catch(_){}};
 const save=()=>{trail.n++;put('saga-trail',JSON.stringify(trail))};
 if(disk){const m=/^([0-9a-z]{1,4})\.(\d{1,2})\.(\d{1,6})$/.exec(query().get('trail')||''),bits=m?parseInt(m[1],36):0;if(m)trail={passed:IDS.filter((_,i)=>bits>>i&1),last:IDS[+m[2]-1]||'',n:+m[3]}}
 load();
 const enter=id=>{if(!IDS.includes(id))return;load();trail.last=id;if(id.startsWith('readings')&&!trail.passed.includes(id))trail.passed.push(id);save()};
 const pass=id=>{if(!id||trail.passed.includes(id))return;load();trail.passed.push(id);save()};
 const carry=u=>{if(disk){load();u.searchParams.set('trail',IDS.reduce((b,id,i)=>b|(trail.passed.includes(id)?1<<i:0),0).toString(36)+'.'+(IDS.indexOf(trail.last)+1)+'.'+trail.n)}return u};
 window.sagaTrail={read:()=>{load();return{passed:[...trail.passed],last:trail.last}},enter,clear:()=>{load();trail={passed:[],last:'',n:trail.n};save()},sun:x=>{if(x===undefined)return sunWas;put('saga-sun',x)}};
 // Залу пройдено, коли відчинилися двері далі. Тихі двері Майстерні рахуються, лише якщо гість ними вийшов.
 function watch(){const id=HALL[here];if(!id)return;enter(id);if(trail.passed.includes(id))return;const look=()=>{if([...document.querySelectorAll('a.door[href*=".html"],#nextHall:not(.quiet)')].some(a=>a.offsetParent)){pass(id);mo.disconnect()}},mo=new MutationObserver(look);mo.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden','style']});look()}
 if(langs.has(query().get('lang')))put('saga-lang',query().get('lang'));
 const route=()=>{let h=location.hash.slice(1).split('-')[0],r=query().get('route');return here==='index.html'&&['sun','moon'].includes(h)?h:['sun','moon'].includes(r)?r:'sun'};
 const lang=()=>{let a=document.querySelector('[data-lang][aria-pressed=true], [data-lang].active, [data-lang].on, [data-l].active');return [a?.dataset.lang,a?.dataset.l,document.documentElement.lang,get('saga-lang'),query().get('lang'),'uk'].find(x=>langs.has(x))||'uk'};
 const dest=(r='')=>{const u=new URL('index.html',location.href);u.searchParams.set('lang',lang());if(r){u.searchParams.set('route',r);u.hash=r}return carry(u).href};
 function style(){const el=document.createElement('style');el.id='museum-home-style';el.textContent=`
 .saga-nav{display:inline-flex!important;grid-column:1;grid-row:1;align-items:center;justify-self:start;gap:4px;white-space:nowrap;line-height:1;flex:none}
 .saga-nav a{display:inline-flex!important;align-items:center;justify-content:center;min-height:34px;text-decoration:none!important;border-radius:5px;cursor:pointer}
 .saga-nav .saga-main{color:var(--gold,#edc888);font-weight:700;letter-spacing:.14em;font-size:inherit;padding:0 4px}
 .saga-nav .saga-arrow{width:27px;font-size:24px;font-weight:400;line-height:1}
 .saga-nav .saga-moon{color:#cfd8e6}.saga-nav .saga-sun{color:#edc888}
 .saga-nav a:hover{background:#ffffff14;filter:brightness(1.18)}
 .saga-nav a:focus-visible{outline:2px solid #efce89;outline-offset:2px}
 header.dtop .saga-nav{font-size:14px}
 @media(max-width:899px){header.top{position:sticky;top:0;z-index:20}.saga-nav{gap:1px}.saga-nav .saga-arrow{width:23px;font-size:21px}.saga-nav .saga-main{letter-spacing:.09em;padding:0 2px}}
 body.museum-workshop header>b{display:inline-flex!important;align-items:center;flex:none}
 @media(max-width:600px){body.museum-workshop header>b .hallno{display:none!important}}
 `+(document.querySelector('.actionbar')||here==='index.html'?`@supports(overflow:clip){@media ${SMALL}{body{overflow-x:clip}}}`:'')+(document.querySelector('.actionbar')?`
 .saga-langbar{background:var(--bg2,#0b1216);border-bottom:1px solid #2e3a3e;padding:3px 0 5px}.saga-langbar .langs{display:flex;justify-content:center}
 @media ${SMALL}{header.top{position:sticky;top:0;z-index:20;padding-block:5px!important;min-height:0}.actionbar{position:sticky;bottom:0;z-index:15;padding-top:8px;padding-bottom:max(8px,env(safe-area-inset-bottom))}#next:disabled{pointer-events:none}header.top #voice{grid-column:3}header.top #full{grid-column:4}}.saga-moved{display:none!important}.actionbar .saga-door{flex:1;width:auto;min-width:0;overflow-wrap:anywhere}.actionbar .saga-door b{line-height:1.2}`:'');document.head.appendChild(el)}
 // Телефон: угорі лишається рядок із SAGA, мови від'їжджають разом зі сторінкою; золота кнопка або двері далі завжди внизу екрана.
 function small(){const bar=document.querySelector('.actionbar'),head=document.querySelector('header.top'),langs=head?.querySelector('.langs');if(!bar||!head)return;
 const mq=matchMedia(SMALL),next=document.getElementById('next'),mark=document.createComment('langs'),row=document.createElement('div');row.className='saga-langbar';
 const place=()=>{if(!langs)return;if(mq.matches){if(!row.isConnected){langs.before(mark);row.append(langs);head.after(row)}}else if(row.isConnected){mark.replaceWith(langs);row.remove()}};
 // On every screen, use the fixed action bar for a final route link. Keep the source for legacy language/render code.
 const dock=()=>{
   const old=bar.querySelector('.saga-door');
   const native=[...bar.querySelectorAll('a.door.deeper[href]:not(.saga-door)')].some(a=>a.offsetParent);
   const src=[...document.querySelectorAll('.doors a.door.deeper[href]')].find(a=>{
     if(bar.contains(a)||(!a.offsetParent&&!a.classList.contains('saga-moved')))return false;
     try{const u=new URL(a.getAttribute('href'),location.href);return u.protocol===location.protocol&&u.host===location.host&&allowed.has(u.pathname.split('/').pop())}catch(_){return false}
   });
   if(!src||native||(next&&next.offsetParent)){old?.remove();document.querySelectorAll('.saga-moved').forEach(a=>a.classList.remove('saga-moved'));return}
   if(!src.classList.contains('saga-moved'))src.classList.add('saga-moved');
   if(old&&old.innerHTML===src.innerHTML&&old.getAttribute('href')===src.getAttribute('href'))return;
   old?.remove();const a=src.cloneNode(true);a.removeAttribute('id');a.classList.remove('saga-moved');a.classList.add('saga-door');bar.append(a);
 };
 bar.addEventListener('click',e=>{if(!next?.disabled||!mq.matches||e.target.closest('button,a'))return;const el=[...document.querySelectorAll('button:not(:disabled),input:not(:disabled)')].find(x=>x.offsetParent&&!bar.contains(x)&&!row.contains(x)&&!head.contains(x));el?.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})});
 const all=()=>{place();dock()};mq.addEventListener('change',all);new MutationObserver(dock).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden']});all()}

 function link(cls,s,r){let a=document.createElement('a');a.className=cls;a.textContent=s;a.dataset.sagaRoute=r;a.href=dest(r);return a}
 function createNav(){const b=document.createElement('span');b.className='saga-nav';if(here!=='index.html')b.append(link('saga-arrow saga-moon','↓','moon'));b.append(link('saga-main','SAGA',''));if(here!=='index.html')b.append(link('saga-arrow saga-sun','↑','sun'));return b}
 function refresh(){let labelsNow=labels[lang()];document.querySelectorAll('.saga-nav a').forEach(a=>{let r=a.dataset.sagaRoute;a.href=dest(r);let title=labelsNow[r==='moon'?1:r==='sun'?2:0];a.title=title;a.setAttribute('aria-label',title)})}
 function install(){if(document.getElementById('museum-home-style'))return;style();
 document.querySelectorAll('header.top,header.dtop').forEach(h=>{let old=h.querySelector('.brandnav')||h.querySelector('.brand');if(old)old.replaceWith(createNav());else{let back=h.querySelector('.dback');if(back)back.after(createNav());else h.prepend(createNav())}});
 if(here==='workshop.html'){document.body.classList.add('museum-workshop');let h=document.querySelector('header');if(h&&!h.querySelector('.saga-nav')){let old=h.querySelector('.brandnav')||h.querySelector('b a');if(old)old.replaceWith(createNav());else h.prepend(createNav())}}
 small();refresh();watch();new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});window.addEventListener('hashchange',refresh)}
 document.addEventListener('click',event=>{let a=event.target.closest?.('a[href]');if(!a||a.hasAttribute('download'))return;
 if(a.closest('.saga-nav')){a.href=dest(a.dataset.sagaRoute);if(!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey)a.target='_self';return}
 const raw=a.getAttribute('href');if(!raw||raw.startsWith('#'))return;
 const u=new URL(raw,location.href),name=u.pathname.split('/').pop();if(!allowed.has(name)||u.protocol!==location.protocol||u.host!==location.host||u.pathname.slice(0,u.pathname.lastIndexOf('/'))!==location.pathname.slice(0,location.pathname.lastIndexOf('/')))return;
 const targetHash=u.hash.slice(1).split('-')[0],r=name==='index.html'&&['sun','moon'].includes(targetHash)?targetHash:route();if(a.matches('.door,#nextHall,#goAvensh'))pass(HALL[here]);u.searchParams.set('lang',lang());u.searchParams.set('route',r);carry(u);if(name==='index.html'&&!u.hash)u.hash=r;a.href=u.href;if(!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey)a.target='_self';
 },true);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
})();