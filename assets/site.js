/* Troque pelo número do comercial (DDI+DDD+número, só dígitos) */
const WHATSAPP = "5511978978413";

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const seg=(p,a,b)=>clamp((p-a)/(b-a));
const ease=t=>1-Math.pow(1-t,3);

/* ===== Drone flight (pinned) ===== */
const story=document.querySelector('.story');
const scenes=[...document.querySelectorAll('.scene')];
const phs=scenes.map(s=>s.querySelector('.ph'));
const lines=[...document.querySelectorAll('.line')];
const card=document.getElementById('revealCard'), cue=document.getElementById('cue');
const dots=[...document.querySelectorAll('.progress span')], topBar=document.getElementById('top');
// windows where each photo is on screen (crossfades overlap)
const W=[[0,.34],[.32,.53],[.51,.70],[.68,1.01]];
// camera move for each photo: [x0,y0,s0, x1,y1,s1] in % / scale
const CAM=[[0,4,1.18, 0,-3,1.04],[3,0,1.16, -3,0,1.05],[-2,2,1.06, 2,-2,1.2],[0,-2,1.2, 0,2,1.06]];
const gTrack=document.getElementById('gTrack'), gallery=document.querySelector('.gallery');
const ovalImg=document.getElementById('ovalImg'), bandImg=document.getElementById('bandImg');
let shown=0, gShown=0;
const gBar=document.getElementById('gBar');
const touch=matchMedia('(pointer: coarse)').matches;
const mobile=()=>innerWidth<=820;
/* altura de tela estável: no celular a barra do navegador muda innerHeight durante a rolagem */
let VH=innerHeight, VW=innerWidth;
function layout(){
  if(reduce)return;
  story.style.height=Math.round(VH*(mobile()?4.4:5.2))+'px';
  const dist=Math.max(0,gTrack.scrollWidth-innerWidth);
  gallery.style.height=Math.round(VH+dist*(mobile()?1.15:1))+'px';
}
addEventListener('resize',()=>{if(innerWidth!==VW||Math.abs(innerHeight-VH)>160){VW=innerWidth;VH=innerHeight;layout()}});
addEventListener('load',layout);layout();
function prog(el){const r=el.getBoundingClientRect();return clamp(-r.top/Math.max(1,r.height-VH))}
function inView(el){const r=el.getBoundingClientRect();return r.bottom>0&&r.top<VH}
/* galeria: gesto lateral (dedo ou trackpad) também desliza as fotos */
function galleryPinned(){const r=gallery.getBoundingClientRect();return r.top<=1&&r.bottom>=VH-1}
/* carrossel: rolar a página OU arrastar/passar as fotos para o lado, com encaixe em cada foto */
const cards=[...gTrack.children], gPrev=document.getElementById('gPrev'), gNext=document.getElementById('gNext'), gCount=document.getElementById('gCount');
const K=()=>mobile()?1.15:1;
const gMax=()=>Math.max(1,gTrack.scrollWidth-innerWidth);
function cardX(i){const pad=parseFloat(getComputedStyle(gTrack).paddingLeft)||0;return Math.min(gMax(),Math.max(0,cards[i].offsetLeft-pad))}
function nearest(x){let b=0,d=1e9;cards.forEach((c,i)=>{const dd=Math.abs(cardX(i)-x);if(dd<d){d=dd;b=i}});return b}
const curX=()=>prog(gallery)*gMax();
function goCard(i){i=Math.max(0,Math.min(cards.length-1,i));const top=gallery.getBoundingClientRect().top+scrollY;const range=gallery.offsetHeight-VH;scrollTo({top:Math.round(top+cardX(i)/gMax()*range),behavior:reduce?'auto':'smooth'})}
function step(d){let i=nearest(curX());const x=curX();if(d>0&&cardX(i)>x+4)i--;if(d<0&&cardX(i)<x-4)i++;goCard(i+d)}
gPrev.addEventListener('click',()=>step(-1));gNext.addEventListener('click',()=>step(1));
let dragging=false;
function moveBy(dx){if(galleryPinned())scrollBy({top:-dx*K(),behavior:'instant'})}
function endDrag(total,startI){dragging=false;gTrack.classList.remove('drag');let n=nearest(curX());if(n===startI&&Math.abs(total)>40)n=startI+(total<0?1:-1);goCard(n)}
/* toque (celular) */
let tx=null,ty=null,lock=null,tTot=0,tStart=0;
gallery.addEventListener('touchstart',e=>{tx=e.touches[0].clientX;ty=e.touches[0].clientY;lock=null;tTot=0;tStart=nearest(curX())},{passive:true});
gallery.addEventListener('touchmove',e=>{if(tx===null||reduce)return;const x=e.touches[0].clientX,y=e.touches[0].clientY,dx=x-tx,dy=y-ty;
  if(lock===null&&Math.abs(dx)+Math.abs(dy)>6)lock=Math.abs(dx)>Math.abs(dy)*.8?'x':'y';
  if(lock==='x'){e.preventDefault();dragging=true;moveBy(dx);tTot+=dx;tx=x;ty=y}},{passive:false});
