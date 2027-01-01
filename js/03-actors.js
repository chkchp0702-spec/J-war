"use strict";
/* ===== J war — 캐릭터 · 피해 · 사격 · 로켓 · 봇 AI ===== */
const ACT = [], PROJ = [], PICK = [];
let P = null, AID = 0;

/* ---------- 캐릭터 모양 (블록 영웅 / 로봇) ---------- */
function makeLabel(txt,col){ const c=document.createElement("canvas"); c.width=256; c.height=64; const x=c.getContext("2d");
  x.font="900 34px 'Malgun Gothic',sans-serif"; x.textAlign="center"; x.textBaseline="middle"; x.lineWidth=7; x.strokeStyle="rgba(0,0,0,.85)"; x.strokeText(txt,128,34); x.fillStyle=col; x.fillText(txt,128,34);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthWrite:false})); s.scale.set(1.9,.475,1); return s; }
/* v48: 한 마디(몸통·머리·팔·다리·총)를 꼭짓점 색 한 덩어리로 — 캐릭터 하나 그리기 47번 → 15번쯤. 외곽선은 같은 덩어리 안의 뒤집은 껍데기 */
let EYEG = null; const FACEM = new THREE.MeshBasicMaterial({vertexColors:true});
function avShadow(v){ const on=QL.shAv; for(const m of v.parts) m.castShadow=on; v.sh.visible=!on; }
function makeAvatar(o){ const g=new THREE.Group(), rb=!!o.robot, C=new THREE.Color(o.col), ol=G.set.gfx>0, parts=[];
  const body=o.col, dark=rb?0x37474f:0x232a3d, skin=rb?0xa7b4bd:0xffd2a6, lite=C.clone().lerp(new THREE.Color(0xffffff),.5).getHex(), gold=0xffd600, eyeC=o.eye||0xff1744;
  const am=new THREE.MeshLambertMaterial({vertexColors:true}); am.userData.dk=dark;
  const mk=(w,h,d,c,x,y,z,par,no)=>{ const q=par||g; (q.userData.bx||(q.userData.bx=[])).push([w,h,d,x,y,z,c,ol&&!no?1:0]); };
  const real=(w,h,d,c,x,y,z,par)=>{ const me=new THREE.Mesh(UNIT,matB(c)); me.scale.set(w,h,d); me.position.set(x,y,z); par.add(me); return me; };   /* 크기가 바뀌는 얼굴 부품만 따로 */
  const piv=(x,y,z)=>{ const p=new THREE.Group(); p.position.set(x,y,z); g.add(p); return p; };
  mk(.62,.6,.34,body,0,.95,0); mk(.64,.1,.36,dark,0,.69,0,null,1); mk(.3,.2,.02,lite,0,1.05,-.176,null,1); mk(.4,.42,.16,dark,0,.98,.25);   /* 몸통 · 허리띠 · 가슴 장식 · 배낭 */
  mk(.25,.1,.25,lite,-.42,1.27,0,null,1); mk(.25,.1,.25,lite,.42,1.27,0,null,1);                                                         /* 어깨 보호대 */
  const headG=piv(0,1.27,0), h=o.hat||0, fg=new THREE.Group(); headG.add(fg); mk(.46,.46,.46,skin,0,.25,0,headG);
  let face=null;   /* v43: 얼굴 — 눈 깜빡임·맞으면 찡그림·아웃되면 X 눈 */
  if(rb){ face={ey:[real(.36,.1,.03,eyeC,0,.3,-.236,fg)],xs:[],rb:1}; mk(.05,.2,.05,dark,0,.58,0,headG,1); mk(.1,.1,.1,eyeC,0,.7,0,headG,1); mk(.5,.08,.5,dark,0,.46,0,headG,1); mk(.14,.14,.02,eyeC,0,1.0-1.27+.0,-.18,null,1); }
  else { const ey=[], xs=[]; EYEG=EYEG||bakeBoxes([[.12,.13,.02,-.11,0,0,0xffffff,0],[.065,.085,.025,-.11,-.01,-.005,0x15171f,0],[.12,.13,.02,.11,0,0,0xffffff,0],[.065,.085,.025,.11,-.01,-.005,0x15171f,0]]);
    { const e=new THREE.Mesh(EYEG,FACEM); e.position.set(0,.3,-.235); fg.add(e); ey.push(e); }   /* 두 눈을 한 덩어리로(같이 깜빡임) */
    [-.11,.11].forEach(x=>{ const X=new THREE.Group(); X.position.set(x,.3,-.24); X.visible=false; fg.add(X); [.785,-.785].forEach(r=>{ real(.15,.035,.02,0x15171f,0,0,0,X).rotation.z=r; }); xs.push(X); });
    face={ey,xs,mo:real(.16,.035,.02,0x7a3b2e,0,.13,-.235,fg)};
    if(h===0||h>=3&&h<=5){ const hair=o.hair||0x4e342e; mk(.5,.13,.5,hair,0,.5,0,headG); mk(.5,.2,.1,hair,0,.4,.21,headG,1); } }
  if(h===1){ mk(.5,.14,.5,body,0,.55,0,headG); mk(.5,.05,.25,body,0,.5,-.34,headG); }
  else if(h===2){ mk(.48,.1,.48,gold,0,.53,0,headG); [-.17,0,.17].forEach(x=>mk(.1,.14,.1,gold,x,.63,-.17,headG,1)); [-.17,.17].forEach(x=>mk(.1,.14,.1,gold,x,.63,.17,headG,1)); }
  else if(h===3){ [-.17,.17].forEach(x=>mk(.1,.24,.1,0xd50000,x,.68,0,headG,1)); }
  else if(h===4){ mk(.04,.3,.04,dark,0,.7,0,headG,1); mk(.11,.11,.11,0x00e5ff,0,.88,0,headG,1); }
  else if(h===5){ mk(.44,.05,.44,gold,0,.76,0,headG,1); }
  else if(h===6){ mk(.6,.05,.6,dark,0,.5,0,headG); mk(.4,.3,.4,dark,0,.67,0,headG); }
  /* v29: 팔꿈치·무릎 관절 — 「선명하게」 이상에서만 팔·다리를 두 마디로 나눔 */
  const jt=(p,y)=>{ const j=new THREE.Group(); j.position.y=y; p.add(j); return j; };
  const legL=piv(-.16,.62,0), legR=piv(.16,.62,0), kn=[legL,legR].map(p=>{ const j=jt(p,-.26); if(ol){ mk(.26,.28,.28,dark,0,-.13,0,p); mk(.25,.26,.27,dark,0,-.12,0,j); mk(.28,.13,.38,lite,0,-.295,-.04,j); } else { mk(.26,.5,.28,dark,0,-.25,0,p); mk(.28,.13,.38,lite,0,-.555,-.04,p); } return j; });
  const armL=piv(-.42,1.2,0), armR=piv(.42,1.2,0), el=[armL,armR].map(p=>{ const j=jt(p,-.2); if(ol){ mk(.2,.25,.2,body,0,-.085,0,p); mk(.19,.22,.19,body,0,-.105,0,j); mk(.18,.14,.18,skin,0,-.28,0,j,1); } else { mk(.2,.44,.2,body,0,-.19,0,p); mk(.18,.14,.18,skin,0,-.48,0,p,1); } return j; });
  const kb=[o.col,rb?1:0,h,ol?1:0,o.hair||0,eyeC].join("_"); let jn=0;
  for(const q of [g,headG,legL,legR,kn[0],kn[1],armL,armR,el[0],el[1]]){ const L=q.userData.bx; jn++; if(!L||!L.length) continue; const me=new THREE.Mesh(bakeBoxes(L,"av"+kb+"_"+jn),am); q.add(me); parts.push(me); q.userData.bx=null; }
  let gun=null; if(!o.melee){ gun=new THREE.Group(); gun.userData.pr=parts; armR.add(gun); avGun(gun,o.wkey||"rifle",am,ol); }
  const sh=new THREE.Mesh(BLOBG||(BLOBG=new THREE.CircleGeometry(.5,14)),BLOBM); sh.rotation.x=-Math.PI/2; sh.position.y=.025; g.add(sh);
  const label=makeLabel(o.name||"",o.lcol||"#fff"); label.position.y=2.28; g.add(label);
  const bar=new THREE.Sprite(new THREE.SpriteMaterial({color:0x111111,depthWrite:false})); bar.scale.set(1.04,.13,1); bar.position.y=2.02; g.add(bar);
  const fill=new THREE.Sprite(new THREE.SpriteMaterial({color:o.fcol||0xff5252,depthWrite:false})); fill.scale.set(1,.09,1); fill.position.set(0,2.02,0); fill.renderOrder=2; g.add(fill);
  g.scale.setScalar(o.scale||1); g.rotation.order="YXZ";
  const v={g,headG,legL,legR,armL,armR,knL:kn[0],knR:kn[1],elL:el[0],elR:el[1],gun,face,fg,mats:[am],label,bar,fill,sh,parts}; avShadow(v); return v; }
let BLOBG = null; const BLOBM = new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.28,depthWrite:false});

function newActor(o){ const a=Object.assign({id:"a"+(++AID),name:"",team:0,pos:V3(),vel:V3(),yaw:0,pitch:0,scale:1,hp:100,maxhp:100,alive:true,ground:false,wall:false,
    inv:0,slowT:0,hurtT:0,walk:0,kick:0,isBot:false,remote:false,wkey:"rifle",kills:0,deaths:0,streak:0,dmgMul:1,fAcc:0,fT:0,speed:5.7},o);
  a.r=.38*a.scale; a.h=1.75*a.scale;
  if(!o.noAv){ a.av=makeAvatar({col:a.col||0x2979ff,hat:a.hat,robot:a.robot,eye:a.eye,melee:a.melee,wkey:a.wkey,name:a.name,scale:a.scale,lcol:a.lcol,fcol:a.fcol}); a.av.g.position.copy(a.pos); actG.add(a.av.g); }
  ACT.push(a); return a; }
