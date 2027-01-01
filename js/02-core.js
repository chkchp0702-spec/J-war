"use strict";
/* ===== J war — 기본 엔진 (저장 · 소리 · 화면 · 맵 · 충돌 · 광선 · 이펙트) ===== */
const $ = id => document.getElementById(id);
const clamp = (v,a,b) => v<a?a:v>b?b:v, lerp = (a,b,t) => a+(b-a)*t, rnd = (a,b) => a+Math.random()*(b-a), pick = a => a[Math.floor(Math.random()*a.length)];
const TOUCH = ("ontouchstart" in window) || navigator.maxTouchPoints>0;
const V3 = (x,y,z) => new THREE.Vector3(x||0,y||0,z||0);

/* ---------- 저장 ---------- */
const SAVE_KEY = "jwar-save-1";
function defSave(){ return {sv:12,name:"",keys:0,xp:0,rw:0,own:{pistol:1,rifle:1},eq:["rifle","pistol"],dn:{},rec:{w:0,l:0,cur:0,best:0,m:{}},hist:[],
  best:{kills:0},stat:{k:0,hs:0,win:0,games:0},wk:{},day:"",dayc:{},mis:[],set:{sens:1,scope:1,auto:TOUCH?1:0,assist:TOUCH?1:0,pad:TOUCH?1:0,snd:1,mus:1,voice:1,gfx:1,diff:1},id:Math.random().toString(36).slice(2,10),seenVer:0}; }
let G = defSave();
try{ const s=JSON.parse(localStorage.getItem(SAVE_KEY)||"null"); if(s){ const d=defSave(), old=(s.sv||0)<12; G=Object.assign(d,s); G.set=Object.assign(defSave().set,s.set||{}); G.best=Object.assign({kills:0},s.best||{}); G.stat=Object.assign({k:0,hs:0,win:0,games:0},s.stat||{}); G.rec=Object.assign(defSave().rec,s.rec||{}); G.rec.m=G.rec.m||{};
    if(old){ /* v12: 코인 → 열쇠, 옛 총 정리, 등급은 브론즈부터 */
      const o=s.own||{}; G.keys=Math.min(30,Math.floor((s.coins||0)/100)); G.own={pistol:1,rifle:1}; ["shotgun","sniper","minigun"].forEach(k=>{ if(o[k]) G.own[k]=1; }); if(o.laser) G.own.rainbow=1; if(o.bounce||o.rocket) G.own.launcher=1;
      G.rw=0; G.dn={}; G.hist=[]; G.day=""; G.mis=[]; ["coins","tro","skin","hat","ownSkin","ownHat"].forEach(k=>delete G[k]); delete G.best.wave; G.sv=12; }
    G.eq=(G.eq||[]).slice(0,2); for(let i=0;i<2;i++) if(!WEAPONS[G.eq[i]]||!G.own[G.eq[i]]||G.eq[i]==="knife"||G.eq[i]==="grenade") G.eq[i]=i?"pistol":"rifle"; if(G.eq[0]===G.eq[1]) G.eq[1]=G.eq[0]==="pistol"?"rifle":"pistol";
    if(old) localStorage.setItem(SAVE_KEY,JSON.stringify(G)); } }catch(e){}
function save(){ try{ localStorage.setItem(SAVE_KEY,JSON.stringify(G)); }catch(e){} }
function lvOf(xp){ return Math.floor(Math.sqrt(xp/60))+1; }
function lvXp(lv){ return (lv-1)*(lv-1)*60; }

/* ---------- 소리 (파일 없이 직접 만드는 효과음) ---------- */
const AU = {ctx:null,nb:null,master:null,w:0,k:0};
function actx(){ if(!G.set.snd) return null;
  if(!AU.ctx){ const C=window.AudioContext||window.webkitAudioContext; if(!C) return null;
    try{ AU.ctx=new C(); const b=AU.ctx.createBuffer(1,AU.ctx.sampleRate*.5,AU.ctx.sampleRate), d=b.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
      AU.nb=b; AU.master=AU.ctx.createGain(); AU.master.gain.value=.55; AU.master.connect(AU.ctx.destination); }catch(e){ return null; } }
  if(AU.ctx.state==="suspended") AU.ctx.resume(); return AU.ctx; }
/* v48: 0.07초 안에 새 소리는 10개까지만(5대5에서 한꺼번에 쏠 때 소리 만드느라 끊기지 않게). 미리 예약한 음(멜로디)은 그대로 */
function auOk(){ const n=performance.now(); if(n-AU.w>70){ AU.w=n; AU.k=0; } return ++AU.k<=10; }
function tone(f,d,type,vol,f2,delay){ if(!delay&&!auOk()) return; const c=actx(); if(!c) return; const t=c.currentTime+(delay||0), o=c.createOscillator(), g=c.createGain();
  o.type=type||"square"; o.frequency.setValueAtTime(f,t); if(f2) o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+d);
  g.gain.setValueAtTime(vol||.2,t); g.gain.exponentialRampToValueAtTime(.001,t+d); o.connect(g); g.connect(AU.master); o.start(t); o.stop(t+d+.02); }
function noise(d,vol,fq,type){ if(!auOk()) return; const c=actx(); if(!c) return; const t=c.currentTime, s=c.createBufferSource(), f=c.createBiquadFilter(), g=c.createGain();
  s.buffer=AU.nb; f.type=type||"lowpass"; f.frequency.value=fq||2000; g.gain.setValueAtTime(vol||.2,t); g.gain.exponentialRampToValueAtTime(.001,t+d);
  s.connect(f); f.connect(g); g.connect(AU.master); s.start(t); s.stop(t+d+.02); }
function jingle(arr,step,type,vol){ arr.forEach((f,i)=>tone(f,.16,type||"square",vol||.14,0,i*(step||.09))); }
const SFX = {
  shoot(k,v){ v=v==null?1:v; if(v<.04) return;
    if(k==="grenade"){ tone(300,.16,"sine",.16*v,140); return; }
    if(k==="shotgun"){ noise(.22,.5*v,1400); tone(140,.15,"sawtooth",.2*v,50); }
    else if(k==="sniper"){ noise(.3,.5*v,2600); tone(300,.25,"sawtooth",.25*v,40); }
    else if(k==="launcher"){ tone(520,.13,"sine",.24*v,170); noise(.08,.2*v,900); }
    else if(k==="rainbow"){ tone(2300,.2,"sawtooth",.1*v,260); tone(1250,.16,"square",.06*v,180,.01); tone(3400,.08,"sine",.09*v,1500); noise(.05,.18*v,6000); }
    else if(k==="burst"){ noise(.06,.3*v,3400); tone(420,.05,"square",.11*v,150); }
    else if(k==="minigun"){ noise(.06,.26*v,2600); tone(260,.05,"square",.09*v,120); }
    else if(k==="pistol"){ noise(.08,.3*v,3000); tone(520,.08,"square",.12*v,160); }
    else { noise(.08,.32*v,2200); tone(330,.07,"square",.12*v,110); } },
  ricochet(v){ if(v>.04){ tone(2800+Math.random()*700,.13,"sine",.11*v,4200); tone(1600,.06,"triangle",.06*v,2400); } },
  bounce(v){ if(v>.04) tone(380,.07,"sine",.16*v,620); },
  hit(){ tone(950,.04,"square",.12); }, head(){ tone(1500,.07,"square",.16); tone(2100,.09,"square",.12,0,.05); },
  kill(){ jingle([660,880,1320],.07,"square",.15); }, hurt(){ tone(160,.12,"sawtooth",.2,80); },
  jump(){ tone(300,.1,"sine",.15,520); }, jump2(){ tone(420,.1,"sine",.15,760); }, dash(){ noise(.18,.25,1800,"bandpass"); },
  pad(){ tone(260,.25,"sine",.2,900); }, reload(){ tone(700,.03,"square",.1); tone(500,.03,"square",.1,0,.12); }, reloaded(){ tone(900,.04,"square",.12); },
  click(){ tone(660,.04,"square",.08); }, coin(){ jingle([988,1319],.07,"square",.12); }, empty(){ tone(200,.03,"square",.08); },
  boom(v){ v=v==null?1:v; if(v<.04) return; noise(.5,.6*v,500); tone(90,.4,"sine",.4*v,30); },
  win(){ jingle([523,659,784,1047,1319],.11,"square",.16); }, lose(){ jingle([392,330,262,196],.14,"triangle",.2); },
  step(){ noise(.05,.06,420); }, slash(){ noise(.12,.22,3200,"bandpass"); tone(1300,.09,"sawtooth",.1,300); }, thump(){ tone(130,.2,"sine",.35,45); },
  count(){ tone(600,.1,"square",.14); }, go(){ tone(1000,.3,"square",.16); }, up(){ jingle([523,784,1047],.08,"triangle",.2); },
};

/* ---------- 화면 ---------- */
let renderer, scene, camera, vmScene, vmCam, hemi, sun, BOXTEX;
const worldG = new THREE.Group(), fxG = new THREE.Group(), actG = new THREE.Group();
const UNIT = new THREE.BoxGeometry(1,1,1);
/* ===== v48 끊김 줄이기 =====
   ① bakeBoxes: 상자 여러 개를 꼭짓점 색을 넣은 한 덩어리로(외곽선은 뒤집은 껍데기를 같은 덩어리에 넣음) → 캐릭터 한 마디 = 그리기 1번
   ② mergeGeo/batchWorld: 맵의 안 움직이는 것들을 재질마다 한 덩어리로
   ③ QL/qTick: 화면이 느리면 해상도·그림자를 스스로 낮추고, 넉넉하면 다시 올림 */
const _bc = new THREE.Color(), BAKED = {};
function bakeBoxes(L,key){ if(key&&BAKED[key]) return BAKED[key];
  const up=UNIT.attributes.position.array, un=UNIT.attributes.normal.array, ui=UNIT.index.array; let nb=L.length; for(const b of L) if(b[7]) nb++;
  const pos=new Float32Array(nb*72), nor=new Float32Array(nb*72), col=new Float32Array(nb*72), idx=new Uint16Array(nb*36); let k=0;
  const put=(w,h,d,x,y,z,c,inv,rz)=>{ _bc.setHex(c); const o=k*72, cs=rz?Math.cos(rz):1, sn=rz?Math.sin(rz):0;
    for(let i=0;i<24;i++){ const px=up[i*3]*w, py=up[i*3+1]*h, nx=un[i*3], ny=un[i*3+1], s=inv?-1:1;
      pos[o+i*3]=px*cs-py*sn+x; pos[o+i*3+1]=px*sn+py*cs+y; pos[o+i*3+2]=up[i*3+2]*d+z;
      nor[o+i*3]=(nx*cs-ny*sn)*s; nor[o+i*3+1]=(nx*sn+ny*cs)*s; nor[o+i*3+2]=un[i*3+2]*s; col[o+i*3]=_bc.r; col[o+i*3+1]=_bc.g; col[o+i*3+2]=_bc.b; }
    for(let i=0;i<36;i+=3){ idx[k*36+i]=ui[i]+k*24; idx[k*36+i+1]=ui[i+(inv?2:1)]+k*24; idx[k*36+i+2]=ui[i+(inv?1:2)]+k*24; } k++; };
  for(const b of L){ put(b[0],b[1],b[2],b[3],b[4],b[5],b[6],0,b[8]); if(b[7]) put(b[0]+.05,b[1]+.05,b[2]+.05,b[3],b[4],b[5],0x0d1020,1,b[8]); }
  const g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.BufferAttribute(pos,3)); g.setAttribute("normal",new THREE.BufferAttribute(nor,3)); g.setAttribute("color",new THREE.BufferAttribute(col,3)); g.setIndex(new THREE.BufferAttribute(idx,1));
  if(key) BAKED[key]=g; return g; }
