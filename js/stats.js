// Simple, cookie-free visit counter (Supabase). No names, no IPs stored.
// v2: also records how far people scroll, which sections they see, how long they stay, and what they click.
(function(){
  var URL='https://psfnbgjccffjjzrctkde.supabase.co/rest/v1/shket_events';
  var KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBzZm5iZ2pjY2Zmamp6cmN0a2RlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU0MzQ3MTUsImV4cCI6MjA3MTAxMDcxNX0.HOC7mc8twB-R0Hi3vqJjePxggKiJBoX3NHglrq2k7Js';
  if(/^(localhost|127\.)/.test(location.hostname))return;
  var vid;
  try{vid=localStorage.getItem('sb_vid');if(!vid){vid=Math.random().toString(36).slice(2,12);localStorage.setItem('sb_vid',vid);}}catch(e){vid=null;}
  var q=new URLSearchParams(location.search);
  var ref='';try{ref=document.referrer?new URL(document.referrer).hostname:'';}catch(e){}
  var device=/Mobi|Android|iPhone/i.test(navigator.userAgent)?'mobile':'desktop';
  function clean(s){return String(s||'').replace(/\s+/g,' ').trim().slice(0,60)||null;}
  function send(event,label){
    var body={event:event,label:label?clean(label):null,path:(location.pathname+location.hash).slice(0,200),
      referrer:ref.slice(0,300)||null,utm_source:(q.get('utm_source')||'').slice(0,60)||null,device:device,visitor:vid};
    try{fetch(URL,{method:'POST',keepalive:true,headers:{'apikey':KEY,'Authorization':'Bearer '+KEY,'Content-Type':'application/json','Prefer':'return=minimal'},body:JSON.stringify(body)});}catch(e){}
  }
  var sent={};
  function once(event,label){var k=event+'|'+label;if(sent[k])return;sent[k]=1;send(event,label);}

  send('view');

  // clicks: WhatsApp stays 'whatsapp'; doors, videos and other links are 'click'
  document.addEventListener('click',function(e){
    var t=e.target;if(!t.closest)return;
    var a=t.closest('a[href*="wa.me"]');
    if(a){send('whatsapp',a.textContent.trim()||a.getAttribute('aria-label')||'');return;}
    var d=t.closest('.door');
    if(d){send('click','דלת '+(d.getAttribute('data-go')==='pro'?'בעל מקצוע':'בעל בית'));return;}
    var p=t.closest('.reel .play');
    if(p){var v=p.parentNode.querySelector('video');send('click','סרטון '+((v&&v.getAttribute('aria-label'))||''));return;}
    var s=t.closest('summary');
    if(s){send('click','שאלה '+s.textContent);return;}
    var l=t.closest('a');
    if(l)send('click','קישור '+(l.textContent.trim()||l.getAttribute('aria-label')||l.hostname));
  },true);

  // scroll depth: 25 / 50 / 75 / 100
  function depth(){
    var h=document.documentElement.scrollHeight-innerHeight;
    var pct=h<=0?100:Math.round(scrollY/h*100);
    [25,50,75,100].forEach(function(m){if(pct>=m-2)once('scroll',m+'%');});
  }
  addEventListener('scroll',depth,{passive:true});

  // sections seen: each panel (by its heading) and the final WhatsApp block
  try{
    var io=new IntersectionObserver(function(es){
      es.forEach(function(en){
        if(!en.isIntersecting||!en.target.offsetParent&&en.target.id!=='end')return;
        var el=en.target,h=el.querySelector('h2:not([hidden])');
        if(el.id==='end'){var vis=[].filter.call(el.querySelectorAll('h2'),function(x){return x.offsetParent;})[0];h=vis||h;}
        var txt=h?[].map.call(h.childNodes,function(n){return n.nodeType===3?n.textContent:'';}).join(''):'?';
        once('section',(el.id==='end'?'סוף ':'')+txt+(document.body.classList.contains('v-pro')?' (מקצוע)':''));
      });
    },{threshold:0.5});
    [].forEach.call(document.querySelectorAll('.joint, #end'),function(el){io.observe(el);});
  }catch(e){}

  // time on page, counted only while the tab is visible: 10 / 30 / 60 seconds
  var secs=0;
  setInterval(function(){
    if(document.hidden)return;secs++;
    if(secs===10||secs===30||secs===60)send('time',secs+' שניות');
  },1000);
})();
