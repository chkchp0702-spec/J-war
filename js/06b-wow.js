"use strict";
/* ===== J war — v20 연출 (로비 캐릭터 · 시작 카메라 · 아웃 연출 · 훈장 · 슬로 모션 · 관전 · 세리머니 · 빛 · 하늘 장식 · 음악) =====
   판정 · 피해 · 봇 실력 · 저장 형식 · 온라인 메시지는 건드리지 않는다. 보이는 것과 들리는 것만. */
const WOW = {slowT:0,slowK:1,intro:null,cele:null,lb:null,lbKey:"",lbT:5,glow:[],kf:0,sp:0,spO:-1,kfO:-1,cp:V3(),camOn:false,specT:0,specTx:"",bal:[],ss:null,ssT:4,hbT:0,mus:{nt:0,step:0,g:null}};
const _wv = V3(), _wo = V3(), _wd = V3(), _we = V3(), _wq = new THREE.Quaternion(), _wq2 = new THREE.Quaternion();

/* ---------- 빛 번쩍(더하기 빛 스프라이트 20개를 돌려 씀) · 퍼지는 고리 ---------- */
let GLOWTEX;
function glowTex(){ if(GLOWTEX) return GLOWTEX; const c=document.createElement("canvas"); c.width=c.height=64; const x=c.getContext("2d"), g=x.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,"rgba(255,255,255,1)"); g.addColorStop(.3,"rgba(255,255,255,.5)"); g.addColorStop(1,"rgba(255,255,255,0)"); x.fillStyle=g; x.fillRect(0,0,64,64); return GLOWTEX=new THREE.CanvasTexture(c); }
function glow(pos,col,size,life){ if(!(G.set.gfx>0)) return; let s=WOW.glow.find(x=>x.t<=0);
  if(!s){ if(WOW.glow.length>=20) return; const m=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false})); fxG.add(m); s={m,t:0,life:.2,s:1}; WOW.glow.push(s); }
  s.m.material.color.setHex(col); s.m.position.copy(pos); s.s=size; s.life=s.t=life||.18; s.m.scale.set(size,size,1); s.m.material.opacity=1; s.m.visible=true; }
