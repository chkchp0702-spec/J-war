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
WOW.clear=function(){ for(const s of WOW.glow){ s.t=0; s.m.visible=false; } if(WOW.orbs){ for(const q of WOW.orbs){ fxG.remove(q.g); q.sh.material.dispose(); } WOW.orbs=null; } if(M.pop){ for(const q of M.pop.b) fxG.remove(q.g); M.pop.b.length=0; } };

/* ---------- 아웃 연출: 뒤로 붕 날아가다 별가루로 펑 ---------- */
WOW.onOut=function(t,by,info){ _wv.set(t.pos.x,t.pos.y+1*t.scale,t.pos.z);
  if((t!==P||WOW.rep)&&t.av){ let dx=0, dz=0; if(by&&by!==t){ dx=t.pos.x-by.pos.x; dz=t.pos.z-by.pos.z; const l=Math.hypot(dx,dz)||1; dx/=l; dz/=l; }
    const w=info&&info.w, pw=(w==="launcher"||w==="grenade"||w==="shotgun"||w==="sniper"||w==="knife")?1.5:1; t.fl={x:dx*7*pw,y:6.5*pw,z:dz*7*pw,s:rnd(-1,1)}; t.deadT=.75; }
  glow(_wv,by===P?0xffe082:0xffffff,by===P?5:3,.28); ring(_wv,t.col||0xffffff,by===P?3:2);
  if(t===P){ P.killer=by&&by!==P?by:null; WOW.specT=0; WOW.camOn=false; }
  if(by===P) WOW.kf=1; };
WOW.poof=function(pos,col){ burst(pos,col,8,6,.2,.7,9); burst(pos,0xffffff,5,4,.12,.6,5); burst(pos,0xffd740,5,5,.14,.8,7); glow(pos,0xffffff,2.6,.25);
  const v=volAt(pos); if(v>.15) tone(880,.09,"sine",.09*v,1700); };

/* ---------- 🎖️ 훈장 ---------- */
WOW.mdTot=function(){ let n=0; for(const k in (G.md||{})) n+=G.md[k]|0; return n; };
WOW.mdAdd=function(id){ G.md=G.md||{}; if(G.mdr==null) G.mdr=Math.floor(WOW.mdTot()/MD_KEY);   /* 옛 저장: 이미 모은 훈장은 열쇠로 안 바꿈 */
  M.md=(M.md||0)+1; G.md[id]=(G.md[id]||0)+1; const r=Math.floor(WOW.mdTot()/MD_KEY);
  if(r>G.mdr){ G.keys+=r-G.mdr; G.mdr=r; save(); setTimeout(()=>{ toast("🎖️ 훈장 "+r*MD_KEY+"개 모음! 🔑 +1"); jingle([784,988,1319]); },900); } };
WOW.medal=function(id,count){ const d=MEDALS[id]; if(!d||!M.active) return; if(count) WOW.mdAdd(id);
  const box=$("medals"), el=document.createElement("div"); el.className="md"+(id==="final"||id==="clutch"||id==="revenge"?" big":""); el.innerHTML="<b>"+d[0]+"</b>"+d[1]; box.appendChild(el);
  while(box.children.length>4) box.removeChild(box.firstChild); tone(1250,.07,"triangle",.1,1900); tone(1900,.1,"sine",.07,2500,.06);
  setTimeout(()=>el.classList.add("out"),1900); setTimeout(()=>{ if(el.parentNode) el.parentNode.removeChild(el); },2300); };
WOW.medals=function(t,info,first){ if(!P) return; const L=[], w=info.w, d=Math.hypot(t.pos.x-P.pos.x,t.pos.z-P.pos.z);
  if(first) L.push("first"); if((t.pst||0)>=3) L.push("shut");
  if(P.killer===t){ L.push("revenge"); P.killer=null; }
  if(M.type==="duel"&&M.n>1&&P.alive&&teamAlive(0)===1&&teamAlive(1)===0) L.push("clutch");
  if(w==="knife") L.push(info.head?"back":"blade"); else if(info.head) L.push("head");
  if(info.rf) L.push("mirror"); if(w==="grenade"||w==="launcher") L.push("boom");
  if(d>38&&w!=="knife") L.push("long"); if(P.alive&&!P.ground) L.push("air"); if(P.wkT>0&&!P.ground) L.push("wkick"); if(P.slideT>0) L.push("slide"); if(P.alive&&P.hp<25) L.push("close");
  if(w==="sniper"&&!I.zoom) L.push("noscope"); if(P.dashT>0&&w!=="knife") L.push("dash");
  const wd=WEAPONS[w], am=P.ammo[P.wi], k=P.mk; if(wd&&!wd.proj&&w!=="knife"&&w===P.wkey){ if(k&&k.w===w&&k.wi===P.wi&&am<k.am) L.push("mag2"); P.mk={w,wi:P.wi,am}; } else P.mk=null;   /* 장전하면 총알이 늘어나서 끊김 */
  for(const id of L) WOW.mdAdd(id);
  L.slice(0,4).forEach((id,i)=>setTimeout(()=>WOW.medal(id),i*160)); };

/* ---------- 🐢 슬로 모션 (라운드의 마지막 한 방) ---------- */
WOW.slow=function(sec,k){ if(M.type==="online") return; WOW.slowT=sec; WOW.slowK=k; document.body.classList.add("cine"); tone(170,.6,"sine",.22,55); noise(.5,.12,700); };
WOW.ts=function(dt){ if(WOW.slowT<=0) return 1; WOW.slowT-=dt; if(WOW.slowT<=0){ if(!WOW.cele&&!WOW.intro) document.body.classList.remove("cine"); return 1; } return WOW.slowT<.25?lerp(1,WOW.slowK,WOW.slowT/.25):WOW.slowK; };

/* ---------- 🎬 시작 카메라: 하늘에서 맵을 돌다가 내 눈으로 ---------- */
WOW.startIntro=function(title,sub,left,right){ WOW.intro={t:0,d:3.6,a0:Math.random()*6.283}; $("hud").classList.add("cine"); document.body.classList.add("cine");
  $("vsMap").innerHTML=esc(title+(WOW.wx?" · "+WOW.wx.n:""))+"<small>"+esc(sub)+"</small>";
  $("vs").innerHTML=left?'<div class="tm a"><h5>🔵 우리 팀</h5>'+left.map(esc).join("<br>")+'</div><div class="x">VS</div><div class="tm b"><h5>🔴 상대 팀</h5>'+right.map(esc).join("<br>")+"</div>":"";
  const w=$("vsW"); w.classList.remove("hide","out"); jingle([392,523,659,784],.11,"sawtooth",.09); };
