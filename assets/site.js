// Airport Scenery · menu, scrolling, pictures, the taxi demo and the Manager's window · © 2026 Malcolm Syme · mcsyme11@gmail.com
(()=>{
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const menu=$('.menu'),nav=$('.nav'),shut=()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false')};
menu.onclick=()=>menu.setAttribute('aria-expanded',String(nav.classList.toggle('open')));
nav.addEventListener('click',e=>{if(e.target.closest('a'))shut()});addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){shut();menu.focus()}});
const bar=$('.head .bar');let tick=false;
const prog=()=>{tick=false;const h=document.documentElement;bar.style.transform=`scaleX(${h.scrollTop/Math.max(1,h.scrollHeight-innerHeight)})`};
addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(prog)}},{passive:true});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px',threshold:.08});
$$('.rv').forEach(e=>io.observe(e));
$$('.path button').forEach(b=>b.onclick=async()=>{const c=b.previousElementSibling;try{await navigator.clipboard.writeText(c.textContent);b.textContent='Copied'}catch(e){getSelection().selectAllChildren(c);b.textContent='Selected'}setTimeout(()=>b.textContent='Copy',2000)});

// ---- the taxi demo: a made-up airfield. Landing towards the west, exits left, taxiway Alpha to the stand
const tx=$('.taxi');
if(tx){
  const plane=$('.pl',tx),way=$('.way',tx),said=$('.said',tx),btns=$$('.stands button',tx),X={1:150,2:235,3:320,4:405,5:490},words={B:'Bravo',C:'Charlie'};let run=0;
  const type=(el,text,id)=>new Promise(r=>{if(still){el.append(text);return r()}let i=0;(function n(){if(id!==run)return;if(i<text.length){el.append(text[i++]);setTimeout(n,24)}else r()})()});
  const say=(who,text,cls,id)=>{const p=document.createElement('p'),s=document.createElement('span');p.className=cls;s.textContent=who;p.append(s);said.append(p);return type(p,text,id)};
  async function go(n){
    const id=++run,x=X[n],ex=n<3?'B':'C',ox=ex==='B'?190:365,r=16,dir=x>ox?1:-1;
    btns.forEach(b=>b.setAttribute('aria-pressed',b.dataset.n==n));said.textContent='';
    const d=`M544 62H${ox+26}Q${ox} 62 ${ox} 88V${168-r}Q${ox} 168 ${ox+dir*r} 168H${x-dir*r}Q${x} 168 ${x} ${168+r}V268`;
    way.setAttribute('d',d);const len=way.getTotalLength();way.style.strokeDasharray=len;way.style.strokeDashoffset=len;
    const marks=[[ex,ox,88],['A',ox,168],[String(n),x,262]].map(([k,mx,my])=>{let best=0,bd=1e9;for(let i=0;i<=200;i++){const p=way.getPointAtLength(len*i/200),q=(p.x-mx)**2+(p.y-my)**2;if(q<bd){bd=q;best=len*i/200}}return[k,best]});
    $$('.sg',tx).forEach(s=>s.classList.remove('hot'));
    const put=s=>{const p=way.getPointAtLength(s),q=way.getPointAtLength(Math.min(len,s+2)),o=way.getPointAtLength(Math.max(0,s-2));plane.setAttribute('transform',`translate(${p.x} ${p.y}) rotate(${Math.atan2(q.y-o.y,q.x-o.x)*180/Math.PI+90})`);way.style.strokeDashoffset=len-s;marks.forEach(([k,m])=>{if(s>=m-14)$$(`.sg[data-k="${k}"]`,tx).forEach(g=>g.classList.add('hot'))})};
    put(0);
    await say('Tower',`Exit left on ${words[ex]}, then Alpha to stand ${n}.`,'',id);if(id!==run)return;
    say('You',`Left on ${words[ex]}, Alpha, stand ${n}.`,'you',id);
    if(still)return put(len);
    let s=0,last=performance.now();const slow=544-ox-60;
    (function step(now){if(id!==run)return;const dt=Math.min(.05,(now-last)/1000);last=now;s=Math.min(len,s+dt*(s<slow?150-70*s/slow:s>len-50?38:72));put(s);if(s<len)requestAnimationFrame(step)})(last);
  }
  btns.forEach(b=>b.onclick=()=>go(+b.dataset.n));
  new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();go(4)}},{threshold:.45}).observe(tx);
}