const _mg = new THREE.Vector3(), _mn = new THREE.Matrix3();
function mergeGeo(items,line,vc){ let nv=0, ni=0; for(const o of items){ const g=o.geometry; nv+=g.attributes.position.count; ni+=g.index?g.index.count:g.attributes.position.count; }
  const pos=new Float32Array(nv*3), nor=line?null:new Float32Array(nv*3), uv=line?null:new Float32Array(nv*2), col=vc?new Float32Array(nv*3):null, idx=line?null:new (nv>65535?Uint32Array:Uint16Array)(ni); let v=0, ii=0;
  for(const o of items){ const g=o.geometry, p=g.attributes.position, n=g.attributes.normal, u=g.attributes.uv, m=o.matrixWorld; if(nor) _mn.getNormalMatrix(m);
    if(col){ const c=o.material.color; for(let i=0;i<p.count;i++){ col[(v+i)*3]=c.r; col[(v+i)*3+1]=c.g; col[(v+i)*3+2]=c.b; } }
    for(let i=0;i<p.count;i++){ _mg.fromBufferAttribute(p,i).applyMatrix4(m); pos[(v+i)*3]=_mg.x; pos[(v+i)*3+1]=_mg.y; pos[(v+i)*3+2]=_mg.z;
      if(nor){ if(n) _mg.fromBufferAttribute(n,i).applyMatrix3(_mn).normalize(); else _mg.set(0,1,0); nor[(v+i)*3]=_mg.x; nor[(v+i)*3+1]=_mg.y; nor[(v+i)*3+2]=_mg.z; if(u){ uv[(v+i)*2]=u.getX(i); uv[(v+i)*2+1]=u.getY(i); } } }
    if(idx){ if(g.index){ const a=g.index.array; for(let i=0;i<a.length;i++) idx[ii++]=a[i]+v; } else for(let i=0;i<p.count;i++) idx[ii++]=v+i; } v+=p.count; }
  const g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.BufferAttribute(pos,3)); if(nor){ g.setAttribute("normal",new THREE.BufferAttribute(nor,3)); g.setAttribute("uv",new THREE.BufferAttribute(uv,2)); g.setIndex(new THREE.BufferAttribute(idx,1)); } if(col) g.setAttribute("color",new THREE.BufferAttribute(col,3)); return g; }
/* 색만 다른 재질은 꼭짓점 색으로 바꿔 한 재질로(L1 무늬 있는 상자 · L0 무늬 없는 소품 · B 빛나는 단색) */
const VCM = {};
function vcMat(k){ return VCM[k]||(VCM[k]=k==="B"?new THREE.MeshBasicMaterial({vertexColors:true}):new THREE.MeshLambertMaterial({vertexColors:true,map:k==="L1"?BOXTEX:null})); }
function vcKind(o){ const m=o.material; if(!o.isMesh||m.transparent||m.vertexColors||m.side!==THREE.FrontSide||!m.fog) return "";
  if(m.isMeshLambertMaterial&&m.emissive.getHex()===0&&(!m.map||m.map===BOXTEX)) return m.map?"L1":"L0"; if(m.isMeshBasicMaterial&&!m.map) return "B"; return ""; }
/* 맵을 다 지은 뒤 한 번: 움직이는 것(기둥·발판·점프대 고리·구름·풍선)만 빼고 같은 재질끼리 한 덩어리로. 부딪힘(W.boxes)은 그대로 */
function batchWorld(){ const skip=new Set(), bins=new Map(), take=[];
  for(const m of W.mov){ skip.add(m.me); skip.add(m.rim); skip.add(m.k); skip.add(m.ar); } for(const m of W.sl){ skip.add(m.me); skip.add(m.rim); skip.add(m.ar); }
  for(const p of W.pads) skip.add(p.ring); for(const c of W.spin) skip.add(c); if(typeof WOW!=="undefined"&&WOW.bal) for(const o of WOW.bal) skip.add(o.g);
  worldG.updateMatrixWorld(true);
  const walk=o=>{ if(skip.has(o)||!o.visible||o.userData.own===1||o.userData.own===3||o.userData.own===4||o.isSprite||o.isPoints) return;
    if((o.isMesh||o.isLineSegments)&&!Array.isArray(o.material)){ const vk=vcKind(o), k=(vk||o.material.uuid)+(o.isMesh?"m":"l")+(o.castShadow?1:0)+(o.receiveShadow?1:0)+o.renderOrder; let b=bins.get(k); if(!b) bins.set(k,b={it:[],vk}); b.it.push(o); }
    for(const c of o.children) walk(c); };
  for(const c of worldG.children) walk(c);
  for(const b of bins.values()){ if(b.it.length<2) continue; const f=b.it[0], line=!f.isMesh, g=mergeGeo(b.it,line,!!b.vk), me=line?new THREE.LineSegments(g,f.material):new THREE.Mesh(g,b.vk?vcMat(b.vk):f.material);
    me.castShadow=f.castShadow; me.receiveShadow=f.receiveShadow; me.renderOrder=f.renderOrder; me.userData.own=4; me.matrixAutoUpdate=false; take.push(me);
    for(const o of b.it){ o.userData.gone=1; if(o.userData.own===2||o.geometry.type==="EdgesGeometry") o.geometry.dispose(); } }
  /* 합쳐진 원본 빼기: 자식(모서리 선)이 남아 있으면 부모째 지우지 않게 자식부터 */
  const strip=o=>{ for(let i=o.children.length-1;i>=0;i--){ const c=o.children[i]; if(skip.has(c)) continue; strip(c); if(c.userData.gone&&!c.children.length) o.remove(c); else if(c.isGroup&&!c.children.length&&!skip.has(c)) o.remove(c); } };
  strip(worldG); for(const me of take) worldG.add(me); QL.shN=3; }
/* 품질 단계 3(가장 선명) ~ 0(가장 가벼움). 해상도 배율과 캐릭터 진짜 그림자만 바꿈 — 맵 그림자·외곽선·효과는 그대로 */
const QL = {lv:2,max:3,t:0,n:0,good:0,upAt:-99,ups:0,pf:0,nf:0,off:0,shN:3,fr:0,pr:[1,1.25,1.5,2],prL:[.8,.9,1,1.25],shAv:false};
function qPr(){ const hi=G.set.gfx>0; return Math.min(window.devicePixelRatio||1,(hi?QL.pr:QL.prL)[QL.lv]); }
function setQ(lv,quiet){ lv=clamp(lv,0,QL.max); QL.lv=lv; QL.shAv=G.set.gfx>0&&lv>=3; if(!renderer) return;
  if(Math.abs(renderer.getPixelRatio()-qPr())>.01){ renderer.setPixelRatio(qPr()); resize(); }
  renderer.shadowMap.autoUpdate=QL.shAv; QL.shN=3; for(const a of ACT) if(a.av) avShadow(a.av);
  if(!quiet){ try{ localStorage.setItem("jwar-q",JSON.stringify({lv,g:G.set.gfx?1:0})); }catch(e){} } }
function qLoad(){ try{ const q=JSON.parse(localStorage.getItem("jwar-q")||"null"); if(q&&q.g===(G.set.gfx?1:0)&&q.lv>=0&&q.lv<=3) QL.lv=q.lv|0; }catch(e){} }
/* 1.5초쯤(90프레임)마다 평균 빠르기를 봄: 느리면 한 단계 내리고, 12초쯤 계속 넉넉하면 한 단계 올림(올렸다가 바로 느려지면 그 단계는 다시 안 올림). 처음엔 2단계에서 시작 */
function qTick(raw){ QL.fr++;
  if(renderer.shadowMap.enabled&&!QL.shAv){ if(QL.shN>0){ QL.shN--; renderer.shadowMap.needsUpdate=true; } else if((W.mov.length||W.sl.length)&&QL.fr%3===0) renderer.shadowMap.needsUpdate=true; }
  if(!M.active||M.paused||M.t<2.5||raw>.25||raw<=0||document.hidden){ QL.t=0; QL.n=0; return; }
  QL.t+=raw; if(++QL.n<90) return; const fps=QL.n/QL.t, now=performance.now()/1000; QL.t=0; QL.n=0;
  if(QL.off) return;
  if(fps<(QL.lv>=2?52:46)&&QL.lv>0){ if(now-QL.upAt<8) QL.max=QL.lv-1; QL.good=0;
    /* 낮춰도 빨라지지 않으면(절전 모드처럼 기기가 30으로 묶어 둔 경우) 더 흐리게 하지 않고 그 단계에서 멈춤 */
    if(QL.pf&&fps<QL.pf*1.08){ QL.off=1; return; }
    QL.pf=fps; setQ(QL.lv-1); }
  else if(fps>57.5&&QL.lv<QL.max){ if(++QL.good>=8&&QL.ups<3){ QL.good=0; QL.ups++; QL.upAt=now; QL.pf=0; QL.nf=0; setQ(QL.lv+1); } }
  else { QL.good=0; if(fps>=55){ QL.pf=0; QL.nf=0; } } }
const MATS = {};
function mat(col,tex,glow){ const k=col+"|"+(tex?1:0)+"|"+(glow||0); if(MATS[k]) return MATS[k];
  const m=new THREE.MeshLambertMaterial({color:col,map:tex?BOXTEX:null}); if(glow){ m.emissive=new THREE.Color(col); m.emissiveIntensity=glow; } return MATS[k]=m; }
