{
gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ignoreMobileResize:true});
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
if(still)document.documentElement.classList.add('still');
const secs=$$('main>section');
secs.forEach((s,i)=>{s.style.setProperty('--z',i+1);for(const v of ['bg','ink','acc','on'])if(s.dataset[v])s.style.setProperty('--'+v,s.dataset[v])});
const small=()=>matchMedia('(max-width:800px),(max-width:1100px) and (orientation:portrait)').matches;

/* بيانات دراسات الحالة: مقاسات الصور تمنع قفز الصفحة أثناء التحميل */
const CASES={
 rannan:['رنّان','#141B0D','#fff',[1157,1050,1286,1607,1639,6107,1821,1157,641,646,1575,2207],1500],
 nasl:['النصل العربي','#020711','#F1DFB6',[2711,2711,2711,2711,2711,2710]],
 abeer:['عبير الشام','#FFF2E8','#7F0F13',[2776,2776,2776,2773]],
 printory:['برينتوري','#5B3F8C','#fff',[2888,2888,2887]],
 'digital-vision':['Digital Vision','#01030B','#fff',[2806,2806,2804]],
 mw:['MW Express','#032A49','#fff',[2551,2551,2551,2551]],
 taweel:['Taweel','#EADCCB','#43361C',[2419,2419,2418]],
 gharbawy:['عبد الله الغرباوي','#000','#fff',[2806,2806,2804]],
 borouj:['بروج الخير','#090F10','#F3E8DD',[2795,2795,2793]],
 macro:['Macrochick','#F7C7D5','#4A1F2B',[2877,2877,2877,2874]]
};
const KEYS=Object.keys(CASES),EN=document.documentElement.lang==='en';
if(EN)Object.entries({rannan:'Ranan',nasl:'Arabian Blade',abeer:'Abeer Alsham',printory:'Printory',gharbawy:'Abdullah Elgharbawy',borouj:'Borouj Alkhair'}).forEach(([k,n])=>CASES[k][0]=n);

/* سماكة الكشيدة تُقاس من الخط نفسه حتى تلتحم بالحروف */
function measure(){
  const c=document.createElement('canvas').getContext('2d');c.font='800 400px Kufam';
  const m=c.measureText('ـ'),a=m.actualBoundingBoxAscent/400,d=m.actualBoundingBoxDescent/400;
  if(a+d>.03&&a+d<.5){const r=document.documentElement.style;r.setProperty('--kh',(a+d)+'em');r.setProperty('--kd',(-d)+'em')}
}

/* سكرول ناعم مع الماوس؛ اللمس يبقى طبيعيًا */
const lenis=!still&&window.Lenis?new Lenis({lerp:.11,anchors:true}):null;
if(lenis){lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0)}
const soft=matchMedia('(pointer:coarse)').matches?.35:true;

/* لون القائمة والخيط يتبع المشهد الظاهر أعلى الشاشة: اللوجو كحلي على الفاتح وكريمي على الغامق */
const dark=h=>{const n=parseInt(h.slice(1),16);return(n>>16)*.3+(n>>8&255)*.59+(n&255)*.11<120};
function tint(i){const r=document.documentElement.style,d=secs[i].dataset;r.setProperty('--ink',d.ink);r.setProperty('--acc',d.acc);r.setProperty('--bg',d.bg);$('header').classList.toggle('dk',dark(d.bg));$('header').classList.toggle('solid',secs[i].id==='about'||secs[i].id==='contact')}

/* الكشيدة: مقاسها ثابت، والحركة إزاحة فقط فلا تعيد حساب الصفحة */
function kash(h){
  const k=$('.k',h),rest=[];let n=k.nextSibling;
  while(n){const x=n.nextSibling;if(n.nodeType===3){const s=document.createElement('span');s.textContent=n.textContent.trimEnd();n.replaceWith(s);n=s}n.classList.add('mv');rest.push(n);n=x}
  return{k,rest,set(p){const w=k.offsetWidth;gsap.set(k,{scaleX:p,transformOrigin:EN?'0 50%':'100% 50%'});gsap.set(rest,{x:w*(1-p)})}};
}