gallery.addEventListener('touchend',()=>{if(lock==='x')endDrag(tTot,tStart);tx=null;lock=null});
/* mouse (desktop): clicar e arrastar */
let mx=null,mTot=0,mStart=0;
gTrack.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||reduce)return;mx=e.clientX;mTot=0;mStart=nearest(curX());gTrack.setPointerCapture(e.pointerId);gTrack.classList.add('drag');dragging=true});
gTrack.addEventListener('pointermove',e=>{if(mx===null)return;const dx=e.clientX-mx;mx=e.clientX;mTot+=dx;moveBy(dx)});
const mUp=()=>{if(mx===null)return;mx=null;endDrag(mTot,mStart)};
gTrack.addEventListener('pointerup',mUp);gTrack.addEventListener('pointercancel',mUp);
/* trackpad lateral */
gallery.addEventListener('wheel',e=>{if(reduce)return;if(Math.abs(e.deltaX)>Math.abs(e.deltaY)&&galleryPinned()){e.preventDefault();scrollBy({top:e.deltaX,behavior:'instant'})}},{passive:false});
/* teclado */
gallery.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();step(1)}if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}});
function frame(t){
  const target=reduce?0:prog(story); shown+=(target-shown)*(touch?.22:.12); if(Math.abs(target-shown)<.0005)shown=target; const p=shown;
  const drift=reduce?0:Math.sin(t/4200)*.6; // idle "hover" of the drone
  scenes.forEach((s,i)=>{
    const [a,b]=W[i]; const fi=i===0?1:seg(p,a,a+.04), fo=i===scenes.length-1?1:1-seg(p,b-.04,b);
    s.style.opacity=Math.min(fi,fo);
    const k=ease(seg(p,a,b)), c=CAM[i];
    const x=c[0]+(c[3]-c[0])*k+drift, y=c[1]+(c[4]-c[1])*k, sc=c[2]+(c[5]-c[2])*k;
    phs[i].style.transform=`translate3d(${x}%,${y}%,0) scale(${sc})`;
  });
  lines.forEach(el=>{const a=+el.dataset.in,b=+el.dataset.out;const fi=a<0?1:seg(p,a,a+.04),fo=1-seg(p,b-.035,b);const o=Math.min(fi,fo);el.style.opacity=o;el.style.transform=`translateY(${(1-fi)*30-(1-fo)*30}px)`;el.style.filter=`blur(${(1-o)*8}px)`});
  const c=ease(seg(p,.86,.95));card.style.opacity=c;card.style.transform=`translate(-50%,${-50+(1-c)*6}%) scale(${.94+.06*c})`;card.style.pointerEvents=c>.6?'auto':'none';
  cue.style.opacity=1-seg(p,0,.05);
  const idx=p<.15?0:p<.35?1:p<.54?2:p<.86?3:4;dots.forEach((d,i)=>d.classList.toggle('on',i===idx));
  topBar.classList.toggle('solid',story.getBoundingClientRect().bottom<80);
  // gallery: vertical scroll drives horizontal track
  if(!reduce&&inView(gallery)){const gt=prog(gallery);gShown+=(gt-gShown)*(dragging?.6:touch?.3:.14);if(Math.abs(gt-gShown)<.0005)gShown=gt;const gp=gShown;const max=gTrack.scrollWidth-innerWidth;gTrack.style.transform=`translate3d(${-gp*max}px,0,0)`;gBar.style.transform=`scaleX(${gp})`;const ci=nearest(gp*gMax());const lbl=String(ci+1).padStart(2,'0')+' / '+String(cards.length).padStart(2,'0');if(gCount.textContent!==lbl)gCount.textContent=lbl;gPrev.disabled=gp<.01;gNext.disabled=gp>.99;
    gTrack.querySelectorAll('img').forEach((im,i)=>{im.style.transform=`translate3d(${(-gp*14)+(i%2?2:-2)}%,0,0)`});}
  // parallax on oval and band photos
  if(!reduce&&inView(ovalImg)){const r=ovalImg.parentElement.getBoundingClientRect();const k=(r.top+r.height/2-VH/2)/VH;ovalImg.style.transform=`translate3d(0,${-8+k*8}%,0)`}
  if(!reduce&&inView(bandImg)){const r=bandImg.closest('.band').getBoundingClientRect();const k=(r.top+r.height/2-VH/2)/VH;bandImg.style.transform=`translate3d(0,${k*9}%,0) scale(1.04)`}
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* reveal on scroll */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15,rootMargin:'0px 0px -6% 0px'});
document.querySelectorAll('.rv').forEach(el=>io.observe(el));