const BMATS = {};
function matB(col){ return BMATS[col]||(BMATS[col]=new THREE.MeshBasicMaterial({color:col})); }
const SMATS = {};   /* 연기용 반투명 */
function matS(col){ return SMATS[col]||(SMATS[col]=new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.5,depthWrite:false})); }
function srnd(seed){ let a=seed>>>0; return ()=>{ a=(a+0x6D2B79F5)>>>0; let t=Math.imul(a^a>>>15,1|a); t^=t+Math.imul(t^t>>>7,61|t); return ((t^t>>>14)>>>0)/4294967296; }; }   /* 늘 같은 무늬가 나오는 주사위 */
function makeBoxTex(){ const c=document.createElement("canvas"), N=256; c.width=c.height=N; const x=c.getContext("2d"), r=srnd(7);
  const g=x.createLinearGradient(0,0,0,N); g.addColorStop(0,"#ffffff"); g.addColorStop(1,"#d4d4d4"); x.fillStyle=g; x.fillRect(0,0,N,N);
  for(let i=0;i<900;i++){ x.fillStyle=r()<.5?"rgba(0,0,0,.05)":"rgba(255,255,255,.08)"; const s=1+r()*2.5; x.fillRect(r()*N,r()*N,s,s); }   /* 오돌토돌 알갱이 */
  x.strokeStyle="rgba(0,0,0,.12)"; x.lineWidth=2; x.beginPath(); x.moveTo(0,N/2); x.lineTo(N,N/2); x.stroke();   /* 판자 이음매 */
  x.strokeStyle="rgba(255,255,255,.45)"; x.lineWidth=1.5; x.beginPath(); x.moveTo(0,N/2+2); x.lineTo(N,N/2+2); x.stroke();
  for(let i=0;i<7;i++){ const sx=14+r()*(N-28), sy=14+r()*(N-28), a=r()*Math.PI, l=8+r()*26; x.strokeStyle="rgba(0,0,0,"+(.10+r()*.10)+")"; x.lineWidth=1+r();   /* 긁힌 자국 */
    x.beginPath(); x.moveTo(sx,sy); x.lineTo(sx+Math.cos(a)*l,sy+Math.sin(a)*l); x.stroke(); x.strokeStyle="rgba(255,255,255,.25)"; x.beginPath(); x.moveTo(sx+1,sy+1); x.lineTo(sx+1+Math.cos(a)*l,sy+1+Math.sin(a)*l); x.stroke(); }
  const gb=x.createLinearGradient(0,N-40,0,N); gb.addColorStop(0,"rgba(0,0,0,0)"); gb.addColorStop(1,"rgba(40,30,20,.16)"); x.fillStyle=gb; x.fillRect(0,N-40,N,40);   /* 아래쪽 때 */
  x.strokeStyle="rgba(0,0,0,.28)"; x.lineWidth=7; x.strokeRect(0,0,N,N); x.strokeStyle="rgba(255,255,255,.7)"; x.lineWidth=3; x.beginPath(); x.moveTo(9,9); x.lineTo(N-9,9); x.moveTo(9,9); x.lineTo(9,N-9); x.stroke();
  [[22,22],[N-22,22],[22,N-22],[N-22,N-22]].forEach(p=>{ x.fillStyle="rgba(0,0,0,.22)"; x.beginPath(); x.arc(p[0],p[1],6,0,7); x.fill(); x.fillStyle="rgba(255,255,255,.55)"; x.beginPath(); x.arc(p[0]-1.5,p[1]-1.5,2.4,0,7); x.fill(); });   /* 반짝 나사 */
  const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=4; return t; }
let VW = innerWidth, VH = innerHeight;   /* v48: 화면 크기는 바뀔 때만 읽음(프레임마다 읽으면 느린 기기가 있음) */
function baseFov(){ return clamp(2*Math.atan(1.09/(VW/VH))*57.2958,48,70); }
function makeFloorTex(c1,c2,S,dark){ const N=1024, c=document.createElement("canvas"); c.width=c.height=N; const x=c.getContext("2d"), W2=2*S+2, k=N/W2, t=2*k, off=k, hx=v=>"#"+v.toString(16).padStart(6,"0");
  x.fillStyle=hx(c1); x.fillRect(0,0,N,N); x.fillStyle=hx(c2); for(let i=-1;i<W2/2+1;i++) for(let j=-1;j<W2/2+1;j++){ if((i+j)&1) continue; x.fillRect(i*t+off,j*t+off,t,t); }
  x.strokeStyle=dark?"rgba(0,229,255,.35)":"rgba(0,0,0,.10)"; x.lineWidth=dark?2:1.5; for(let i=0;i<=W2/2+1;i++){ const p=i*t+off; x.beginPath(); x.moveTo(p,0); x.lineTo(p,N); x.moveTo(0,p); x.lineTo(N,p); x.stroke(); }
  { const r=srnd(S*31+c1), s2=Math.max(1,t/24);   /* 바닥 질감(v33): 타일 모서리 빛·그림자 · 알갱이 · 긁힘 · 얼룩 */
    for(let i=-1;i<W2/2+1;i++) for(let j=-1;j<W2/2+1;j++){ const px=i*t+off, py=j*t+off; x.fillStyle="rgba(255,255,255,"+(dark?.05:.16)+")"; x.fillRect(px+2,py+2,t-4,s2*1.5); x.fillRect(px+2,py+2,s2*1.5,t-4);
      x.fillStyle="rgba(0,0,0,"+(dark?.18:.09)+")"; x.fillRect(px+2,py+t-2-s2*1.5,t-4,s2*1.5); x.fillRect(px+t-2-s2*1.5,py+2,s2*1.5,t-4); }
    for(let i=0;i<5000;i++){ x.fillStyle=r()<.5?"rgba(0,0,0,"+(dark?.10:.06)+")":"rgba(255,255,255,"+(dark?.04:.07)+")"; const z=1+r()*2; x.fillRect(r()*N,r()*N,z,z); }
    for(let i=0;i<28;i++){ const ex=r()*N, ey=r()*N, er=6+r()*22, eg=x.createRadialGradient(ex,ey,0,ex,ey,er); eg.addColorStop(0,dark?"rgba(0,0,0,.18)":"rgba(60,45,30,.10)"); eg.addColorStop(1,"rgba(0,0,0,0)"); x.fillStyle=eg; x.fillRect(ex-er,ey-er,2*er,2*er); }
    x.lineCap="round"; for(let i=0;i<60;i++){ const sx=r()*N, sy=r()*N, a=r()*Math.PI*2, l=4+r()*18; x.strokeStyle="rgba(0,0,0,"+(dark?.22:.13)+")"; x.lineWidth=.8+r()*.8;
      x.beginPath(); x.moveTo(sx,sy); x.quadraticCurveTo(sx+Math.cos(a+.4)*l*.6,sy+Math.sin(a+.4)*l*.6,sx+Math.cos(a)*l,sy+Math.sin(a)*l); x.stroke(); } x.lineCap="butt"; }
  const zg=(y0,y1,col)=>{ const g=x.createLinearGradient(0,y0,0,y1); g.addColorStop(0,col); g.addColorStop(1,"rgba(0,0,0,0)"); x.fillStyle=g; x.fillRect(0,Math.min(y0,y1),N,Math.abs(y1-y0)); };
  zg(0,9*k,"rgba(255,60,60,.4)"); zg(N,N-9*k,"rgba(40,120,255,.4)");   /* 팀 구역: 위(-z) 빨강, 아래(+z) 파랑 */
  x.strokeStyle=dark?"rgba(255,64,129,.85)":"rgba(255,255,255,.8)"; x.lineWidth=5; x.beginPath(); x.arc(N/2,N/2,5*k,0,7); x.stroke(); x.beginPath(); x.moveTo(0,N/2); x.lineTo(N,N/2); x.stroke();
  x.lineWidth=10; x.strokeStyle=dark?"rgba(0,229,255,.7)":"rgba(255,193,7,.85)"; x.strokeRect(k*1.25,k*1.25,N-k*2.5,N-k*2.5);
  const tx=new THREE.CanvasTexture(c); tx.anisotropy=8; return tx; }
const EDGEM = new THREE.LineBasicMaterial({color:0x0a0d1a,transparent:true,opacity:.5});
const OUTM = new THREE.MeshBasicMaterial({color:0x0d1020,side:THREE.BackSide});   /* 만화 느낌 외곽선 */
let ML;
function initGL(){
  renderer=new THREE.WebGLRenderer({canvas:$("gl"),antialias:G.set.gfx>0,powerPreference:"high-performance"});
  qLoad(); renderer.setPixelRatio(qPr()); renderer.autoClear=false;
  scene=new THREE.Scene(); camera=new THREE.PerspectiveCamera(75,1,.08,320); camera.rotation.order="YXZ";
  vmScene=new THREE.Scene(); vmCam=new THREE.PerspectiveCamera(58,1,.01,10);
  vmScene.add(new THREE.AmbientLight(0xffffff,.75)); const l=new THREE.DirectionalLight(0xffffff,.7); l.position.set(1,2,1.5); vmScene.add(l);
  hemi=new THREE.HemisphereLight(0xffffff,0x8899aa,.85); sun=new THREE.DirectionalLight(0xffffff,.65); sun.position.set(30,50,20); scene.add(hemi,sun);
  if(G.set.gfx>0){ renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFShadowMap; sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); const sc=sun.shadow.camera; sc.left=sc.bottom=-36; sc.right=sc.top=36; sc.near=5; sc.far=130; sun.shadow.bias=-.0012; sun.shadow.normalBias=.03; }
  ML=new THREE.PointLight(0xffd27a,0,18); scene.add(ML);
  scene.add(worldG,actG,fxG); BOXTEX=makeBoxTex(); resize(); setQ(QL.lv,1); addEventListener("resize",resize); addEventListener("orientationchange",()=>setTimeout(resize,300)); }
function resize(){ const w=VW=innerWidth,h=VH=innerHeight; renderer.setSize(w,h,false); camera.aspect=vmCam.aspect=w/h; camera.updateProjectionMatrix(); vmCam.updateProjectionMatrix(); }

/* ---------- 맵 ---------- */
const W = {key:"",boxes:[],pads:[],S:24,grav:24,grid:null,gn:0,spin:[],mov:[],sl:[]};
function addBox(x,y,z,w,h,d,col){ W.boxes.push({x0:x-w/2,x1:x+w/2,y0:y,y1:y+h,z0:z-d/2,z1:z+d/2});
  const geo=new THREE.BoxGeometry(w,h,d), uv=geo.attributes.uv, R=v=>Math.max(1,Math.round(v/2)), fu=[R(d),R(d),R(w),R(w),R(w),R(w)], fv=[R(h),R(h),R(d),R(d),R(h),R(h)];
  for(let i=0;i<24;i++){ const f=i>>2; uv.setXY(i,uv.getX(i)*fu[f],uv.getY(i)*fv[f]); }
  const me=new THREE.Mesh(geo,mat(col,1,MAPS[W.key].dark?(MAPS[W.key].glow||.16):0)); me.position.set(x,y+h/2,z); me.castShadow=me.receiveShadow=true; me.userData.own=2; worldG.add(me);
  if(G.set.gfx>0) me.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo),EDGEM)); return me; }
