{
let mode="atlas";const NS="http://www.w3.org/2000/svg",K=Math.cos(45*Math.PI/180),S=10;
const P2=(lon,lat)=>[lon*K*S,-lat*S];
const svg=document.getElementById("map"),box=document.getElementById("mapbox"),tip=document.getElementById("tip"),panel=document.getElementById("panel");
const el=(t,a={},p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const ring=r=>"M"+r.map(([a,b])=>P2(a,b).map(v=>v.toFixed(1)).join(",")).join("L")+"Z";
const line=r=>"M"+r.map(([a,b])=>P2(a,b).map(v=>v.toFixed(1)).join(",")).join("L");
function smooth(pts){const p=pts.map(([a,b])=>P2(a,b));if(p.length<3)return{d:"M"+p.map(q=>q.join(",")).join("L"),end:p[p.length-1],c:p[0]};
 let d=`M${p[0][0]},${p[0][1]}`,lc;for(let i=0;i<p.length-1;i++){const p0=p[i-1]||p[i],p1=p[i],p2=p[i+1],p3=p[i+2]||p2;
  const c1=[p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6],c2=[p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6];d+=` C${c1},${c2},${p2}`;lc=c2}
 return{d,end:p[p.length-1],c:lc}}
// ---------- base layers
el("rect",{x:-3000,y:-3000,width:6000,height:6000,fill:"#cfe0e3"},svg);
const gBase=el("g",{},svg);
for(const r of BASE.world)el("path",{d:ring(r),fill:"#efe6d0",stroke:"#cdbf9f","data-sw":.7},gBase);
for(const r of BASE.kz)el("path",{d:ring(r),fill:"#f8f0dc",stroke:"#9b7f55","data-sw":1.6,"stroke-dasharray":"0"},gBase);
for(const r of BASE.lakes)el("path",{d:ring(r),fill:"#cfe0e3",stroke:"#a9c3c9","data-sw":.6},gBase);
const gRiv=el("g",{},svg);
for(const [n,r] of Object.entries(RIVERS)){el("path",{d:line(r),fill:"none",stroke:"#8fb6c2","data-sw":1.3,"stroke-linecap":"round"},gRiv);
 const m=r[Math.floor(r.length/2)];const [x,y]=P2(m[0],m[1]);const t=el("text",{class:"lbl rv","data-fs":10,x,y,fill:"#5f8f9c","font-style":"italic","data-x":x,"data-y":y},gRiv);t.textContent=n}
const kzLbl=el("text",{"data-fs":12,fill:"#a38c63","text-anchor":"middle",class:"lbl"},svg);kzLbl.textContent="Қазіргі Қазақстан шекарасы";
{const [x,y]=P2(67,55.6);kzLbl.setAttribute("x",x);kzLbl.setAttribute("y",y)}
const gT=el("g",{},svg),gArea=el("g",{},gT),gArrow=el("g",{},gT),gDot=el("g",{},gT),gPt=el("g",{},gT),gPl=el("g",{},svg);
// ---------- view
let vb={x:0,y:0,w:100,h:100},anim=null;
function fitB(b){let [x0,y0]=P2(b[0],b[3]),[x1,y1]=P2(b[2],b[1]);let w=x1-x0,h=y1-y0;const H=Math.max(1,box.clientHeight),pad=mode==="atlas"&&innerWidth>600?80:0,r=box.clientWidth/Math.max(1,H-pad);
 if(w/h>r){const nh=w/r;y0-=(nh-h)/2;h=nh}else{const nw=h*r;x0-=(nw-w)/2;w=nw}h=h*H/Math.max(1,H-pad);return{x:x0,y:y0,w,h}}
function go(t,ms=650){if(anim)cancelAnimationFrame(anim);const f={...vb},t0=performance.now();
 const st=n=>{let k=Math.min(1,(n-t0)/ms);k=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;vb={x:f.x+(t.x-f.x)*k,y:f.y+(t.y-f.y)*k,w:f.w+(t.w-f.w)*k,h:f.h+(t.h-f.h)*k};setVB();if(k<1)anim=requestAnimationFrame(st)};anim=requestAnimationFrame(st)}
let U=1;
function setVB(){svg.setAttribute("viewBox",`${vb.x} ${vb.y} ${vb.w} ${vb.h}`);U=vb.w/Math.max(1,box.clientWidth);
 svg.querySelectorAll("[data-sw]").forEach(e=>e.setAttribute("stroke-width",e.dataset.sw*U));
 svg.querySelectorAll("[data-fs]").forEach(e=>{e.setAttribute("font-size",e.dataset.fs*U);e.setAttribute("stroke-width",3*U)});
 svg.querySelectorAll("[data-pt]").forEach(e=>e.setAttribute("transform",`translate(${e.dataset.x},${e.dataset.y}) scale(${U})`));
 gRiv.querySelectorAll(".rv").forEach(t=>t.style.display=U<.09?"block":"none");
 arrows.forEach(drawHead);
 gPt.querySelectorAll(".plab").forEach(t=>t.style.display=(U<.12||t.dataset.cap==="1")?"block":"none");
 gPl.querySelectorAll(".plab").forEach(t=>t.style.display=(U<.035)?"block":"none")}
// ---------- atlas
let M=null,step=0,arrows=[],timer=null,dots=[];
const sym={city:'<circle r="4" fill="#fff" stroke="#2b2118" stroke-width="1.6"/>',capital:'<circle r="6" fill="#b23a2e" stroke="#fff" stroke-width="1.6"/><circle r="2" fill="#fff"/>',
 battle:'<path d="M-5,-5L5,5M5,-5L-5,5" stroke="#b23a2e" stroke-width="2.6" stroke-linecap="round"/>',fort:'<rect x="-4.5" y="-4.5" width="9" height="9" fill="#5a2a22" stroke="#fff" stroke-width="1.2"/>',
 camp:'<path d="M0,-6L6,5H-6Z" fill="#222" stroke="#fff" stroke-width="1.2"/>',event:'<path d="M0,-6L6,0L0,6L-6,0Z" fill="#c9a227" stroke="#fff" stroke-width="1.2"/>'};
const symName={city:"қала",capital:"астана, орда",battle:"шайқас",fort:"бекініс",camp:"лагерь",event:"оқиға, ескерткіш"};
function drawHead(a){if(!a.head||!a.end)return;const [ex,ey]=a.end,[cx,cy]=a.c;let dx=ex-cx,dy=ey-cy;const L=Math.hypot(dx,dy)||1;dx/=L;dy/=L;
 const hl=14*U,hw=7*U;a.head.setAttribute("points",`${ex+dx*2*U},${ey+dy*2*U} ${ex-dx*hl-dy*hw},${ey-dy*hl+dx*hw} ${ex-dx*hl+dy*hw},${ey-dy*hl-dx*hw}`);
 a.path.setAttribute("stroke-width",(a.it.line?5:a.it.route?3.4:3.2)*U);if(a.it.dash&&a.drawn)a.path.setAttribute("stroke-dasharray",`${9*U} ${6*U}`);
 if(a.it.line)a.path.setAttribute("stroke-dasharray",`${2*U} ${5*U}`)}
function build(m){M=m;gArea.innerHTML=gArrow.innerHTML=gDot.innerHTML=gPt.innerHTML="";arrows=[];
 const inStep=new Set(m.steps.flatMap(s=>s.add));
 m.items.forEach(it=>{it._base=!inStep.has(it.id);let node;
  if(it.k==="area"){node=el("g",{},gArea);el("path",{d:ring(it.poly),fill:it.outline?"none":it.c,"fill-opacity":.2,stroke:it.c,"data-sw":it.outline?2:1.4,"stroke-dasharray":it.outline?"4 3":"0"},node);
   const lp=it.lp||it.poly[0];const [x,y]=P2(lp[0],lp[1]);const t=el("text",{x,y,"text-anchor":"middle","data-fs":it.small?11:13.5,fill:it.c,"font-weight":700,"font-family":"PT Serif,Georgia,serif",class:"lbl"},node);t.textContent=it.name;
   node.addEventListener("mousemove",e=>showTip(e,it.name));node.addEventListener("mouseleave",hideTip)}
  else if(it.k==="arrow"){node=el("g",{},gArrow);const s=smooth(it.pts);const p=el("path",{d:s.d,fill:"none",stroke:it.c,"stroke-linecap":"round","stroke-opacity":.92},node);
   const h=it.line?null:el("polygon",{fill:it.c},node);const a={it,path:p,head:h,end:s.end,c:s.c,node,drawn:false};arrows.push(a);
   const hit=el("path",{d:s.d,fill:"none",stroke:"transparent","stroke-width":14,"data-sw":14},node);hit.addEventListener("mousemove",e=>showTip(e,it.name));hit.addEventListener("mouseleave",hideTip)}
  else{const [x,y]=P2(it.ll[0],it.ll[1]);node=el("g",{"data-pt":1,"data-x":x,"data-y":y,style:"cursor:pointer"},gPt);node.innerHTML=sym[it.s]+`<text class="lbl plab" x="9" y="4" font-size="12" stroke-width="3" fill="#2b2118" font-weight="700">${esc(it.name)}${it.d?`<tspan font-weight="400" fill="#76664f"> · ${esc(it.d)}</tspan>`:""}</text>`;
   node.addEventListener("mousemove",e=>showTip(e,it.name+(it.d?" · "+it.d:"")));node.addEventListener("mouseleave",hideTip)}
  it._n=node});
 go(fitB(m.b));setStep(0,true)}
function visIds(i){const v=new Set(M.items.filter(x=>x._base).map(x=>x.id));for(let k=0;k<=i;k++)M.steps[k].add.forEach(id=>v.add(id));return v}
function setStep(i,first){step=Math.max(0,Math.min(M.steps.length-1,i));const v=visIds(step),cur=new Set(M.steps[step].add);
 M.items.forEach(it=>{const on=v.has(it.id);it._n.style.display=on?"":"none";it._n.style.opacity=(on&&!cur.has(it.id)&&!it._base&&!M.flow&&it.k!=="pt")?.55:1;
  if(it.k==="pt"){const t=it._n.querySelector(".plab");t.dataset.cap=cur.has(it.id)?"1":"0"}});
 arrows.forEach(a=>{const on=v.has(a.it.id);if(!on){a.drawn=false;return}
  if(cur.has(a.it.id)&&!a.drawn){const L=a.path.getTotalLength();a.path.style.transition="none";a.path.setAttribute("stroke-dasharray",L+" "+L);a.path.style.strokeDashoffset=L;
   if(a.head){a.head.style.transition="none";a.head.style.opacity=0}
   requestAnimationFrame(()=>requestAnimationFrame(()=>{a.path.style.transition="stroke-dashoffset 1.4s ease";a.path.style.strokeDashoffset=0;if(a.head){a.head.style.transition="opacity .3s 1.3s";a.head.style.opacity=1}}));
   setTimeout(()=>{a.drawn=true;a.path.style.transition="none";a.path.style.strokeDashoffset=0;a.path.removeAttribute("stroke-dasharray");drawHead(a)},1500)}
  else if(!a.drawn){a.drawn=true;a.path.removeAttribute("stroke-dasharray");a.path.style.strokeDashoffset=0;if(a.head)a.head.style.opacity=1}});
 setDots(cur,v);setVB();renderPanel();
 document.getElementById("cap").innerHTML=`<b>${step+1}/${M.steps.length}.</b> ${esc(M.steps[step].t)}`;
 document.getElementById("prev").disabled=step===0;document.getElementById("next").disabled=step===M.steps.length-1}
function setDots(cur,v){gDot.innerHTML="";dots=[];arrows.forEach(a=>{if(a.it.line||!v.has(a.it.id))return;if(!(M.flow||cur.has(a.it.id)))return;
 const n=a.it.route?4:1;for(let k=0;k<n;k++)dots.push({a,o:k/n,c:el("circle",{fill:a.it.route?"#fff":a.it.c,stroke:a.it.c,"data-sw":2},gDot)})})}
let last=0;function tick(t){const dt=(t-last)/1000;last=t;dots.forEach(d=>{if(!d.a.drawn){d.c.style.display="none";return}d.c.style.display="";d.o=(d.o+dt/(d.a.it.route?9:3.2))%1;
 const L=d.a.path.getTotalLength(),p=d.a.path.getPointAtLength(L*d.o);d.c.setAttribute("cx",p.x);d.c.setAttribute("cy",p.y);d.c.setAttribute("r",(d.a.it.route?4:5)*U);d.c.setAttribute("stroke-width",2*U)});requestAnimationFrame(tick)}
requestAnimationFrame(tick);
function renderPanel(){const v=visIds(step);const areas=M.items.filter(i=>i.k==="area"&&v.has(i.id)),arr=M.items.filter(i=>i.k==="arrow"&&v.has(i.id)),kinds=[...new Set(M.items.filter(i=>i.k==="pt"&&v.has(i.id)).map(i=>i.s))];
 panel.innerHTML=`<div class="per">${esc(M.period)}</div><h2>${esc(M.title)}</h2><div class="intro">${esc(M.intro)}</div>
 <div class="sec">Қадамдар</div><div class="dots">${M.steps.map((s,i)=>`<button data-s="${i}" class="${i===step?"on":i<step?"past":""}" title="${esc(s.t)}">${i+1}</button>`).join("")}</div>
 <div class="now">${esc(M.steps[step].t)}</div>
 <div class="sec">Шартты белгілер</div><div class="leg">${areas.map(a=>`<div><span class="sw" style="background:${a.c}33;border:1.5px solid ${a.c}"></span>${esc(a.name)}</div>`).join("")}${arr.map(a=>`<div><span class="ln" style="color:${a.c};border-color:${a.c};${a.dash||a.line?"border-top-style:dashed":""}"></span>${esc(a.name)}</div>`).join("")}</div>
 <div class="sym">${kinds.map(k=>`<span><svg width="14" height="14" viewBox="-7 -7 14 14">${sym[k]}</svg> ${symName[k]}</span>`).join("")}</div>
 <div class="sec">Ойлан, талда</div>${M.qs.map(([q,a])=>`<div class="q">${esc(q)}<br><button>Жауабын көру</button><div class="a">${esc(a)}</div></div>`).join("")}
 <div class="note">Карта схемалық: шекаралар мен кейбір нысандардың орны шамамен көрсетілген. Даталар мен деректерді оқулықпен салыстырып тексеріңіз.</div>`;
 panel.querySelectorAll(".dots button").forEach(b=>b.onclick=()=>{stop();setStep(+b.dataset.s)});
 panel.querySelectorAll(".q button").forEach(b=>b.onclick=()=>{b.nextElementSibling.style.display="block";b.remove()})}
function stop(){clearInterval(timer);timer=null;document.getElementById("play").textContent="▶ Ойнату"}
document.getElementById("prev").onclick=()=>{stop();setStep(step-1)};document.getElementById("next").onclick=()=>{stop();setStep(step+1)};
document.getElementById("play").onclick=()=>{if(timer){stop();return}if(step===M.steps.length-1)setStep(0);document.getElementById("play").textContent="❚❚ Тоқтату";
 timer=setInterval(()=>{if(step>=M.steps.length-1)stop();else setStep(step+1)},5200)};
document.addEventListener("keydown",e=>{if(mode!=="atlas"||e.target.tagName==="SELECT")return;if(e.key==="ArrowRight"){stop();setStep(step+1)}if(e.key==="ArrowLeft"){stop();setStep(step-1)}});
function showTip(e,t){const r=box.getBoundingClientRect();tip.textContent=t;tip.style.display="block";tip.style.left=(e.clientX-r.left)+"px";tip.style.top=(e.clientY-r.top)+"px"}
function hideTip(){tip.style.display="none"}
// list
const list=document.getElementById("list"),sel=document.getElementById("sel");let gPrev="";
list.innerHTML=MAPS.map((m,i)=>{const h=m.g!==gPrev?`<h4>${esc(m.g)}</h4>`:"";gPrev=m.g;return h+`<button data-i="${i}">${i+1}. ${esc(m.title)}<small>${esc(m.period)}</small></button>`}).join("");
sel.innerHTML=MAPS.map((m,i)=>`<option value="${i}">${i+1}. ${esc(m.title)} (${esc(m.period)})</option>`).join("");
function openMap(i){stop();list.querySelectorAll("button").forEach(b=>b.classList.toggle("on",+b.dataset.i===i));sel.value=i;build(MAPS[i]);try{location.hash="m"+(i+1)}catch(e){}}
list.querySelectorAll("button").forEach(b=>b.onclick=()=>openMap(+b.dataset.i));sel.onchange=()=>openMap(+sel.value);
// ---------- places mode (нысандар, quiz, almaty)
const eraOf=id=>ERAS.find(e=>e.id===id);const mk={};
PLACES.forEach(p=>{const [x,y]=P2(p.lon,p.lat);const g=el("g",{"data-pt":1,"data-x":x,"data-y":y,style:"cursor:pointer"},gPl);
 g.innerHTML=`<circle class="pc" r="6.5" fill="${eraOf(p.era).color}" stroke="#fff" stroke-width="1.6"/><text class="lbl plab" x="9" y="4" font-size="12" stroke-width="3" fill="#2b2118" font-weight="700">${esc(p.name)}</text>`;
 g.addEventListener("click",e=>{e.stopPropagation();pick(p)});g.addEventListener("mousemove",e=>{if(mode!=="quiz")showTip(e,p.name+" · "+p.date)});g.addEventListener("mouseleave",hideTip);mk[p.id]=g});
let active=new Set(ERAS.map(e=>e.id)),Q=null;
const tl=document.getElementById("tl");
tl.innerHTML=`<button class="on" data-all="1" style="background:#2b2118"><b>Барлығы</b>9 дәуір</button>`+ERAS.map(e=>`<button data-id="${e.id}" style="background:${e.color}"><b>${esc(e.name)}</b>${esc(e.span)}</button>`).join("");
tl.querySelectorAll("button").forEach(b=>b.onclick=()=>{active=b.dataset.all?new Set(ERAS.map(e=>e.id)):new Set([+b.dataset.id]);refreshPl();if(mode==="places"&&!b.dataset.all)eraList(eraOf(+b.dataset.id));if(mode==="quiz")startQuiz()});
const vis=p=>active.has(p.era)&&(mode!=="almaty"||p.almaty);
function refreshPl(){tl.querySelectorAll("button").forEach(b=>b.classList.toggle("on",b.dataset.all?active.size===ERAS.length:active.has(+b.dataset.id)));
 PLACES.forEach(p=>{const g=mk[p.id];const on=vis(p);g.style.opacity=on?1:.12;g.style.pointerEvents=on?"":"none";g.querySelector(".pc").setAttribute("fill",eraOf(p.era).color);g.querySelector(".pc").setAttribute("r",6.5)})}
function placesIntro(){panel.innerHTML=`<h2>Тарихи нысандар</h2><div class="intro">Картада Қазақстан тарихының ${PLACES.length} маңызды нысаны ${ERAS.length} дәуір бойынша белгіленген. Төмендегі уақыт сызығынан дәуірді таңдап, нүктені басыңыз.</div>`}
function eraList(e){const l=PLACES.filter(p=>p.era===e.id);panel.innerHTML=`<span class="eraTag" style="background:${e.color}">${esc(e.span)}</span><h2>${esc(e.name)}</h2>`+l.map(p=>`<div data-id="${p.id}" style="padding:8px 0;border-top:1px solid var(--line);cursor:pointer"><b>${esc(p.name)}</b><div class="sub">${esc(p.date)}</div></div>`).join("");
 panel.querySelectorAll("[data-id]").forEach(d=>d.onclick=()=>pick(PLACES.find(p=>p.id===d.dataset.id)))}
function card(p){const e=eraOf(p.era);PLACES.forEach(q=>mk[q.id].querySelector(".pc").setAttribute("r",q.id===p.id?10:6.5));
 panel.innerHTML=`<span class="eraTag" style="background:${e.color}">${esc(e.name)}</span><h2>${esc(p.name)}</h2><div class="per">${esc(p.date)}</div><div class="intro">${esc(p.text)}</div>${p.approx?'<div class="sub">* Орны картада шамамен көрсетілген.</div>':""}
 <div class="think"><b>Ойлан</b><br>${esc(p.q)}<br><button>Жауабын көру</button><div class="a" style="display:none;margin-top:6px">${esc(p.a)}</div></div>`;
 panel.querySelector(".think button").onclick=ev=>{panel.querySelector(".think .a").style.display="block";ev.target.remove()}}
function pick(p){if(mode==="quiz")answer(p);else card(p)}
function startQuiz(){let pool=PLACES.filter(p=>vis(p)&&!p.almaty);if(pool.length<3)pool=PLACES.filter(p=>!p.almaty);pool=pool.sort(()=>Math.random()-.5).slice(0,10);Q={o:pool,i:0,s:0,miss:[],t:0};ask()}
function clr(){PLACES.forEach(p=>{const c=mk[p.id].querySelector(".pc");c.setAttribute("fill",eraOf(p.era).color);c.setAttribute("r",6.5);c.removeAttribute("stroke-dasharray")})}
function ask(){clr();if(Q.i>=Q.o.length)return fin();const p=Q.o[Q.i];panel.innerHTML=`<div class="sub">Сұрақ ${Q.i+1} / ${Q.o.length} · Ұпай: ${Q.s}</div><div class="bar"><i style="width:${Q.i/Q.o.length*100}%"></i></div>Картадан табыңыз:<h2>${esc(p.name)}</h2><div class="sub">${esc(eraOf(p.era).name)} · ${esc(p.date)}</div><div id="fb" style="margin-top:10px;font-weight:700"></div>`}
function answer(p){if(Q.lock)return;const t=Q.o[Q.i],fb=document.getElementById("fb");
 if(p.id===t.id){mk[p.id].querySelector(".pc").setAttribute("fill","#2e7d32");if(!Q.t)Q.s++;fb.innerHTML='<span style="color:#2e7d32">✔ Дұрыс!</span>';nx(900)}
 else{Q.t++;mk[p.id].querySelector(".pc").setAttribute("fill","#c62828");
  if(Q.t>=2){const c=mk[t.id].querySelector(".pc");c.setAttribute("r",11);c.setAttribute("fill","#2b2118");fb.innerHTML=`<span style="color:#c62828">✘ Бұл — ${esc(p.name)}. Дұрыс жауап картада қара нүктемен белгіленді.</span>`;Q.miss.push(t.name);nx(2000)}
  else fb.innerHTML=`<span style="color:#c62828">✘ Бұл — ${esc(p.name)}. Тағы бір рет көріңіз.</span>`}}
function nx(ms){Q.lock=1;setTimeout(()=>{Q.lock=0;Q.i++;Q.t=0;ask()},ms)}
function fin(){const pc=Math.round(Q.s/Q.o.length*100);panel.innerHTML=`<div class="sub">Нәтиже</div><div class="score">${Q.s} / ${Q.o.length}</div><div class="bar"><i style="width:${pc}%"></i></div><p>${pc>=80?"Керемет! Тарихи кеңістікті жақсы білесіз.":pc>=50?"Жақсы! Қате жіберген нысандарды қайта қараңыз.":"«Нысандар» бөлімінде картаны тағы бір рет зерттеп шығыңыз."}</p>${Q.miss.length?"<p><b>Қайталау керек:</b> "+Q.miss.map(esc).join(", ")+"</p>":""}<button class="btn" id="again">Қайта бастау</button>`;document.getElementById("again").onclick=startQuiz}
// ---------- modes
const KZB=[46,40,88,56],ALB=[76.75,43.08,77.62,43.45];
function setMode(m){mode=m;stop();hideTip();document.querySelectorAll("#modes button").forEach(b=>b.classList.toggle("on",b.dataset.m===m));
 const at=m==="atlas";gT.style.display=at?"":"none";gPl.style.display=at?"none":"";document.getElementById("stepbar").style.display=at?"":"none";tl.style.display=at||m==="almaty"?"none":"flex";
 list.style.visibility=at?"visible":"hidden";sel.style.display=at&&innerWidth<=1100?"block":"none";
 if(at){openMap(MAPS.indexOf(M)>=0?MAPS.indexOf(M):0);return}
 active=new Set(ERAS.map(e=>e.id));refreshPl();clr();
 if(m==="almaty"){go(fitB(ALB));const l=PLACES.filter(p=>p.almaty).sort((a,b)=>a.era-b.era);panel.innerHTML=`<h2>Алматы өлкетануы</h2><div class="intro">Алматы мен оның маңындағы тарихи нысандар: сақ қорғанынан Тәуелсіздік монументіне дейін.</div>`+l.map(p=>`<div data-id="${p.id}" style="padding:8px 0;border-top:1px solid var(--line);cursor:pointer"><span class="eraTag" style="background:${eraOf(p.era).color}">${esc(p.date)}</span> <b>${esc(p.name)}</b></div>`).join("");
  panel.querySelectorAll("[data-id]").forEach(d=>d.onclick=()=>card(PLACES.find(p=>p.id===d.dataset.id)))}
 else{go(fitB(KZB));m==="quiz"?startQuiz():placesIntro()}}
document.querySelectorAll("#modes button").forEach(b=>b.onclick=()=>setMode(b.dataset.m));
// ---------- zoom & pan
function zoom(f,cx,cy){if(cx===undefined){cx=vb.x+vb.w/2;cy=vb.y+vb.h/2}const nw=Math.min(2400,Math.max(3,vb.w*f)),nh=vb.h*nw/vb.w;vb={x:cx-(cx-vb.x)*nw/vb.w,y:cy-(cy-vb.y)*nh/vb.h,w:nw,h:nh};setVB()}
document.getElementById("zin").onclick=()=>zoom(.65);document.getElementById("zout").onclick=()=>zoom(1/.65);
document.getElementById("zfit").onclick=()=>go(fitB(mode==="atlas"?M.b:mode==="almaty"?ALB:KZB));
const sp=e=>{const r=svg.getBoundingClientRect();return[vb.x+(e.clientX-r.left)*vb.w/r.width,vb.y+(e.clientY-r.top)*vb.h/r.height]};
svg.addEventListener("wheel",e=>{e.preventDefault();const [x,y]=sp(e);zoom(e.deltaY>0?1.15:1/1.15,x,y)},{passive:false});
let drag=null;svg.addEventListener("pointerdown",e=>{if(e.target.closest("[data-pt]"))return;drag={x:e.clientX,y:e.clientY,v:{...vb}};svg.classList.add("drag");svg.setPointerCapture(e.pointerId)});
svg.addEventListener("pointermove",e=>{if(!drag)return;const r=svg.getBoundingClientRect();vb.x=drag.v.x-(e.clientX-drag.x)*vb.w/r.width;vb.y=drag.v.y-(e.clientY-drag.y)*vb.h/r.height;setVB()});
svg.addEventListener("pointerup",()=>{drag=null;svg.classList.remove("drag")});
new ResizeObserver(()=>{if(!M)return;const r=box.clientWidth/Math.max(1,box.clientHeight),cy=vb.y+vb.h/2;vb.h=vb.w/r;vb.y=cy-vb.h/2;setVB()}).observe(box);
// start
let start=0;const h=(location.hash||"").match(/^#m(\d+)$/);if(h)start=Math.min(MAPS.length,Math.max(1,+h[1]))-1;
M=MAPS[start];setMode("atlas");openMap(start);
}