function removeActor(a){ const i=ACT.indexOf(a); if(i>=0) ACT.splice(i,1); if(a.av){ actG.remove(a.av.g); a.av.mats.forEach(m=>m.dispose()); a.av.label.material.map.dispose(); a.av.label.material.dispose(); a.av.bar.material.dispose(); a.av.fill.material.dispose(); } }
function clearActors(){ while(ACT.length) removeActor(ACT[0]); P=null; for(const p of PROJ) fxG.remove(p.m); PROJ.length=0; for(const p of PICK) fxG.remove(p.m); PICK.length=0; if(typeof M!=="undefined") boxClear(); }
function hostile(a,b){ return a!==b && a.team!==b.team; }
function eyeOf(a,out){ return out.set(a.pos.x,a.pos.y+1.52*a.scale,a.pos.z); }
function dirFrom(yaw,pitch,out){ const cp=Math.cos(pitch); return out.set(-Math.sin(yaw)*cp,Math.sin(pitch),-Math.cos(yaw)*cp); }

/* v28: 🔥 연속 아웃 현상금 — 3연속 아웃한 캐릭터 머리 위에 불꽃 표시(연속 수가 바뀔 때만 그림을 새로 만듦) */
function fireMark(a,v){ const n=a===P?0:(a.streak||0); if(n<3){ if(v.fire) v.fire.visible=false; return; }
  if(!v.fire||v.fireN!==n){ if(v.fire){ v.g.remove(v.fire); v.fire.material.map.dispose(); v.fire.material.dispose(); } v.fire=makeLabel("🔥"+n+"연속",n>=5?"#ff5252":"#ffab40"); v.fire.position.y=2.62; v.fire.scale.set(1.5,.375,1); v.g.add(v.fire); v.fireN=n; }
  v.fire.visible=true; }
/* v34: ⏰ 마지막 15초 — 살아 있는 모두의 머리 위에 벽 너머로도 보이는 ▼ 표시(우리 편 초록 · 상대 빨강, 한 번만 만들어 돌려 씀) */
function pingMark(a,v){ if(!(M.hunt&&M.type==="duel"&&M.phase==="play")||a===P){ if(v.ping) v.ping.visible=false; return; }
  if(!v.ping){ v.ping=makeLabel("▼",P&&a.team===P.team?"#69f0ae":"#ff5252"); const m=v.ping.material; m.depthTest=false; m.fog=false; m.sizeAttenuation=false; v.ping.renderOrder=9; v.g.add(v.ping); }
  const k=1+.18*Math.sin(M.t*9); v.ping.position.y=2.9+.1*Math.sin(M.t*4.5); v.ping.scale.set(.64*k,.16*k,1); v.ping.visible=true; }
/* v39: 상대·친구 손에 든 총 — 총 종류마다 다른 모양(앞쪽 = 팔의 -y, 아래 = +z). 「가볍게」는 큰 덩어리만, 「선명하게」는 조준경·총열 같은 작은 부품까지 */
function avGun(gun,k,am,ol){ while(gun.children.length) gun.remove(gun.children[0]); gun.userData.k=k; const w=WEAPONS[k]||WEAPONS.rifle, C=w.col, L=0xcfd8dc, Y=0xffd740, dark=am.userData.dk||0x232a3d, bx=[];
  const b=(len,wd,ht,c,al,up,x,det,out)=>{ if(det&&!ol) return; bx.push([wd,len,ht,x||0,-.5-al,-.03-up,c,ol&&out?1:0]); };
  b(.12,.08,.22,dark,0,-.13);                                                                     /* 손잡이(모든 총) */
  if(k==="pistol"){ b(.3,.1,.13,C,.1,.02,0,0,1); b(.05,.04,.04,dark,.27,.02,0,1); }
  else if(k==="shotgun"){ b(.46,.13,.16,C,.18,.02,0,0,1); b(.34,.07,.07,dark,.5,.05); b(.16,.12,.11,L,.42,-.06,0,1); b(.2,.1,.15,dark,-.13,-.02,0,1); }
  else if(k==="burst"){ b(.56,.1,.15,C,.22,.01,0,0,1); b(.3,.05,.05,dark,.62,.02); b(.2,.07,.08,dark,.22,.13,0,1); b(.06,.09,.09,0x80deea,.11,.13,0,1); b(.07,.08,.17,dark,.25,-.13,0,1); }
  else if(k==="launcher"){ b(.62,.21,.21,C,.26,.04,0,0,1); b(.06,.25,.25,dark,.6,.04); b(.06,.25,.25,dark,-.02,.04,0,1); b(.12,.05,.1,Y,.2,.18,0,1); }
  else if(k==="sniper"){ b(.62,.09,.13,C,.24,0,0,0,1); b(.42,.04,.04,dark,.74,.02); b(.32,.08,.08,dark,.22,.14); b(.04,.1,.1,0x4fc3f7,.06,.14,0,1); b(.22,.09,.15,dark,-.15,-.01,0,1); b(.06,.08,.18,dark,.42,-.1,0,1); }
  else if(k==="minigun"){ b(.3,.2,.2,C,.12,.03,0,0,1); [[-.05,0],[.05,0],[0,.07],[0,-.07]].forEach((q,i)=>b(.46,.045,.045,dark,.5,.03+q[1],q[0],i>1)); b(.05,.19,.19,Y,.68,.03,0,1); b(.16,.16,.15,L,.1,-.16,0,1); }
  else if(k==="rainbow"){ b(.5,.11,.16,C,.2,.02,0,0,1); b(.26,.06,.06,0xffffff,.56,.02); b(.3,.03,.18,0x00e5ff,.2,.08,.07,1); b(.3,.03,.18,0xffea00,.2,.08,-.07,1); b(.1,.13,.13,0xe040fb,.02,.02,0,1); }
  else { b(.46,.11,.16,C,.18,.02,0,0,1); b(.28,.05,.05,dark,.52,.02); b(.08,.08,.17,dark,.2,-.13); b(.18,.09,.13,dark,-.12,-.01,0,1); b(.1,.05,.06,dark,.12,.11,0,1); }   /* 돌격소총 */
  const me=new THREE.Mesh(bakeBoxes(bx,"gun"+k+"_"+(ol?1:0)+"_"+dark),am); me.castShadow=QL.shAv; gun.add(me); const pr=gun.userData.pr; if(pr){ const i=pr.indexOf(gun.userData.me); if(i>=0) pr.splice(i,1); pr.push(me); } gun.userData.me=me; }