/* 오르내리는 기둥(v40): 바닥부터 솟은 상자 — 윗면 높이 lo~hi 를 시계(Date.now)로 계산해서 온라인에서도 모두 같음.
   그림은 hi 높이 그대로 두고 바닥 밑으로 내려가게(무늬가 안 늘어남). 아래로 들어갈 틈이 없어서 끼이지 않음 */
function addMov(x,z,w,d,lo,hi,per,ph,col){ const me=addBox(x,0,z,w,hi,d,col), b=W.boxes[W.boxes.length-1];
  const rim=new THREE.Mesh(UNIT,matB(0xffd600)); rim.scale.set(w+.06,.14,d+.06); rim.position.set(x,0,z);
  const k=new THREE.Mesh(UNIT,matB(0x263238)); k.scale.set(w+.07,.1,d+.07); k.position.set(x,0,z); worldG.add(rim,k);
  const ar=movArrow([[w/2+.04,0,1,0],[-w/2-.04,0,1,0],[0,d/2+.04,0,1],[0,-d/2-.04,0,1]],0); worldG.add(ar);
  W.mov.push({b,me,rim,k,lo,hi,per,ph,dy:0,ar}); }
/* 「곧 움직여요」 빛 화살표(v47): 기둥은 네 옆면 위에 ▲/▼, 발판은 윗면·밑면·옆면에 가는 쪽 ▶. 화살표들을 한 덩어리로(그리기 1번).
   f: [옆 x, 옆 z, 면 방향 x, 면 방향 z] — 기둥은 위를 가리키는 세운 세모, flat=1 이면 발판(+x 를 가리킴) */
function movArrow(f,flat,L,Wd){ const v=[], P=(a,b,c)=>v.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);
  if(!flat) for(const q of f){ const tx=q[3], tz=-q[2], s=.26; P([q[0],.34,q[1]],[q[0]-tx*s,-.12,q[1]-tz*s],[q[0]+tx*s,-.12,q[1]+tz*s]); P([q[0]-tx*s*.7,-.46,q[1]-tz*s*.7],[q[0]+tx*s*.7,-.46,q[1]+tz*s*.7],[q[0],-.2,q[1]]); }
  else { const a=Math.min(L*.32,1.1), b=Math.min(Wd*.26,.75), z=Wd/2+.03; for(const y of [.43,-.03]) P([a,y,0],[-a*.55,y,b],[-a*.55,y,-b]);
    for(const sz of [z,-z]) P([a*.8,.2,sz],[-a*.4,.37,sz],[-a*.4,.03,sz]); }
  const g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.Float32BufferAttribute(v,3));
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xffea00,transparent:true,opacity:.3,side:THREE.DoubleSide,depthWrite:false})); m.userData.own=1; m.renderOrder=2; return m; }
/* 화살표 깜빡: s 는 sin 값, k 는 끝에서 멈추는 문턱. 멈춘 동안은 다음에 갈 쪽을 진하게 깜빡(곧 떠날수록 빠르게), 움직이는 동안은 가는 쪽을 흐리게 */
function arrowFx(ar,s,c,k){ const stop=Math.abs(s)>=k, dir=stop?-Math.sign(s):Math.sign(c)||1, t=Date.now()/1000;
  if(stop){ const go=Math.sign(c)!==Math.sign(s), on=Math.sin(t*(go?24:11))>0; ar.material.opacity=on?.95:.28; ar.material.color.setHex(go&&on?0xffffff:0xffea00); }
  else { ar.material.opacity=.32; ar.material.color.setHex(0xffea00); } return dir; }
function movTop(m){ const p=((Date.now()/1000/m.per+m.ph)%1+1)%1; return m.lo+(m.hi-m.lo)*clamp(Math.sin(p*Math.PI*2)*.8+.5,0,1); }
/* 옆으로 오가는 발판(v44): 공중에 뜬 판이 (x,z) 를 가운데로 ±(ax,az) 만큼 오감 — 시계로 계산해서 온라인도 같음. 끝에서 잠깐 멈춤(올라타기 쉽게).
   처음엔 지나가는 길 전체를 상자로 넣어서 소품이 그 밑에 안 생기게 하고, 첫 updateMov 에서 진짜 크기로 */
function addSlide(x,z,ax,az,y,w,d,per,ph,col){ const me=addBox(x,y,z,w,.4,d,col), b=W.boxes[W.boxes.length-1];
  b.x0=x-Math.abs(ax)-w/2; b.x1=x+Math.abs(ax)+w/2; b.z0=z-Math.abs(az)-d/2; b.z1=z+Math.abs(az)+d/2;
  const rim=new THREE.Mesh(UNIT,matB(0xffd600)); rim.scale.set(w+.08,.14,d+.08); rim.position.set(x,y+.2,z); worldG.add(rim);
  const ox=Math.abs(ax)>=Math.abs(az), ar=movArrow(0,1,ox?w:d,ox?d:w); ar.position.set(x,y,z); worldG.add(ar);
  W.sl.push({b,me,rim,x,z,ax,az,y,w,d,per,ph,cx:x,cz:z,ar,an:Math.atan2(-az,ax)}); }
function slSide(m){ const p=((Date.now()/1000/m.per+m.ph)%1+1)%1; return clamp(Math.sin(p*Math.PI*2)*1.3,-1,1); }
function updateMov(){ for(const m of W.mov){ const y=movTop(m); m.dy=y-m.b.y1; m.b.y1=y; m.me.position.y=y-m.hi/2; m.rim.position.y=y-.07; m.k.position.y=y-.24;
    const a=((Date.now()/1000/m.per+m.ph)%1+1)%1*Math.PI*2, dir=arrowFx(m.ar,Math.sin(a),Math.cos(a),.625); m.ar.scale.y=dir; m.ar.position.set(m.b.x0/2+m.b.x1/2,y+.45,m.b.z0/2+m.b.z1/2); }
  for(const m of W.sl){ const s=slSide(m), b=m.b; m.cx=m.x+m.ax*s; m.cz=m.z+m.az*s; b.x0=m.cx-m.w/2; b.x1=m.cx+m.w/2; b.z0=m.cz-m.d/2; b.z1=m.cz+m.d/2;
    m.me.position.x=m.rim.position.x=m.ar.position.x=m.cx; m.me.position.z=m.rim.position.z=m.ar.position.z=m.cz;
    const a=((Date.now()/1000/m.per+m.ph)%1+1)%1*Math.PI*2, dir=arrowFx(m.ar,Math.sin(a),Math.cos(a),1/1.3); m.ar.rotation.y=m.an+(dir<0?Math.PI:0); } }
/* 빛기둥(v20): 점프대 · 강화 아이템 위에 서는 은은한 빛 */
let PILG; const PILM = {};
function pillarGeo(){ return PILG||(PILG=new THREE.CylinderGeometry(.8,.8,3.3,16,1,true)); }
function pillarMat(c){ return PILM[c]||(PILM[c]=new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.14,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false})); }
function addPad(x,z,p){ const g=new THREE.Group(); g.position.set(x,0,z);
  const a=new THREE.Mesh(new THREE.CylinderGeometry(1,1.1,.1,20),matB(0x263238)); a.position.y=.05;
  const b=new THREE.Mesh(new THREE.CylinderGeometry(.75,.75,.06,20),matB(0xffea00)); b.position.y=.12;
  const r=new THREE.Mesh(new THREE.TorusGeometry(.8,.06,6,20),matB(0xffffff)); r.rotation.x=Math.PI/2; r.position.y=.3;
  g.add(a,b,r); if(G.set.gfx>0){ const pl=new THREE.Mesh(pillarGeo(),pillarMat(0xffea00)); pl.position.y=1.75; g.add(pl); } worldG.add(g); W.pads.push({x,z,p,ring:r}); }
function buildMap(key){ const m=MAPS[key]; W.key=key;
  while(worldG.children.length){ const c=worldG.children.pop(); if(c.userData.own===1){ c.geometry.dispose(); if(c.material.map) c.material.map.dispose(); c.material.dispose(); } else if(c.userData.own===3){ if(c.material.map) c.material.map.dispose(); c.material.dispose(); } else if(c.userData.own===2){ c.geometry.dispose(); c.children.forEach(k=>k.geometry&&k.geometry.dispose()); } else if(c.userData.own===4) c.geometry.dispose(); }
  W.boxes=[]; W.pads=[]; W.spin=[]; W.mov=[]; W.sl=[]; W.S=m.S; W.grav=m.grav;
  const top=new THREE.Color(m.dark?0x02030c:m.sky).multiplyScalar(m.dark?1:.6), hor=new THREE.Color(m.dark?0x3a1f7a:0xffffff).lerp(new THREE.Color(m.sky),m.dark?0:.4);
  scene.background=hor.clone(); scene.fog=new THREE.Fog(hor.getHex(),m.fog[1],m.fog[2]); hemi.intensity=.68*m.light; sun.intensity=.9*m.light;
  { const sg=new THREE.SphereGeometry(260,20,12), sc=[], cc=new THREE.Color(), pp=sg.attributes.position; for(let i=0;i<pp.count;i++){ const t=clamp(pp.getY(i)/260*1.5,0,1); cc.copy(hor).lerp(top,Math.pow(t,.7)); sc.push(cc.r,cc.g,cc.b); }
    sg.setAttribute("color",new THREE.Float32BufferAttribute(sc,3)); const dome=new THREE.Mesh(sg,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false})); dome.userData.own=1; dome.renderOrder=-1; worldG.add(dome); }
  const S=m.S, ft=makeFloorTex(m.floor[0],m.floor[1],S,m.dark);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(2*S+2,2*S+2),new THREE.MeshLambertMaterial({map:ft})); fl.rotation.x=-Math.PI/2; fl.userData.own=1; fl.receiveShadow=true; worldG.add(fl);
  m.build((x,y,z,w,h,d,c,mir)=>{ addBox(x,y,z,w,h,d,c); if(mir) addBox(-x,y,-z,w,h,d,c); }, (x,z,p,mir)=>{ addPad(x,z,p); if(mir) addPad(-x,-z,p); }, (x,z,w,d,lo,hi,per,ph,c,mir)=>{ addMov(x,z,w,d,lo,hi,per,ph,c); if(mir) addMov(-x,-z,w,d,lo,hi,per,ph+.5,c); }, (x,z,ax,az,y,w,d,per,ph,c,mir)=>{ addSlide(x,z,ax,az,y,w,d,per,ph,c); if(mir) addSlide(-x,-z,-ax,-az,y,w,d,per,ph,c); });
  buildProps(m);
  addBox(0,0,S+.5,2*S+2,7,1,m.wall); addBox(0,0,-S-.5,2*S+2,7,1,m.wall); addBox(S+.5,0,0,1,7,2*S,m.wall); addBox(-S-.5,0,0,1,7,2*S,m.wall);
  { const ac=matB(m.dark?0x00e5ff:0xffffff), ac2=matB(m.dark?0xff4081:0xffc107); [[0,S-.04,2*S,.06],[0,-S+.04,2*S,.06],[S-.04,0,.06,2*S],[-S+.04,0,.06,2*S]].forEach(p=>{ const a=new THREE.Mesh(UNIT,ac); a.scale.set(p[2],.22,p[3]); a.position.set(p[0],3.2,p[1]); const b=new THREE.Mesh(UNIT,ac2); b.scale.set(p[2],.5,p[3]); b.position.set(p[0],.25,p[1]); worldG.add(a,b); }); }
  buildGrid(); buildDeco(m); buildFar(m,hor); WOW.deco(m); batchWorld(); }