/* tabs */
const tabs=[...document.querySelectorAll('.tab')];
function selectTab(tab){tabs.forEach(t=>{const on=t===tab;t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;const pn=document.getElementById(t.getAttribute('aria-controls'));pn.hidden=!on;pn.classList.toggle('show',on)})}
tabs.forEach((t,i)=>{t.addEventListener('click',()=>selectTab(t));t.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){const n=tabs[(i+(e.key==='ArrowRight'?1:tabs.length-1))%tabs.length];selectTab(n);n.focus()}})});

/* WhatsApp */
const base=WHATSAPP?`https://wa.me/${WHATSAPP}`:'https://wa.me/';
function msg(){const f=document.getElementById('lead');const nome=f.nome.value.trim(),cid=f.cidade.value.trim(),int=f.interesse.value;return`Olá! Sou ${nome||'[seu nome]'}${cid?`, de ${cid}`:''}. Vi o site do Paraíso das Águas Home Club e tenho interesse em ${int==='Chalé'?'chalé para renda com locação':int==='Terreno'?'terreno para construir':'mansão na área exclusiva'}. Pode me passar valores e condições?`}
const send=document.getElementById('sendWa'), waF=document.getElementById('waFloat');
function waAway(){waF.classList.toggle('away',galleryPinned())}addEventListener('scroll',waAway,{passive:true});
function upd(){send.href=`${base}?text=${encodeURIComponent(msg())}`;waF.href=`${base}?text=${encodeURIComponent('Olá! Quero conhecer o Paraíso das Águas Home Club.')}`}
const lead=document.getElementById('lead');lead.addEventListener('input',upd);lead.addEventListener('submit',e=>e.preventDefault());upd();
document.querySelectorAll('[data-pick]').forEach(b=>b.addEventListener('click',()=>{const r=document.querySelector(`input[name=interesse][value="${b.dataset.pick}"]`);if(r){r.checked=true;upd()}}));