function ring(pos,col,r){ if(!(G.set.gfx>0)) return; const g=new THREE.Mesh(RINGG,new THREE.MeshBasicMaterial({color:col,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
  g.rotation.x=-Math.PI/2; g.position.copy(pos); fxG.add(g); FX.ex.push({m:g,t:.35,r,keep:1}); }
WOW.clear=function(){ for(const s of WOW.glow){ s.t=0; s.m.visible=false; } };

/* ---------- 아웃 연출: 뒤로 붕 날아가다 별가루로 펑 ---------- */
WOW.onOut=function(t,by,info){ _wv.set(t.pos.x,t.pos.y+1*t.scale,t.pos.z);
  if(t!==P&&t.av){ let dx=0, dz=0; if(by&&by!==t){ dx=t.pos.x-by.pos.x; dz=t.pos.z-by.pos.z; const l=Math.hypot(dx,dz)||1; dx/=l; dz/=l; }
    const w=info&&info.w, pw=(w==="launcher"||w==="grenade"||w==="shotgun"||w==="sniper"||w==="knife")?1.5:1; t.fl={x:dx*7*pw,y:6.5*pw,z:dz*7*pw,s:rnd(-1,1)}; t.deadT=.75; }
  glow(_wv,by===P?0xffe082:0xffffff,by===P?5:3,.28); ring(_wv,t.col||0xffffff,by===P?3:2);
  if(t===P){ P.killer=by&&by!==P?by:null; WOW.specT=0; WOW.camOn=false; }
  if(by===P) WOW.kf=1; };
WOW.poof=function(pos,col){ burst(pos,col,8,6,.2,.7,9); burst(pos,0xffffff,5,4,.12,.6,5); burst(pos,0xffd740,5,5,.14,.8,7); glow(pos,0xffffff,2.6,.25);
  const v=volAt(pos); if(v>.15) tone(880,.09,"sine",.09*v,1700); };

/* ---------- 🎖️ 훈장 ---------- */
WOW.medal=function(id,count){ const d=MEDALS[id]; if(!d||!M.active) return; if(count){ M.md=(M.md||0)+1; G.md=G.md||{}; G.md[id]=(G.md[id]||0)+1; }
  const box=$("medals"), el=document.createElement("div"); el.className="md"+(id==="final"||id==="clutch"||id==="revenge"?" big":""); el.innerHTML="<b>"+d[0]+"</b>"+d[1]; box.appendChild(el);
  while(box.children.length>4) box.removeChild(box.firstChild); tone(1250,.07,"triangle",.1,1900); tone(1900,.1,"sine",.07,2500,.06);
  setTimeout(()=>el.classList.add("out"),1900); setTimeout(()=>{ if(el.parentNode) el.parentNode.removeChild(el); },2300); };
WOW.medals=function(t,info,first){ if(!P) return; const L=[], w=info.w, d=Math.hypot(t.pos.x-P.pos.x,t.pos.z-P.pos.z);
  if(first) L.push("first");
  if(P.killer===t){ L.push("revenge"); P.killer=null; }
  if(M.type==="duel"&&M.n>1&&P.alive&&teamAlive(0)===1&&teamAlive(1)===0) L.push("clutch");
  if(w==="knife") L.push(info.head?"back":"blade"); else if(info.head) L.push("head");
  if(info.rf) L.push("mirror"); if(w==="grenade"||w==="launcher") L.push("boom");
  if(d>38&&w!=="knife") L.push("long"); if(P.alive&&!P.ground) L.push("air"); if(P.slideT>0) L.push("slide"); if(P.alive&&P.hp<25) L.push("close");
  for(const id of L){ M.md=(M.md||0)+1; G.md=G.md||{}; G.md[id]=(G.md[id]||0)+1; }
  L.slice(0,4).forEach((id,i)=>setTimeout(()=>WOW.medal(id),i*160)); };

/* ---------- 🐢 슬로 모션 (라운드의 마지막 한 방) ---------- */
WOW.slow=function(sec,k){ if(M.type==="online") return; WOW.slowT=sec; WOW.slowK=k; document.body.classList.add("cine"); tone(170,.6,"sine",.22,55); noise(.5,.12,700); };
WOW.ts=function(dt){ if(WOW.slowT<=0) return 1; WOW.slowT-=dt; if(WOW.slowT<=0){ if(!WOW.cele&&!WOW.intro) document.body.classList.remove("cine"); return 1; } return WOW.slowT<.25?lerp(1,WOW.slowK,WOW.slowT/.25):WOW.slowK; };

/* ---------- 🎬 시작 카메라: 하늘에서 맵을 돌다가 내 눈으로 ---------- */
WOW.startIntro=function(title,sub,left,right){ WOW.intro={t:0,d:3.6,a0:Math.random()*6.283}; $("hud").classList.add("cine"); document.body.classList.add("cine");
  $("vsMap").innerHTML=esc(title)+"<small>"+esc(sub)+"</small>";
  $("vs").innerHTML=left?'<div class="tm a"><h5>🔵 우리 팀</h5>'+left.map(esc).join("<br>")+'</div><div class="x">VS</div><div class="tm b"><h5>🔴 상대 팀</h5>'+right.map(esc).join("<br>")+"</div>":"";
  const w=$("vsW"); w.classList.remove("hide","out"); jingle([392,523,659,784],.11,"sawtooth",.09); };
WOW.endIntro=function(){ WOW.intro=null; $("hud").classList.remove("cine"); $("vsW").classList.add("hide"); if(!WOW.cele&&WOW.slowT<=0) document.body.classList.remove("cine"); };

/* 무대 자리: 앞(-z 쪽)이 블록에 안 가리는 빈 곳을 찾음 (맵마다 한 번만 계산) */
WOW.stage=function(hw){ const k=W.key+"|"+hw; if(WOW.stK===k) return WOW.stP; let best=null, bs=1e9; const z0=W.S*.45;
  for(const z of [z0,z0+3,z0-3,z0+6,z0-6]) for(const x of [0,6,-6,12,-12]){ let n=0; for(const b of W.boxes){ if(b.y0<3.2&&b.x1>x-hw&&b.x0<x+hw&&b.z1>z-6.5&&b.z0<z+1.3&&b.x1-b.x0<40&&b.z1-b.z0<40) n++; } for(const q of W.pads) if(q.x>x-hw-1&&q.x<x+hw+1&&q.z>z-6.5&&q.z<z+1.6) n++;
      const sc=n*100+Math.abs(x)+Math.abs(z-z0); if(sc<bs){ bs=sc; best={x,z}; } }
  WOW.stK=k; return WOW.stP=safeSpot(best.x,best.z,{}); };

/* ---------- 🏆 세리머니: 이긴 팀이 한 줄로 서서 같이 춤 · 색종이 · 불꽃놀이 · MVP ---------- */
WOW.startCele=function(winners,win,sec,cb){ winners=winners.slice().sort((a,b)=>b.kills-a.kills); if(!winners.length){ cb(); return; }
  const s=WOW.stage(winners.length>1?4.5:2.5), mvp=winners[0]; WOW.endIntro(); WOW.slowT=0; HS.t=0; resetInput();
  for(const a of ACT) if(winners.indexOf(a)<0){ a.alive=false; a.deadT=0; a.fl=null; a.dance=null; }
  for(const p of PROJ) fxG.remove(p.m); PROJ.length=0; for(const p of PICK) fxG.remove(p.m); PICK.length=0;
  winners.forEach((a,i)=>{ const k=i?(i%2?1:-1)*Math.ceil(i/2):0; placeActor(a,s.x+k*1.6,s.z+(i?.9:0),0); a.inv=0; a.fl=null; });
  if(winners.indexOf(P)>=0&&!P.av){ P.av=makeAvatar({col:PCOL,wkey:P.wkey,name:P.name,lcol:"#fff"}); actG.add(P.av.g); }
  let pd={id:pick(DANCES).id,g:3}; if(winners.indexOf(P)>=0){ pd={id:"wave",g:2}; for(const d of DANCES){ const g=G.dn[d.id]||0; if(g>pd.g||(g===pd.g&&g>2&&Math.random()<.4)) pd={id:d.id,g}; } }
  WOW.cele={w:winners,win,t:0,fx:0,fw:.4,cx:s.x,cz:s.z,pd}; M.phase="cele"; M.pt=sec; M.celeCb=cb;
  $("hud").classList.add("cine","cele"); document.body.classList.add("cine"); $("skip").classList.remove("hide"); $("spec").classList.add("hide");
  UI.banner(win?"🏆 승리!":"패배… 다음엔 꼭!","⭐ MVP "+mvp.name+" · "+mvp.kills+" 아웃",sec);
  if(win) jingle([523,659,784,1047,784,1047,1319],.1,"square",.13); };
WOW.celeTick=function(dt){ const c=WOW.cele; if(!c){ M.phase="over"; return; } c.t+=dt;
  for(const a of c.w) if(a.alive&&!a.dance) startDance(a,c.pd.id,c.pd.g,a===c.w[0]&&a!==P?1:0);
  c.fx-=dt; if(c.fx<=0){ c.fx=.1; _wv.set(c.cx+rnd(-3.5,3.5),rnd(4,5.5),c.cz+rnd(-1.5,1.5)); burst(_wv,pick([0xff5252,0xffd740,0x69f0ae,0x40c4ff,0xff80ab,0xffffff]),2,1.4,.13,1.5,5); }
  if(c.win){ c.fw-=dt; if(c.fw<=0){ c.fw=rnd(.45,.8); const col=pick([0xff5252,0xffd740,0x69f0ae,0x40c4ff,0xff80ab,0xb388ff]); _wv.set(c.cx+rnd(-7,7),rnd(5,8.5),c.cz+rnd(1.5,5)); burst(_wv,col,12,7,.16,.9,5); glow(_wv,col,5,.4); noise(.12,.1,2400,"bandpass"); tone(rnd(500,900),.2,"sine",.05,200); } }
  M.pt-=dt; if(M.pt<=0){ const cb=M.celeCb; WOW.endCele(); if(cb) cb(); } };
WOW.endCele=function(){ WOW.cele=null; M.celeCb=null; $("hud").classList.remove("cine","cele"); document.body.classList.remove("cine"); $("skip").classList.add("hide"); };
WOW.reset=function(){ WOW.intro=null; WOW.cele=null; WOW.slowT=0; WOW.camOn=false; WOW.specTx=""; WOW.kf=0; M.celeCb=null;
  $("hud").classList.remove("cine","spec","cele"); document.body.classList.remove("cine"); $("vsW").classList.add("hide"); $("skip").classList.add("hide"); $("spec").classList.add("hide"); };

/* ---------- 카메라: 시작 비행 · 세리머니 · 아웃된 뒤 관전 (updatePlayer 가 정한 카메라를 덮어씀) ---------- */
WOW.cam=function(dt){ if(!P||!M.active) return;
  if(WOW.intro){ const it=WOW.intro, S=W.S; it.t+=dt; if(it.t>=it.d){ WOW.endIntro(); return; } if(it.t>it.d-.9) $("vsW").classList.add("out");
    _we.copy(camera.position); _wq.copy(camera.quaternion); const a=it.a0+it.t*.55, u=it.t/it.d;
    camera.position.set(Math.cos(a)*S*.92,lerp(17,11,u),Math.sin(a)*S*.92); camera.lookAt(0,1.5,0); _wq2.copy(camera.quaternion);
    const k=ease((it.t-it.d*.6)/(it.d*.4)); camera.position.lerp(_we,k); camera.quaternion.copy(_wq2).slerp(_wq,k); return; }
  if(WOW.cele){ const c=WOW.cele, n=c.w.length, ang=Math.sin(c.t*.55)*.6; _wd.set(-Math.sin(ang),.1,-Math.cos(ang)).normalize(); _wo.set(c.cx,1.25,c.cz+.3);
    const want=(3.4+n*.55)*(1+(1-ease(c.t/.9))*.7), D=clamp(rayWorld(_wo,_wd,want+.4)-.4,1.6,want); camera.position.copy(_wo).addScaledVector(_wd,D); camera.lookAt(_wo.x,_wo.y+.38,_wo.z); return; }
  if(!P.alive&&M.phase!==""){ WOW.specT+=dt; const kl=P.killer&&P.killer.alive?P.killer:null; let tg=null, tx="";
    if(kl&&(WOW.specT<2.4||M.type!=="duel")){ tg=kl; tx="💥 "+kl.name+" 에게 아웃"+(kl.remote?"":" · 상대 남은 체력 "+Math.max(1,Math.ceil(kl.hp))); }
    else if(M.type==="duel"){ tg=ACT.find(a=>a!==P&&a.alive&&a.team===P.team&&!a.remote); if(tg) tx="👀 관전 중: "+tg.name+" · 체력 "+Math.ceil(tg.hp); else if(kl){ tg=kl; tx="💥 "+kl.name+" · 남은 체력 "+Math.ceil(kl.hp); } }
    if(tg){ const front=tg===kl, ang=tg.yaw+(front?2.5:0); _wd.set(Math.sin(ang),.32,Math.cos(ang)).normalize(); _wo.set(tg.pos.x,tg.pos.y+1.45,tg.pos.z);
      const D=clamp(rayWorld(_wo,_wd,4.8)-.35,1.1,4.4); _we.copy(_wo).addScaledVector(_wd,D);
      if(!WOW.camOn||WOW.camT!==tg){ if(!WOW.camOn) WOW.cp.copy(camera.position); WOW.camOn=true; WOW.camT=tg; } WOW.cp.lerp(_we,1-Math.exp(-(front?5:9)*dt)); camera.position.copy(WOW.cp); camera.lookAt(_wo.x,_wo.y-.15,_wo.z);
      if(WOW.specTx!==tx){ WOW.specTx=tx; const el=$("spec"); el.textContent=tx; el.classList.remove("hide"); $("hud").classList.add("spec"); } return; } }
  if(WOW.camOn||WOW.specTx){ WOW.camOn=false; WOW.specTx=""; $("spec").classList.add("hide"); $("hud").classList.remove("spec"); } };

/* ---------- 🧍 홈 화면: 내 캐릭터가 총을 들고 서 있음 ---------- */
WOW.lobbyHide=function(){ const a=WOW.lb; if(a&&a.av) a.av.g.visible=false; };
WOW.lobby=function(dt,now){ let a=WOW.lb; if(a&&ACT.indexOf(a)<0) a=WOW.lb=null;
  if(ACT.length>(a?1:0)){ clearActors(); clearFX(); a=WOW.lb=null; }                       /* 끝난 경기의 캐릭터 치우기 */
  const key=G.eq[0]+"|"+G.name+"|"+W.key+"|"+stars(G.eq[0]);
  if(!a||WOW.lbKey!==key){ if(a) removeActor(a); const s=WOW.stage(2.5); a=WOW.lb=newActor({name:G.name||"나",team:0,col:PCOL,lcol:"#fff",wkey:G.eq[0]}); a.pos.set(s.x,0,s.z); a.ground=true; WOW.lbKey=key; WOW.lbT=3.5; }
  a.yaw=Math.sin(now*.45)*.3-.25; a.pitch=Math.sin(now*.8)*.06;
  WOW.lbT-=dt; if(WOW.lbT<=0&&!a.dance){ WOW.lbT=rnd(8,12); const own=DANCES.filter(d=>G.dn[d.id]); if(own.length&&$("panel").classList.contains("hide")){ const d=pick(own); startDance(a,d.id,G.dn[d.id]); } }
  updateAvatar(a,dt);
  const sw=Math.sin(now*.22)*.16+.2, D=4.9; _wo.set(a.pos.x,1.2,a.pos.z); _wd.set(-Math.sin(sw),.07,-Math.cos(sw)).normalize(); const d=clamp(rayWorld(_wo,_wd,D+.4)-.4,1.8,D);
  camera.position.copy(_wo).addScaledVector(_wd,d); camera.lookAt(a.pos.x+.42*d/D,1.12,a.pos.z); };

/* ---------- 하늘 장식: 풍선(낮 맵) · 빌딩 숲(네온 도시) · 별똥별(밤 맵) ---------- */
let BALG, WINTEX;
function winMats(){ if(WINTEX) return WINTEX; WINTEX=[]; for(let k=0;k<3;k++){ const c=document.createElement("canvas"); c.width=64; c.height=128; const x=c.getContext("2d"); x.fillStyle="#0b0920"; x.fillRect(0,0,64,128);
    const cs=[["#00e5ff","#18ffff"],["#ff4fa3","#ffd740"],["#b388ff","#69f0ae"]][k]; for(let r=0;r<14;r++) for(let q=0;q<6;q++){ if(Math.random()<.45) continue; x.fillStyle=Math.random()<.75?cs[0]:cs[1]; x.globalAlpha=rnd(.45,1); x.fillRect(4+q*10,5+r*9,6,5); }
    x.globalAlpha=1; x.fillStyle=cs[0]; x.fillRect(0,0,64,2); WINTEX.push(new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)})); } return WINTEX; }