/* 맵 소품(v9): 벽 가까운 정해진 자리에만 세운다 — 친구와 대결에서도 모두 같은 곳. 부딪히고 뒤에 숨을 수 있다 */
let PG;
const PROPS = {
  lamp(p,hi,dk){ p(PG.cyl,0x37474f,.6,.22,.6,0,.11,0); p(PG.cyl,0x546e7a,.16,3.3,.16,0,1.75,0); hi&&p(UNIT,0x37474f,.5,.12,.5,0,3.42,0); p(PG.sph,dk?0x00e5ff:0xfff3b0,.52,.52,.52,0,3.68,0,1); return [.5,3.9]; },
  barrel(p,hi,dk){ const c=dk?[0x37474f,0x76ff03]:W.key==="desert"?[0x8d6e63,0x4e342e]:[0xef5350,0xffd54f];
    p(PG.cyl,c[0],.95,1.15,.95,0,.575,0); p(PG.cyl,c[1],1,.12,1,0,.3,0,dk); p(PG.cyl,c[1],1,.12,1,0,.86,0,dk); hi&&p(PG.cyl,dk?0x263238:0x263238,.6,.05,.6,0,1.17,0); return [.9,1.15]; },
  cone(p,hi){ p(UNIT,0xff7043,.8,.09,.8,0,.045,0); p(PG.cone,0xff7043,.6,1,.6,0,.58,0); hi&&p(PG.cyl,0xffffff,.37,.16,.37,0,.52,0,1); return [.62,1.05]; },
  cactus(p,hi){ const c=0x43a047, c2=0x2e7d32; p(PG.cyl,c,.58,2.3,.58,0,1.15,0); p(PG.sph,c,.58,.58,.58,0,2.3,0);
    p(UNIT,c2,.5,.26,.3,.36,1.2,0); p(PG.cyl,c,.32,.95,.32,.6,1.62,0); p(UNIT,c2,.46,.24,.28,-.34,.9,0); p(PG.cyl,c,.3,.7,.3,-.56,1.2,0);
    hi&&p(PG.sph,0xff80ab,.2,.2,.2,.1,2.62,0,1); return [.7,2.55]; },
  sign(p,hi){ p(UNIT,0x6d4c41,.14,1.7,.14,0,.85,0); p(UNIT,0xffd54f,1.15,.62,.1,0,1.85,0); p(UNIT,0x4e342e,.62,.13,.12,-.08,1.85,0,1);
    hi&&p(PG.cone,0x4e342e,.34,.3,.12,.34,1.85,0,1).rotation.set(0,0,-Math.PI/2); return [.5,2.16]; },
  dish(p,hi){ p(PG.cyl,0x455a64,.6,.2,.6,0,.1,0); p(PG.cyl,0x78909c,.13,2.5,.13,0,1.35,0); p(PG.cone,0xb0bec5,1,.42,1,0,2.78,0).rotation.x=Math.PI; p(PG.sph,0xff4081,.24,.24,.24,0,3.08,0,1); return [.45,3.2]; },
};
const PROP_SET = {toy:["lamp","barrel","cone"], desert:["cactus","barrel","sign"], space:["lamp","barrel","dish"]};
function buildProps(m){ const S=m.S, hi=G.set.gfx>0, set=PROP_SET[W.key]||PROP_SET.toy, e=S-.85, slots=[], nb=W.boxes.length;
  PG=PG||{cyl:new THREE.CylinderGeometry(.5,.5,1,10), cone:new THREE.ConeGeometry(.5,1,10), sph:new THREE.SphereGeometry(.5,10,8)};
  for(const s of [1,-1]){ for(const t of [-.75,-.42,.42,.75]) slots.push([t*S,s*e,Math.abs(t)>.5?0:1,s>0?Math.PI:0]); for(const t of [-.5,.5]) slots.push([s*e,t*S,2,s>0?-Math.PI/2:Math.PI/2]); }
  const sp=(m.t0||[]).concat(m.ffa||[]);
  for(const [x,z,ki,ry] of slots){
    let ok=true; for(let i=0;i<nb&&ok;i++){ const b=W.boxes[i]; if(x+1.1>b.x0&&x-1.1<b.x1&&z+1.1>b.z0&&z-1.1<b.z1&&b.y0<4) ok=false; }
    for(const q of W.pads) if(Math.hypot(q.x-x,q.z-z)<2.6) ok=false;
    for(const q of sp) if(Math.hypot(q[0]-x,q[1]-z)<2.6||Math.hypot(q[0]+x,q[1]+z)<2.6) ok=false;
    if(!ok) continue;
    const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=ry;
    const sz=PROPS[set[ki]]((geo,col,sx,sy,sz,px,py,pz,glow)=>{ const me=new THREE.Mesh(geo,glow?matB(col):mat(col,0,m.dark?.16:0)); me.scale.set(sx,sy,sz); me.position.set(px,py,pz); if(!glow) me.castShadow=me.receiveShadow=hi; g.add(me); return me; },hi,!!m.dark);
    worldG.add(g); W.boxes.push({x0:x-sz[0]/2,x1:x+sz[0]/2,y0:0,y1:sz[1],z0:z-sz[0]/2,z1:z+sz[0]/2}); } }
function buildDeco(m){ const S=m.S;
  if(m.dark){ const n=500, p=new Float32Array(n*3); for(let i=0;i<n;i++){ const a=Math.random()*6.283, e=Math.random()*1.3+.08, r=200; p[i*3]=Math.cos(a)*Math.cos(e)*r; p[i*3+1]=Math.sin(e)*r; p[i*3+2]=Math.sin(a)*Math.cos(e)*r; }
    const g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.BufferAttribute(p,3)); const st=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:1.6,fog:false})); st.userData.own=1; worldG.add(st);
    const pl=new THREE.Mesh(new THREE.SphereGeometry(30,24,16),new THREE.MeshLambertMaterial({color:0x5c6bc0,emissive:0x1a237e,fog:false})); pl.position.set(-90,60,-150); pl.userData.own=1; worldG.add(pl);
  } else { const cols=key=>key==="desert"?[0xe0b070,0xc99555]:[0xff8a65,0x4fc3f7,0xffd54f,0x81c784,0xba68c8]; const cs=cols(W.key);
    for(let i=0;i<22;i++){ const a=i/22*6.283+Math.random()*.2, r=S+16+Math.random()*40, h=W.key==="desert"?rnd(4,12):rnd(6,26);
      const me=new THREE.Mesh(W.key==="desert"?new THREE.ConeGeometry(rnd(10,20),h,5):UNIT,mat(pick(cs),W.key!=="desert",0));
      if(W.key==="desert"){ me.userData.own=2; me.position.set(Math.cos(a)*r,h/2-1,Math.sin(a)*r); } else { const s=rnd(4,9); me.scale.set(s,h,s); me.position.set(Math.cos(a)*r,h/2,Math.sin(a)*r); }
      worldG.add(me); }
    { const c=document.createElement("canvas"); c.width=c.height=128; const x=c.getContext("2d"), g=x.createRadialGradient(64,64,4,64,64,64); g.addColorStop(0,"rgba(255,255,240,1)"); g.addColorStop(.25,"rgba(255,240,180,.7)"); g.addColorStop(1,"rgba(255,220,120,0)"); x.fillStyle=g; x.fillRect(0,0,128,128);
      const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),blending:THREE.AdditiveBlending,fog:false,depthWrite:false})); sp.position.copy(sun.position).normalize().multiplyScalar(230); sp.scale.set(110,110,1); sp.userData.own=3; worldG.add(sp); }
    for(let i=0;i<7;i++){ const cl=new THREE.Mesh(UNIT,matB(0xffffff)); cl.scale.set(rnd(10,20),2.5,rnd(6,10)); cl.position.set(rnd(-90,90),rnd(32,48),rnd(-90,90)); worldG.add(cl); W.spin.push(cl); } } }