WOW.endIntro=function(){ WOW.intro=null; $("hud").classList.remove("cine"); $("vsW").classList.add("hide"); if(!WOW.cele&&WOW.slowT<=0) document.body.classList.remove("cine"); };

/* 무대 자리: 앞(-z 쪽)이 블록에 안 가리는 빈 곳을 찾음 (맵마다 한 번만 계산) */
WOW.stage=function(hw){ const k=W.key+"|"+hw; if(WOW.stK===k) return WOW.stP; let best=null, bs=1e9; const z0=W.S*.45;
  for(const z of [z0,z0+3,z0-3,z0+6,z0-6]) for(const x of [0,6,-6,12,-12]){ let n=0; for(const b of W.boxes){ if(b.y0<3.2&&b.x1>x-hw&&b.x0<x+hw&&b.z1>z-6.5&&b.z0<z+1.3&&b.x1-b.x0<40&&b.z1-b.z0<40) n++; } for(const q of W.pads) if(q.x>x-hw-1&&q.x<x+hw+1&&q.z>z-6.5&&q.z<z+1.6) n++;
      const sc=n*100+Math.abs(x)+Math.abs(z-z0); if(sc<bs){ bs=sc; best={x,z}; } }
  WOW.stK=k; return WOW.stP=safeSpot(best.x,best.z,{}); };

/* ---------- 🥇 시상대 (v31): 1·2·3등 단 · 금은동 · 앞에 큰 숫자. 한 번만 만들어 돌려 씀, 세리머니 동안만 밟을 수 있음 ---------- */
const POD_H=[.9,.62,.42,.24,.24], POD_C=[0xffc107,0xcfd8dc,0xd08a48,0x7986cb,0x7986cb];
WOW.podMesh=function(){ if(WOW.podM) return WOW.podM; const g=new THREE.Group(), out=[];
  const dk=c=>new THREE.Color(c).multiplyScalar(.72).getHex(), lt=c=>new THREE.Color(c).lerp(new THREE.Color(0xffffff),.45).getHex();
  for(let i=0;i<5;i++){ const h=POD_H[i], c=POD_C[i], r=new THREE.Group(), sd=matB(dk(c)), m=new THREE.Mesh(UNIT,[sd,sd,matB(lt(c)),sd,sd,matB(c)]); m.scale.set(1.4,h,1.4); m.position.y=h/2; r.add(m);
    const tr=new THREE.Mesh(UNIT,matB(lt(c))); tr.scale.set(1.48,.06,1.48); tr.position.y=h+.03; r.add(tr);
    const bd=new THREE.Mesh(UNIT,matB(dk(dk(c)))); bd.scale.set(1.44,.07,1.44); bd.position.y=.035; r.add(bd);
    if(i<3){ const cv=document.createElement("canvas"); cv.width=cv.height=128; const x=cv.getContext("2d"); x.textAlign="center"; x.textBaseline="middle"; x.font="900 104px sans-serif"; x.lineWidth=12; x.strokeStyle="rgba(0,0,0,.45)"; x.strokeText(""+(i+1),64,70); x.fillStyle="#fff"; x.fillText(""+(i+1),64,70);
      if(!i){ x.font="34px sans-serif"; x.fillText("⭐",64,16); } const tx=new THREE.CanvasTexture(cv), s=Math.min(.62,h*.86), pl=new THREE.Mesh(new THREE.PlaneGeometry(s,s),new THREE.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false}));
      pl.rotation.y=Math.PI; pl.position.set(0,h*.5,-.711); r.add(pl); }
    g.add(r); out.push(r); }
  g.userData.r=out; return WOW.podM=g; };
WOW.podOff=function(){ if(WOW.podM) fxG.remove(WOW.podM); if(WOW.podB){ for(const b of WOW.podB){ const i=W.boxes.indexOf(b); if(i>=0) W.boxes.splice(i,1); } WOW.podB=null; } };

/* ---------- 🏆 세리머니: 이긴 팀이 시상대에 서서 같이 춤 · 색종이 · 불꽃놀이 · MVP ---------- */
WOW.startCele=function(winners,win,sec,cb,ord){ winners=ord?winners.slice(0,5):winners.slice().sort((a,b)=>b.kills-a.kills).slice(0,5); if(!winners.length){ cb(); return; }
  const s=WOW.stage(winners.length>1?4.5:2.5), mvp=winners[0]; WOW.endIntro(); WOW.slowT=0; HS.t=0; resetInput();
  for(const a of ACT) if(winners.indexOf(a)<0){ a.alive=false; a.deadT=0; a.fl=null; a.dance=null; }
  for(const p of PROJ) fxG.remove(p.m); PROJ.length=0; for(const p of PICK) fxG.remove(p.m); PICK.length=0;
  WOW.podOff(); const pm=WOW.podMesh(); WOW.podB=[]; pm.position.set(0,0,0); fxG.add(pm);
  pm.userData.r.forEach((r,i)=>{ r.visible=i<winners.length; });
  winners.forEach((a,i)=>{ const k=i?(i%2?1:-1)*Math.ceil(i/2):0, x=s.x+k*1.6, z=s.z+(i?.9:0), h=POD_H[i]; placeActor(a,x,z,0); a.pos.set(x,h,z); a.inv=0; a.fl=null;
    pm.userData.r[i].position.set(x,0,z); const b={x0:x-.7,x1:x+.7,y0:0,y1:h,z0:z-.7,z1:z+.7}; W.boxes.push(b); WOW.podB.push(b); });
  if(winners.indexOf(P)>=0&&!P.av){ P.av=makeAvatar({col:PCOL,wkey:P.wkey,name:P.name,lcol:"#fff"}); actG.add(P.av.g); }
  let pd={id:pick(DANCES).id,g:3}; if(winners.indexOf(P)>=0){ pd={id:"wave",g:2}; for(const d of DANCES){ const g=G.dn[d.id]||0; if(g>pd.g||(g===pd.g&&g>2&&Math.random()<.4)) pd={id:d.id,g}; } }
  WOW.cele={w:winners,win,t:0,fx:0,fw:.4,cx:s.x,cz:s.z,pd,ph:POD_H[0]}; M.phase="cele"; M.pt=sec; M.celeCb=cb;
  $("hud").classList.add("cine","cele"); document.body.classList.add("cine"); $("skip").classList.remove("hide"); $("spec").classList.add("hide");
  UI.banner(win?"🏆 승리!":"패배… 다음엔 꼭!","⭐ MVP "+mvp.name+" · "+mvp.kills+" 아웃",sec); setTimeout(()=>{ if(WOW.cele) WOW.say("엠브이피, "+mvp.name); },900);
  if(win) jingle([523,659,784,1047,784,1047,1319],.1,"square",.13); };