WOW.deco=function(m){ WOW.bal=[]; WOW.ss=null; if(!(G.set.gfx>0)) return; const S=m.S;
  if(W.key==="neon"){ const ms=winMats(); for(let i=0;i<26;i++){ const a=i/26*6.283+rnd(-.08,.08), r=S+13+Math.random()*34, h=rnd(12,40), w=rnd(6,12); const me=new THREE.Mesh(UNIT,ms[i%3]); me.scale.set(w,h,w); me.position.set(Math.cos(a)*r,h/2-.5,Math.sin(a)*r); me.rotation.y=-a; worldG.add(me); } }
  if(!m.dark&&W.key!=="desert"){ BALG=BALG||new THREE.SphereGeometry(1,12,10); const cs=[0xff5252,0xffd740,0x40c4ff,0x69f0ae,0xff80ab,0xb388ff];
    for(let i=0;i<9;i++){ const g=new THREE.Group(), b=new THREE.Mesh(BALG,matB(cs[i%6])); b.scale.set(1.5,1.85,1.5); const st=new THREE.Mesh(UNIT,matB(0xffffff)); st.scale.set(.05,3,.05); st.position.y=-3.2; g.add(b,st);
      const o={g,a:i/9*6.283+rnd(-.2,.2),r:S+7+Math.random()*18,y:rnd(9,22),p:rnd(0,6)}; g.position.set(Math.cos(o.a)*o.r,o.y,Math.sin(o.a)*o.r); worldG.add(g); WOW.bal.push(o); } }
  if(m.dark){ const s=new THREE.Mesh(UNIT,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false})); s.userData.own=1; s.scale.set(.5,.5,22); s.visible=false; worldG.add(s); WOW.ss={m:s,t:0,v:V3()}; WOW.ssT=2; } };