/* كل مشهد يثبت، ثم يغطيه الذي بعده وهو يبتعد */
function scene(sel,at=.6){
  const s=$(sel),h=$('.cap h2',s),st=$('.st',s);
  const tl=gsap.timeline({defaults:{ease:'none'},...(still?{paused:true}:{scrollTrigger:{trigger:s,start:'top top',end:()=>'bottom '+innerHeight*2,scrub:soft,invalidateOnRefresh:true}})});
  const q=kash(h),size=()=>{q.k.style.width=(small()?.7:1.5)+'em';if(EN){q.k.style.width=0;const t=document.createRange();t.selectNodeContents(h);const z=st.offsetWidth/(st.getBoundingClientRect().width||1);q.k.style.width=Math.max(0,Math.min(parseFloat(getComputedStyle(h).fontSize)*1.5,innerWidth*(small()?1:.9)-(small()?40:0)-t.getBoundingClientRect().width*z))+'px'}};size();
  if(still){requestAnimationFrame(()=>tl.progress(at));return[s,tl]}
  ScrollTrigger.addEventListener('refreshInit',size);
  const o={p:0};gsap.to(o,{p:1,ease:'power2.out',onUpdate:()=>q.set(o.p),scrollTrigger:{trigger:s,start:'top 45%',end:'top -25%',scrub:soft}});q.set(0);
  leave(s,st);
  return[s,tl];
}
function leave(s,st){gsap.to(st,{scale:.88,yPercent:-7,ease:'none',scrollTrigger:{trigger:s,start:()=>'bottom '+innerHeight*2,end:()=>'bottom '+innerHeight,scrub:true,invalidateOnRefresh:true}})}