function updateAvatar(a,dt){ const v=a.av; if(!v) return; if(a===P&&!(a.dance&&a.alive)&&!WOW.rep){ v.g.visible=false; return; } if(!a.alive){ a.dance=null; if(a.deadT>0){ a.deadT-=dt; v.g.visible=true; v.sh.visible=false; v.label.visible=v.bar.visible=v.fill.visible=false; if(v.fire) v.fire.visible=false; if(v.ping) v.ping.visible=false; faceUp(a,v,dt,1);
      if(a.fl){ const f=a.fl; f.y-=20*dt; v.g.position.x+=f.x*dt; v.g.position.z+=f.z*dt; v.g.position.y=Math.max(a.pos.y,v.g.position.y+f.y*dt); v.g.rotation.x-=dt*11; v.g.rotation.z+=dt*6*f.s; v.g.scale.setScalar(a.scale*clamp(a.deadT/.3,.25,1));   /* v20: 뒤로 붕 날아가다 별가루로 펑 */
        if(a.deadT<=0){ _fp.copy(v.g.position); _fp.y+=.8; WOW.poof(_fp,a.col||0xffffff); a.fl=null; v.g.visible=false; } }
      else { const k=1-a.deadT/.6; v.g.rotation.x=Math.min(1.5,k*2.4); v.g.position.y=a.pos.y-Math.max(0,k-.7)*2.5; } } else v.g.visible=false; return; }
  v.g.visible=!(a.inv>0&&Math.floor(a.inv*10)%2===0); v.label.visible=true;
  { const cx=a.pos.x-camera.position.x, cz=a.pos.z-camera.position.z, near=cx*cx+cz*cz<34*34; v.fg.visible=near; v.sh.visible=!QL.shAv&&near; }   /* v48: 34걸음 넘게 멀면 눈·입·발밑 그림자는 안 그림(어차피 안 보임) */ fireMark(a,v); pingMark(a,v); v.g.rotation.x=0; v.g.scale.x=v.g.scale.z=a.scale; v.g.scale.y=a.scale*(a.hsc||1);
  v.g.position.copy(a.pos); v.g.rotation.y=a.yaw; const sp=Math.hypot(a.vel.x,a.vel.z); a.walk+=dt*sp*2.3; const run=Math.min(1,sp/4), sw=Math.sin(a.walk)*run*.8;
  if(a.kick>0) a.kick=Math.max(0,a.kick-dt*7);
  if(v.gun&&v.gun.userData.k!==a.wkey&&WEAPONS[a.wkey]&&a.wkey!=="knife") avGun(v.gun,a.wkey,v.mats[0],G.set.gfx>0);   /* 총 룰렛·총 바꾸기에서 총이 바뀌면 모양도 */
  if(!a.dance&&v.dz){ v.dz=0; v.armR.rotation.z=0; v.armL.rotation.y=v.armR.rotation.y=0; v.legL.rotation.z=v.legR.rotation.z=0; v.headG.rotation.y=v.headG.rotation.z=0; v.g.rotation.z=0; if(v.gun) v.gun.visible=true; }
  /* 자세: 달릴 때 몸 기울기·들썩임 / 공중에서 다리 벌리기 / 착지 때 움찔 / 쏠 때 반동 / 서 있을 때 숨쉬기 (춤출 때는 pz=0 으로 끔) */
  const pz=a.dance?0:1, sy=Math.sin(a.yaw), cy=Math.cos(a.yaw), q=Math.min(1,dt*10), vy=v.py===undefined||dt<=0?0:(a.pos.y-v.py)/dt; v.py=a.pos.y;
  const inAir=(a.remote?Math.abs(vy)>1.2:!a.ground)?1:0; if(inAir) v.airT=(v.airT||0)+dt; else { if(v.airT>.28) v.land=1; if(v.airT>.5&&a!==P&&volAt(a.pos)>.3) stepFx(a.pos.x,a.pos.y+.04,a.pos.z,0); v.airT=0; }
  v.air=(v.air||0)+(inAir*pz-(v.air||0))*Math.min(1,dt*12); v.land=Math.max(0,(v.land||0)-dt*4.5); if(v.bt===undefined) v.bt=Math.random()*6; v.bt+=dt;
  v.lx=(v.lx||0)+(clamp((a.vel.x*sy+a.vel.z*cy)/6,-1,1)*.13-(v.lx||0))*q; v.lz=(v.lz||0)+(clamp((a.vel.z*sy-a.vel.x*cy)/6,-1,1)*.1-(v.lz||0))*q;
  const air=v.air, up=clamp(vy/7,-1,1), ld=Math.sin(v.land*Math.PI)*pz, br=Math.sin(v.bt*2.3)*.016*(1-run)*pz, kb=a.kick*pz, gx=sw*(1-air), bx=(v.lx-kb*.035)*pz, as=Math.sin(a.walk*2)*.045*run*pz;
  v.g.rotation.x=bx; if(pz) v.g.rotation.z=v.lz; v.g.position.y+=(Math.abs(Math.sin(a.walk))*.05*run*(1-air)-ld*.07)*a.scale*pz; v.g.scale.y*=1-ld*.1;
  v.legL.rotation.x=gx+air*(.5+.25*up)+ld*.22; v.legR.rotation.x=-gx-air*(.4-.1*up)-ld*.22; v.headG.rotation.x=a.pitch*.7-bx+br; v.armR.position.z=kb*.05; v.armL.position.z=kb*.03;
  if(!a.dance){ const lb=v.legL.rotation.x, rb=v.legR.rotation.x; v.knL.rotation.x=-(clamp(-lb,0,1)*1.15+Math.max(0,lb)*.3+.12*run+air*.75+ld*.5); v.knR.rotation.x=-(clamp(-rb,0,1)*1.15+Math.max(0,rb)*.3+.12*run+air*.75+ld*.5);   /* v29: 무릎 — 뒤로 간 다리는 접히고 공중에선 웅크림 */
    const me=a.melee?.35+.85*run+air*.4:0; v.elL.rotation.x=me; v.elR.rotation.x=me; }   /* 팔꿈치 — 총 든 팔은 곧게(총이 손에서 안 떨어지게), 칼 든 캐릭터는 달릴 때 굽힘 */
  if(a.melee){ v.armL.rotation.x=-sw+a.kick*2+air*.6; v.armR.rotation.x=sw+a.kick*2+air*.6; } else { v.armR.rotation.x=Math.PI/2+a.pitch+a.kick*.25-bx+as+br; v.armL.rotation.x=Math.PI/2+a.pitch-.1-bx+as*.8+br+kb*.16; v.armL.rotation.z=-.45; }
  if(a.hurtT>0){ a.hurtT-=dt; v.mats[0].color.setScalar(a.hurtT>0?3.2:1); }   /* 맞으면 하얗게 번쩍 — 색을 밝혀서 외곽선은 그대로 남음 */
  else if(a.slowT>0) v.mats[0].emissive.setRGB(0,.25,.45); else if(v.mats[0].emissive.b>0) v.mats[0].emissive.setScalar(0);
  const show=!!P&&hostile(a,P); v.bar.visible=v.fill.visible=show; if(show) v.fill.scale.x=Math.max(.001,a.hp/a.maxhp);
  faceUp(a,v,dt,0); if(a.dance) dancePose(a,v,dt); }
/* v43: 얼굴 — 2~5초마다 눈 깜빡, 맞으면 0.45초 동안 눈을 찡그리고 입을 「오」, 춤추면 활짝 웃음, 아웃되면 X 눈(로봇은 눈빛이 가늘어짐). 크기만 바꿔서 그리기 수는 그대로(X 눈은 아웃된 동안만 +4) */
function faceUp(a,v,dt,dead){ const f=v.face; if(!f) return; const sy=f.rb?.1:1;
  if(dead){ if(f.dead) return; f.dead=1; f.ey.forEach(e=>{ if(f.rb) e.scale.y=.025; else e.visible=false; }); f.xs.forEach(x=>x.visible=true); if(f.mo) f.mo.scale.set(.1,.07,.02); return; }
  if(f.dead){ f.dead=0; f.ey.forEach(e=>e.visible=true); f.xs.forEach(x=>x.visible=false); }
  if(a.hurtT>0) f.ou=.45; else if(f.ou>0) f.ou-=dt;
  if(f.bk===undefined) f.bk=1+Math.random()*3; f.bk-=dt; if(f.bk<-.13) f.bk=2+Math.random()*3;
  const k=f.ou>0?.3:f.bk<0?.12:1; f.ey.forEach(e=>{ e.scale.y+=(k*sy-e.scale.y)*Math.min(1,dt*30); });
  if(f.mo){ if(f.ou>0) f.mo.scale.set(.11,.085,.02); else if(a.dance) f.mo.scale.set(.2,.06,.02); else f.mo.scale.set(.16,.035,.02); } }

/* ---------- 💃 춤 (등급 1 초록: 표현 · 2 파랑: 춤 · 3 빨강: 실감 나는 춤) ---------- */
const _dp = {}, ease = u => { u=clamp(u,0,1); return u*u*(3-2*u); };
const DSONG = {wave:[523,659,784,659],disco:[392,523,392,659],jump:[523,784,523,1047],spin:[440,554,659,880],robot:[330,330,494,330]};
function startDance(a,id,g,loud){ if(!a||!a.alive) return; a.dance={id,g:clamp(g|0,1,3),t:0,fx:0}; if(loud||a===P||volAt(a.pos)>.3){ const n=DSONG[id]||DSONG.wave, v=loud||a===P?.1:.05, k=a.dance.g;
    if(k===1) jingle(n.slice(0,2),.12,"triangle",v); else for(let r=0;r<(k===2?2:4);r++) n.forEach((f,i)=>tone(f*(r%2&&k===3?1.25:1),.2,r%2?"square":"triangle",v,0,(r*4+i)*(k===2?.5:.44))); } }