WOW.celeTick=function(dt){ const c=WOW.cele; if(!c){ M.phase="over"; return; } c.t+=dt;
  for(const a of c.w) if(a.alive&&!a.dance) startDance(a,c.pd.id,c.pd.g,a===c.w[0]&&a!==P?1:0);
  c.fx-=dt; if(c.fx<=0){ c.fx=.1; _wv.set(c.cx+rnd(-3.5,3.5),rnd(4,5.5),c.cz+rnd(-1.5,1.5)); burst(_wv,pick([0xff5252,0xffd740,0x69f0ae,0x40c4ff,0xff80ab,0xffffff]),2,1.4,.13,1.5,5); }
  if(c.win){ c.fw-=dt; if(c.fw<=0){ c.fw=rnd(.45,.8); const col=pick([0xff5252,0xffd740,0x69f0ae,0x40c4ff,0xff80ab,0xb388ff]); _wv.set(c.cx+rnd(-7,7),rnd(5,8.5),c.cz+rnd(1.5,5)); burst(_wv,col,12,7,.16,.9,5); glow(_wv,col,5,.4); noise(.12,.1,2400,"bandpass"); tone(rnd(500,900),.2,"sine",.05,200); } }
  M.pt-=dt; if(M.pt<=0){ const cb=M.celeCb; WOW.endCele(); if(cb) cb(); } };
WOW.endCele=function(){ WOW.podOff(); WOW.cele=null; M.celeCb=null; $("hud").classList.remove("cine","cele"); document.body.classList.remove("cine"); $("skip").classList.add("hide"); };
WOW.reset=function(){ WOW.podOff(); WOW.intro=null; WOW.cele=null; WOW.rep=null; $("vsMap").classList.remove("rp"); WOW.slowT=0; WOW.camOn=false; WOW.specTx=""; WOW.kf=0; M.celeCb=null;
  $("hud").classList.remove("cine","spec","cele"); document.body.classList.remove("cine"); $("vsW").classList.add("hide"); $("skip").classList.add("hide"); $("spec").classList.add("hide"); };

/* ---------- 카메라: 시작 비행 · 세리머니 · 아웃된 뒤 관전 (updatePlayer 가 정한 카메라를 덮어씀) ---------- */
WOW.cam=function(dt){ if(!P||!M.active) return;
  if(WOW.intro){ const it=WOW.intro, S=W.S; it.t+=dt; if(it.t>=it.d){ WOW.endIntro(); return; } if(it.t>it.d-.9) $("vsW").classList.add("out");
    _we.copy(camera.position); _wq.copy(camera.quaternion); const a=it.a0+it.t*.55, u=it.t/it.d;
    camera.position.set(Math.cos(a)*S*.92,lerp(17,11,u),Math.sin(a)*S*.92); camera.lookAt(0,1.5,0); _wq2.copy(camera.quaternion);
    const k=ease((it.t-it.d*.6)/(it.d*.4)); camera.position.lerp(_we,k); camera.quaternion.copy(_wq2).slerp(_wq,k); return; }
  if(WOW.rep){ const r=WOW.rep, K=r.by, V=r.t; let dx=V.pos.x-K.pos.x, dz=V.pos.z-K.pos.z; const l=Math.hypot(dx,dz)||1; dx/=l; dz/=l; const u=clamp((r.h-r.t0)/(r.t1-r.t0),0,1), fin=r.done;
    if(fin){ _wo.set(V.pos.x,V.pos.y+1.3,V.pos.z); _wd.set(-dx-dz*.5*r.ang,.4,-dz+dx*.5*r.ang).normalize(); } else { _wo.set(K.pos.x,K.pos.y+1.6,K.pos.z); _wd.set(-dx-dz*.6*r.ang,.62,-dz+dx*.6*r.ang).normalize(); }
    const D=clamp(rayWorld(_wo,_wd,fin?6.2:5)-.35,1.2,fin?5.8:4.6); _we.copy(_wo).addScaledVector(_wd,D); if(!r.cam){ r.cam=1; WOW.cp.copy(_we); } WOW.cp.lerp(_we,1-Math.exp(-(fin?4.5:8)*dt)); camera.position.copy(WOW.cp);
    if(fin) camera.lookAt(V.pos.x,V.pos.y+1.1,V.pos.z); else { const q=Math.min(l,6)*(.16+.14*u); camera.lookAt(K.pos.x+dx*q,K.pos.y+1.05+(V.pos.y-K.pos.y)*.2,K.pos.z+dz*q); } return; }
  if(WOW.cele){ const c=WOW.cele, n=c.w.length, ang=Math.sin(c.t*.55)*.6; _wd.set(-Math.sin(ang),.1,-Math.cos(ang)).normalize(); _wo.set(c.cx,1.25+(c.ph||0)*.6,c.cz+.3);
    const want=(3.4+n*.55+(c.ph||0)*1.4)*(1+(1-ease(c.t/.9))*.7), D=clamp(rayWorld(_wo,_wd,want+.4)-.4,1.6,want); camera.position.copy(_wo).addScaledVector(_wd,D); camera.lookAt(_wo.x,_wo.y+.38-(c.ph||0)*.7,_wo.z); return; }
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
let BALG, WINTEX; const BALM = {};
function winMats(){ if(WINTEX) return WINTEX; WINTEX=[]; for(let k=0;k<3;k++){ const c=document.createElement("canvas"); c.width=64; c.height=128; const x=c.getContext("2d"); x.fillStyle="#0b0920"; x.fillRect(0,0,64,128);
    const cs=[["#00e5ff","#18ffff"],["#ff4fa3","#ffd740"],["#b388ff","#69f0ae"]][k]; for(let r=0;r<14;r++) for(let q=0;q<6;q++){ if(Math.random()<.45) continue; x.fillStyle=Math.random()<.75?cs[0]:cs[1]; x.globalAlpha=rnd(.45,1); x.fillRect(4+q*10,5+r*9,6,5); }
    x.globalAlpha=1; x.fillStyle=cs[0]; x.fillRect(0,0,64,2); WINTEX.push(new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)})); } return WINTEX; }