function build(){
measure();
/* المشاهد البعيدة تُخفى حتى لا تشغل ذاكرة الجهاز */
if(!still)$$('.sc').forEach(s=>ScrollTrigger.create({trigger:s,start:'top 220%',end:'bottom -20%',toggleClass:'on'}));
secs.forEach((s,i)=>i&&ScrollTrigger.create({trigger:s,start:'top 4%',onEnter:()=>tint(i),onLeaveBack:()=>tint(i-1)}));tint(0);

/* البداية: الكشيدة تتمدد ثم تنفتح على الأعمال */
{const h=$('.hero h1'),k=$('.k',h),g=$('.grow'),st=$('.hero .st'),so=$('.solly'),[A,B]=$$('span',h);
 const full=()=>Math.max(40,h.clientWidth-A.offsetWidth-B.offsetWidth);
 const rect=()=>{const a=k.getBoundingClientRect(),b=st.getBoundingClientRect(),z=b.width/st.offsetWidth||1;return{x:(a.left-b.left)/z,y:(a.top-b.top)/z,sx:a.width/z/st.offsetWidth,sy:a.height/z/st.offsetHeight}};
 /* سولي قاعدة على الكشيدة: أكبر مقاس يسعه المكان تحت القائمة */
 const LEAN=.045,sit=()=>{const r=rect(),W=st.offsetWidth,kw=r.sx*W,top=$('header').offsetHeight+(small()?70:4),w=Math.min((r.y-top)/(985/1180-LEAN),kw*(small()?1.16:.82));
  so.style.width=w+'px';so.style.left=r.x+kw/2-w/2+'px';so.style.top=r.y-w*(985/1180-LEAN)+'px'};
 const fit=()=>{k.style.width=full()+'px';sit()};fit();
 const arm=()=>{
  if(still)return;
  const hero=$('.hero');
  gsap.timeline({defaults:{ease:'none'},onUpdate(){hero.style.background=this.progress()>.9?'#FFF9EF':''},scrollTrigger:{trigger:hero,start:'top top',end:()=>'+='+innerHeight*.45,scrub:soft,invalidateOnRefresh:true,onRefreshInit:fit}})
   .set(g,{visibility:'visible'},.001)
   .fromTo(g,{x:()=>rect().x,y:()=>rect().y,scaleX:()=>rect().sx,scaleY:()=>rect().sy},{x:0,y:0,scaleX:1,scaleY:1,duration:.88,ease:'power3.inOut'},.02)
   .fromTo(g,{backgroundPosition:'0% 0%'},{backgroundPosition:'0% 100%',duration:.42,ease:'power1.inOut'},.24)
   .fromTo(so,{y:0},{y:()=>-rect().y-so.offsetWidth*LEAN-10,duration:.88,ease:'power3.inOut'},.02)
   .to(A,{xPercent:60,duration:.9,ease:'power2.in'},.08).to(B,{xPercent:-60,duration:.9,ease:'power2.in'},.08);
 };
 if(still||scrollY>40)arm();
 else{const w=k.offsetWidth;gsap.timeline({onComplete(){arm();ScrollTrigger.refresh()}})
   .from(A,{yPercent:-70,rotation:8,opacity:0,duration:.7,ease:'back.out(1.8)'},.15).fromTo(B,{x:w,yPercent:-70,opacity:0},{x:w,yPercent:0,opacity:1,duration:.7,ease:'back.out(1.8)'},.27)
   .fromTo(k,{scaleX:0},{scaleX:1,duration:1.2,ease:'expo.inOut'},.75).to(B,{x:0,duration:1.2,ease:'expo.inOut'},.75).from(so,{scale:0,rotation:-10,duration:.75,ease:'back.out(1.7)'},1.55).from('.intro',{opacity:0,duration:.6},1.8)}
}
/* عيون سولي تتبع الماوس؛ على اللمس ترمش فقط */
if(!still&&matchMedia('(hover:hover) and (pointer:fine)').matches){
 const P=$$('.solly [id$=Pupil]').map(p=>({p,g:p.parentNode.parentNode,o:{x:0,y:0}}));
 addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||scrollY>innerHeight)return;P.forEach(({p,g,o})=>{const r=g.getBoundingClientRect(),dx=e.clientX-r.x-r.width/2,dy=e.clientY-r.y-r.height/2,d=Math.hypot(dx,dy)||1,m=Math.min(1,d/160);
  gsap.to(o,{x:-34+dx/d*38*m,y:4+dy/d*18*m,duration:.25,ease:'power2.out',overwrite:true,onUpdate:()=>p.setAttribute('transform',`translate(${o.x} ${o.y})`)})})});
}
/* المشاريع: الأغلفة تدخل مع القسم ثم تمشي بالعرض وهو ثابت */
{const s=$('.works'),sp=$('.strip',s),dir=EN?1:-1;
 sp.innerHTML=KEYS.map(k=>`<a href="#${k}" tabindex="-1"><img src="img/cover-${k}.webp" alt="" width="960" height="640"><span dir="auto">${CASES[k][0]}</span></a>`).join('');
 if(!still){
  gsap.timeline({defaults:{ease:'power2.out'},scrollTrigger:{trigger:s,start:'top 70%',end:'top top',scrub:soft}})
   .fromTo('.strip a',{x:i=>dir*(120+i*60),rotation:4*dir},{x:0,rotation:0,duration:1},0).from('.wt .stk',{scale:1.7,rotation:-24,autoAlpha:0,duration:.35,ease:'back.out(1.6)'},.6);
  gsap.to(sp,{x:()=>-(sp.offsetWidth-innerWidth)*dir,ease:'none',scrollTrigger:{trigger:s,start:()=>'top -'+innerHeight*.12,end:()=>'bottom '+innerHeight*2.08,scrub:soft,invalidateOnRefresh:true}});
  leave(s,$('.st',s));
  /* كل ستيكر يتلصق مرة واحدة وقت ما محطته تظهر */
  $$('.path .stk').forEach(e=>gsap.from(e,{scale:1.6,rotation:-22,autoAlpha:0,duration:.5,ease:'back.out(1.7)',scrollTrigger:{trigger:e,start:'top 84%'}}));
 }
}
/* رنّان: رنين ثم شريطان متعاكسان */
{const [F2,F]=$$('.film'),im=a=>a.map(i=>`<img src="img/r${i}.webp" alt="">`).join('');F.innerHTML=im([0,1,2,3,4,5,6,7]);F2.innerHTML=im([5,3,7,1,6,0,4,2]);
 const [s,t]=scene('.rannan',.2),b=$$('.rings b',s),c=$('.cap',s);
 t.fromTo(b,{scale:.2,opacity:1},{scale:i=>3+i*2,opacity:0,duration:.44,stagger:.07},0)
  .to('.ring',{keyframes:{rotation:[0,-3,3,-3,3,-2,2,0]},transformOrigin:'50% 100%',duration:.26},.04)
  .to('.ring',{xPercent:-125,rotation:-14,duration:.24,ease:'power2.in'},.34)
  .fromTo(F2,{x:()=>innerWidth+60,rotation:7},{x:()=>-F2.offsetWidth-60,rotation:4,duration:.62},.36)
  .fromTo(F,{x:()=>-F.offsetWidth-60,rotation:-7},{x:()=>innerWidth+60,rotation:-3,duration:.64},.34)
  .to(c,{opacity:0,duration:.07},.38).to(c,{opacity:1,duration:.07},.93);
 $('.ring').onclick=()=>{if(still)return;gsap.fromTo('.ring img',{rotation:-3.5},{rotation:3.5,duration:.05,repeat:15,yoyo:true,onComplete:()=>gsap.set('.ring img',{rotation:0})});
  for(let i=0;i<4;i++){const e=document.createElement('b');$('.rings').append(e);gsap.fromTo(e,{scale:.2,opacity:1},{scale:6,opacity:0,duration:1.4,delay:i*.18,ease:'power2.out',onComplete:()=>e.remove()})}};
}
/* النصل: الكاميرا قريبة تمشي مع الضوء، ثم تبتعد فيظهر السيف كاملًا */
{const [s,t]=scene('.nasl',1),st=$('.st',s),im=$('.blade'),d=$('.dark'),o={f:.04,S:1.6,l:3.9,a:1,mx:0,my:0};let W,H,iw,ih;
 const size=()=>{W=st.clientWidth;H=st.clientHeight;ih=Math.max(H,W*775/1441);iw=ih*1441/775;im.style.width=iw+'px';im.style.height=ih+'px'};
 const put=()=>{const S=o.S,x=Math.min(0,Math.max(W-iw*S,W/2-o.f*iw*S)),y=H/2-ih*S*(.5+.04*(S-1)/.75);gsap.set(im,{x,y,scale:S});gsap.set(d,{x:x+o.f*iw*S+o.mx,y:y+ih*S*.54+o.my,scale:o.l,opacity:o.a})};
 size();put();const re=()=>{size();put()};addEventListener('resize',re);
 t.to(o,{f:.95,duration:.58,ease:'sine.inOut',onUpdate:put},0).to(o,{f:.5,S:1,duration:.26,ease:'power2.inOut',onUpdate:put},.6).to(o,{l:13,duration:.24,ease:'power2.in',onUpdate:put},.62).to(o,{a:0,duration:.1,onUpdate:put},.78)
  .fromTo('.glint',{x:()=>-innerWidth*.3-innerHeight*.35,skewX:-22,opacity:1},{x:()=>innerWidth*1.05+innerHeight*.35,skewX:-22,opacity:1,duration:.12},.84).to({},{duration:.04},.96);
 if(!still)s.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&o.a===1)gsap.to(o,{mx:(e.clientX-W/2)*.28,my:(e.clientY-H/2)*.28,duration:.6,overwrite:false,onUpdate:put})});
}
/* عبير الشام: السفرة تدخل وتلف، والطبق ينط لمكانه */
{const w=$('.wheel'),im=[3,5,1,6,2].map(n=>{const i=new Image();i.src=`img/d${n}.webp`;i.alt='';w.append(i);return i}),o={a:70,j:0};let R=0;
 const size=()=>{R=w.clientWidth*.405};
 const put=()=>{im.forEach((i,n)=>{const g=((o.a+n*72)%360+540)%360-180,q=(g-90)*Math.PI/180,c=Math.max(0,1-Math.abs(g)/50),z=.95+.8*c*c,r=R*(1+.1*o.j*c);i.style.transform=`translate3d(${Math.cos(q)*r}px,${Math.sin(q)*r}px,0) scale(${z}) rotate(${g*.5+o.j*14*c}deg)`;i.style.zIndex=Math.round(z*10)})};
 const [,t]=scene('.abeer',.2);size();if(still)o.a=0;put();
 addEventListener('resize',()=>{size();put()});
 if(!still)t.fromTo(w,{y:()=>innerHeight*.5},{y:0,duration:.13,ease:'power3.out'},0).to(o,{a:0,duration:.15,ease:'power3.out',onUpdate:put},0);
 for(let n=0;n<4;n++){const p=n*.205+.19;t.to(o,{a:-72*(n+1),duration:.14,ease:'power3.inOut',onUpdate:put},p).to(o,{j:1,duration:.06,ease:'power2.out'},p+.04).to(o,{j:0,duration:.05,ease:'power2.in'},p+.1)}
 t.to({},{duration:.01},.99);
}
/* برينتوري: ألعاب تنطلق من تحت، بوزن وارتداد */
{const [s]=scene('.printory'),box=$('.toys'),T=[['toy',.36,.695],['cube',.25,.933],['toy',.2,.695],['cube',.15,.933],['toy',.13,.695]].map(([n,z,q])=>{const e=new Image();e.src=`img/${n}.webp`;e.alt='';e.draggable=false;box.append(e);return{e,z,q,x:0,y:0,vx:0,vy:0,a:0,va:0,s:0,held:false}});
 let W,H,on=false,raf=0,last=0,acc=0;
 const size=()=>{W=box.clientWidth;H=box.clientHeight;const u=Math.min(W*1.15,H*1.15);T.forEach(t=>{t.w=u*t.z;t.h=t.w*t.q;t.e.style.width=t.w+'px'})};
 const draw=t=>t.e.style.transform=`translate3d(${t.x}px,${t.y+t.s*t.h*.5}px,0) rotate(${t.a}deg) scale(${1+t.s*.7},${1-t.s})`;
 const X=[.12,.62,.42,.02,.86];
 const launch=()=>T.forEach((t,i)=>{t.x=(W-t.w)*X[i];if(still){t.y=H-t.h}else{t.y=H+40+i*70;t.vy=-Math.sqrt(1.7*H)*(.98-i*.03);t.vx=(X[i]>.5?-1:1)*(2+i);t.va=(i%2?1:-1)*(3+i)}draw(t)});
 const phys=()=>{T.forEach(t=>{t.s*=.84;if(t.held)return;t.vy+=.85;t.x+=t.vx;t.y+=t.vy;t.a+=t.va;
   if(t.y>H-t.h&&t.vy>0){if(t.vy>5)t.s=Math.min(.24,t.vy*.011);t.y=H-t.h;t.vy*=-.55;t.vx*=.94;t.a=((t.a+180)%360+360)%360-180;t.va=t.va*.5-t.a*.05;t.a*=.88;if(Math.abs(t.vy)<1.6)t.vy=0}
   if(t.x<0){t.x=0;t.vx*=-.7}if(t.x>W-t.w){t.x=W-t.w;t.vx*=-.7}});
  for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++){const a=T[i],b=T[j],dx=b.x+b.w/2-a.x-a.w/2,dy=b.y+b.h/2-a.y-a.h/2,D=Math.hypot(dx,dy)||1,m=(a.h+b.h)*.46;if(D<m){const f=(m-D)*.045,nx=dx/D,ny=dy/D;if(!a.held){a.vx-=nx*f;a.vy-=ny*f*.4}if(!b.held){b.vx+=nx*f;b.vy+=ny*f*.4}}}};
 const step=now=>{acc=Math.min(100,acc+now-last);last=now;while(acc>=16.6){phys();acc-=16.6}T.forEach(draw);raf=on?requestAnimationFrame(step):0};
 size();launch();addEventListener('resize',()=>{size();T.forEach(t=>{t.x=Math.min(t.x,W-t.w);t.y=Math.min(t.y,H-t.h);draw(t)})});
 if(!still){let hop=0;ScrollTrigger.create({trigger:s,start:'top 35%',end:'bottom 110%',onToggle:v=>{on=v.isActive;if(on){launch();if(!raf){last=performance.now();raf=requestAnimationFrame(step)}}},
   onUpdate:v=>{const k=Math.abs(v.getVelocity()),n=performance.now();if(k>900&&n-hop>420){hop=n;T.forEach((t,i)=>{if(!t.held&&t.y>H-t.h-4){t.vy=-Math.min(19,k*.006+5+i);t.va=(i%2?1:-1)*3}})}}})}
 T.forEach(t=>{let px,py;t.e.onpointerdown=e=>{t.held=true;px=e.clientX;py=e.clientY;t.e.setPointerCapture(e.pointerId);t.e.style.zIndex=9};
  t.e.onpointermove=e=>{if(!t.held)return;t.vx=e.clientX-px;t.vy=e.clientY-py;t.x+=t.vx;t.y+=t.vy;t.va=t.vx*.2;px=e.clientX;py=e.clientY;draw(t)};
  t.e.onpointerup=t.e.onpointercancel=()=>{t.held=false;t.e.style.zIndex='';if(still){t.y=H-t.h;draw(t)}}});
}
/* Digital Vision: الشاشة تعتدل من الميل والشعاع يحوّل المخطط لواجهة */
{const [s,t]=scene('.dv',.6),c=$('.scan',s),wv=$('.wv',s),wi=$('.wire',s),bw=$('.bw',s),o={p:0};let hand=false;
 const cut=p=>{gsap.set([wv,bw],{xPercent:p});gsap.set(wi,{xPercent:-p})},put=()=>{if(!hand)cut(o.p)};
 t.fromTo(c,{transformPerspective:1300,rotationY:38,rotationX:16,scale:.8},{rotationY:0,rotationX:0,scale:1,duration:.5,ease:'power2.out'},0)
  .to(o,{p:100,duration:.66,ease:'sine.inOut',onUpdate:put},.12)
  .fromTo('.bot',{yPercent:110,rotation:10},{yPercent:0,rotation:0,duration:.34,ease:'back.out(1.5)'},.2).to('.bot',{keyframes:{yPercent:[0,-6,0]},duration:.3,ease:'sine.inOut'},.6).to({},{duration:.08},.92);
 c.onpointermove=e=>{hand=true;const r=c.getBoundingClientRect();cut(Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100)))};
 c.onpointerleave=()=>{hand=false;put()};
}
/* MW: الطرد يمشي على خط السير */
{const [s,t]=scene('.mw',1),st=$('.st',s),a=$('.r0',s),b=$('.r1',s),bx=$('.box',s),F=$$('figure',s),o={p:0},N=240;let L=1,tab=[];
 const lay=()=>{const W=st.clientWidth,H=st.clientHeight,m=small();
  const P=m?[[W+30,.43],[.72*W,.43],[.72*W,.585],[.25*W,.585],[.25*W,.7],[.6*W,.7],[.6*W,.86],[.34*W,.86]]:[[W+30,.6],[.8*W,.6],[.8*W,.88],[.56*W,.88],[.56*W,.5],[.36*W,.5],[.36*W,.84],[.21*W,.84]];
  const q=P.map(([x,y])=>[x,y*H]);let d=`M${q[0]}`;for(let i=1;i<q.length-1;i++){const [x,y]=q[i],p=q[i-1],n=q[i+1],r=Math.min(m?22:46,Math.hypot(x-p[0],y-p[1])/2,Math.hypot(n[0]-x,n[1]-y)/2),u=(f,g)=>{const l=Math.hypot(f[0]-g[0],f[1]-g[1]);return[g[0]+(f[0]-g[0])/l*r,g[1]+(f[1]-g[1])/l*r]};d+=`L${u(p,[x,y])}Q${x},${y} ${u(n,[x,y])}`}d+=`L${q.at(-1)}`;
  a.setAttribute('d',d);b.setAttribute('d',d);L=b.getTotalLength();b.style.strokeDasharray=L;tab=Array.from({length:N+1},(_,i)=>{const p=b.getPointAtLength(L*i/N);return[p.x,p.y]});
  const C=m?[[.02,.45],[.5,.605],[.5,.74]]:[[.575,.645],[.373,.58],[.045,.13]];
  F.forEach((f,i)=>{f.style.left=C[i][0]*W+'px';f.style.top=C[i][1]*H+'px';f.style.width=m?'':[21,17.5,26][i]+'vw'});put()};
 const put=()=>{b.style.strokeDashoffset=L*(1-o.p);const f=o.p*N,i=Math.min(N-1,f|0),u=f-i,[x,y]=tab[i],[X,Y]=tab[i+1];bx.style.transform=`translate3d(${x+(X-x)*u}px,${y+(Y-y)*u}px,0) rotate(${Math.sin(o.p*46)*13}deg) scale(${small()?.75:1.15})`};
 lay();addEventListener('resize',lay);
 t.to(o,{p:1,duration:.86,ease:'sine.inOut',onUpdate:put},0);
 F.forEach((f,i)=>t.fromTo(f,{scale:0,rotation:[14,-16,18][i]},{scale:1,rotation:0,duration:.16,ease:'back.out(2.2)'},[.24,.46,.62][i]));
 t.fromTo('.courier',{yPercent:108,rotation:-12},{yPercent:0,rotation:0,duration:.2,ease:'back.out(1.5)'},.68).to({},{duration:.08},.92);
}
/* Taweel: قطرة، تموّج، ثم تنفتح الصفحة */
{const [s,t]=scene('.tw',1),st=$('.st',s),oil=$('.oil'),inn=$('.in'),rp=$$('.rip b'),o={s:.001};let D,W,H,Y;
 const size=()=>{W=st.clientWidth;H=st.clientHeight;Y=H*(small()?.31:.46);D=2*Math.hypot(W/2,Math.max(Y,H-Y))+4;Object.assign(oil.style,{width:D+'px',height:D+'px',left:W/2-D/2+'px',top:Y-D/2+'px'});Object.assign(inn.style,{width:W+'px',height:H+'px',left:D/2+'px',top:D/2+'px'});rp.forEach(e=>e.style.top=Y+'px')};
 const put=()=>{gsap.set(oil,{scale:o.s});gsap.set(inn,{scale:1/o.s,x:-W/2/o.s,y:-Y/o.s})};
 size();put();addEventListener('resize',()=>{size();put()});
 t.fromTo('.drop',{y:-140,rotation:45,scale:.7},{y:()=>Y-22,scale:1.25,duration:.2,ease:'power3.in'},0).to('.drop',{scale:0,duration:.02},.2)
  .fromTo(rp,{scale:.05,opacity:1},{scale:i=>1.4+i*1.1,opacity:0,duration:.3,stagger:.045,ease:'power2.out'},.2)
  .fromTo(o,{s:.001},{s:.09,duration:.1,ease:'back.out(3)',onUpdate:put},.21).to(o,{s:1,duration:.34,ease:'power3.in',onUpdate:put},.33)
  .fromTo('.oil img',{scale:1.3},{scale:1,duration:.5,ease:'power2.out'},.4)
  .fromTo('.bottles',{yPercent:150,rotation:-50,opacity:0},{yPercent:0,opacity:1,rotation:6,duration:.28,ease:'back.out(1.6)'},.62).to({},{duration:.08},.92);
}
/* الغرباوي: ترمش مرتين ثم تفتح */
{const [s,t]=scene('.gh',1),o={s:0,x:1},h=$('.hole'),u=$('.up'),d=$('.dn'),put=()=>{const q=innerHeight*.2*o.s;gsap.set(h,{scaleY:o.s+.001,scaleX:o.x});gsap.set(u,{y:-q+1});gsap.set(d,{y:q-1})};put();
 t.to(o,{s:.4,duration:.12,ease:'power2.out',onUpdate:put},.03).to(o,{s:0,duration:.05,ease:'power2.in',onUpdate:put},.16).to(o,{s:.75,duration:.13,ease:'power2.out',onUpdate:put},.23).to(o,{s:.05,duration:.05,ease:'power2.in',onUpdate:put},.38)
  .to(o,{s:1.2,duration:.18,ease:'power3.out',onUpdate:put},.45).to(o,{s:5.5,x:3,duration:.26,ease:'power2.in',onUpdate:put},.65)
  .fromTo('.eye img',{scale:1.8,rotation:-5},{scale:1,rotation:0,duration:.9,ease:'power1.out'},0).to({},{duration:.09},.91);
}
/* بروج الخير: شرائح تندفع وتلتئم مع لمعة سكين */
{const c=$('.cuts'),n=6,sl=7;for(let i=0;i<n;i++){const e=document.createElement('i'),w=(100+sl)/n,a=i*w,z=a+w+.15;e.style.clipPath=`polygon(${a}% 0,${z}% 0,${z-sl}% 100%,${a-sl}% 100%)`;c.append(e)}
 const [,t]=scene('.bk',1);
 t.fromTo('.cuts i',{yPercent:i=>i%2?125:-190,xPercent:i=>(i-2.5)*8,rotation:i=>i%2?5:-5},{yPercent:0,rotation:0,xPercent:i=>(i-2.5)*2.4,duration:.42,stagger:{each:.055,from:'end'},ease:'power4.out'},0)
  .to('.cuts i',{xPercent:0,duration:.07,ease:'power4.in'},.74)
  .fromTo('.flash',{x:()=>innerWidth*1.1,opacity:.9},{x:()=>-innerWidth*.3,opacity:.9,duration:.1,ease:'power2.in'},.76).to(c,{keyframes:{scale:[1,1.05,1]},duration:.08},.82).to({},{duration:.1},.9);
}
/* حلويات تنط على السير */
{const b=$('.belt'),sc=$('.scal');b.innerHTML=['m7','m1','m6','m3','m5','m2','m4'].map(n=>`<img src="img/${n}.webp" alt="" data-r="${/m[57]/.test(n)?1:0}">`).join('');
 const [,t]=scene('.mc',.5),I=$$('img',b);
 t.fromTo(b,{x:()=>-b.scrollWidth-20},{x:()=>innerWidth*.45,duration:1},0).fromTo('.belt [data-r="1"]',{rotation:0},{rotation:900,duration:1},0);
 I.forEach((e,i)=>{const R=e.dataset.r==='1';for(let n=0;n<6;n++){const p=n*.16+(i%3)*.035;t.to(e,{y:()=>-innerHeight*.085,...(R?{}:{rotation:n%2?9:-9}),duration:.05,ease:'power2.out'},p).to(e,{y:0,...(R?{}:{rotation:0}),duration:.05,ease:'power2.in'},p+.05)}});
 const o={x:0};t.to(o,{x:88*18,duration:1,onUpdate:()=>gsap.set(sc,{x:o.x%88-88})},0);
 sc.style.right='-176px';
}
/* التواصل: الكشيدة تتمدد وتتبع المؤشر */
{const s=$('.contact'),h=$('h2',s),q=kash(h),so=$('.hi'),R0=425/560,o={p:still?1:0};let w=0,sw=0,x0=0,perch=false;
 const put=()=>{q.set(o.p);const c=perch?h.offsetLeft+(EN?h.clientWidth-sw/2:sw/2):x0+(EN?1:-1)*w*o.p/2;gsap.set(so,{x:c-sw/2,scale:Math.max(0,Math.min(1,(o.p-.2)/.35))})};
 const fit=()=>{h.style.marginTop=0;w=Math.max(20,h.clientWidth-$$('span',h).reduce((a,e)=>a+e.offsetWidth,0));q.k.style.width=w+'px';
  perch=w<(small()?300:200);if(perch&&EN)q.k.style.width=w=0;sw=Math.min(perch?innerWidth*.5:w*.86,innerHeight*(innerHeight<720?.3:.42)/R0);so.style.width=sw+'px';
  const fs=parseFloat(getComputedStyle(h).fontSize),H=sw*R0,line=()=>q.k.offsetTop-(perch?fs*(EN?.62:.86):0);
  h.style.marginTop=Math.max(0,H*.97-(line()-h.offsetTop))+'px';
  x0=h.offsetLeft+(EN?h.clientWidth-w:$('span',h).offsetLeft-h.offsetLeft);so.style.top=line()-H*.97+'px'};
 fit();put();addEventListener('resize',()=>{fit();put()});
 if(!still){gsap.to(o,{p:1,ease:'none',onUpdate:put,scrollTrigger:{trigger:s,start:'top 70%',end:'top 5%',scrub:soft}});
  s.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!perch&&s.getBoundingClientRect().top<innerHeight*.05)gsap.to(o,{p:Math.max(.86,EN?e.clientX/innerWidth:1-e.clientX/innerWidth),duration:.8,ease:'elastic.out(1,.5)',overwrite:'auto',onUpdate:put})})}
}
/* مدة كل محطة كشيدة على مقياس السنين */
if(!still)$$('.path i').forEach(i=>gsap.from(i,{scaleX:0,ease:'power2.out',scrollTrigger:{trigger:i.parentNode,start:'top 88%',end:'top 48%',scrub:soft}}));
if(!still)gsap.to('#thread',{scaleX:1,ease:'none',scrollTrigger:{trigger:'#rannan',start:'top bottom',endTrigger:'#macro',end:'bottom bottom',scrub:true}});
ScrollTrigger.sort();ScrollTrigger.refresh();
if(location.hash.length>1){const e=document.getElementById(location.hash.slice(1));if(e)e.scrollIntoView()}
/* تجهيز الصور قبل وصولها للشاشة */
(async()=>{for(const i of $$('main img')){try{await i.decode()}catch{}}})();
}