function dancePose(a,v,dt){ const d=a.dance, g=d.g, T=DGRADE[g].sec; d.t+=dt; if(d.t>=T){ a.dance=null; return; } const t=d.t, PI=Math.PI, S=Math.sin, o=_dp;
  o.aLx=o.aRx=o.aLz=o.aRz=o.lLx=o.lRx=o.lLz=o.lRz=o.hx=o.hy=o.hz=o.by=o.bz=o.bx=o.hop=0; o.eL=o.eR=.3; o.kL=o.kR=null; const fin=ease((T-t)/.3)*ease(t/.25);   /* 처음과 끝은 부드럽게 */
  if(d.id==="wave"){
    if(g===1){ o.aRz=2.5+S(t*11)*.35; o.hz=S(t*11)*.07; o.eR=.55+S(t*11)*.5; }
    else if(g===2){ o.aRz=2.5+S(t*11)*.35; o.eR=.55+S(t*11)*.5; o.aLz=-.35; o.bz=S(t*5)*.12; o.hop=Math.abs(S(t*5))*.08; o.lLz=-.08-Math.max(0,S(t*5))*.2; o.lRz=.08+Math.max(0,-S(t*5))*.2; o.hz=S(t*5)*.1; }
    else if(t<2.4){ o.aRz=2.4+S(t*10)*.4; o.aLz=-(2.4+S(t*10+PI)*.4); o.eR=.5+S(t*10)*.45; o.eL=.5+S(t*10+PI)*.45; o.bz=S(t*4.5)*.16; o.hop=Math.abs(S(t*4.5))*.12; o.lLx=S(t*4.5)*.5; o.lRx=-S(t*4.5)*.5; o.hz=S(t*4.5)*.12; }
    else if(t<4.8){ const w=t*6; o.aRz=1.57+S(w)*.7; o.aLz=-(1.57+S(w+PI)*.7); o.eR=.6+S(w+1.2)*.55; o.eL=.6+S(w+PI+1.2)*.55; o.bz=S(w)*.18; o.by=S(t*1.5)*.5; o.hop=Math.abs(S(w))*.1; o.lLz=-.2; o.lRz=.2; o.hz=-S(w)*.15; o.hy=S(t*3)*.3; }
    else if(t<6){ const u=ease((t-4.8)/1.2); o.by=u*PI*2; o.aRz=2.8; o.aLz=-2.8; o.eL=o.eR=.05; o.hop=S(u*PI)*.35; o.lLx=S(u*PI)*.4; }
    else { o.aRz=2.6+S(t*12)*.25; o.aLz=-.5; o.aLx=-.3; o.bz=.1; o.hz=.18; o.lRz=.25; } }
  else if(d.id==="disco"){
    if(g===1){ o.aRz=2.45; o.aLz=-.55; o.aLx=-.2; o.bz=-.08; o.hop=Math.abs(S(t*6))*.04; o.hx=.25; }
    else if(g===2){ const up=Math.floor(t*2)%2===0, k=ease((t*2%1)*3); o.aRz=up?lerp(-.5,2.45,k):lerp(2.45,-.5,k); o.aRx=up?lerp(1.1,0,k):lerp(0,1.1,k); o.aLz=-.55; o.hop=Math.abs(S(t*PI*2))*.08; o.bz=S(t*PI*2)*.1; o.hx=up?.2:-.15; }
    else if(t<4.4||t>=5.6&&t<6.4){ const bt=t*2.3, i=Math.floor(bt)%4, k=ease((bt%1)*3.5); o.bz=S(bt*PI)*.17; o.by=S(bt*PI/2)*.45; o.hop=-Math.abs(S(bt*PI))*.07; o.lLz=-.28; o.lRz=.28; o.lLx=S(bt*PI)*.18; o.lRx=-S(bt*PI)*.18;
      if(i===0){ o.aRz=lerp(-.5,2.45,k); o.aRx=lerp(1.1,0,k); o.aLz=-.55; } else if(i===1){ o.aRz=lerp(2.45,-.5,k); o.aRx=lerp(0,1.1,k); o.aLz=-.55; } else if(i===2){ o.aLz=-lerp(-.5,2.45,k); o.aLx=lerp(1.1,0,k); o.aRz=.55; } else { o.aLz=-lerp(2.45,-.5,k); o.aLx=lerp(0,1.1,k); o.aRz=.55; }
      o.hy=(i<2?-.3:.3); o.hx=i%2?-.12:.22; o.hz=S(bt*PI)*.1; }
    else if(t<5.6){ const u=ease((t-4.4)/1.2); o.by=u*PI*4; o.aRz=1.5; o.aLz=-1.5; o.hop=.1; o.lLz=-.1; o.lRz=.1; }
    else { o.aRz=2.5; o.aLz=-1.0; o.aLx=.3; o.bz=-.14; o.lLz=-.35; o.lRz=.15; o.hx=.3; o.hy=.25; } }
  else if(d.id==="jump"){
    if(g===1){ const u=clamp(t/.75,0,1), k=S(u*PI); o.hop=k*.9; o.aRz=k*2.6; o.aLz=-k*2.6; o.lLx=-k*.5; o.lRx=-k*.5; if(t>.75){ const q=clamp((t-.75)/.3,0,1); o.hop=-S(q*PI)*.1; } }
    else { const jack=(sp,amp)=>{ const ph=t*PI*2*sp, k=(1-Math.cos(ph))/2; o.aRz=.2+k*2.5; o.aLz=-(.2+k*2.5); o.lLz=-k*.5; o.lRz=k*.5; o.hop=Math.abs(S(ph/2))*amp; o.hx=k*.15; };
      if(g===2||t<2.6) jack(1.6,.35);
      else if(t<4.2){ const u=(t-2.6)/1.6; if(u<.2){ const q=u/.2; o.hop=-q*.22; o.lLx=q*.5; o.lRx=q*.5; o.aLx=o.aRx=-q*.8; } else { const q=(u-.2)/.8, k=S(q*PI); o.hop=k*1.9; o.by=ease(q)*PI*2; o.lLx=o.lRx=k*1.1; o.aRz=k*2.7; o.aLz=-k*2.7; o.bx=-k*.25; } }
      else if(t<5.8) jack(2.3,.42);
      else { const q=ease((t-5.8)/.35); o.hop=-q*.3; o.lLx=q*1.2; o.lRx=-q*.55; o.aRz=q*1.9; o.aLz=-q*1.9; o.hx=q*.3; o.bz=S(t*14)*.01; } } }
  else if(d.id==="spin"){
    if(g===1){ const u=ease(t/1.3); o.by=u*PI*2; o.aRz=S(u*PI)*.9; o.aLz=-S(u*PI)*.9; o.hop=S(u*PI)*.15; }
    else if(g===2){ o.by=t*5.2; o.aRz=1.4; o.aLz=-1.4; o.hop=Math.abs(S(t*5.2))*.08; o.lRx=.35; o.hx=.15; }
    else if(t<2.2){ const u=t/2.2; o.by=u*u*PI*10; o.aRz=1.45-u*.3; o.aLz=-(1.45-u*.3); o.bz=.08; o.lRx=.3+u*.5; o.hop=.06; }
    else if(t<3.2){ const q=ease((t-2.2)/.2); o.by=PI*10; o.aRz=lerp(1.2,2.85,q); o.aLz=-lerp(1.2,2.85,q); o.hx=q*.4; o.lLz=-.3*q; o.lRz=.3*q; o.hop=S(clamp((t-2.2)/.25,0,1)*PI)*.2; }
    else if(t<5.4){ const u=(t-3.2)/2.2; o.by=PI*10-ease(u)*PI*8; o.aRz=1.57; o.aLz=-1.57; o.lRx=1.05; o.hop=.1+Math.abs(S(u*PI*8))*.05; o.bz=S(u*PI*8)*.05; o.hy=-.3; }
    else { const u=(t-5.4)/1.8, q=ease(u/.5); o.by=PI*2+ease(clamp(u*2,0,1))*PI*2; o.bx=-S(clamp((u-.45)/.55,0,1)*PI)*.75; o.aRz=lerp(1.57,1.2,q); o.aLz=-lerp(1.57,1.2,q); o.aLx=o.aRx=-S(clamp((u-.45)/.55,0,1)*PI)*.5; o.lRx=-S(clamp((u-.45)/.55,0,1)*PI)*.5; } }
  else {   /* robot: 딱딱 끊어지는 움직임 */
    const POSE=[[1.57,0,0,0,-.5,0,0],[1.57,0,1.57,0,.5,0,0],[0,2.2,1.57,0,.5,.15,.3],[0,2.2,0,-2.2,0,0,0],[1.57,1.57,1.57,-1.57,-.6,0,-.3],[3.0,0,0,0,0,-.2,0],[3.0,0,3.0,0,.6,.2,.3],[.8,.6,.8,-.6,0,0,0]];   /* aRx aRz aLx aLz 고개 기울기 몸돌리기 */
    if(g===1){ const k=ease(t/.18); o.aRx=1.57*k; o.aRz=0; o.hy=t>.6?(t>1.1?.5:-.5):0; o.hop=t<.2?S(t/.2*PI)*.04:0; }
    else { const sp=g===2?2.4:3, bt=t*sp, n=g===2?4:8, i=Math.floor(bt)%n, j=(i+n-1)%n, k=clamp((bt%1)*5,0,1), A=POSE[j], B=POSE[i];
      o.aRx=lerp(A[0],B[0],k); o.aRz=lerp(A[1],B[1],k); o.aLx=lerp(A[2],B[2],k); o.aLz=lerp(A[3],B[3],k); o.hy=lerp(A[4],B[4],k); o.hop=k<1?S(k*PI)*.03:0;
      if(g===3){ o.bz=lerp(A[5],B[5],k); o.by=lerp(A[6],B[6],k)*1.6; const w=Math.floor(bt)%2?1:-1, wk=t>3.6&&t<6; o.lLx=wk?w*.5*k:0; o.lRx=wk?-w*.5*k:0; o.hz=lerp(A[5],B[5],k)*-.8;
        if(t>6.4){ const q=clamp((t-6.4)/.25,0,1); o.bx=-.6*q; o.aRx=o.aLx=.3*q; o.aRz=o.aLz=0; o.hx=-.5*q; o.hy=0; o.by=0; o.lLx=o.lRx=0; } } } }
  if(d.id==="disco"){ o.eR=o.aRz>1.5?.05:.35+o.aRx*.6; o.eL=o.aLz<-1.5?.05:.35+o.aLx*.6; }   /* v29: 디스코 — 위로 찌르는 팔은 쭉, 내린 팔은 굽힘 */
  else if(d.id==="robot"){ o.eR=Math.max(0,1.45-o.aRx*.47); o.eL=Math.max(0,1.45-o.aLx*.47); }   /* 로봇 — 팔꿈치 직각 */
  else if(d.id==="spin"||d.id==="jump"&&g>1) o.eL=o.eR=.12;   /* 팔 벌리기는 쭉 */
  const kq=Math.max(0,-o.hop)*3.2; if(o.kL===null) o.kL=-Math.min(1.7,Math.abs(o.lLx)*.95+kq); if(o.kR===null) o.kR=-Math.min(1.7,Math.abs(o.lRx)*.95+kq);   /* 무릎 — 다리를 들면 접히고 쪼그리면 굽힘 */
  v.elL.rotation.x=o.eL*fin; v.elR.rotation.x=o.eR*fin; v.knL.rotation.x=o.kL*fin; v.knR.rotation.x=o.kR*fin;
  const f=fin; v.armR.rotation.x=o.aRx*f; v.armR.rotation.z=o.aRz*f; v.armL.rotation.x=o.aLx*f; v.armL.rotation.z=o.aLz*f; v.legL.rotation.x=o.lLx*f; v.legR.rotation.x=o.lRx*f; v.legL.rotation.z=o.lLz*f; v.legR.rotation.z=o.lRz*f;
  v.headG.rotation.x=o.hx*f; v.headG.rotation.y=o.hy*f; v.headG.rotation.z=o.hz*f; v.g.rotation.y=a.yaw+o.by; v.g.rotation.z=o.bz*f; v.g.rotation.x=o.bx*f; v.g.position.y=a.pos.y+o.hop*f; if(v.gun) v.gun.visible=false; v.dz=1; v.g.visible=true;
  if(g===3){ d.fx-=dt; if(d.fx<=0){ d.fx=.22; _fp.set(a.pos.x+rnd(-.7,.7),a.pos.y+rnd(.3,2.1),a.pos.z+rnd(-.7,.7)); burst(_fp,pick([0xff5252,0xffd740,0xff80ab,0xffffff]),2,1.6,.09,.6,-2); } } }