/* 먼 배경(v35): 맵 둘레에 그림 띠 2~3겹(산·빌딩·구름 실루엣) — 띠마다 그리기 1번, 멀수록 하늘색에 섞임 */
const FAR_L = [[225,110,.62],[195,80,.38],[165,60,.16]];
function buildFar(m,hor){ const hi=G.set.gfx>0, cw=hi?2048:1024, ch=hi?256:128, sk=W.key;
  for(let li=0;li<(hi?3:2);li++){ const [r,H,k0]=FAR_L[li], k=k0*(sk==="desert"?.55:1), c=document.createElement("canvas"); c.width=cw; c.height=ch; const x=c.getContext("2d"), R=srnd(li*977+sk.charCodeAt(0)*131+sk.length*17), dy=hi?3:2;
    const Y=y=>ch-(y+10)/H*ch, cl=new THREE.Color(), col=(h,kk)=>"#"+cl.setHex(h).lerp(hor,clamp(kk==null?k:kk,0,1)).getHexString();
    const D=(pf,h,lit)=>{ const g=x.createLinearGradient(0,0,0,ch); g.addColorStop(0,col(h)); g.addColorStop(1,col(h,k+.3));
      for(const [f,d] of [[col(lit==null?0xffffff:lit,k+.35),0],[g,dy]]){ x.fillStyle=f; x.beginPath(); for(const ox of [-cw,0,cw]) pf(ox,d); x.fill(); } };
    const ridge=(base,amp,h,lit,jag)=>{ const fs=[1,2,3,5,8,13].map(f=>[f,R()*6.283,(R()+.4)/f]); const ys=[]; for(let i=0;i<=cw;i+=4){ let v=0; for(const [f,p,a] of fs) v+=Math.sin(i/cw*6.283*f+p)*a; if(jag) v+=(R()-.5)*jag; ys.push(v); }
      D((ox,d)=>{ if(ox) return; x.moveTo(0,ch); ys.forEach((v,i)=>x.lineTo(i*4,Y(base+v*amp)+d)); x.lineTo(cw,ch); x.closePath(); },h,lit); };
    const blocks=(n,w0,w1,h0,h1,cs,o)=>{ o=o||{}; for(let i=0;i<n;i++){ const bx=R()*cw, w=(w0+R()*(w1-w0))*cw/1024, top=h0+R()*(h1-h0), roof=o.roof&&R()<.5, ant=o.ant&&R()<.4, cc=cs[i%cs.length];
      D((ox,d)=>{ const X=bx+ox; x.moveTo(X,ch); x.lineTo(X,Y(top)+d); if(roof) x.lineTo(X+w/2,Y(top)-w*.45+d); x.lineTo(X+w,Y(top)+d); x.lineTo(X+w,ch); x.closePath();
        if(ant){ x.moveTo(X+w*.45,Y(top)+d); x.lineTo(X+w*.45,Y(top)-ch*.12+d); x.lineTo(X+w*.55,Y(top)-ch*.12+d); x.lineTo(X+w*.55,Y(top)+d); x.closePath(); } },cc,o.lit);
      if(o.win){ const s=Math.max(2,w/7|0); for(let wy=Y(top)+s*1.5; wy<ch-s; wy+=s*1.8) for(let wx=bx+s*.8; wx<bx+w-s*1.2; wx+=s*1.6){ if(R()>o.win) continue; x.fillStyle=col(pick(o.wc),k*.5); for(const ox of [-cw,0,cw]) x.fillRect(wx+ox,wy,s*.8,s); } }
      if(ant&&o.blink){ x.fillStyle=o.blink; for(const ox of [-cw,0,cw]){ x.beginPath(); x.arc(bx+w/2+ox,Y(top)-ch*.12,dy+1,0,6.283); x.fill(); } } } };
    const puffs=(n,y0,y1,s0,s1,h,lit,trunk)=>{ for(let i=0;i<n;i++){ const bx=R()*cw, y=y0+R()*(y1-y0), s=(s0+R()*(s1-s0))*ch, bs=[[0,0,1],[-.8,.35,.7],[.8,.3,.75],[-.4,-.25,.6],[.45,-.2,.65]].slice(0,3+(R()*3|0));
      if(trunk){ x.fillStyle=col(trunk); for(const ox of [-cw,0,cw]) x.fillRect(bx+ox-s*.12,Y(y),s*.24,ch); }
      D((ox,d)=>{ for(const [a,b,q] of bs){ const cx=bx+ox+a*s, cy=Y(y)-b*s+d; x.moveTo(cx+s*q,cy); x.arc(cx,cy,s*q,0,6.283); } if(!trunk){ x.moveTo(bx+ox-s*1.4,Y(y)+d); x.lineTo(bx+ox+s*1.4,Y(y)+d); x.lineTo(bx+ox+s*1.4,ch); x.lineTo(bx+ox-s*1.4,ch); x.closePath(); } },h,lit); } };
    const mesa=(n,h)=>{ for(let i=0;i<n;i++){ const bx=R()*cw, w=(60+R()*140)*cw/1024, top=48+R()*22, sl=w*(.15+R()*.15);
      D((ox,d)=>{ const X=bx+ox; x.moveTo(X-sl,ch); x.lineTo(X,Y(top)+d); x.lineTo(X+w,Y(top)+d); x.lineTo(X+w+sl,ch); x.closePath(); },h,0xffe0b2); } };
    const lay={
      toy:[()=>ridge(52,9,0x66bb6a), ()=>blocks(34,22,46,30,60,[0xff8a65,0x4fc3f7,0xffd54f,0x81c784,0xba68c8],{roof:1,win:.7,wc:[0xffffff,0xfff59d]}), ()=>puffs(26,30,40,.05,.09,0x43a047,0xc5e1a5,0x6d4c41)],
      desert:[()=>mesa(9,0x9c4f2e), ()=>ridge(38,7,0xc27a3e,0xffe0b2), ()=>{ ridge(28,4,0xb5793f,0xffe0b2); blocks(10,5,8,30,40,[0x558b2f],{lit:0xaed581}); }],
      space:[()=>ridge(50,12,0x3949ab,0x9fa8da,1.2), ()=>blocks(22,10,26,36,62,[0x283593,0x303f9f],{ant:1,blink:"#ff4081",win:.35,wc:[0x00e5ff,0xff4081,0xffeb3b],lit:0x7986cb}), ()=>ridge(32,6,0x1a237e,0x5c6bc0,1.5)],
      cloud:[()=>puffs(22,50,62,.12,.2,0xffffff,0xffffff), ()=>puffs(20,40,50,.1,.16,0xf3e5f5,0xffffff), ()=>puffs(18,32,40,.08,.13,0xe1bee7,0xffffff)],
      neon:[()=>blocks(46,18,38,44,82,[0x1a1040,0x24145a],{ant:1,blink:"#ff1744",win:.4,wc:[0x00e5ff,0xff4081,0xffd740],lit:0x7c4dff}), ()=>blocks(38,22,44,38,64,[0x1d1248,0x2a1660],{win:.45,wc:[0x00e5ff,0xff4081,0xffd740],lit:0xb388ff}), ()=>blocks(30,26,52,30,48,[0x140c34],{roof:1,win:.5,wc:[0x18ffff,0xff80ab],lit:0xea80fc})],
    }[sk]||null; if(!lay) return; lay[li]();
    const t=new THREE.CanvasTexture(c); t.wrapS=THREE.RepeatWrapping;
    const me=new THREE.Mesh(new THREE.CylinderGeometry(r,r,H,hi?64:40,1,true),new THREE.MeshBasicMaterial({map:t,transparent:true,side:THREE.BackSide,fog:false,depthWrite:false}));
    me.position.y=H/2-10; me.rotation.y=li*1.7; me.renderOrder=-4+li; me.userData.own=1; worldG.add(me); } }

/* 길찾기 격자 (1칸 = 1걸음) */
function buildGrid(){ const S=W.S,n=2*S; W.gn=n; const g=W.grid=new Uint8Array(n*n);
  for(const b of W.boxes){ if(b.y0>1.5||b.y1<.57) continue; const x0=Math.max(0,Math.floor(b.x0-.42+S)),x1=Math.min(n-1,Math.floor(b.x1+.42+S)),z0=Math.max(0,Math.floor(b.z0-.42+S)),z1=Math.min(n-1,Math.floor(b.z1+.42+S));
    for(let z=z0;z<=z1;z++) for(let x=x0;x<=x1;x++) g[z*n+x]=1; }
  W.q=new Int32Array(n*n); }
function freeCell(x,z){ const n=W.gn,S=W.S,g=W.grid; const cx=clamp(Math.floor(x+S),0,n-1), cz=clamp(Math.floor(z+S),0,n-1); if(!g[cz*n+cx]) return cz*n+cx;
  for(let r=1;r<9;r++) for(let dz=-r;dz<=r;dz++) for(let dx=-r;dx<=r;dx++){ if(Math.max(Math.abs(dx),Math.abs(dz))!==r) continue; const X=cx+dx,Z=cz+dz; if(X<0||Z<0||X>=n||Z>=n) continue; if(!g[Z*n+X]) return Z*n+X; }
  return cz*n+cx; }
function cellPos(c,out){ const n=W.gn; out.x=(c%n)+.5-W.S; out.z=Math.floor(c/n)+.5-W.S; return out; }
function flowField(gx,gz,out){ const n=W.gn,g=W.grid,q=W.q; if(!out||out.length!==n*n) out=new Int16Array(n*n); out.fill(-1);
  let h=0,t=0; const s=freeCell(gx,gz); out[s]=0; q[t++]=s;
  while(h<t){ const c=q[h++], cx=c%n, cz=(c-cx)/n, d=out[c]+1;
    for(let dz=-1;dz<=1;dz++) for(let dx=-1;dx<=1;dx++){ if(!dx&&!dz) continue; const X=cx+dx,Z=cz+dz; if(X<0||Z<0||X>=n||Z>=n) continue; const k=Z*n+X; if(g[k]||out[k]>=0) continue;
      if(dx&&dz&&(g[cz*n+X]||g[Z*n+cx])) continue; out[k]=d; q[t++]=k; } }
  return out; }
function flowDir(f,x,z,v){ const n=W.gn,S=W.S,g=W.grid; const c=freeCell(x,z), cx=c%n, cz=(c-cx)/n; let best=f[c], bx=0, bz=0; if(best<0) return false;
  for(let dz=-1;dz<=1;dz++) for(let dx=-1;dx<=1;dx++){ if(!dx&&!dz) continue; const X=cx+dx,Z=cz+dz; if(X<0||Z<0||X>=n||Z>=n) continue; const d=f[Z*n+X]; if(d<0||d>=best) continue;
    if(dx&&dz&&(g[cz*n+X]||g[Z*n+cx])) continue; best=d; bx=dx; bz=dz; }
  if(!bx&&!bz) return false; v.x=(cx+bx+.5-S)-x; v.z=(cz+bz+.5-S)-z; const l=Math.hypot(v.x,v.z)||1; v.x/=l; v.z/=l; return true; }
function safeSpot(x,z,out){ return cellPos(freeCell(x,z),out||{}); }

/* ---------- 충돌 ---------- */
const STEP = .56;
function hitsBox(a,b){ return a.pos.x+a.r>b.x0&&a.pos.x-a.r<b.x1&&a.pos.z+a.r>b.z0&&a.pos.z-a.r<b.z1&&a.pos.y<b.y1-.001&&a.pos.y+a.h>b.y0+.001; }
function moveAxis(a,ax,d){ if(!d) return; a.pos[ax]+=d; const B=W.boxes;
  for(let i=0;i<B.length;i++){ const b=B[i]; if(!hitsBox(a,b)) continue;
    if(b.y1-a.pos.y<=STEP && a.vel.y<=.5){ const oy=a.pos.y; a.pos.y=b.y1; let blocked=false; for(let j=0;j<B.length;j++) if(j!==i&&hitsBox(a,B[j])){ blocked=true; break; } if(!blocked) continue; a.pos.y=oy; }
    if(ax==="x") a.pos.x=d>0?b.x0-a.r-.001:b.x1+a.r+.001; else a.pos.z=d>0?b.z0-a.r-.001:b.z1+a.r+.001; a.wall=true; } }