WOW.deco=function(m){ WOW.bal=[]; WOW.ss=null; WOW.tp=null; WOW.wxMake(m); if(!(G.set.gfx>0)) return; const S=m.S;
  if(W.key==="neon"){ const ms=winMats(); for(let i=0;i<26;i++){ const a=i/26*6.283+rnd(-.08,.08), r=S+13+Math.random()*34, h=rnd(12,40), w=rnd(6,12); const me=new THREE.Mesh(UNIT,ms[i%3]); me.scale.set(w,h,w); me.position.set(Math.cos(a)*r,h/2-.5,Math.sin(a)*r); me.rotation.y=-a; worldG.add(me); } }
  if(!m.dark&&W.key!=="desert"){ BALG=BALG||new THREE.SphereGeometry(1,12,10); const cs=[0xff5252,0xffd740,0x40c4ff,0x69f0ae,0xff80ab,0xb388ff];
    for(let i=0;i<9;i++){ const g=new THREE.Group(), c=cs[i%6]; let bg=BALM[c];
      if(!bg){ const b=new THREE.Mesh(BALG,matB(c)); b.scale.set(1.5,1.85,1.5); const st=new THREE.Mesh(UNIT,matB(0xffffff)); st.scale.set(.05,3,.05); st.position.y=-3.2; b.updateMatrixWorld(); st.updateMatrixWorld(); bg=BALM[c]=mergeGeo([b,st],0,1); }
      g.add(new THREE.Mesh(bg,vcMat("B")));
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
  WOW.wxTick(dt,now); WOW.music(); };

/* ---------- 🎥 결승 장면 다시 보기 (v21): 마지막 4초를 적어 두었다가, 경기를 끝낸 한 방을 밖에서 천천히 다시 보여 줌 ---------- */
const REC = {n:260,i:0,c:0,fr:[],ev:[],ei:0};
WOW.recReset=function(){ REC.c=0; REC.i=0; for(const e of REC.ev) e.t=-1; };
WOW.recTick=function(){ if(M.phase!=="play"||M.freeze>0||M.type==="online"||!P) return; const na=ACT.length; let f=REC.fr[REC.i]; if(!f||f.d.length<na*7) f=REC.fr[REC.i]={t:0,n:0,d:new Float32Array(Math.max(na,12)*7)};
  f.t=M.t; f.n=na; for(let k=0;k<na;k++){ const a=ACT[k], o=k*7, d=f.d; d[o]=a.pos.x; d[o+1]=a.pos.y; d[o+2]=a.pos.z; d[o+3]=a.yaw; d[o+4]=a.pitch; d[o+5]=a.alive?Math.max(1,a.hp):-1; d[o+6]=a.ground?1:0; }
  REC.i=(REC.i+1)%REC.n; if(REC.c<REC.n) REC.c++; };
WOW.recShot=function(k,from,to,p1,p2,p3){ if(WOW.rep||M.phase!=="play"||!M.active||M.type==="online") return; let e=REC.ev[REC.ei]; if(!e) e=REC.ev[REC.ei]={t:-1,k:0,f:V3(),o:V3(),p1:0,p2:0,p3:0}; REC.ei=(REC.ei+1)%220; e.t=M.t; e.k=k; e.f.copy(from); e.o.copy(to); e.p1=p1; e.p2=p2; e.p3=p3; };
WOW.startRep=function(by,t,w,cb){ const last=REC.c?REC.fr[(REC.i-1+REC.n)%REC.n]:null, first=REC.c?REC.fr[(REC.i-REC.c+REC.n*2)%REC.n]:null;
  if(!by||!t||by===t||REC.c<25||Math.abs((M.lastKt||0)-last.t)>.4||ACT.indexOf(by)<0||ACT.indexOf(t)<0||!P){ cb(); return; }
  WOW.endIntro(); WOW.slowT=0; HS.t=0; resetInput(); for(const p of PROJ) fxG.remove(p.m); PROJ.length=0; for(const a of ACT){ a.dance=null; a.fl=null; }
  if(!P.av){ P.av=makeAvatar({col:PCOL,wkey:P.wkey,name:P.name,lcol:"#fff"}); actG.add(P.av.g); }
  const t1=last.t, t0=Math.max(first.t,t1-1.9); WOW.rep={by,t,w,cb,t0,t1,h:t0,hold:0,done:false,cam:0,ang:Math.random()<.5?1:-1}; M.phase="replay";
  $("hud").classList.add("cine"); document.body.classList.add("cine"); $("skip").classList.remove("hide"); $("banner").classList.remove("s"); UI.bT=0;
  const vm=$("vsMap"); vm.classList.add("rp"); vm.innerHTML="<i>●</i> 🎥 결승 장면 다시 보기<small>"+esc(by.name)+" ▶ "+esc(t.name)+"</small>"; $("vs").innerHTML=""; $("vsW").classList.remove("hide","out"); tone(300,.25,"sine",.12,900); };
WOW.repEnd=function(){ const r=WOW.rep; if(!r) return; WOW.rep=null; $("vsMap").classList.remove("rp"); $("vsW").classList.add("hide"); $("hud").classList.remove("cine"); document.body.classList.remove("cine"); $("skip").classList.add("hide");
  for(const a of ACT){ a.fl=null; a.deadT=0; a.vel.set(0,0,0); } r.cb(); };
WOW.repTick=function(dt){ const r=WOW.rep; if(!r){ M.phase="over"; M.pt=0; return; }
  if(r.done){ r.hold-=dt; if(r.hold<=0) WOW.repEnd(); return; }
  const h0=r.h; r.h=Math.min(r.t1,r.h+dt*.5); let f=null, g=null; for(let k=1;k<=REC.c;k++){ const q=REC.fr[(REC.i-k+REC.n*2)%REC.n]; if(q.t<=r.h){ f=q; break; } g=q; } if(!f){ f=g; g=null; } if(!f){ WOW.repEnd(); return; }
  const u=g&&g.t>f.t?clamp((r.h-f.t)/(g.t-f.t),0,1):0, n=Math.min(f.n,ACT.length), sd=Math.max(dt,.001);
  for(let k=0;k<n;k++){ const a=ACT[k], o=k*7, d=f.d, e=g&&g.n>k?g.d:d; let x=lerp(d[o],e[o],u), y=lerp(d[o+1],e[o+1],u), z=lerp(d[o+2],e[o+2],u), dy=e[o+3]-d[o+3]; while(dy>Math.PI) dy-=6.2832; while(dy<-Math.PI) dy+=6.2832;
    const al=d[o+5]>0; if(a.alive&&!al&&a.av&&a!==r.t){ _wv.set(a.pos.x,a.pos.y+1,a.pos.z); WOW.poof(_wv,a.col||0xffffff); }
    if(al){ a.vel.set((x-a.pos.x)/sd,0,(z-a.pos.z)/sd); if(a.vel.length()>30) a.vel.set(0,0,0); a.pos.set(x,y,z); a.yaw=d[o+3]+dy*u; a.pitch=lerp(d[o+4],e[o+4],u); a.hp=d[o+5]; a.ground=d[o+6]>0; a.inv=0; a.slowT=0; } else { a.deadT=0; a.vel.set(0,0,0); }
    a.alive=al; a.dance=null; }
  for(const e of REC.ev){ if(e.t>h0&&e.t<=r.h){ if(e.k) laserBeam(e.f,e.o,e.p1,e.p2,(e.p3||.2)*2); else tracer(e.f,e.o,e.p1,e.p2,(e.p3||.1)*2); if(volAt(e.f)>0) noise(.05,.12,2400); } }
  if(r.h>=r.t1){ r.done=true; r.hold=1.05; const t=r.t; t.alive=false; t.hp=0; t.vel.set(0,0,0); _wv.set(t.pos.x,t.pos.y+1,t.pos.z); burst(_wv,t.col||0xffffff,14,7,.24,.9,14); if(r.w==="launcher"||r.w==="grenade"){ boomFx(_wv,3.5); SFX.boom(.7); }
    const pk=P.killer, kf=WOW.kf; WOW.onOut(t,r.by,{w:r.w}); P.killer=pk; WOW.kf=kf; SFX.kill(); SFX.thump(); } };

/* ---------- 🎲 깜짝 규칙 (깜짝 결투) ---------- */
const SKY = {team:"sky",name:"☄️ 폭탄 비",pos:V3(),kills:0,streak:0,dmgMul:1};
WOW.mutOff=function(){ if(!M.mut) return; W.grav=MAPS[M.map].grav; if(M.fog0&&scene.fog===M.fog0[2]){ scene.fog.near=M.fog0[0]; scene.fog.far=M.fog0[1]; M.fog0=null; }
  for(const a of ACT){ a.hr=1; if("sg0" in a){ a.sight=a.sg0; delete a.sg0; } if(a.av) a.av.headG.scale.setScalar(1); if(a.sp0){ a.speed=a.sp0; a.sp0=0; } if(a.wk0){ a.wkey=a.wk0; a.wk0=null; a.pref=PREF[a.wkey]||11; a.ammo=WEAPONS[a.wkey].mag; a.relT=0; } }
  if(P&&P.eq0){ P.eq=P.eq0; P.eq0=null; P.wi=0; P.wkey=P.eq[0]; P.relT=0; P.bq=0; P.ammo=[magOf(0),magOf(1)]; I.zoom=false; buildVM(P.wkey); UI.weapon(); } M.mut=null; };
WOW.mutOn=function(){ WOW.mutOff(); let m; do{ m=pick(MUTS); }while(m.id===M.mutLast); M.mutLast=m.id; M.mut=m; M.rainT=1.5; let sub=m.d;
  if(m.id==="moon") W.grav=MAPS[M.map].grav*.4;
  else if(m.id==="head"){ for(const a of ACT){ a.hr=2; if(a.av) a.av.headG.scale.setScalar(1.9); } }
  else if(m.id==="fog"){ if(scene.fog){ M.fog0=[scene.fog.near,scene.fog.far,scene.fog]; scene.fog.near=4; scene.fog.far=21; } for(const a of ACT){ if(a.isBot){ a.sg0=a.sight; a.sight=17; } } }
  else if(m.id==="fast"){ for(const a of ACT){ a.sp0=a.speed; a.speed*=1.5; } }
  else if(m.id==="same"){ const k=pick(["sniper","rainbow","minigun","launcher","shotgun","burst"]); sub="이번 판은 모두 "+WEAPONS[k].ic+" "+WEAPONS[k].n+"!";
    for(const a of ACT){ if(a.isBot){ a.wk0=a.wkey; a.wkey=k; a.pref=PREF[k]||11; a.ammo=WEAPONS[k].mag; a.relT=0; } }
    P.eq0=P.eq; P.eq=[k,k]; P.wi=0; P.wkey=k; P.relT=0; P.bq=0; P.ammo=[magOf(0),magOf(1)]; I.zoom=false; buildVM(k); UI.weapon(); }
  return sub; };
/* 🎰 총 룰렛: 아웃시킨 사람의 총이 다른 총으로 (판이 끝나면 mutOff 가 원래 총으로 돌려줌) */
const ROLL_W=["rifle","pistol","shotgun","burst","launcher","sniper","minigun","rainbow"];
WOW.rollGun=function(a){ if(!a||!a.alive||M.phase!=="play") return; const cur=a===P?P.wkey:a.wkey; let k; do{ k=pick(ROLL_W); }while(k===cur);
  if(a===P){ if(!P.eq0) P.eq0=P.eq; P.eq=[k,k]; P.wi=0; P.wkey=k; P.relT=0; P.bq=0; P.ammo=[magOf(0),magOf(1)]; I.zoom=false; buildVM(k); UI.weapon(); SFX.up();
    UI.banner("🎰 "+WEAPONS[k].ic+" "+WEAPONS[k].n+"!","",1.1); }
  else if(a.isBot){ if(!a.wk0) a.wk0=a.wkey; a.wkey=k; a.pref=PREF[k]||11; a.ammo=WEAPONS[k].mag; a.relT=0; if(a.av) floatText(_wv.set(a.pos.x,a.pos.y+2.6*(a.scale||1),a.pos.z),"🎰 "+WEAPONS[k].ic,"#ffd740",20,.9); } };
WOW.rainDrop=function(){ const al=ACT.filter(a=>a.alive); if(!al.length) return; const t=pick(al), L=W.S-1.5, x=clamp(t.pos.x+rnd(-4.5,4.5),-L,L), z=clamp(t.pos.z+rnd(-4.5,4.5),-L,L);
  SKY.pos.set(x,0,z); _wv.set(x,.08,z); ring(_wv,0xff1744,3.2); _wv.y=17; spawnProj(SKY,"grenade",_wv.clone(),V3(0,-1,0),false,.5); };

/* ---------- 📣 아나운서 목소리 (기기에 들어 있는 한국어 목소리로 읽음. 없으면 조용히 넘어감) ---------- */
WOW.say=function(t){ if(!G.set.snd||!G.set.voice||!t) return; try{ const S=window.speechSynthesis; if(!S||!window.SpeechSynthesisUtterance) return; S.cancel(); const u=new SpeechSynthesisUtterance(t); u.lang="ko-KR"; u.rate=1.2; u.pitch=1.15; S.speak(u); }catch(e){} };
document.addEventListener("click",function prime(){ document.removeEventListener("click",prime); try{ if(G.set.snd&&G.set.voice&&window.speechSynthesis){ const u=new SpeechSynthesisUtterance(" "); u.volume=0; speechSynthesis.speak(u); } }catch(e){} });

/* =================== v22: 풍선 터뜨리기 · 순간 이동 발판 · 폭탄 구슬 · 날씨 =================== */
function raySph(o,d,cx,cy,cz,r){ const x=cx-o.x, y=cy-o.y, z=cz-o.z, b=x*d.x+y*d.y+z*d.z; if(b<0) return -1; const c=x*x+y*y+z*z-b*b; if(c>r*r) return -1; return b-Math.sqrt(r*r-c); }
/* 총알(한 줄기)이 구슬·풍선에 맞았는지. 벽·캐릭터보다 가까우면 거기서 멈춤 */
WOW.shotHit=function(a,o,d,t){ let best=t, bo=null, bb=null;
  if(WOW.orbs) for(const q of WOW.orbs){ if(q.t>0) continue; const s=raySph(o,d,q.x,q.y,q.z,.55); if(s>=0&&s<best){ best=s; bo=q; bb=null; } }
  if(M.pop&&a===P&&M.type==="pop") for(const q of M.pop.b){ const s=raySph(o,d,q.x,q.y,q.z,q.r*(TOUCH?1.3:1.1)); if(s>=0&&s<best){ best=s; bb=q; bo=null; } }
  if(bo) WOW.orbBoom(bo,a); else if(bb) WOW.popHit(bb); return best; };
WOW.boomAt=function(pt,r,by){ if(WOW.orbs) for(const q of WOW.orbs){ if(q.t>0||q.fuse>0) continue; const d=Math.hypot(q.x-pt.x,q.y-pt.y,q.z-pt.z); if(d<r+1.5){ q.fuse=.14; q.by=by; } }
  if(M.pop&&M.type==="pop") for(const q of M.pop.b.slice()){ if(Math.hypot(q.x-pt.x,q.y-pt.y,q.z-pt.z)<r+q.r) WOW.popHit(q); } };

/* ---------- 💣 폭탄 구슬: 가슴 높이에 떠 있는 빨간 구슬. 쏘면 폭탄처럼 터짐 (온라인·풍선 모드에는 없음) ---------- */
let ORBM;
WOW.orbPlace=function(q){ const S=W.S*.72; for(let k=0;k<8;k++){ const s=safeSpot(rnd(-S,S),rnd(-S,S)); let ok=true; for(const a of ACT) if(Math.hypot(a.pos.x-s.x,a.pos.z-s.z)<4) ok=false; for(const o of WOW.orbs) if(o!==q&&o.t<=0&&Math.hypot(o.x-s.x,o.z-s.z)<3) ok=false; q.x=s.x; q.z=s.z; if(ok) break; }
  q.y=1.15; q.t=0; q.fuse=0; q.g.position.set(q.x,q.y,q.z); q.g.visible=true; };
WOW.orbInit=function(){ WOW.orbs=[]; BALG=BALG||new THREE.SphereGeometry(1,12,10); ORBM=ORBM||new THREE.MeshBasicMaterial({color:0xff3d00}); const n=W.S>=24?5:4;
  for(let i=0;i<n;i++){ const g=new THREE.Group(), core=new THREE.Mesh(BALG,ORBM); core.scale.setScalar(.36); const sh=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(),color:0xff6d00,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false})); sh.scale.set(2.3,2.3,1);
    const lb=makeLabel("💣","#fff"); lb.scale.set(2.6,.65,1); lb.position.y=.8; g.add(core,sh,lb); fxG.add(g); const q={g,sh,x:0,y:0,z:0,t:0,fuse:0,by:null,p:rnd(0,6)}; WOW.orbs.push(q); WOW.orbPlace(q); } };