/* ---------- 피해 ---------- */
const _fp = V3();
function hitFeedback(t,amt,info){ if(P&&!(P.supT>0)) P.sup=Math.min(100,P.sup+amt*.3); t.fAcc+=amt; t.hurtT=.12; if(info.head) t.fHead=1;
  if(performance.now()-t.fT>110){ t.fT=performance.now(); _fp.set(t.pos.x,t.pos.y+1.9*t.scale,t.pos.z); { const n=Math.round(t.fAcc), hd=t.fHead; floatText(_fp,String(n),hd?"#ffd740":n>=40?"#ffe0b2":"#fff",hd?25:n>=40?21:17,hd?.85:.7,hd?"dh":n>=40?"dn big":"dn"); } t.fAcc=0;
    if(t.fHead) SFX.head(); else SFX.hit(); UI.hitmark(t.fHead?"h":""); t.fHead=0; } }
function damage(t,amt,by,info){ info=info||{}; if(!t.alive) return;
  if(t.remote){ if(by===P&&!(t.inv>0)&&M.phase==="play"){ NET.send({t:"hit",to:t.id,d:Math.round(amt*10)/10,h:info.head?1:0,w:info.w||"",s:info.slow||0}); hitFeedback(t,amt,info); } return; }
  if(t.inv>0||M.phase!=="play") return;
  if(M.mut&&M.mut.id==="one") amt=999;   /* 깜짝 규칙: 한 방 승부 */
  if(t===P&&by&&by.isBot) amt*=M.botDmg||1; else if(M.type==="gun"&&t.isBot&&by&&by.isBot) amt*=.5;
  t.hp-=amt; t.hurtT=.14; t.regenT=t===P?5.5:4;
  if(t.isBot&&!t.melee&&by&&Math.random()<.2+t.skill*.5){ t.strafe=-t.strafe; t.strafeT=rnd(.4,1.1); t.dodgeT=.24; if(t.ground&&Math.random()<.3) t.vel.y=8.4; }   /* 맞으면 옆으로 휙 피함 */ t.lastBy=by; if(info.slow) t.slowT=Math.max(t.slowT,info.slow);
  if(by&&by!==t&&t.isBot){ const dx=t.pos.x-by.pos.x, dz=t.pos.z-by.pos.z, l=Math.hypot(dx,dz)||1, kb=Math.min(3.5,amt*.05)/t.scale; t.vel.x+=dx/l*kb; t.vel.z+=dz/l*kb; }
  if(by===P) hitFeedback(t,amt,info);
  if(t===P) UI.hurt(by,amt);
  if(t.hp<=0) kill(t,by,info); }
function kill(t,by,info){ t.alive=false; t.hp=0; t.deadT=.6; t.deaths++; t.pst=t.streak||0; t.streak=0; _fp.set(t.pos.x,t.pos.y+1*t.scale,t.pos.z);
  burst(_fp,t.col||0xffffff,16,7,.24,.9,14); burst(_fp,0xffd740,8,5,.14,.7,8);
  if(by&&by!==t){ by.kills++; by.streak++; }
  if(by===P){ SFX.kill(); SFX.thump(); hitStop(.07); FX.shake=Math.max(FX.shake,.28); UI.hitmark("k"); _fp.y+=1.2; floatText(_fp,info&&info.head?"헤드샷 아웃!":"아웃!",info&&info.head?"#ffd740":"#ff8a80",24,1.1); }
  WOW.onOut(t,by,info||{}); M.onKill(t,by,info||{}); if(M.mut&&M.mut.id==="roll"&&by&&by!==t) WOW.rollGun(by); }

/* ---------- 사격 ---------- */
const _d = V3(), _e = V3(), _m = V3(), _o2 = V3(), _rb = new THREE.Color();
function muzzleOf(a,out){ const s=Math.sin(a.yaw), c=Math.cos(a.yaw);
  if(a===P){ dirFrom(a.yaw,a.pitch,out).multiplyScalar(.55); out.x+=camera.position.x+c*.2; out.y+=camera.position.y-.16; out.z+=camera.position.z-s*.2; }
  else { out.set(a.pos.x+c*.35*a.scale-s*.7*a.scale, a.pos.y+1.22*a.scale, a.pos.z-s*.35*a.scale-c*.7*a.scale); }
  return out; }
function volAt(pos){ if(!P) return 0; return clamp(1-P.pos.distanceTo(pos)/50,0,.85); }
/* o: 눈 위치, dir: 겨눈 방향. opt.sm 퍼짐 배율, opt.visual 보여 주기만(온라인 상대 총알) */
function shoot(a,wkey,o,dir,opt){ opt=opt||{}; const w=WEAPONS[wkey]; a.kick=1; SFX.shoot(wkey,a===P?1:volAt(a.pos)); muzzleOf(a,_m);
  if(w.proj){ spawnProj(a,wkey,_m.clone(),dir.clone(),opt.visual,opt.dm); return; }
  const n=w.pel||1, mag=a===P?(TOUCH?1.3:1.1):1; if(a!==P) glow(_m,w.col,wkey==='sniper'?2:1.2,.07);
  if(w.rfl!=null){ laserShot(a,wkey,o,dir,opt,mag); return; }
  for(let i=0;i<n;i++){ _d.copy(dir); const sp=w.spread*(opt.sm||1); if(sp>0){ _d.x+=rnd(-sp,sp); _d.y+=rnd(-sp,sp)*.8; _d.z+=rnd(-sp,sp); _d.normalize(); }
    let t=rayWorld(o,_d,w.range), hit=null, head=false;
    for(const b of ACT){ if(!b.alive||!hostile(a,b)) continue; const r=rayActor(o,_d,b,mag); if(r&&r.t<t){ t=r.t; hit=b; head=r.head; } }
    { const tt=WOW.shotHit(a,o,_d,t); if(tt<t){ t=tt; hit=null; } }
    _e.copy(o).addScaledVector(_d,t); tracer(_m,_e,w.rb?_rb.setHSL((performance.now()/500+a.pos.x*.1)%1,1,.58).getHex():w.col,opt.tw||(w.beam?.07:(wkey==="sniper"?.09:.035)),w.beam?.07:(opt.tw?.18:.1));
    if(hit){ if(!opt.visual){ let dmg=w.dmg*(a.dmgMul||1)*(opt.dm||1); if(w.pel) dmg*=clamp(1.3-t/w.range,.35,1); if(head) dmg*=HEAD_MUL*(a.headMul||1); damage(hit,dmg,a,{head,w:wkey,slow:w.slow}); }
      burst(_e,head?0xffd740:0xffffff,3,3,.08,.3); glow(_e,head?0xffd740:0xffffff,head?1.7:1,.1); if(w.slow) burst(_e,0x80deea,2,2,.1,.4,2); }
    else if(t<w.range) wallHit(_e,_d,w.col,wkey==="sniper"||opt.tw>.1); }
  if(a===P&&!w.beam&&G.set.gfx>0){ const s=Math.sin(a.yaw), c=Math.cos(a.yaw); _d.set(c,.9,-s); _e.copy(_m).addScaledVector(dir,.25); burst(_e,0xe0a82e,1,2.4,.035,.7,13,_d); } }
/* 무지개 레이저: 벽 · 바닥 · 천장에 맞으면 거울처럼 반사 (최대 w.rfl번, 꺾인 길이까지 합쳐 w.range). 반사로 맞히면 「반사 명중!」 */
const _lo = V3(), _ld = V3(), _ln = V3(), _ls = V3();
function laserShot(a,wkey,o,dir,opt,mag){ const w=WEAPONS[wkey]; let left=w.range, hue=(performance.now()/1100+a.pos.x*.07)%1;
  _lo.copy(o); _ld.copy(dir); _ls.copy(_m); const done=[];
  if(a===P) VM.flash=.06;
  for(let seg=0; seg<=w.rfl&&left>.4; seg++){
    let t=rayWorld(_lo,_ld,left), hit=null, head=false;
    for(const b of ACT){ if(!b.alive||!hostile(a,b)||done.indexOf(b)>=0) continue; const r=rayActor(_lo,_ld,b,mag); if(r&&r.t<t){ t=r.t; hit=b; head=r.head; } }
    WOW.shotHit(a,_lo,_ld,t);
    _e.copy(_lo).addScaledVector(_ld,t);
    laserBeam(_ls,_e,hue,seg?.05:.038,seg?.24:.2);
    if(G.set.gfx>0&&t>3){ for(let k=0;k<2;k++){ _o2.copy(_lo).addScaledVector(_ld,rnd(1,t)); _rb.setHSL((hue+rnd(-.1,.1)+1)%1,1,.7); burst(_o2,_rb.getHex(),1,.8,.05,.35,-.5); } }   /* 빛줄기 따라 반짝이 */
    if(hit){ done.push(hit); laserFlare(_e,hue,1);
      if(!opt.visual){ let dmg=w.dmg*(a.dmgMul||1)*(opt.dm||1); if(head) dmg*=HEAD_MUL*(a.headMul||1); damage(hit,dmg,a,{head,w:wkey,rf:seg});
        if(seg&&a===P){ _o2.copy(_e); _o2.y+=.9; floatText(_o2,seg>1?"반사 "+seg+"번 명중!":"반사 명중!","#80d8ff",20,.9); } }
      break; }
    if(t>=left-.01) break;
    const nr=hitNormal(_e,_ld,_ln); laserFlare(_e,hue,0); if(G.set.gfx>0&&nr) bulletMark(_e,nr,_rb.setHSL(hue,1,.55).getHex(),.2);
    if(!nr) break;
    _ld.addScaledVector(nr,-2*_ld.dot(nr)).normalize(); left-=t; _lo.copy(_e).addScaledVector(nr,.04); _ls.copy(_lo); hue=(hue+.14)%1;
    if(seg===0) SFX.ricochet(a===P?.8:volAt(_e)); } }