function moveActor(a,dt){ a.wall=false;
  const sl=a.sl; if(sl&&W.sl.indexOf(sl)>=0&&a.vel.y<=.5&&Math.abs(a.pos.y-sl.b.y1)<.06){ a.pos.x=sl.cx+a.slx; a.pos.z=sl.cz+a.slz; }   /* 발판 위면 같이 감 */
  for(const m of W.sl){ const b=m.b; if(m===sl||!hitsBox(a,b)) continue;   /* 발판에 부딪히면 위로 올리거나 옆으로 밀어 줌 */
    if(a.pos.y>b.y1-.6){ a.pos.y=b.y1; if(a.vel.y<0) a.vel.y=0; } else if(m.ax) a.pos.x=a.pos.x>m.cx?b.x1+a.r+.01:b.x0-a.r-.01; else a.pos.z=a.pos.z>m.cz?b.z1+a.r+.01:b.z0-a.r-.01; }
  for(const m of W.mov){ const b=m.b; if(a.pos.x+a.r<=b.x0||a.pos.x-a.r>=b.x1||a.pos.z+a.r<=b.z0||a.pos.z-a.r>=b.z1) continue; /* 기둥 위면 같이 오르내림(속에 들어가 있으면 위로 올려 줌) */
    if(a.pos.y<b.y1||(a.vel.y<=.5&&a.pos.y<b.y1+.2)){ a.pos.y=b.y1; if(a.vel.y<0) a.vel.y=0; } }
  a.vel.y-=W.grav*dt; if(a.vel.y<-45) a.vel.y=-45;
  moveAxis(a,"x",a.vel.x*dt); moveAxis(a,"z",a.vel.z*dt);
  const oy=a.pos.y; let ny=oy+a.vel.y*dt; a.ground=false; if(ny<=0){ ny=0; if(a.vel.y<0) a.vel.y=0; a.ground=true; }
  const B=W.boxes; for(let i=0;i<B.length;i++){ const b=B[i]; if(a.pos.x+a.r<=b.x0||a.pos.x-a.r>=b.x1||a.pos.z+a.r<=b.z0||a.pos.z-a.r>=b.z1) continue;
    if(a.vel.y<=0 && oy>=b.y1-.002 && ny<b.y1){ ny=b.y1; a.vel.y=0; a.ground=true; }
    else if(a.vel.y>0 && oy+a.h<=b.y0+.002 && ny+a.h>b.y0){ ny=b.y0-a.h; a.vel.y=0; } }
  a.pos.y=ny; const L=W.S-a.r; a.pos.x=clamp(a.pos.x,-L,L); a.pos.z=clamp(a.pos.z,-L,L);
  a.sl=null; if(a.ground) for(const m of W.sl){ const b=m.b; if(a.pos.x+a.r>b.x0&&a.pos.x-a.r<b.x1&&a.pos.z+a.r>b.z0&&a.pos.z-a.r<b.z1&&Math.abs(ny-b.y1)<.01){ a.sl=m; a.slx=a.pos.x-m.cx; a.slz=a.pos.z-m.cz; break; } } }

/* ---------- 광선 ---------- */
function rayBox(o,d,b){ let t0=0,t1=1e9,a,c;
  if(Math.abs(d.x)<1e-8){ if(o.x<b.x0||o.x>b.x1) return -1; } else { a=(b.x0-o.x)/d.x; c=(b.x1-o.x)/d.x; if(a>c){ const t=a;a=c;c=t; } if(a>t0)t0=a; if(c<t1)t1=c; if(t0>t1) return -1; }
  if(Math.abs(d.y)<1e-8){ if(o.y<b.y0||o.y>b.y1) return -1; } else { a=(b.y0-o.y)/d.y; c=(b.y1-o.y)/d.y; if(a>c){ const t=a;a=c;c=t; } if(a>t0)t0=a; if(c<t1)t1=c; if(t0>t1) return -1; }
  if(Math.abs(d.z)<1e-8){ if(o.z<b.z0||o.z>b.z1) return -1; } else { a=(b.z0-o.z)/d.z; c=(b.z1-o.z)/d.z; if(a>c){ const t=a;a=c;c=t; } if(a>t0)t0=a; if(c<t1)t1=c; if(t0>t1) return -1; }
  return t0; }
function rayWorld(o,d,max){ let t=max; if(d.y<-1e-6){ const tg=-o.y/d.y; if(tg<t) t=tg; }
  const B=W.boxes; for(let i=0;i<B.length;i++){ const tt=rayBox(o,d,B[i]); if(tt>=0&&tt<t) t=tt; } return t; }
const _hb = {x0:0,x1:0,y0:0,y1:0,z0:0,z1:0};
/* 캐릭터 맞았는지: 머리(공) + 몸(상자). mag 는 조준 보정(터치일 때 조금 크게) */
function rayActor(o,d,a,mag){ const s=a.scale||1, w=.4*s*mag, hc=a.hsc||1; let best=-1, head=false;
  _hb.x0=a.pos.x-w; _hb.x1=a.pos.x+w; _hb.z0=a.pos.z-w; _hb.z1=a.pos.z+w; _hb.y0=a.pos.y; _hb.y1=a.pos.y+1.36*s*hc;
  const tb=rayBox(o,d,_hb); if(tb>=0) best=tb;
  const hx=a.pos.x-o.x, hy=a.pos.y+(a.hr>1?1.75:1.6)*s*hc-o.y, hz=a.pos.z-o.z, r=.3*s*mag*(a.hr||1), tc=hx*d.x+hy*d.y+hz*d.z;
  if(tc>0){ const d2=hx*hx+hy*hy+hz*hz-tc*tc; if(d2<r*r){ const th=tc-Math.sqrt(r*r-d2); if(best<0||th<best+.25){ best=Math.max(0,th); head=true; } } }
  return best<0?null:{t:best,head}; }

/* ---------- 이펙트 ---------- */
const FX = {tr:[],lz:[],lf:[],pt:[],fl:[],ex:[],mk:[],rg:[],mi:0,shake:0};
const HS = {t:0}; function hitStop(s){ HS.t=Math.max(HS.t,s); }   /* 순간 멈춤(손맛) */
const _v1 = V3(), _v2 = V3(), _v3 = V3();
function tracer(from,to,col,w,life){ WOW.recShot(0,from,to,col,w,life); let t=FX.tr.find(x=>x.t<=0);
  if(!t){ if(FX.tr.length>48) return; const m=new THREE.Mesh(UNIT,new THREE.MeshBasicMaterial({color:col,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false})); fxG.add(m); t={m,t:0,life:.1}; FX.tr.push(t); }
  const len=from.distanceTo(to); t.m.material.color.setHex(col); t.m.position.copy(from).add(to).multiplyScalar(.5); t.m.lookAt(to); t.m.scale.set(w||.04,w||.04,len); t.m.visible=true; t.life=t.t=life||.1; }
/* 무지개 레이저 빛줄기: 하얀 심 + 색 빛 + 바깥 은은한 빛(3겹, 더하기 빛) · 맞은 곳 번쩍 */
const LCYL = new THREE.CylinderGeometry(1,1,1,10,1,true); LCYL.rotateX(Math.PI/2);
const LFLR = new THREE.OctahedronGeometry(1,0);
function laserMat(){ return new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}); }
function laserBeam(from,to,hue,w,life){ WOW.recShot(1,from,to,hue,w,life); let b=FX.lz.find(x=>x.t<=0);
  if(!b){ if(FX.lz.length>40) return; b={t:0,life:.2,w:.05,ms:[]}; for(let i=0;i<3;i++){ const m=new THREE.Mesh(LCYL,laserMat()); fxG.add(m); b.ms.push(m); } FX.lz.push(b); }
  const len=from.distanceTo(to); _v2.copy(from).add(to).multiplyScalar(.5);
  b.ms.forEach((m,i)=>{ m.position.copy(_v2); m.lookAt(to); m.scale.z=len; m.visible=i<2||G.set.gfx>0; });
  b.ms[0].material.color.setHSL(hue,.35,.92); b.ms[1].material.color.setHSL(hue,1,.55); b.ms[2].material.color.setHSL((hue+.08)%1,1,.5);
  b.w=w||.05; b.life=b.t=life||.2; }
function laserFlare(pos,hue,big){ let f=FX.lf.find(x=>x.t<=0);
  if(!f){ if(FX.lf.length>24) return; const m=new THREE.Mesh(LFLR,laserMat()); fxG.add(m); f={m,t:0,s:.3}; FX.lf.push(f); }
  f.m.material.color.setHSL(hue,1,.7); f.m.position.copy(pos); f.m.rotation.set(rnd(0,3),rnd(0,3),rnd(0,3)); f.s=big?.55:.32; f.t=.18; f.m.visible=true;
  if(G.set.gfx>0){ _c1.setHSL(hue,1,.65); burst(pos,_c1.getHex(),big?6:4,6,.06,.3,4); burst(pos,0xffffff,2,4,.05,.2,2); } }
const _c1 = new THREE.Color();
/* v48: 입자 150개를 상자 하나씩 그리던 것을 묶음 2개(불투명·연기)로 — 그리기 150번 → 2번 */
const PTN = 150, _pdm = new THREE.Object3D(); let PTI = null;
function ptInit(){ const mk=m=>{ const im=new THREE.InstancedMesh(UNIT,m,PTN); im.frustumCulled=false; im.count=0; for(let i=0;i<PTN;i++) im.setColorAt(i,_c1.setHex(0xffffff)); fxG.add(im); return im; };
  PTI=[mk(new THREE.MeshBasicMaterial({color:0xffffff})),mk(new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.5,depthWrite:false}))]; }
function burst(pos,col,n,spd,size,life,grav,dir,gr){ for(let i=0;i<n;i++){ let p=null; for(let j=0;j<FX.pt.length;j++) if(FX.pt[j].t<=0){ p=FX.pt[j]; break; }
    if(!p){ if(FX.pt.length>=PTN) return; p={p:V3(),v:V3(),t:0,life:1,g:0,s:.1,rx:0,ry:0,c:0}; FX.pt.push(p); }
    p.c=col; p.p.copy(pos); p.v.set(rnd(-1,1),rnd(-.3,1.2),rnd(-1,1)).normalize().multiplyScalar(spd*rnd(.4,1)); if(dir) p.v.addScaledVector(dir,spd*.9); p.gr=gr||0; p.s=size||.1; p.g=grav==null?12:grav; p.life=p.t=(life||.5)*rnd(.6,1); p.rx=rnd(0,3); p.ry=rnd(0,3); } }
let BOOMG = null;
function boomFx(pos,r,col){ const m=new THREE.Mesh(BOOMG||(BOOMG=new THREE.SphereGeometry(1,12,8)),new THREE.MeshBasicMaterial({color:col||0xffa726,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false})); m.position.copy(pos); fxG.add(m); FX.ex.push({m,t:.35,r,keep:1});
  burst(pos,0xffca28,14,9,.22,.6,10);
  if(G.set.gfx>0){ burst(pos,0xfff3c0,6,13,.1,.35,6); burst(pos,0x8a8a8a,6,4.5,.5,1.1,-1.6,null,1); burst(pos,0x555555,4,3,.4,1.3,-1.1,null,1);
    const g=new THREE.Mesh(RINGG,new THREE.MeshBasicMaterial({color:0xffe0b2,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide})); g.rotation.x=-Math.PI/2; g.position.set(pos.x,Math.max(.06,pos.y-.3),pos.z); fxG.add(g); FX.ex.push({m:g,t:.35,r:r*1.5,keep:1}); }
  else burst(pos,0x616161,8,5,.3,.8,3); }