WOW.orbBoom=function(q,by){ if(q.t>0) return; q.t=rnd(10,14); q.fuse=0; q.g.visible=false; explode({wkey:"grenade",a:by||SKY,dm:.9,visual:false},V3(q.x,q.y,q.z)); };

/* ---------- 🌀 순간 이동 발판: 맵 가운데를 사이에 둔 한 쌍 (자리는 맵마다 늘 같아서 온라인에서도 같음) ---------- */
let TPG;
WOW.tpInit=function(){ const S=W.S; let a=null; for(const c of [[.7,-.25],[.75,.3],[.5,-.62],[.8,0],[.3,.75]]){ const s=safeSpot(S*c[0],S*c[1],{}), o=safeSpot(-s.x,-s.z,{}); let ok=Math.hypot(s.x-o.x,s.z-o.z)>S*.8; for(const p of W.pads) if(Math.hypot(p.x-s.x,p.z-s.z)<2.4||Math.hypot(p.x-o.x,p.z-o.z)<2.4) ok=false; if(ok||!a) a=[s,o]; if(ok) break; }
  TPG=TPG||{d:new THREE.CircleGeometry(1,24),r:new THREE.TorusGeometry(.95,.07,8,28)}; WOW.tp=a.map((s,i)=>{ const col=i?0xff4dff:0x00e5ff, g=new THREE.Group(), mm=()=>new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
    const d=new THREE.Mesh(TPG.d,mm()); d.rotation.x=-Math.PI/2; const r1=new THREE.Mesh(TPG.r,mm()), r2=new THREE.Mesh(TPG.r,mm()); r1.rotation.x=Math.PI/2; r1.position.y=.25; r2.rotation.x=Math.PI/2; r2.position.y=.9; r2.scale.setScalar(.7);
    const pl=new THREE.Mesh(pillarGeo(),pillarMat(col)); pl.position.y=1.7; pl.scale.set(1.15,1,1.15); const lb=makeLabel("🌀","#fff"); lb.scale.set(3,.75,1); lb.position.y=2.5; g.add(d,r1,r2,pl,lb); g.position.set(s.x,.07,s.z); worldG.add(g); return {g,r1,r2,x:s.x,z:s.z,col}; }); };