/* النوافذ: كل المشاريع ودراسة الحالة */
{const all=$('#all'),cs=$('#case'),w=$('#wipe'),main=[$('main'),$('header')];let back=null;
 const lock=v=>{document.body.classList.toggle('lock',v);main.forEach(m=>m.inert=v);if(lenis)v?lenis.stop():lenis.start()};
 const go=(from,col,mid)=>{if(still||!from){mid();return}const r=from.getBoundingClientRect(),y=Math.max(0,Math.min(innerHeight-20,r.top+r.height/2-10));
  gsap.timeline().set(w,{visibility:'visible',background:col,x:r.left,y,scaleX:r.width/innerWidth,scaleY:20/innerHeight,opacity:1}).to(w,{x:0,scaleX:1,duration:.38,ease:'expo.inOut'}).to(w,{y:0,scaleY:1,duration:.42,ease:'expo.inOut'}).call(mid).to(w,{opacity:0,duration:.35},'+=.12').set(w,{visibility:'hidden'})};
 const fill=id=>{const [n,b,i,H,W=1400]=CASES[id];cs.style.setProperty('--cb',b);cs.style.setProperty('--ci',i);$('#ct').textContent=n;
  $('.cin').innerHTML=H.map((h,k)=>`<img src="case/${id}-${k}.webp" width="${W}" height="${h}" alt="${k?'':(EN?'Case study: ':'دراسة حالة ')+n}" ${k?'loading="lazy"':''}>`).join('');
  const x=KEYS[(KEYS.indexOf(id)+1)%KEYS.length];$('.next').textContent=(EN?'Next project: ':'المشروع التالي: ')+CASES[x][0];$('.next').onclick=()=>open(x,$('.next'));cs.hidden=false;cs.scrollTop=0;$('#ct').focus({preventScroll:true})};
 const open=(id,from)=>{if(!back)back=from;lock(true);go(from,CASES[id][1],()=>{all.hidden=true;fill(id)})};
 const close=()=>{all.hidden=cs.hidden=true;lock(false);$('#allBtn').setAttribute('aria-expanded','false');back?.focus({preventScroll:true});back=null};
 $$('[data-c]').forEach(b=>b.onclick=()=>open(b.dataset.c,b));
 $('ol',all).innerHTML=KEYS.map(k=>`<li><button data-k="${k}">${CASES[k][0]}</button></li>`).join('');
 $$('[data-k]',all).forEach(b=>{const c=CASES[b.dataset.k];b.onclick=()=>open(b.dataset.k,b);b.onpointerenter=b.onfocus=()=>{all.style.background=c[1];all.style.color=c[2]}});
 $('#allBtn').onclick=e=>{back=e.currentTarget;lock(true);all.style.background=all.style.color='';all.hidden=false;e.currentTarget.setAttribute('aria-expanded','true');$('.x',all).focus();if(!still)gsap.from('#all li',{x:EN?-60:60,opacity:0,stagger:.035,duration:.45,ease:'power3.out'})};
 $$('.x').forEach(x=>x.onclick=close);
 addEventListener('keydown',e=>{if(all.hidden&&cs.hidden)return;if(e.key==='Escape')close();if(e.key==='Tab'){const d=all.hidden?cs:all,f=$$('button',d).filter(b=>b.offsetParent);const a=document.activeElement;if(e.shiftKey&&(a===f[0]||a===$('#ct'))){e.preventDefault();f.at(-1).focus()}else if(!e.shiftKey&&a===f.at(-1)){e.preventDefault();f[0].focus()}}});
}
Promise.race([Promise.all([document.fonts.load('900 100px Cairo','سلمىـ'),document.fonts.load('800 100px Kufam','سلمىـ'),document.fonts.load('400 18px Readex','سلمى')]),new Promise(r=>setTimeout(r,3000))]).catch(()=>{}).then(build);
}