// ---- the Manager's window: the app's own states, with an example airport
$$('.win[data-live]').forEach(w=>{
  const pill=$('.p1',w),line=$('.l1',w),box=$('.act',w),sim=$('.simp',w),sw=$('.simsw',w.parentElement);let st='no',on=false,t=0;
  const btn=(txt,fn,o)=>{const b=document.createElement('button');b.className='wb'+(o?' o':'');b.textContent=txt;b.onclick=fn;box.replaceChildren(b)};
  const set=(p,c,l)=>{pill.textContent=p;pill.className='pill p1 '+c;line.textContent=l};
  function show(){
    sim.textContent=on?'MSFS is running':'MSFS 2024 found';sim.className='pill simp '+(on?'w':'');
    if(st==='no'){set('Not installed','n','Version 0.1.0, with a GSX profile.');btn('Install',()=>{st=on?'wait':'go';show()})}
    if(st==='wait'){set('Waiting','w','Starts once MSFS is closed.');btn('Cancel',()=>{st='no';show()},1)}
    if(st==='in'){set('Installed','','Version 0.1.0, with its GSX profile.');btn('Remove',()=>{if(on){line.textContent='Close MSFS first.';return}st='no';show()},1)}
    if(st==='go'){
      set('Installing','w','Downloading');const p=document.createElement('div'),i=document.createElement('i');p.className='pr';p.append(i);box.replaceChildren(p);
      const steps=[[0,'Downloading'],[.55,'Checking the download'],[.72,'Copying to Community'],[.92,'Adding the GSX profile']],t0=performance.now(),id=++t;
      (function n(now){if(id!==t)return;const k=Math.max(0,Math.min(1,(now-t0)/(still?1:4200)));i.style.width=k*100+'%';line.textContent=steps.filter(s=>k>=s[0]).pop()[1];if(k<1)requestAnimationFrame(n);else{st='in';show()}})(t0);
    }
  }
  if(sw)sw.onclick=()=>{on=!on;sw.setAttribute('aria-checked',on);if(!on&&st==='wait')st='go';if(st!=='go'||!on)show();else{sim.textContent='MSFS is running';sim.className='pill simp w'}};
  show();
});

// ---- day and dusk: the range input moves the edge between the two pictures
$$('.dusk').forEach(d=>{const r=$('input',d),set=()=>d.style.setProperty('--at',r.value+'%');r.oninput=set;set()});

// ---- a picture in full: arrows, swipe and keyboard go through every picture of the page
const zooms=$$('.zoom');
if(zooms.length&&window.HTMLDialogElement){
  const v=document.createElement('dialog'),ic=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;v.className='view';v.setAttribute('aria-label','Pictures');
  v.innerHTML=`<div class="pane"><button class="x" aria-label="Close">${ic('M6 6l12 12M18 6L6 18')}</button><button class="p" aria-label="Previous picture">${ic('M14.5 5l-7 7 7 7')}</button><img alt=""><button class="n" aria-label="Next picture">${ic('M9.5 5l7 7-7 7')}</button></div><p class="cp" aria-live="polite"></p>`;
  document.body.append(v);const im=$('img',v),cp=$('.cp',v);let at=0,x0=null;
  const show=i=>{at=(i+zooms.length)%zooms.length;const z=zooms[at],f=z.closest('figure,.ap'),t=$('img',z);im.src=z.href;im.alt=t.alt;
    const s=document.createElement('span');s.textContent=`${f.dataset.kind?f.dataset.kind+' · ':''}${at+1} of ${zooms.length}`;cp.textContent=$('figcaption,h3',f).textContent.replace(/\s*A preview render\.$/,'');cp.append(s);
    [1,-1].forEach(d=>{new Image().src=zooms[(at+d+zooms.length)%zooms.length].href})};
  zooms.forEach((z,i)=>z.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();show(i);v.showModal();document.documentElement.style.overflow='hidden'}));
  v.addEventListener('close',()=>{document.documentElement.style.overflow='';zooms[at].focus({preventScroll:true});zooms[at].scrollIntoView({block:'nearest'})});
  v.addEventListener('click',e=>{const b=e.target.closest('button');if(!b){if(e.target!==im&&!e.target.closest('.cp'))v.close();return}if(b.className==='x')v.close();else show(at+(b.className==='n'?1:-1))});
  v.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();show(at+d)}});
  v.addEventListener('pointerdown',e=>{x0=e.pointerType==='touch'&&e.isPrimary?e.clientX:null});
  v.addEventListener('pointerup',e=>{if(x0===null)return;const d=e.clientX-x0;x0=null;if(Math.abs(d)>50)show(at+(d<0?1:-1))});
  if(zooms.length<2)$$('.p,.n',v).forEach(b=>b.hidden=true);
}

// ---- the 3D model: its code (about 170 KB) loads only when it is about to be seen
const m=$('.model');
if(m)new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();import(m.dataset.src).then(x=>x.show(m)).catch(()=>m.classList.add('flat'))}},{rootMargin:'500px'}).observe(m);
})();