function spawnProj(a,wkey,pos,dir,visual,dm){ const w=WEAPONS[wkey]; const m=new THREE.Mesh(UNIT,matB(w.grav?w.col:0xfff176)); if(w.grav) m.scale.set(.26,.26,.26); else m.scale.set(.16,.16,.55); m.position.copy(pos); _e.copy(pos).add(dir); m.lookAt(_e); fxG.add(m);
  PROJ.push({a,wkey,pos,dir,spd:w.proj,life:3.5,m,visual:!!visual,tr:0,grav:w.grav||0,bnc:w.bnc||0,dm:dm||1}); }
/* 통통총: 부딪힌 면을 찾아 튕김 (바닥 → 옆벽 → 위아래 순서로 시험) */
function bounceDir(p){ const d=p.dir; if(p.pos.y<.12&&d.y<0){ d.y=-d.y; return; }
  for(const ax of ["x","z","y"]){ d[ax]=-d[ax]; if(rayWorld(p.pos,d,.4)>=.4) return; d[ax]=-d[ax]; } d.negate(); }
function explode(p,pt){ const w=WEAPONS[p.wkey]; WOW.boomAt(pt,w.splash,p.a); boomFx(pt,w.splash); glow(pt,0xffb74d,w.splash*2.4,.32); SFX.boom(P?clamp(1.1-P.pos.distanceTo(pt)/45,0,1):0);
  if(P&&P.alive){ const d=P.pos.distanceTo(pt); if(d<14) FX.shake=Math.max(FX.shake,.6*(1-d/14)); }
  for(const b of ACT.slice()){ if(!b.alive) continue; _o2.set(b.pos.x,b.pos.y+.9*b.scale,b.pos.z); const d=_o2.distanceTo(pt); if(d>=w.splash+b.r) continue; const k=1-clamp(d/w.splash,0,1)*.75;
    if(!b.remote&&(b===p.a||!p.visual)){ _o2.sub(pt).normalize(); const self=b===p.a; b.vel.x+=_o2.x*(self?11:8)*k; b.vel.z+=_o2.z*(self?11:8)*k; b.vel.y+=(self?9.5:5)*k; b.ground=false; }
    if(p.visual) continue;
    if(b===p.a) damage(b,16*k,null,{w:p.wkey,self:1}); else if(hostile(p.a,b)) damage(b,w.dmg*k*(p.a.dmgMul||1)*(p.dm||1),p.a,{w:p.wkey}); } }
function updateProj(dt){ for(const k in NADE_GAP) if(NADE_GAP[k]>0) NADE_GAP[k]-=dt; for(let i=PROJ.length-1;i>=0;i--){ const p=PROJ[i]; if(p.grav){ p.dir.multiplyScalar(p.spd); p.dir.y-=p.grav*dt; p.spd=p.dir.length(); p.dir.multiplyScalar(1/p.spd); p.m.rotation.x+=dt*9; } const step=p.spd*dt; let t=rayWorld(p.pos,p.dir,step), hit=t<step, act=false;
    for(const b of ACT){ if(!b.alive||!hostile(p.a,b)) continue; const r=rayActor(p.pos,p.dir,b,1.25); if(r&&r.t<=t){ t=r.t; hit=true; act=true; } }
    p.life-=dt; if(hit||p.life<=0){ _e.copy(p.pos).addScaledVector(p.dir,Math.max(0,t-.05));
      if(p.bnc>0&&!act&&p.life>0){ p.bnc--; p.pos.copy(_e); bounceDir(p); p.spd*=.85; p.m.position.copy(p.pos); burst(_e,0xffcc80,3,2.5,.09,.25); SFX.bounce(P?clamp(1-P.pos.distanceTo(_e)/40,0,1):0); continue; }
      explode(p,_e.clone()); fxG.remove(p.m); PROJ.splice(i,1); continue; }
    p.pos.addScaledVector(p.dir,step); p.m.position.copy(p.pos); p.tr-=dt; if(p.tr<=0){ p.tr=.03; burst(p.pos,0xffa726,1,.6,p.bnc!=null&&WEAPONS[p.wkey].bnc?.1:.16,.3,0); } } }

/* 하트(체력) 줍기 — 로봇 웨이브 */
function dropHeart(pos){ const m=new THREE.Mesh(UNIT,matB(0x69f0ae)); m.scale.set(.5,.5,.5); m.position.set(pos.x,.6,pos.z); fxG.add(m); const c=new THREE.Mesh(UNIT,matB(0xffffff)); c.scale.set(1.2,.35,.35); m.add(c); const c2=c.clone(); c2.scale.set(.35,1.2,.35); m.add(c2); PICK.push({m,t:14}); }
/* 맵에 나타나는 강화 아이템 (먼저 먹는 사람이 임자) */
const POWER = {dmg:{c:0xff5252,ic:"💥",n:"2배 피해 8초"},spd:{c:0xffea00,ic:"⚡",n:"번개 발 8초"},jet:{c:0xb388ff,ic:"🚀",n:"제트팩 8초 — 점프를 계속 눌러 날아요!"},shd:{c:0x40c4ff,ic:"🛡️",n:"방패 +50"}};
function dropPower(){ const type=pick(Object.keys(POWER)), d=POWER[type], S=W.S*.72, s=safeSpot(rnd(-S,S),rnd(-S,S)); const m=new THREE.Mesh(UNIT,matB(d.c)); m.scale.set(.6,.6,.6); m.position.set(s.x,.7,s.z); fxG.add(m);
  const l=makeLabel(d.ic,"#fff"); l.scale.set(4.4,1.1,1); l.position.y=1.6; m.add(l); if(G.set.gfx>0){ const bc=new THREE.Mesh(pillarGeo(),pillarMat(d.c)); bc.scale.set(.75,2.6,.75); bc.position.y=3.6; m.add(bc); } PICK.push({m,t:25,type}); burst(m.position,d.c,8,3,.15,.6,-2); }
function takePick(p){ const d=POWER[p.type]; if(!d){ P.hp=Math.min(P.maxhp,P.hp+35); SFX.coin(); floatText(p.m.position,"+35 ❤️","#69f0ae",20,.9); return; }
  if(p.type==="dmg") P.pwD=8; else if(p.type==="spd") P.pwS=8; else if(p.type==="jet") P.pwJ=8; else P.hp=Math.min(P.maxhp+50,P.hp+50); SFX.up(); UI.banner(d.ic+" "+d.n,"",1.1); }
/* v30 📦 보급 상자 — 결투 라운드마다 맵 가운데에 1개. 먼저 닿는 사람(나·봇 모두)이 열어요. 효과는 짧게(6초) */
let BOX_M=null; const BOX_P={dmg:{ic:"💥",n:"2배 피해 6초"},spd:{ic:"⚡",n:"번개 발 6초"},shd:{ic:"🛡️",n:"방패 +40"}};
function boxMesh(){ if(BOX_M) return BOX_M; const g=new THREE.Group(), add=(c,x,y,z,sx,sy,sz)=>{ const m=new THREE.Mesh(UNIT,matB(c)); m.position.set(x,y,z); m.scale.set(sx,sy,sz); g.add(m); return m; };
  add(0x8d5a2b,0,.42,0,1,.84,1); add(0xb07a3e,0,.88,0,1.08,.1,1.08); add(0xffc107,0,.42,0,1.04,.14,1.04); add(0xffc107,0,.42,0,.14,.88,1.04); add(0xfff59d,0,.62,.53,.22,.22,.04);
  const l=makeLabel("📦 보급 상자","#ffd740"); l.scale.set(4.4,1.1,1); l.position.y=1.9; g.add(l);
  if(G.set.gfx>0){ const bc=new THREE.Mesh(pillarGeo(),pillarMat(0xffc107)); bc.scale.set(.9,3,.9); bc.position.y=4.2; g.add(bc); } return BOX_M=g; }
function boxClear(){ if(M.box){ fxG.remove(M.box.m); M.box=null; } }
function boxSpawn(){ boxClear(); const s=safeSpot(0,0), m=boxMesh(); m.position.set(s.x,0,s.z); m.rotation.y=0; fxG.add(m); M.box={m,x:s.x,z:s.z};
  for(const b of ACT) b.boxGo=false; for(const t of [0,1]){ let best=null, bd=1e9; for(const b of ACT){ if(!b.isBot||b.team!==t||b.melee||b.skill<=.3) continue; const d=Math.hypot(b.pos.x-s.x,b.pos.z-s.z); if(d<bd){ bd=d; best=b; } } if(best) best.boxGo=true; } }
function boxOpen(a){ const B=M.box; boxClear(); for(const b of ACT) b.boxGo=false; _fp.set(B.x,1,B.z); burst(_fp,0xffd740,18,6,.2,.8,6); if(G.set.gfx>0) burst(_fp,0xffffff,10,4,.12,.5,3);
  if(a===P){ const k=pick(Object.keys(BOX_P)), d=BOX_P[k]; if(k==="dmg") P.pwD=6; else if(k==="spd") P.pwS=6; else P.hp=Math.min(P.maxhp+40,P.hp+40); SFX.up(); jingle([784,988,1319],.07,"square",.13); UI.banner("📦 "+d.ic+" "+d.n,"보급 상자를 먼저 열었어요!",1.4); floatText(_fp,d.ic+" "+d.n,"#ffd740",22,1.1); return; }
  a.hp=Math.min(a.maxhp+40,a.hp+40); const ally=P&&a.team===P.team; floatText(_fp,"🛡️ +40",ally?"#80d8ff":"#ff8a80",20,1); tone(ally?660:330,.18,"triangle",.14,ally?880:220);
  UI.banner(ally?"📦 우리 편이 보급 상자를 열었어요":"⚠️ 상대가 보급 상자를 열었어요",a.name+" 🛡️ 방패 +40",1.3); }
