document.documentElement.classList.add('js');
const $=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

// عدّ الأرقام
function count(el,to,dec,suf){if(calm){el.textContent=to.toFixed(dec)+suf;return}const t0=performance.now(),d=1500;
  (function f(t){const p=Math.min(1,(t-t0)/d),v=to*(1-Math.pow(1-p,3));el.textContent=(p<1?v:to).toFixed(dec)+suf;if(p<1)requestAnimationFrame(f)})(t0)}
const runCount=el=>count(el,+el.dataset.count,0,'');
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const el=e.target;io.unobserve(el);el.classList.add('in');if(el.dataset.count)runCount(el)}),{threshold:.3});
$('[data-count],.prow').forEach(el=>io.observe(el));
$('button.big').forEach(b=>b.onclick=()=>runCount(b));
$('.prow').forEach(r=>r.onclick=()=>{r.classList.remove('in');void r.offsetWidth;r.classList.add('in');const b=r.querySelector('b');b.dataset.n=b.dataset.n||b.textContent;count(b,+b.dataset.n,0,'')});

// حركة الإطارات مع التمرير والماوس، وشريط التقدّم، والقسم الحالي
const clusters=$('.cluster'),secs=$('section[id]'),links=$('nav a'),prog=document.getElementById('prog');
let tick=0;
function frame(){tick=0;const vh=innerHeight,dh=document.documentElement;
  prog.style.width=(100*dh.scrollTop/Math.max(1,dh.scrollHeight-vh))+'%';
  if(!calm)clusters.forEach(c=>{const b=c.getBoundingClientRect();if(b.bottom<0||b.top>vh)return;c.style.setProperty('--sy',((b.top+b.height/2-vh/2)/vh).toFixed(3))});
  let cur='';secs.forEach(s=>{if(s.getBoundingClientRect().top<vh*.4)cur=s.id});
  links.forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+cur))}
addEventListener('scroll',()=>{if(!tick)tick=requestAnimationFrame(frame)},{passive:true});frame();
addEventListener('pointermove',e=>{if(calm||e.pointerType!=='mouse')return;const c=e.target.closest&&e.target.closest('.cluster');if(!c)return;const b=c.getBoundingClientRect();c.style.setProperty('--mx',(((e.clientX-b.left)/b.width-.5)*2).toFixed(3));c.style.setProperty('--my',(((e.clientY-b.top)/b.height-.5)*2).toFixed(3))},{passive:true});
addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;const g=e.target.closest&&e.target.closest('.glass.hot');$('.glass.on').forEach(x=>x!==g&&x.classList.remove('on'));if(g)g.classList.add('on')},{passive:true});

// الصور
const SAFE=/^[A-Za-z0-9_-]{4,128}$/,IMG={};
function paint(slot){const id=IMG[slot.dataset.slot];let img=slot.querySelector('img');
  if(id&&SAFE.test(id)){if(!img){img=document.createElement('img');img.alt=slot.getAttribute('aria-label')||'صورة';slot.append(img)}img.src='/_blob/'+id;slot.classList.add('has')}
  else{if(img)img.remove();slot.classList.remove('has')}}

// المشاهدات: تبديل المسار
const TR={pod:{tag:'10452',n:['136K','94K','442K','446K','117K']},tik:{tag:'TikTok',n:['1.4M','1.2M','873.5K','1.8M','819K']},reel:{tag:'Reels',n:['146K','119K','108K','593K','106K']},en:{tag:'English',n:['146K','66K','66K','233K','16K']},sard:{tag:'سرديات',n:['67K','64K','41K','91K','34K']}};
const views=document.getElementById('views'),vwall=document.getElementById('vwall');
function setTrack(k,anim){views.dataset.track=k;document.getElementById('vstamp').textContent=TR[k].tag;
  $('.tab').forEach(t=>t.setAttribute('aria-selected',t.dataset.track===k));
  $('[data-v]',vwall).forEach(s=>{s.dataset.slot='v-'+k+'-'+s.dataset.v;paint(s)});
  $('[data-k]',vwall).forEach(b=>{const m=/^([\d.]+)([KM]?)$/.exec(TR[k].n[+b.dataset.k]);if(anim)count(b,+m[1],(m[1].split('.')[1]||'').length,m[2]);else b.textContent=m[0]});
  if(anim&&!calm){vwall.classList.remove('swap');void vwall.offsetWidth;vwall.classList.add('swap')}}