/* ---------- 🎵 배경 음악 (파일 없이 직접 만드는 박자) ---------- */
const MROOT = [110,87.31,130.81,98], MARP = [1,1.5,2,1.5,1,1.5,2,3];
function mOsc(type,f,f2,t,d,v){ const c=AU.ctx, o=c.createOscillator(), g=c.createGain(); o.type=type; o.frequency.setValueAtTime(f,t); if(f2) o.frequency.exponentialRampToValueAtTime(f2,t+d); g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(.001,t+d); o.connect(g); g.connect(WOW.mus.g); o.start(t); o.stop(t+d+.02); }
function mNoise(fq,type,t,d,v){ const c=AU.ctx, s=c.createBufferSource(), f=c.createBiquadFilter(), g=c.createGain(); s.buffer=AU.nb; f.type=type; f.frequency.value=fq; g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(.001,t+d); s.connect(f); f.connect(g); g.connect(WOW.mus.g); s.start(t); s.stop(t+d+.02); }
WOW.musStep=function(s,t,hot){ const i=s&15, root=MROOT[(s>>4)&3];
  if(i%4===0) mOsc("sine",125,42,t,.13,.5); if(hot&&i===14) mOsc("sine",125,42,t,.1,.35);
  if(i===4||i===12) mNoise(1900,"bandpass",t,.1,.2);
  if(i%4===2) mNoise(7500,"highpass",t,.035,.09); else if(hot&&(i&1)) mNoise(8500,"highpass",t,.02,.05);
  if(i===0||i===3||i===6||i===10||i===12||i===14) mOsc("triangle",root*(i===6||i===14?2:1),0,t,.15,.3);
  if((hot||(s>>4)&1)&&!(i&1)) mOsc("square",root*4*MARP[i>>1],0,t,.09,hot?.045:.03); };
