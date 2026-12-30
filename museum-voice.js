(function(){
 const name=location.pathname.split('/').pop()||'index.html', synth=window.speechSynthesis;
 const supported=!!synth&&'SpeechSynthesisUtterance' in window;
 const codes={uk:'uk-UA',en:'en-GB',de:'de-DE',fr:'fr-FR',it:'it-IT'};
 const labels={uk:['Озвучити','Вимкнути озвучення','Озвучення недоступне'],en:['Read aloud','Stop reading','Speech unavailable'],de:['Vorlesen','Vorlesen beenden','Sprachausgabe nicht verfügbar'],fr:['Lire à voix haute','Arrêter la lecture','Lecture indisponible'],it:['Leggi ad alta voce','Interrompi lettura','Lettura non disponibile']};
 const $=id=>document.getElementById(id),lang=()=>(codes[document.documentElement.lang]?document.documentElement.lang:'uk');
 const buttons=()=>Array.from(document.querySelectorAll('.museum-voice'));
 const join=a=>a.map(s=>(s||'').trim()).filter(Boolean).map(s=>/[.!?…]$/.test(s)?s:s+'.').join(' ');
 const texts=(root,sel)=>Array.from(root?.querySelectorAll(sel)||[]).map(x=>x.innerText||x.textContent);
 let active=false,token=0,last='',pending='',timer;
 function label(){for(const b of buttons()){b.disabled=!supported;b.setAttribute('aria-pressed',String(active));b.title=labels[lang()][supported?(active?1:0):2];b.setAttribute('aria-label',b.title)}}
 function value(id){let x=$(id);return x&&!x.hidden?(x.innerText||x.textContent||'').trim():''}
 function visible(id){let x=$(id);return !!x&&!x.hidden}
 function content(){
  if(visible('intro')) return join([value('introText'),value('introNote')]);
  if(visible('info')) return value('infocard');
  if(name==='index.html'){
   if(visible('hallI')) return join(['SAGA',value('tagline'),value('sub'),value('moonT'),value('moonD'),value('sunT'),value('sunD')]);
   if(visible('moonPane')){
    let pane=$('moonPane'), open=pane.querySelector('.link.open');
    return join(open?texts(open,'.ask h2,.claim,.two h3,.two p'):texts(pane,'.hero h1,.hero p,.ask h2'));
   }
   return join(texts($('sunPane'),'.intro h2,.intro p,.dayside p,.card h3'));
  }
  if(name==='instruments.html') return join([value('heading'),value('copy')]);
  if(name==='workshop.html') return join([document.title,value('date'),value('alt'),value('now'),value('goal'),value('message')]);
  return join(['hallTitle','place','date','noon','phase','kUp','vUp','kStand','vStand','kNorth','vNorth','kSpots','vSpots','kSize','vSize','kWhere','vWhere','under','hypo'].map(value));
 }
 function stop(){token++;clearTimeout(timer);pending='';if(supported)synth.cancel();active=false;last='';label()}
 function speak(force=false){if(!supported||!active)return;const t=content();const l=lang();if(!t)return;const key=l+'|'+t;if(!force&&key===last)return;last=key;const id=++token;synth.cancel();const u=new SpeechSynthesisUtterance(t);u.lang=codes[l];u.rate=.95;const vv=synth.getVoices();const v=vv.find(x=>x.lang.toLowerCase()===u.lang.toLowerCase())||vv.find(x=>x.lang.toLowerCase().split('-')[0]===l);if(v)u.voice=v;u.onerror=()=>{if(id===token)stop()};synth.speak(u)}
 function changed(){label();if(!active)return;const key=lang()+'|'+content();if(key===last){clearTimeout(timer);pending='';return}if(key===pending)return;pending=key;clearTimeout(timer);timer=setTimeout(()=>{pending='';speak()},140)}
 function install(){label();buttons().forEach(b=>b.addEventListener('click',()=>{if(active)stop();else if(supported){active=true;label();speak(true)}}));let observer=new MutationObserver(changed);observer.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});let ids=name==='instruments.html'?['heading','copy']:name==='index.html'?['hallI','route']:['intro','introText','introNote','info','infocard'];for(let id of ids){let el=$(id);if(el)observer.observe(el,{attributes:true,attributeFilter:['hidden'],childList:true,subtree:true,characterData:true})}if(name==='instruments.html'&&$('deep')){new MutationObserver(()=>{if(visible('deep'))stop()}).observe($('deep'),{attributes:true,attributeFilter:['hidden']})}window.addEventListener('hashchange',changed);window.addEventListener('pagehide',stop)}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
})();