function updateBox(dt){ const B=M.box; if(!B) return; B.m.rotation.y+=dt*.8; if(M.phase!=="play"||M.freeze>0) return;
  for(const a of ACT){ if(!a.alive||a.remote||a.pos.y>1.6) continue; if(Math.hypot(a.pos.x-B.x,a.pos.z-B.z)<1.35){ boxOpen(a); return; } } }
function updatePicks(dt){ updateBox(dt); for(let i=PICK.length-1;i>=0;i--){ const p=PICK[i]; p.t-=dt; p.m.rotation.y+=dt*3; p.m.position.y=.6+Math.sin(p.t*4)*.12;
    const got=P&&P.alive&&Math.hypot(P.pos.x-p.m.position.x,P.pos.z-p.m.position.z)<1.3&&P.pos.y<1.6;
    if(got) takePick(p);
    if(got||p.t<=0){ fxG.remove(p.m); PICK.splice(i,1); } } }

/* ---------- 봇 AI ---------- */
const PREF = {shotgun:6,sniper:30,launcher:14,rainbow:20,burst:22,minigun:12,pistol:13};
function addBot(o){ const a=newActor(Object.assign({isBot:true,skill:.4},o)); const w=WEAPONS[a.wkey]; if(!o.robot&&!o.maxhp) a.maxhp=a.hp=[100,150,200][G.set.diff];
  Object.assign(a,{think:rnd(0,.2),see:false,target:null,seeT:0,field:null,fieldT:0,strafe:pick([-1,1]),strafeT:rnd(.8,2),cool:rnd(.3,.8),ammo:w.mag,relT:0,pref:PREF[a.wkey]||11,jumpT:rnd(2,6),burst:Math.round(rnd(3,8)),mcd:0,last:V3(),hasLast:false,nadeCd:rnd(5,10),lostT:0});
  return a; }
const _bd = V3(), _be = V3(), _bt = V3(), _mv = {x:0,z:0};
/* 봇 폭탄: 벽 뒤에 숨은 상대를 끌어내거나, 한자리에 가만히 서 있는 상대에게 던짐. 움직이는 상대에게는 안 던짐.
   던질 때 머리 위에 💣 표시. 같은 편은 5초에 하나만. 피해는 내 폭탄의 65% */
const NADE_GAP = {}, _gp = V3(), _gv = V3(), _gs = V3();
function arcClear(o,d,v,gr,dist){ _gp.copy(o); _gv.copy(d).multiplyScalar(v); const h=.06; let far=0;
  for(let i=0;i<60&&far<dist*.85;i++){ _gs.copy(_gv).multiplyScalar(h); const l=_gs.length(); far+=Math.hypot(_gs.x,_gs.z); _gs.multiplyScalar(1/l); if(rayWorld(_gp,_gs,l)<l) return false; _gp.addScaledVector(_gs,l); _gv.y-=gr*h; } return true; }
function botNade(b,t,dt){ if(b.see) b.lostT=0; else b.lostT+=dt; b.nadeCd-=dt; if(b.nadeCd>0||b.robot||b.skill<=.3||b.relT>0||!b.ground||NADE_GAP[b.team]>0) return;
  const hid=!b.see&&b.hasLast&&b.lostT>1.2&&b.lostT<6, still=b.see&&b.seeT>1.5&&Math.hypot(t.vel.x,t.vel.z)<2.5; if(!hid&&!still) return;
  b.nadeCd=1.2; const g=hid?b.last:t.pos, w=WEAPONS.grenade, v=w.proj, gr=w.grav; eyeOf(b,_be); const dx=g.x-_be.x, dz=g.z-_be.z, d=Math.hypot(dx,dz), h=g.y+.3-_be.y;
  if(d<8||d>20) return; const disc=v*v*v*v-gr*(gr*d*d+2*h*v*v); if(disc<0) return;
  for(const s of [-1,1]){ const th=Math.atan((v*v+s*Math.sqrt(disc))/(gr*d)); if(th>1.35) continue; const c=Math.cos(th); _bd.set(dx/d*c,Math.sin(th),dz/d*c); if(!arcClear(_be,_bd,v,gr,d)) continue;
    const e=lerp(.08,.025,b.skill); _bd.x+=rnd(-e,e); _bd.z+=rnd(-e,e); _bd.normalize(); shoot(b,"grenade",_be,_bd,{dm:.65}); b.nadeCd=lerp(15,9,b.skill)+rnd(0,4); NADE_GAP[b.team]=5; b.cool=Math.max(b.cool,.5); b.nades=(b.nades||0)+1;
    _gp.set(b.pos.x,b.pos.y+2.5*b.scale,b.pos.z); floatText(_gp,"💣","#ffd740",24,.9); return; } }
/* 봇 엄폐: 총알이 떨어져 장전할 때, 가까운 곳(2.5~8.5걸음)에서 상대 눈에 안 보이는 벽 뒤 자리를 찾아 그리로 달려감. 자리가 없으면 예전처럼 옆걸음 */
function botCover(b,t){ b.covOn=false; if(b.robot||b.melee||b.skill<=.3||!b.ground||Math.random()>.45+b.skill*.5) return;
  const ey=t.pos.y+1.52*t.scale, a0=Math.random()*6.2832, lim=W.S-1.2;
  for(const r of [2.5,4.5,6.5,8.5]) for(let i=0;i<12;i++){ const an=a0+i*.5236, cx=b.pos.x+Math.sin(an)*r, cz=b.pos.z+Math.cos(an)*r; if(Math.abs(cx)>lim||Math.abs(cz)>lim) continue;
    _gp.set(b.pos.x,b.pos.y+.6,b.pos.z); _gs.set(Math.sin(an),0,Math.cos(an)); if(rayWorld(_gp,_gs,r+.6)<r+.6) continue;          /* 그 자리까지 막힘 없이 갈 수 있나 */
    let hid=true; for(const h of [1.5,.7]){ _gp.set(cx,b.pos.y+h*b.scale,cz); _gs.set(t.pos.x-cx,ey-_gp.y,t.pos.z-cz); const d=_gs.length(); _gs.multiplyScalar(1/d); if(rayWorld(_gp,_gs,d)>=d-.05){ hid=false; break; } }
    if(hid){ b.covOn=true; b.cvx=cx; b.cvz=cz; b.covs=(b.covs||0)+1; return; } } }
/* 봇 협공: 같은 편 둘이 한 상대를 같이 보고 있으면, 서로 반대쪽으로 돌아 양옆에서 다가감(상대를 가운데 두고 100도쯤 벌어질 때까지).
   양옆에 이미 같은 편이 있는 가운데 봇은 그대로. b.flk = 돌 방향(+1/-1/0) */
function botFlank(b,t){ b.flk=0; if(!t||!b.see||b.melee||b.robot||b.skill<=.3) return; const ab=Math.atan2(b.pos.x-t.pos.x,b.pos.z-t.pos.z); let lo=9, hi=9;
  for(const a of ACT){ if(a===b||!a.alive||!a.isBot||a.team!==b.team||a.target!==t||a.melee) continue; let d=ab-Math.atan2(a.pos.x-t.pos.x,a.pos.z-t.pos.z); while(d>Math.PI) d-=6.2832; while(d<-Math.PI) d+=6.2832;
    if(d>=0){ if(d<hi) hi=d; } else if(-d<lo) lo=-d; }
  const L=1.75; if(hi<L&&lo>=L) b.flk=1; else if(lo<L&&hi>=L) b.flk=-1; }