/* 총알 자국: 맞은 면에 붙는 납작한 자국. 처음엔 총 색으로 달아올랐다가 식고, 몇 초 뒤 사라짐 (20개를 돌려 씀) */
const RINGG = new THREE.RingGeometry(.72,1,20), _nr = V3(), _np = V3(), _hot = new THREE.Color(), _cold = new THREE.Color(0x1c1c1c);
function hitNormal(pt,d,out){ out.set(0,0,0); if(pt.y<.04&&d.y<0){ out.y=1; return out; }
  _np.copy(pt).addScaledVector(d,-.06); let best=.2, ax="";
  for(const k of ["x","z","y"]){ if(Math.abs(d[k])<.05) continue; _nr.set(0,0,0); _nr[k]=d[k]>0?1:-1; const t=rayWorld(_np,_nr,.2); if(t<best){ best=t; ax=k; } }
  if(!ax) return null; out[ax]=d[ax]>0?-1:1; return out; }
function bulletMark(pt,n,col,size){ if(!(G.set.gfx>0)) return; let k=FX.mk[FX.mi];
  if(!k){ const m=new THREE.Mesh(UNIT,new THREE.MeshBasicMaterial({color:0x1c1c1c,transparent:true,depthWrite:false})); fxG.add(m); k=FX.mk[FX.mi]={m,t:0,c:0}; }
  FX.mi=(FX.mi+1)%20; const s=size||.15, e=.014; k.m.scale.set(n.x?e:s,n.y?e:s,n.z?e:s); k.m.position.copy(pt).addScaledVector(n,.012); k.m.rotation.set(n.x?rnd(0,3):0,n.y?rnd(0,3):0,n.z?rnd(0,3):0); k.c=col; k.t=5; k.m.visible=true; }
/* 벽·바닥에 맞았을 때: 튀는 불꽃 + 먼지 + 자국 */
function wallHit(pt,d,col,big){ const n=hitNormal(pt,d,_v1);
  if(!n||!(G.set.gfx>0)){ burst(pt,col,2,2.5,.07,.25); return; }
  burst(pt,0xfff3c0,big?4:2,4.5,.055,.28,10,n); burst(pt,col,1,2.5,.07,.25,12,n); burst(pt,0x9e9e9e,1,.9,big?.3:.2,.45,-1,n,1); bulletMark(pt,n,col,big?.26:.15); }
/* v45 발밑 빛 고리: 착지(0)·점프대(1)·벽 차기(2) 때 퍼지는 고리 1개(8개를 돌려 씀) + 먼지·반짝이(선명하게만) */
const RG_C = [0xeceff1,0xffea00,0x80d8ff];
function stepFx(x,y,z,kind,nx,nz,pw){ const hi=G.set.gfx>0; let r=FX.rg.find(o=>o.t<=0);
  if(!r){ if(FX.rg.length>=8) r=FX.rg[0]; else { const m=new THREE.Mesh(RINGG,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide})); fxG.add(m); r={m,t:0,life:1,s:1}; FX.rg.push(r); } }
  pw=clamp(pw||1,.6,1.6); r.m.material.color.setHex(RG_C[kind]||RG_C[0]); r.m.position.set(x,y,z);
  if(kind===2) r.m.rotation.set(0,Math.atan2(nx,nz),0); else r.m.rotation.set(-Math.PI/2,0,0);
  r.life=r.t=kind===1?.5:.38; r.s=(kind===1?1.6:kind===2?.95:1.15)*pw; r.m.scale.setScalar(.25*r.s); r.m.visible=true;
  if(!hi) return; _v2.set(x,y+.08,z);
  if(kind===1){ burst(_v2,0xfff59d,6,5.5,.07,.45,5); burst(_v2,0xffffff,2,3,.06,.3,3); }
  else if(kind===0){ const dc=W.key==="desert"?0xe0c48a:W.key==="space"?0x9fa8da:0xcfd8dc; for(let i=0;i<5;i++){ const an=i/5*6.283+rnd(0,.9); _v3.set(Math.cos(an),.15,Math.sin(an)); burst(_v2,dc,1,.6,.26*pw,.5,-.3,_v3.multiplyScalar(2.4*pw),1); } } }
function floatText(pos,txt,col,size,life,cls){ let f=FX.fl.find(x=>x.t<=0);
  if(!f){ if(FX.fl.length>22) f=FX.fl[0]; else { const el=document.createElement("span"); $("floats").appendChild(el); f={el,p:V3(),t:0,life:1}; FX.fl.push(f); } }
  f.el.textContent=txt; f.el.style.color=col||"#fff"; f.el.style.fontSize=(size||18)+"px"; f.p.copy(pos); f.p.x+=rnd(-.25,.25); f.life=f.t=life||.8; f.ox=0; f.vx=cls?rnd(-46,46):0;
  if(f.cls!==(cls||"")||cls){ f.el.className=""; if(cls){ void f.el.offsetWidth; f.el.className=cls; } f.cls=cls||""; }   /* 피해 숫자: 톡 튀어나오는 움직임을 다시 시작 */
  f.el.style.display="block"; }
function toScreen(v,out){ _v3.copy(v).project(camera); out.ok=_v3.z<1&&_v3.z>-1; out.x=(_v3.x*.5+.5)*VW; out.y=(-_v3.y*.5+.5)*VH; return out; }
const _sc = {x:0,y:0,ok:false};
function updateFX(dt,time){
  for(const t of FX.tr){ if(t.t<=0) continue; t.t-=dt; if(t.t<=0){ t.m.visible=false; continue; } t.m.material.opacity=t.t/t.life; }
  for(const b of FX.lz){ if(b.t<=0) continue; b.t-=dt; if(b.t<=0){ b.ms.forEach(m=>m.visible=false); continue; } const q=b.t/b.life, fl=.85+Math.random()*.3;
    b.ms[0].scale.x=b.ms[0].scale.y=b.w*.38*(.4+.6*q); b.ms[1].scale.x=b.ms[1].scale.y=b.w*fl*(.5+.5*q); b.ms[2].scale.x=b.ms[2].scale.y=b.w*2.6*(1.3-.3*q);
    b.ms[0].material.opacity=Math.min(1,q*1.6); b.ms[1].material.opacity=.85*q; b.ms[2].material.opacity=.22*q*q; }
  for(const f of FX.lf){ if(f.t<=0) continue; f.t-=dt; if(f.t<=0){ f.m.visible=false; continue; } const q=f.t/.18; f.m.scale.setScalar(f.s*(1.4-q)); f.m.rotation.y+=dt*12; f.m.material.opacity=q; }
  { if(!PTI) ptInit(); let n0=0, n1=0; const A=PTI[0], B=PTI[1];
    for(const p of FX.pt){ if(p.t<=0) continue; p.t-=dt; if(p.t<=0) continue; p.v.y-=p.g*dt; p.p.addScaledVector(p.v,dt); if(p.p.y<.03){ p.p.y=.03; p.v.y*=-.35; p.v.x*=.6; p.v.z*=.6; } const q=p.t/p.life; let s;
      if(p.gr){ p.v.multiplyScalar(1-dt*2.2); s=p.s*Math.min(1,.35+(1-q)*1.6)*Math.min(1,q/.3); } else s=p.s*q;
      _pdm.position.copy(p.p); _pdm.rotation.set(p.rx,p.ry,0); _pdm.scale.set(s,s,s); _pdm.updateMatrix(); const im=p.gr?B:A, k=p.gr?n1++:n0++; im.setMatrixAt(k,_pdm.matrix); im.setColorAt(k,_c1.setHex(p.c)); }
    for(const im of PTI){ const n=im===A?n0:n1; if(n||im.count){ im.instanceMatrix.needsUpdate=true; im.instanceColor.needsUpdate=true; } im.count=n; im.visible=n>0; } }
  for(let i=FX.ex.length-1;i>=0;i--){ const e=FX.ex[i]; e.t-=dt; if(e.t<=0){ fxG.remove(e.m); if(!e.keep) e.m.geometry.dispose(); e.m.material.dispose(); FX.ex.splice(i,1); continue; } const k=1-e.t/.35; e.m.scale.setScalar(e.r*(.3+k*.8)); e.m.material.opacity=1-k; }
  for(const k of FX.mk){ if(k.t<=0) continue; k.t-=dt; if(k.t<=0){ k.m.visible=false; continue; } const h=clamp((k.t-4.5)/.5,0,1); k.m.material.color.copy(_cold).lerp(_hot.setHex(k.c),h); k.m.material.opacity=Math.min(.85,k.t/1.2); }
  for(const r of FX.rg){ if(r.t<=0) continue; r.t-=dt; if(r.t<=0){ r.m.visible=false; continue; } const k=1-r.t/r.life, e=1-(1-k)*(1-k); r.m.scale.setScalar(r.s*(.25+.85*e)); r.m.material.opacity=(1-k)*(G.set.gfx>0?.85:.55); }
  for(const f of FX.fl){ if(f.t<=0) continue; f.t-=dt; if(f.t<=0){ f.el.style.display="none"; continue; } f.p.y+=dt*1.1; toScreen(f.p,_sc); if(!_sc.ok){ f.el.style.opacity=0; continue; } f.el.style.opacity=Math.min(1,f.t/f.life*2); if(f.vx){ f.ox+=f.vx*dt; f.vx*=1-dt*3; } f.el.style.left=(_sc.x+(f.ox||0))+"px"; f.el.style.top=_sc.y+"px"; }
  updateMov();
  for(const p of W.pads){ p.ring.position.y=.25+((time*1.4)%1)*1.1; p.ring.scale.setScalar(1-((time*1.4)%1)*.5); }
  for(const c of W.spin){ c.position.x+=dt*1.2; if(c.position.x>110) c.position.x=-110; }
  if(ML.intensity>0) ML.intensity=Math.max(0,ML.intensity-dt*16);
  if(FX.shake>0) FX.shake=Math.max(0,FX.shake-dt*2.5); }
function clearFX(){ for(const t of FX.tr){ t.t=0; t.m.visible=false; } for(const b of FX.lz){ b.t=0; b.ms.forEach(m=>m.visible=false); } for(const f of FX.lf){ f.t=0; f.m.visible=false; } for(const p of FX.pt) p.t=0; if(PTI) for(const im of PTI){ im.count=0; im.visible=false; } for(const f of FX.fl){ f.t=0; f.el.style.display="none"; } for(const e of FX.ex){ fxG.remove(e.m); e.m.material.dispose(); } FX.ex.length=0; for(const k of FX.mk){ k.t=0; k.m.visible=false; } FX.shake=0; for(const r of FX.rg){ r.t=0; r.m.visible=false; } WOW.clear(); }

let toastT=null;
function toast(msg,sec){ const t=$("toast"); t.textContent=msg; t.classList.add("s"); clearTimeout(toastT); toastT=setTimeout(()=>t.classList.remove("s"),(sec||2.2)*1000); }