WOW.gameTick=function(dt){ if(!P||M.phase!=="play") return; const now=M.t;
  if(!WOW.tp) WOW.tpInit(); if(!WOW.orbs&&M.type!=="online"&&M.type!=="pop") WOW.orbInit();
  if(WOW.orbs) for(const q of WOW.orbs){ if(q.t>0){ q.t-=dt; if(q.t<=0) WOW.orbPlace(q); continue; } if(q.fuse>0){ q.fuse-=dt; if(q.fuse<=0){ WOW.orbBoom(q,q.by); continue; } } q.g.position.y=q.y+Math.sin(now*2.2+q.p)*.12; const k=1+Math.sin(now*6+q.p)*.12; q.sh.scale.set(2.3*k,2.3*k,1); }
  const T=WOW.tp; for(let i=0;i<2;i++){ const p=T[i]; p.r1.rotation.z+=dt*2.4; p.r2.rotation.z-=dt*3.6; p.r2.position.y=.9+Math.sin(now*2+i)*.25; }
  for(const a of ACT){ if(a.tpT>0){ a.tpT-=dt; continue; } if(!a.alive||a.remote||a.pos.y>1.2) continue;
    for(let i=0;i<2;i++){ const p=T[i]; if(Math.hypot(a.pos.x-p.x,a.pos.z-p.z)<.95){ const o=T[1-i]; _wv.set(p.x,1,p.z); glow(_wv,p.col,4,.35); burst(_wv,p.col,8,5,.14,.5,-3); a.pos.x=o.x; a.pos.z=o.z; a.pos.y=.05; a.tpT=1.8; _wv.set(o.x,1,o.z); glow(_wv,o.col,4.5,.4); ring(_wv,o.col,2.6); burst(_wv,o.col,10,5,.14,.6,-3);
        if(a===P){ tone(300,.28,"sine",.2,1500); tone(1500,.2,"triangle",.1,500,.1); FX.shake=Math.max(FX.shake,.25); WOW.kf=.7; } else if(volAt(a.pos)>.2) tone(500,.2,"sine",.08,1300); break; } } } };