$('.tab').forEach(t=>t.onclick=()=>setTrack(t.dataset.track,true));setTrack('pod',false);

// مراحل العام والمحطات
const stages=document.getElementById('stages');
$('.stg').forEach(b=>b.onclick=()=>{stages.dataset.stage=b.dataset.stage;$('.stg').forEach(x=>x.setAttribute('aria-selected',x===b));$('.panel').forEach(p=>p.hidden=p.dataset.panel!==b.dataset.stage)});
$('.steps').forEach(st=>{const bs=$('.sbtn',st),vs=$('.sview',st);bs.forEach((b,i)=>b.onclick=()=>{bs.forEach((x,j)=>x.setAttribute('aria-selected',i===j));vs.forEach((v,j)=>v.hidden=i!==j)})});

// تكبير الإطار عند الضغط
const zoom=document.getElementById('zoom'),zpic=document.getElementById('zpic'),zmsg=document.getElementById('zmsg');let cur=null,last=null;
function zshow(){zpic.querySelector('img')?.remove();const id=IMG[cur.dataset.slot];document.getElementById('zhint').hidden=!!id;
  if(id&&SAFE.test(id)){const i=document.createElement('img');i.alt=cur.getAttribute('aria-label')||'صورة';i.src='/_blob/'+id;zpic.append(i)}
  document.getElementById('zdel').style.display=id?'':'none';document.getElementById('zadd').textContent=id?'تغيير الصورة':'أضف صورة'}
addEventListener('click',e=>{const s=e.target.closest&&e.target.closest('.slot');if(!s)return;cur=s;last=s;zmsg.textContent='';zpic.classList.toggle('tall',s.classList.contains('phone'));zshow();zoom.classList.add('open');document.getElementById('zclose').focus()});
function zclose(){zoom.classList.remove('open');last&&last.focus()}
document.getElementById('zclose').onclick=zclose;zoom.addEventListener('click',e=>{if(e.target===zoom)zclose()});addEventListener('keydown',e=>{if(e.key==='Escape'&&zoom.classList.contains('open'))zclose()});

// حفظ الصور للجميع، والإضافة للمحرّر فقط
(async()=>{
  if(!self.claude||!claude.use)return;
  const [db,assets]=await Promise.all([claude.use('db'),claude.use('assets')]);
  if(db){try{const s=await db.collection('slots').get();s.docs.forEach(d=>{const v=d.data();if(v&&v.slot&&v.asset)IMG[String(v.slot)]=String(v.asset)});$('.slot').forEach(paint)}catch(e){}}
  if(!db||!assets)return;
  document.body.classList.add('can-edit');
  const pick=document.getElementById('pick');
  document.getElementById('zadd').onclick=()=>pick.click();
  pick.onchange=async()=>{const f=pick.files[0],slot=cur;pick.value='';if(!f||!slot)return;const key=slot.dataset.slot;zmsg.textContent='جارٍ رفع الصورة…';
    try{const old=IMG[key];const up=await assets.upload(f);await db.doc('slots/'+key).set({slot:key,asset:up.id});IMG[key]=up.id;paint(slot);if(cur===slot)zshow();if(old)assets.delete(old).catch(()=>{});zmsg.textContent='أُضيفت الصورة.'}
    catch(e){zmsg.textContent='تعذّر رفع الصورة: '+((e&&e.message)||'حاول مرة ثانية')}};
  document.getElementById('zdel').onclick=async()=>{const slot=cur,key=slot.dataset.slot,id=IMG[key];if(!id)return;
    try{await db.doc('slots/'+key).delete();delete IMG[key];paint(slot);zshow();assets.delete(id).catch(()=>{});zmsg.textContent='حُذفت الصورة.'}catch(e){zmsg.textContent='تعذّر الحذف. حاول مرة ثانية.'}};
})();