function botPickTarget(b){ let best=null, bd=1e9; for(const a of ACT){ if(!a.alive||!hostile(b,a)) continue; const d=b.pos.distanceTo(a.pos)*(a===b.target?.8:1)*(a===P&&P.streak>=3?.7:1);   /* v28: 현상금 붙은 나를 더 노림 */ if(d<bd){ bd=d; best=a; } } return best; }
function updateBot(b,dt){ if(!b.alive) return; const frozen=M.freeze>0||M.phase!=="play";
  if(b.slowT>0) b.slowT-=dt; if(b.inv>0) b.inv-=dt;
  b.think-=dt; if(b.think<=0){ b.think=.14+Math.random()*.08; b.target=botPickTarget(b); const t=b.target; let see=false;
    if(t){ eyeOf(b,_be); _bt.set(t.pos.x,t.pos.y+1.3*t.scale*(t.hsc||1),t.pos.z).sub(_be); const d=_bt.length(); _bt.multiplyScalar(1/d); see=d<(b.sight||60)&&rayWorld(_be,_bt,d)>=d-.05; }
    if(see){ if(!b.see) b.seeT=0; b.last.copy(t.pos); b.hasLast=true; } else if(t&&M.hunt&&M.type==="duel"){ b.last.copy(t.pos); b.hasLast=true; }   /* v34: 마지막 15초엔 봇도 내 위치를 알고 찾아옴 */ b.see=see; botFlank(b,t); }
  const t=b.target; if(b.dodgeT>0) b.dodgeT-=dt; if(b.regenT>0) b.regenT-=dt; else if(!b.robot&&b.hp<b.maxhp) b.hp=Math.min(b.maxhp,b.hp+6*dt);
  let wx=0, wz=0, sp=b.speed*(b.slowT>0?.5:1)*(b.dodgeT>0?2.3:1);
  if(t&&!frozen){ const dx=t.pos.x-b.pos.x, dz=t.pos.z-b.pos.z, dist=Math.hypot(dx,dz)||.01; b.seeT+=dt;
    b.fieldT-=dt; if(b.fieldT<=0){ b.fieldT=.45+Math.random()*.2; const gp=(b.boxGo&&M.box&&!b.see)?{x:M.box.x,z:M.box.z}:(b.see||b.melee||!b.hasLast)?t.pos:b.last;   /* v30: 상대가 안 보이면 보급 상자로 */ b.field=flowField(gp.x,gp.z,b.field); }
    const path=b.field&&flowDir(b.field,b.pos.x,b.pos.z,_mv);
    if(b.melee){ if(dist>1.2*b.scale+.4){ if(b.see&&dist<4){ wx=dx/dist; wz=dz/dist; } else if(path){ wx=_mv.x; wz=_mv.z; } }
      b.mcd-=dt; if(dist<1.25*b.scale+.75&&Math.abs(t.pos.y-b.pos.y)<2.2*b.scale&&b.mcd<=0){ b.mcd=b.melee.cd; b.kick=1; damage(t,b.melee.dmg,b,{w:"melee"}); } }
    else if(b.covOn&&b.relT>0){ const cx=b.cvx-b.pos.x, cz=b.cvz-b.pos.z, cd=Math.hypot(cx,cz); if(cd>.35){ wx=cx/cd; wz=cz/cd; } }   /* 장전하는 동안 벽 뒤로 */
    else if(b.see){ if(b.flkOff>0) b.flkOff-=dt; const fl=b.flk&&!(b.flkOff>0)&&!b.wall; if(b.flk&&b.wall) b.flkOff=1.5;   /* 벽에 막히면 잠깐 협공을 쉼 */
      if(fl){ b.strafe=b.flk; b.strafeT=.6; b.flks=(b.flks||0)+dt; } else{ b.strafeT-=dt; if(b.strafeT<=0||b.wall){ b.strafe=-b.strafe; b.strafeT=rnd(.7,2.2); } }
      const sw=fl?1:.75, px=-dz/dist*b.strafe*sw/.75, pz=dx/dist*b.strafe*sw/.75; let f=0; if(dist>b.pref+3) f=1; else if(dist<b.pref-3) f=-.8; if(b.hp<b.maxhp*.3&&b.skill>.3&&!b.robot) f=-1;   /* 체력이 적으면 물러나서 회복 */
      wx=px*.75+dx/dist*f; wz=pz*.75+dz/dist*f; if(f>0&&path){ wx=px*.5+_mv.x; wz=pz*.5+_mv.z; }
      b.jumpT-=dt; if(b.jumpT<=0&&b.ground){ b.jumpT=rnd(2.5,7); if(b.skill>.3) b.vel.y=8.4; }
      if(b.ground){ b.wkN=0; b.wkL=-1; b.wkQ=Math.random()<b.skill*.75; } else if(b.wkQ&&b.vel.y<4){ const q=wallNear(b); if(q){ b.wkQ=false; wallKick(b,q); b.strafe=(-dz*q.x+dx*q.z)>=0?1:-1; b.strafeT=rnd(.7,1.4); } } }   /* v38: 실력 있는 봇도 뛰다가 벽을 차고 피함 */
    else if(path){ wx=_mv.x; wz=_mv.z; }
    const l=Math.hypot(wx,wz); if(l>1){ wx/=l; wz/=l; }
    /* 조준 */
    const ty=t.pos.y+(b.aimHead?1.58:1.02)*t.scale*(t.hsc||1)-(b.pos.y+1.52*b.scale); const wantYaw=Math.atan2(-dx,-dz), wantPitch=Math.atan2(ty,dist);
    let dy=wantYaw-b.yaw; while(dy>Math.PI) dy-=6.2832; while(dy<-Math.PI) dy+=6.2832; const turn=lerp(4,11,b.skill)*dt; b.yaw+=clamp(dy,-turn,turn); b.pitch+=clamp(wantPitch-b.pitch,-turn,turn);
    /* 사격 */
    if(!b.melee){ const w=WEAPONS[b.wkey]; b.cool-=dt;
      if(b.relT>0){ b.relT-=dt; if(b.relT<=0){ b.ammo=w.mag; b.covOn=false; b.fieldT=0; } }
      else if(b.see&&b.seeT>lerp(.75,.2,b.skill)&&b.cool<=0&&Math.abs(dy)<.35&&dist<w.range){
        eyeOf(b,_be); _bt.set(t.pos.x,t.pos.y+(b.aimHead?1.58:1.02)*t.scale*(t.hsc||1),t.pos.z); _bd.copy(_bt).sub(_be).normalize();
        const tv=Math.hypot(t.vel.x,t.vel.z), err=lerp(.1,.016,b.skill)*(1+tv*.07)*(b.seeT<1.2?1.5:1); _bd.x+=rnd(-err,err); _bd.y+=rnd(-err,err)*.7; _bd.z+=rnd(-err,err); _bd.normalize();
        shoot(b,b.wkey,_be,_bd,null); b.ammo--; b.cool=w.rate*1.2/(w.brst||1); b.aimHead=Math.random()<b.skill*.3;
        if(--b.burst<=0){ b.burst=Math.round(rnd(3,9)); b.cool+=rnd(.25,.7)*(1.3-b.skill); }
        if(b.ammo<=0){ b.relT=w.rel*1.15; botCover(b,t); } }
      botNade(b,t,dt); } }
  const k=1-Math.exp(-(b.ground?9:2)*dt); b.vel.x+=(wx*sp-b.vel.x)*k; b.vel.z+=(wz*sp-b.vel.z)*k;
  moveActor(b,dt); padCheck(b);
  if(!frozen&&Math.hypot(wx,wz)>.5&&Math.hypot(b.vel.x,b.vel.z)<.6){ b.stuck=(b.stuck||0)+dt; if(b.stuck>.7){ b.stuck=0; b.strafe=-b.strafe; b.fieldT=0; if(b.ground) b.vel.y=8.4; } } else b.stuck=0; }
/* 🧱 벽 차기(v38): 공중에서 벽·상자 옆면 가까이(.34m)에 있으면 그 벽을 {n:번호+면, x,z:벽에서 바깥쪽} 로 알려 줌. 바로 앞에 찬 면은 빼서 벽 하나를 계속 타고 오를 수 없음 */
const WK = {x:0,z:0,n:-1}, WK_N = 2;
function wallNear(a){ if(a.ground||(a.wkN||0)>=WK_N) return null; const B=W.boxes, r=a.r, R=r+.34, px=a.pos.x, pz=a.pos.z, y=a.pos.y+.75; let best=.34;  WK.n=-1;
  for(let i=0;i<B.length;i++){ const b=B[i]; if(b.y0>y||b.y1<y||px+R<b.x0||px-R>b.x1||pz+R<b.z0||pz-R>b.z1) continue;
    const ix=px>b.x0-r*.5&&px<b.x1+r*.5, iz=pz>b.z0-r*.5&&pz<b.z1+r*.5;
    const t=(d,f,nx,nz)=>{ if(d>-.05&&d<best&&i*4+f!==a.wkL){ best=d; WK.n=i*4+f; WK.x=nx; WK.z=nz; } };
    if(iz){ t(px-r-b.x1,0,1,0); t(b.x0-px-r,1,-1,0); } if(ix){ t(pz-r-b.z1,2,0,1); t(b.z0-pz-r,3,0,-1); } }
  return WK.n<0?null:WK; }
function wallKick(a,q){ const al=a.vel.x*-q.z+a.vel.z*q.x, k=clamp(al,-8.5,8.5);   /* 벽을 따라 가던 빠르기는 살리고, 벽 바깥으로 튕김 */
  a.vel.x=q.x*8.2-q.z*k; a.vel.z=q.z*8.2+q.x*k; a.vel.y=7.6; a.wkN=(a.wkN||0)+1; a.wkL=q.n; a.wkT=1.1;
  const v=a===P?1:volAt(a.pos); if(v>.04){ tone(190,.11,"triangle",.24*v,420); noise(.08,.26*v,900); }
  _bt.set(a.pos.x-q.x*a.r,a.pos.y+.35,a.pos.z-q.z*a.r); burst(_bt,0xffffff,7,3.4,.13,.35,3); if(G.set.gfx>0) burst(_bt,0xcfd8dc,3,1.6,.34,.5,-.6,null,1); if(v>.04) stepFx(_bt.x+q.x*.04,_bt.y+.2,_bt.z+q.z*.04,2,q.x,q.z); }
function padCheck(a){ if(!a.ground||a.pos.y>.2) return false; for(const p of W.pads){ const dx=a.pos.x-p.x, dz=a.pos.z-p.z; if(dx*dx+dz*dz<1.15){ a.vel.y=p.p; a.ground=false; a.jumps=1; if(a===P||volAt(a.pos)>.4) SFX.pad(); if(a===P||volAt(a.pos)>.1) stepFx(p.x,.06,p.z,1); return true; } } return false; }

/* 온라인 상대: 받은 위치로 부드럽게 따라감 */
function updateRemote(a,dt){ if(a.inv>0) a.inv-=dt; const k=1-Math.exp(-14*dt), ox=a.pos.x, oz=a.pos.z; a.pos.x+=(a.tx-a.pos.x)*k; a.pos.y+=(a.ty-a.pos.y)*k; a.pos.z+=(a.tz-a.pos.z)*k;
  a.vel.x=(a.pos.x-ox)/Math.max(dt,.001); a.vel.z=(a.pos.z-oz)/Math.max(dt,.001); let dy=a.tyaw-a.yaw; while(dy>Math.PI) dy-=6.2832; while(dy<-Math.PI) dy+=6.2832; a.yaw+=dy*k; a.pitch+=(a.tp-a.pitch)*k; }