/* ---------- 🌦️ 날씨: 맵을 만들 때 뽑음. 카메라 둘레 상자 안에서만 내리는 점 560~720개 ---------- */
WOW.wxMake=function(m){ if(WOW.wx){ WOW.wx.p.geometry.dispose(); WOW.wx.p.material.dispose(); WOW.wx=null; } if(!(G.set.gfx>0)) return; const k=W.key, r=Math.random(); let kind="";
  if((k==="toy"&&r<.35)||(k==="cloud"&&r<.4)) kind="snow"; else if(k==="neon"&&r<.6) kind="rain"; else if(k==="desert"&&r<.45) kind="sand"; if(!kind) return;
  const D={snow:{n:"❄️ 눈 오는 날",c:0xffffff,s:.5,o:1,vy:2.3,wx:.7,cnt:600},rain:{n:"🌧️ 비 오는 밤",c:0xb5e0ff,s:.34,o:.9,vy:24,wx:1.5,cnt:720},sand:{n:"🏜️ 모래바람",c:0xe8c98a,s:.36,o:.9,vy:.5,wx:10,cnt:560}}[kind];
  const a=new Float32Array(D.cnt*3); for(let i=0;i<D.cnt;i++){ a[i*3]=rnd(-16,16); a[i*3+1]=rnd(0,17); a[i*3+2]=rnd(-16,16); } const g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.BufferAttribute(a,3));
  const p=new THREE.Points(g,new THREE.PointsMaterial({color:D.c,size:D.s,map:glowTex(),transparent:true,opacity:D.o,depthWrite:false,sizeAttenuation:true})); p.frustumCulled=false; worldG.add(p); WOW.wx=Object.assign({p,a,kind},D); };
WOW.wxTick=function(dt,now){ const w=WOW.wx; if(!w) return; const a=w.a, cx=camera.position.x, cz=camera.position.z, n=w.cnt, sn=w.kind==="snow"; dt=Math.min(dt,.05);
  for(let i=0;i<n;i++){ const o=i*3; a[o+1]-=w.vy*dt*(.7+(i%5)*.15); a[o]+=(w.wx+(sn?Math.sin(now*1.3+i)*.8:0))*dt; if(a[o+1]<0){ a[o+1]+=17; } let dx=a[o]-cx, dz=a[o+2]-cz; if(dx>16) a[o]-=32; else if(dx<-16) a[o]+=32; if(dz>16) a[o+2]-=32; else if(dz<-16) a[o+2]+=32; }
  w.p.geometry.attributes.position.needsUpdate=true; };