WOW.music=function(){ const c=AU.ctx, mu=WOW.mus; if(!c||c.state!=="running"||!G.set.snd||!G.set.mus||!M.active||M.paused||!AU.nb){ mu.nt=0; return; }
  if(!mu.g){ mu.g=c.createGain(); mu.g.gain.value=.3; mu.g.connect(AU.master); }
  if(!mu.nt||mu.nt<c.currentTime-.25){ mu.nt=c.currentTime+.06; mu.step=0; }
  const hot=!!WOW.cele||(P&&P.supT>0)||(M.type==="duel"&&M.sc&&(M.sc[0]>=M.need-1||M.sc[1]>=M.need-1)), spb=60/(hot?136:124)/4; let n=0;
  while(mu.nt<c.currentTime+.14&&n++<8){ WOW.musStep(mu.step,mu.nt,hot); mu.step=(mu.step+1)%64; mu.nt+=spb; } };

/* ---------- 매 프레임 ---------- */
WOW.update=function(dt,now){
  for(const s of WOW.glow){ if(s.t<=0) continue; s.t-=dt; if(s.t<=0){ s.m.visible=false; continue; } const q=s.t/s.life, k=s.s*(1.3-.3*q); s.m.material.opacity=q; s.m.scale.set(k,k,1); }
  for(const o of WOW.bal){ o.a+=dt*.012; o.g.position.set(Math.cos(o.a)*o.r,o.y+Math.sin(now*.5+o.p)*.8,Math.sin(o.a)*o.r); }
  if(WOW.ss){ const z=WOW.ss; if(z.t>0){ z.t-=dt; z.m.position.addScaledVector(z.v,dt); z.m.material.opacity=Math.min(1,z.t*2.5); if(z.t<=0) z.m.visible=false; }
    else if((WOW.ssT-=dt)<=0){ WOW.ssT=rnd(3.5,8); const a=rnd(0,6.283); z.m.position.set(Math.cos(a)*120,rnd(60,95),Math.sin(a)*120); z.v.set(rnd(-1,1),rnd(-.35,-.1),rnd(-1,1)).normalize(); _wv.copy(z.m.position).add(z.v); z.m.lookAt(_wv); z.v.multiplyScalar(95); z.t=1.1; z.m.visible=true; } }
  if(M.active&&!M.paused&&P){
    const sp=P.alive&&!WOW.intro&&!WOW.cele?(P.dashT>0?1:P.slideT>0?.55:0):0; WOW.sp+=(sp-WOW.sp)*Math.min(1,dt*(sp>WOW.sp?30:7)); const so=Math.round(WOW.sp*20)/20; if(so!==WOW.spO){ WOW.spO=so; $("spd").style.opacity=so; }
    if(WOW.kf>0) WOW.kf=Math.max(0,WOW.kf-dt*2.6); const ko=Math.round(WOW.kf*20)/20; if(ko!==WOW.kfO){ WOW.kfO=ko; $("kfl").style.opacity=ko; }
    if(P.alive&&P.hp<P.maxhp*.3&&M.phase==="play"){ WOW.hbT-=dt; if(WOW.hbT<=0){ WOW.hbT=.72; tone(70,.12,"sine",.3,45); tone(62,.12,"sine",.22,40,.16); } } else WOW.hbT=0; }
  WOW.music(); };