/* ---------- 🎈 풍선 터뜨리기: 60초, 상대 없음. 금색 +5 · 검은 풍선 −3 · 콤보 5번마다 점수 배수 +1(최대 5배) · 마지막 10초 피버 ---------- */
WOW.startPop=function(){ const map=pick(MAP_KEYS), m=MAPS[map], sp=m.ffa[4]||m.ffa[0]; beginMatch("pop",map); Object.assign(M,{onKill:function(){},rt:60,pop:{score:0,combo:0,cT:0,sp:.5,b:[],n:0,max:0,sx:sp[0],sz:sp[1],fv:0,shown:""}});
  spawnPlayer(sp[0],sp[1],Math.atan2(sp[0],sp[1]),"me"); M.freeze=5.2; UI.score("","",1); UI.timer(60); WOW.startIntro(m.ic+" "+m.n,"🎈 풍선 터뜨리기 · 60초 · 🥇 금색 +5 · 💀 검은 풍선은 쏘지 마요!",null,null); };
WOW.popSpawn=function(){ const st=M.pop, r=Math.random(), L=W.S-2, an=rnd(0,6.283), ds=rnd(6,19), x=clamp(P.pos.x+Math.sin(an)*ds,-L,L), z=clamp(P.pos.z+Math.cos(an)*ds,-L,L);
  const kind=r<.09?2:(r<.21?1:0), col=kind===2?0xffd740:(kind===1?0x1b1b1f:pick([0xff5252,0x40c4ff,0x69f0ae,0xff80ab,0xb388ff,0xffa726])), rr=kind===2?.48:.68;
  BALG=BALG||new THREE.SphereGeometry(1,12,10); const g=new THREE.Group(), b=new THREE.Mesh(BALG,matB(col)); b.scale.set(rr,rr*1.2,rr); const s=new THREE.Mesh(UNIT,matB(0xffffff)); s.scale.set(.03,1.1,.03); s.position.y=-rr*1.2-.55; g.add(b,s);
  if(kind){ const lb=makeLabel(kind===2?"⭐":"💀","#fff"); lb.scale.set(2.4,.6,1); lb.position.y=rr*1.2+.35; g.add(lb); }
  const q={g,x,y:.9,z,r:rr,kind,vy:kind===2?rnd(3,3.8):rnd(1.4,2.3)*(1+(60-M.rt)/90),p:rnd(0,6),x0:x}; g.position.set(x,q.y,z); fxG.add(g); st.b.push(q); };
WOW.popHit=function(q){ const st=M.pop, i=st.b.indexOf(q); if(i<0) return; st.b.splice(i,1); fxG.remove(q.g); _wv.set(q.x,q.y,q.z);
  if(q.kind===1){ st.score=Math.max(0,st.score-3); st.combo=0; boomFx(_wv,2.2,0x7e57c2); SFX.boom(.6); FX.shake=Math.max(FX.shake,.5); floatText(_wv,"−3 💀","#ff5252",1.3,1); return; }
  st.combo=st.cT>0?st.combo+1:1; st.cT=2.2; st.max=Math.max(st.max,st.combo); st.n++; const mul=Math.min(5,1+Math.floor(st.combo/5)), pts=(q.kind===2?5:1)*mul; st.score+=pts;
  burst(_wv,q.kind===2?0xffd740:0xffffff,8,6,.14,.5,8); burst(_wv,pick([0xff5252,0x40c4ff,0x69f0ae,0xff80ab]),6,5,.12,.6,8); glow(_wv,q.kind===2?0xffd740:0xffffff,q.kind===2?3:1.8,.18);
  tone(520+Math.min(st.combo,20)*45,.07,"triangle",.16,900+Math.min(st.combo,20)*60); noise(.05,.16,3000); floatText(_wv,"+"+pts,q.kind===2?"#ffd740":"#fff",q.kind===2?1.5:1.1,.8);
  if(st.combo%5===0) UI.streak("콤보 "+st.combo+"! 점수 "+Math.min(5,1+st.combo/5)+"배"); if(q.kind===2) WOW.kf=.8; };
WOW.popTick=function(dt){ const st=M.pop; if(!st||M.phase!=="play"||M.freeze>0) return; M.rt-=dt; UI.timer(M.rt); if(st.cT>0&&(st.cT-=dt)<=0) st.combo=0;
  if(!P.alive){ placeActor(P,st.sx,st.sz,P.yaw); P.ammo=[magOf(0),magOf(1)]; }
  const fever=M.rt<=10; if(fever&&!st.fv){ st.fv=1; UI.banner("⏰ 피버 타임!","풍선이 쏟아져요",1.4); WOW.say("피버 타임!"); jingle([659,784,988,1319],.08,"square",.13); }
  st.sp-=dt; if(st.sp<=0&&st.b.length<(fever?22:14)){ st.sp=fever?.16:lerp(.6,.34,(60-M.rt)/50); WOW.popSpawn(); }
  for(let i=st.b.length-1;i>=0;i--){ const q=st.b[i]; q.y+=q.vy*dt; q.x=q.x0+Math.sin(M.t*1.5+q.p)*.5; q.g.position.set(q.x,q.y,q.z); if(q.y>16){ fxG.remove(q.g); st.b.splice(i,1); } }
  const tx="🎈 "+st.score+(st.combo>=3?"  ×"+st.combo:""); if(tx!==st.shown){ st.shown=tx; const el=$("scL"); el.style.display=""; el.textContent=tx; }
  if(M.rt<=0) WOW.popEnd(); };
WOW.popEnd=function(){ const st=M.pop, old=G.best.pop||0, nb=st.score>old; for(const q of st.b) fxG.remove(q.g); st.b.length=0; stopMatch(); if(nb) G.best.pop=st.score; G.stat.games++; bump("games",1);
  const r=grant(Math.min(5,Math.floor(st.score/20)),10+Math.min(120,st.score)); nb||st.score>=40?SFX.win():SFX.lose(); if(nb&&old) WOW.say("새 기록!");
  UI.result({title:"🎈 "+st.score+"점"+(nb?" · 새 기록!":""),win:nb||st.score>=40,sub:"풍선 터뜨리기 · 최고 기록 "+Math.max(old,st.score)+"점",lines:[["터뜨린 풍선",st.n],["최고 콤보",st.max]],r,again:"pop"}); };
