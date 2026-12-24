const END_IMG='images/fin.png';   // l'image de fin (comme dans Peluche Express 1)
// Peluche Express 3 : le jeu : déroulement, monstres, train, caméra, dessin, boucle
/* ---------- particules ---------- */
function part(o){ parts.push(Object.assign({x:0,y:0,vx:0,vy:0,g:0,life:30,max:30,size:4,color:'#fff',kind:'dot'},o)); }
function puff(x,y,n,color){ for(let i=0;i<n;i++) part({x,y,vx:(Math.random()-.5)*4,vy:-Math.random()*2.5,life:24,max:24,size:3+Math.random()*4,color}); }
const levelGot=()=>players.reduce((s,p)=>s+p.got,0);
function addButton(p,x,y,src){
  if(src&&p.mode!==1&&!p.onGround) p.pend.push(src);   // attrapé en l'air : pas encore « en sécurité »
  p.got++; pBtn[p.i]++; sfx.coin(); part({x,y,vy:-6,g:.3,life:34,max:34,kind:'btn'});
  if(gotFor(p)===levelTotal){ part({x,y:y-24,vy:-.8,life:90,max:90,kind:'text',text:'Tous les boutons !'});
    if(p.mode===4){ if(race) p.lives++; else lives++; part({x,y:y-48,vy:-.8,life:90,max:90,kind:'text',text:'+1 vie'}); } }
}
function confetti(x,y){ const c=['#ef4b4b','#ffd23f','#3a86ff','#2ec27e','#ff6fb5']; part({x,y,vx:(Math.random()-.5)*8,vy:-Math.random()*8,g:.18,life:120,max:120,size:6,color:c[Math.random()*5|0],kind:'conf',rot:Math.random()*6}); }

/* ---------- déroulement ---------- */
function goFullscreen(on=!document.fullscreenElement){
  try{ const r=on?stage.requestFullscreen?.({navigationUI:'hide'}):document.fullscreenElement&&document.exitFullscreen(); r?.catch?.(()=>{}); }catch(e){}
}
function startGame(m){
  if(!document.fullscreenElement&&navigator.userActivation?.isActive) goFullscreen(true);
  audio(); if(m) mode=m; pBtn=[0,0]; allTotal=0; wins=[0,0]; lives=3*numPlayers; players=[];
  hideMsg(); stage.classList.remove('menu'); loadLevel(Math.min(startLvl,unlocked)); state='play'; document.activeElement?.blur?.();
}
// écran titre : le petit train passe avec tous les copains
let titleX=-420;
function showTitle(){ state='title'; hideMsg(); players=[]; loadLevel(0,true); menuCam=prevMenuCam=0; titleX=-420; stage.classList.remove('menu'); menuEl.innerHTML=''; }
function drawTitle(){
  ctx.fillStyle='#8d8fa0'; ctx.fillRect(0,GROUND*TILE-3,VW,3);   // les rails
  ctx.fillStyle='#6b4a32'; for(let x=0;x<VW;x+=24) ctx.fillRect(x,GROUND*TILE,12,4);
  drawTrain({x:titleX,cars:3,riders:Object.keys(HEROES)});
  if(T%9===0&&titleX>-200&&titleX<VW) part({x:titleX+151,y:GROUND*TILE-70,vx:-1.4,vy:-1.4-Math.random(),life:70,max:70,size:9+Math.random()*5,color:'#ffffffd0'});
  banner('Peluche Express 3',VW/2,78,VH/2-120);
  banner('Les copains en peluche prennent le petit train',VW/2,24,VH/2-62);
  if((T>>5)%2===0) banner('Appuie sur un bouton pour jouer',VW/2,30,VH/2+10);
}
function showMenu(){ state='menu'; hideMsg(); players=[]; loadLevel(startLvl,true); menuCam=prevMenuCam=0; stage.classList.add('menu'); renderMenu(); }
// bouton pas sécurisé : il retourne à sa place
function dropPending(p){
  for(const b of p.pend){ p.got--; pBtn[p.i]--;
    if(allMode()) p.taken.delete(b.tx+','+b.ty); else grid[b.ty][b.tx]=b.c;
    puff(b.tx*TILE+16,b.ty*TILE+16,8,'#ffd23f'); }
  p.pend=[];
}
function die(p,fromFall){ if(p.dying||p.inTrain) return; dropPending(p); p.dying=fromFall?55:85; p.vy=fromFall?0:-9; p.vx=0; sfx.hurt(); rumble(p.i); }
function respawnAtStart(p){ Object.assign(p,{x:(3+p.i*1.5)*TILE,y:GROUND*TILE-30,vx:0,vy:0,dying:0,inv:120,time:EXTREME_TIME*60,timeUp:false}); p.px=p.x; p.py=p.y; p.safe={x:p.x,y:p.y}; puff(p.x+11,p.y+15,12,'#fff'); }
function afterDeath(p){
  if(race&&numPlayers===2){
    if(p.mode===4){ p.lives--; if(p.lives<=0){ p.lives=3; toast('J'+(p.i+1)+' : plus de vies, on recommence avec 3 vies'); } }
    respawnAtStart(p); return;
  }
  if(mode===5){ state='over'; sfx.over();
    showMsg(p.timeUp?'Temps écoulé !':'Partie finie','Le mode Extrême ne pardonne pas ! Tu es arrivé au niveau '+(levelIdx+1)+' sur '+LEVELS.length+'.',[['Réessayer',()=>startGame(5)],['Menu',showMenu,1]]); return; }
  if(mode===4){ lives--; if(lives<=0){ state='over'; sfx.over();
    showMsg('Partie finie','Tu as trouvé '+(pBtn[0]+pBtn[1])+' boutons. On réessaie ?',[['Réessayer',()=>startGame(4)],['Menu',showMenu,1]]); return; } }
  if(numPlayers===1){ pBtn=[...levelStartBtn]; loadLevel(levelIdx); }
  else respawnAtStart(p);
}
const RACE_WAIT=15;   // secondes laissées au 2e joueur en mode Course
let waitT=0;
function reachTrain(p){
  p.pend=[];
  if(!(race&&numPlayers===2)){ startClear(p); return; }
  p.inTrain=true; p.dying=0;
  if(state==='play'){ state='wait'; waitT=RACE_WAIT*60; raceWinner=p.i; wins[p.i]++; sfx.clear(); for(let i=0;i<30;i++) confetti(goalX+60,GROUND*TILE-120); }
  else if(players.every(q=>q.inTrain)) startClear(p);
}
function startClear(winner){
  if(numPlayers===2){ split=false; players[1].cam=players[0].cam; }   // tout le monde est dans le train : un seul grand écran
  state='clear'; stateT=0; trainX=0; prevTrainX=0; allTotal+=levelTotal;
  players.forEach(p=>{p.inTrain=true;p.dying=0;}); sfx.clear();
  for(let i=0;i<40;i++) confetti(goalX+60,GROUND*TILE-120);
}
function nextLevel(){
  if(levelIdx+1<LEVELS.length){ loadLevel(levelIdx+1); state='play'; return; }
  state='win'; for(let i=0;i<120;i++) confetti(players[0].cam+Math.random()*viewW(),-10);
  const total=pBtn[0]+pBtn[1];
  if(race&&numPlayers===2){
    const w=wins[0]===wins[1]?'Égalité !':'Le joueur '+(wins[0]>wins[1]?1:2)+' gagne la course !';
    showMsg(w,'Victoires : J1 '+wins[0]+' · J2 '+wins[1]+'. Boutons : J1 '+pBtn[0]+' · J2 '+pBtn[1]+' sur '+allTotal+'.',[['Rejouer',showMenu]],END_IMG);
  } else showMsg('Bravo !','Les '+LEVELS.length+' niveaux sont finis ! '+total+' boutons trouvés sur '+allTotal+'. Le petit train est rentré !',[['Rejouer',showMenu]],END_IMG);
}
let pausedFrom='play';
function togglePause(){ if(state==='play'||state==='wait'){ pausedFrom=state; state='pause'; showMsg('Pause','Petite pause.',[['Continuer',togglePause],['Menu',showMenu,1]]); } else if(state==='pause'){ state=pausedFrom; hideMsg(); document.activeElement?.blur?.(); } }

/* ---------- mise à jour ---------- */
function updPlayer(p){
  if(p.inTrain) return;
  if(p.dying){ p.vy+=.5; p.y+=p.vy; if(--p.dying<=0) afterDeath(p); return; }
  if(p.onPlat){ p.x+=p.onPlat.dx; p.y+=p.onPlat.dy; } p.onPlat=null;
  if(p.mode===5&&!(race&&numPlayers===2)){ p.time--;   // pas de chrono en mode Course
 if(p.time===600) toast('Plus que 10 secondes !'); if(p.time<=0){ p.timeUp=true; die(p,false); return; } }
  const I=p.inp, fly=p.mode===1, max=SPEED, ice=LEVELS[levelIdx].ice&&p.onGround, acc=ice?.2:p.onGround?.55:.4;
  if(I.l&&!I.r){ p.vx=Math.max(p.vx-acc,-max); p.face=-1; }
  else if(I.r&&!I.l){ p.vx=Math.min(p.vx+acc,max); p.face=1; }
  else { p.vx*=ice?.965:p.onGround?.72:.94; if(Math.abs(p.vx)<.1) p.vx=0; }
  if(Math.abs(p.vx)>max) p.vx-=Math.sign(p.vx)*.25;
  p.coyote = p.onGround?(p.mode===5?2:6):p.coyote-1;
  if(p.jumpBuf>0) p.jumpBuf--;
  if(p.jumpBuf>0&&p.coyote>0){ p.vy=-JUMP; p.coyote=0; p.jumpBuf=0; sfx.jump(); }
  if(fly){ p.vy+=.35;
    if(p.onGround) p.wing=Math.min(FLY_TIME,p.wing+FLY_TIME/60);   // posé : les ailes se rechargent en 1 seconde
    else if(I.j&&p.wing>0){ p.wing--; p.vy=Math.max(p.vy-.9,-6); if(T%14===0) sfx.flap(); }
    else if(I.j) p.vy=Math.min(p.vy,1.6);   // ailes fatiguées : on plane doucement
    p.vy=Math.min(p.vy,6); }
  else { p.vy+=(p.vy<0&&I.j)?.5:1; p.vy=Math.min(p.vy,12); }
  const wasAir=!p.onGround, fallV=p.vy;
  p.walk+=Math.abs(p.vx);
  moveX(p); const b0=p.y+p.h; moveY(p);
  if(p.y<6){ p.y=6; if(p.vy<0) p.vy=0; }   // plafond : on ne sort pas par le haut de l'écran
  // plateformes qui bougent : on peut atterrir dessus par le haut
  if(!p.onGround&&p.vy>=0) for(const pl of plats) if(p.x+p.w>pl.x+3&&p.x<pl.x+pl.w-3&&b0<=pl.y+2&&p.y+p.h>=pl.y){ p.y=pl.y-p.h; p.vy=0; p.onGround=true; p.onPlat=pl; break; }
  if(p.onGround&&wasAir&&fallV>7) puff(p.x+p.w/2,p.y+p.h,5,'#ffffffaa');
  if(p.head) hitBlock(p,p.head[0],p.head[1]);
  if(p.y<-80){ p.y=-80; p.vy=Math.max(p.vy,0); }
  if(p.onGround){ const ty=Math.floor((p.y+p.h+1)/TILE); for(let tx=Math.floor(p.x/TILE);tx<=Math.floor((p.x+p.w-1)/TILE);tx++) if(tile(tx,ty)==='^'){ p.vy=-PILLOW; p.onGround=false; sfx.boing(); bumps[tx+','+ty]=12; break; } }
  for(let ty=Math.floor(p.y/TILE);ty<=Math.floor((p.y+p.h-1)/TILE);ty++) for(let tx=Math.floor(p.x/TILE);tx<=Math.floor((p.x+p.w-1)/TILE);tx++)
    if(tile(tx,ty)==='o'){ const k=tx+','+ty;
      if(allMode()){ if(!p.taken.has(k)){ p.taken.add(k); addButton(p,tx*TILE+16,ty*TILE+16,{tx,ty,c:'o'}); } }
      else { grid[ty][tx]=' '; addButton(p,tx*TILE+16,ty*TILE+16,{tx,ty,c:'o'}); } }
  if(p.onGround){ const ty=Math.floor((p.y+p.h+1)/TILE), a=Math.floor(p.x/TILE), b=Math.floor((p.x+p.w-1)/TILE); if(solid(a,ty)&&solid(b,ty)&&tile(a,ty)!=='^'&&tile(b,ty)!=='^') p.safe={x:p.x,y:p.y}; }
  if(p.inv>0) p.inv--;
  if(p.onGround&&p.pend.length) p.pend=[];   // posé sur le sol : les boutons sont gagnés
  // monstres : seulement pour les joueurs en mode 3, 4 ou 5
  if(p.grace>0) p.grace--;
  if(p.mode>=3){ const falling=p.vy>0||p.grace>0; let stomped=false;
    for(const e of enemies){ if(!e.alive||e.dead||!overlap(p,e)) continue;
      // au-dessus du monstre : on tombait, et nos pieds étaient au-dessus de son haut (ou de sa moitié)
      const onTop=(falling||stomped)&&(b0<=e.y+10||p.y+p.h-e.y<16+Math.max(p.vy,0)||p.y+p.h<=e.y+e.h*.6);
      if(onTop){ e.dead=30; stomped=true; for(let i=0;i<6;i++) part({x:e.x+e.w/2,y:e.y,vx:(Math.random()-.5)*5,vy:-Math.random()*4,g:.2,life:28,max:28,kind:'star',color:'#ffd23f'}); }
      else if(!(p.inv>0)&&!(p.grace>0)&&overlap({x:p.x+3,y:p.y+4,w:p.w-6,h:p.h-6},{x:e.x+4,y:e.y+5,w:e.w-8,h:e.h-8})){ die(p,false); return; }
    }
    if(stomped){ p.vy=I.j?-JUMP*.85:-7.5; p.grace=12; sfx.stomp(); } }
  if(p.y>ROWS*TILE+30){
    if(p.mode<=2){ dropPending(p); p.wing=FLY_TIME; p.x=p.safe.x; p.y=p.safe.y; p.vx=0; p.vy=0; p.inv=90; p.px=p.x; p.py=p.y; sfx.pop(); puff(p.x+p.w/2,p.y+p.h/2,14,'#ffffff'); }
    else { die(p,true); return; }
  }
  if(p.need>0) p.need--;
  if(p.x+p.w>=goalX+14){
    if(needAll()&&gotFor(p)<levelTotal){ p.x=goalX+14-p.w-.1; p.vx=Math.min(p.vx,0); if(!p.need) tone(220,.15,'triangle',.06); p.need=90; }   // il manque des boutons
    else reachTrain(p);
  }
}
function hitBlock(p,tx,ty){
  const c=grid[ty][tx];
  if(c==='?'&&allMode()){ const k=tx+','+ty; bumps[k]=10; if(!p.taken.has(k)){ p.taken.add(k); addButton(p,tx*TILE+16,ty*TILE-6,{tx,ty,c:'?'}); } else sfx.bump(); }
  else if(c==='?'){ grid[ty][tx]='U'; bumps[tx+','+ty]=10; addButton(p,tx*TILE+16,ty*TILE-6,{tx,ty,c:'?'}); }
  else if(c==='B'){ bumps[tx+','+ty]=10; sfx.bump(); }
  else sfx.bump();
  for(const e of enemies) if(e.alive&&!e.dead&&e.type==='w'&&Math.abs(e.x+e.w/2-(tx*TILE+16))<26&&Math.abs(e.y+e.h-ty*TILE)<6){ e.dead=30; sfx.stomp(); }
}
function nearAnyView(x){ const vw=viewW(); if(state==='menu'||state==='title') return x>menuCam-200&&x<menuCam+VW+260; return players.some(p=>x>p.cam-200&&x<p.cam+vw+260); }
function reviveEnemy(e){ if(players.some(p=>Math.abs(p.x-e.home.x)<90&&Math.abs(p.y-e.home.y)<120)){ e.resp=60; return; }
  Object.assign(e,e.home,{alive:true,dead:0,vy:0,px:undefined,py:undefined}); puff(e.x+e.w/2,e.y+e.h/2,10,"#b9a6ff"); }
function updEnemies(){
  for(const e of enemies){
    if(!e.alive){ if(e.resp>0&&--e.resp<=0) reviveEnemy(e); continue; }
    if(e.dead){ if(--e.dead<=0){ e.alive=false; if(hard) e.resp=360; } continue; }
    if(!nearAnyView(e.x)) continue;
    if(e.type==='w'){
      e.vx=e.dir*(hard?2.8:1.1); moveX(e); if(e.hitWall) e.dir*=-1;
      if(hard&&e.onGround&&Math.random()<.012) e.vy=-8;
      e.vy=Math.min(e.vy+.5,10); moveY(e);
      if(e.onGround){ const ax=e.dir>0?e.x+e.w+2:e.x-2; if(!solid(Math.floor(ax/TILE),Math.floor((e.y+e.h+4)/TILE))) e.dir*=-1; }
      if(e.y>VH+100){ e.alive=false; if(hard) e.resp=360; }
    } else {
      if(hard){ const t=players.filter(p=>p.mode===5&&!p.dying&&!p.inTrain).sort((a,b)=>Math.abs(a.x-e.x)-Math.abs(b.x-e.x))[0];
        if(t&&Math.abs(t.x-e.x)<340){ e.bx+=Math.sign(t.x-e.bx)*.8; e.by+=Math.sign(t.y-10-e.by)*.5; } }
      e.ph+=hard?.07:.035; e.x=e.bx+Math.sin(e.ph*.6)*60; e.y=e.by+Math.sin(e.ph*2)*34; e.dir=Math.cos(e.ph*.6)>0?1:-1;
    }
  }
}
function updPlats(){ for(const pl of plats){ const ox=pl.x, oy=pl.y; pl.ph+=hard?.038:.022; if(pl.axis==='h') pl.x=pl.bx+Math.sin(pl.ph)*64; else pl.y=pl.by+Math.sin(pl.ph)*64; pl.dx=pl.x-ox; pl.dy=pl.y-oy; } }
function drawPlats(cam,vw){ for(const pl of plats){ if(pl.x>cam+vw+20||pl.x+pl.w<cam-20) continue;
  rr(pl.x,pl.y,pl.w,pl.h,7,'#f6a03b','#7a4a1e'); ctx.fillStyle='#ffd27a'; ctx.fillRect(pl.x+6,pl.y+3,pl.w-12,3);
  ctx.setLineDash([5,4]); ctx.strokeStyle='#7a4a1e88'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(pl.x+6,pl.y+10); ctx.lineTo(pl.x+pl.w-6,pl.y+10); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle='#7a4a1e'; for(const bx of [10,pl.w-10]){ ctx.beginPath(); ctx.arc(pl.x+bx,pl.y+7,2.5,0,7); ctx.fill(); } } }
function updParts(){ for(const q of parts){ q.x+=q.vx; q.y+=q.vy; q.vy+=q.g; q.life--; if(q.kind==='conf'){ q.vx*=.98; q.rot+=.2; } } parts=parts.filter(q=>q.life>0); for(const k in bumps) if(--bumps[k]<=0) delete bumps[k]; }
function updCameras(){
  const clamp=(c,vw)=>Math.max(0,Math.min(c,W*TILE-vw));
  if(numPlayers===2){
    const [a,b]=players, d=Math.abs(a.x-b.x);
    split=true;   // 2 joueurs : toujours écran partagé, J1 à gauche, J2 à droite
    if(!split){ const t=(a.x+b.x)/2+11-VW/2; sharedCam=clamp(sharedCam+(t-sharedCam)*.15,VW); a.cam=b.cam=sharedCam; return; }
  }
  const vw=viewW();
  for(const p of players){ const t=p.x-vw*.4; p.cam=clamp(p.cam+(t-p.cam)*.15,vw); }
}
function updTrain(){
  stateT++;
  if(stateT===20) sfx.whistle();
  const speed=Math.min(6,Math.max(0,stateT-50)*.035);
  trainX+=speed;
  if(speed>0&&T%Math.max(4,Math.round(26-speed*3.5))===0) sfx.chug();
  if(T%Math.max(3,Math.round(9-speed))===0) part({x:goalX+trainX+151,y:GROUND*TILE-70,vx:-speed*.5-.5,vy:-1.4-Math.random(),life:70,max:70,size:9+Math.random()*5,color:'#ffffffd0'});
  if(stateT===200) sfx.whistle();
  updParts(); updEnemies();
  const vw=viewW(), t=goalX+trainX+90-vw*.5;
  for(const p of players) p.cam=Math.max(0,Math.min(p.cam+(t-p.cam)*.06,W*TILE-vw));
  readInputs();
  if(stateT>70&&players.some(p=>p.jumpEdge)) { nextLevel(); return; }
  if(stateT>=CLEAR_T) nextLevel();
}
function stepInner(){
  if(state==='title'){ menuCam+=.4; if(menuCam>W*TILE-VW){ menuCam=0; prevMenuCam=0; } titleX+=1.8; if(titleX>VW+40){ titleX=-420; if(AC&&!muted) sfx.whistle(); } updEnemies(); updParts(); return; }
  if(state==='menu'){ menuCam+=.8; if(menuCam>W*TILE-VW){ menuCam=0; prevMenuCam=0; } updPlats(); updEnemies(); updParts(); return; }
  if(state==='pause'||state==='over') return;
  if(state==='win'){ updParts(); if(T%6===0) confetti(players[0].cam+Math.random()*viewW(),-10); return; }
  if(state==='clear'){ updTrain(); return; }
  if(state==='wait'){ if(waitT%60===0&&waitT<=300&&waitT>0) tone(880,.08,'square',.04); if(--waitT<=0){ startClear(null); return; } }
  readInputs(); updPlats();
  for(const p of players){ updPlayer(p); if(state!=='play'&&state!=='wait') return; }
  updEnemies(); updParts(); updCameras();
}
function savePrev(){ for(const p of players){p.px=p.x;p.py=p.y;p.pc=p.cam;} for(const e of enemies){e.px=e.x;e.py=e.y;} for(const pl of plats){pl.px=pl.x;pl.py=pl.y;} prevMenuCam=menuCam; prevTrainX=trainX; }
function step(){ T++; savePrev(); padGlobal(); stepInner(); tapped.clear(); }

/* ---------- dessin ---------- */
const STARS=Array.from({length:80},()=>[Math.random()*VW*2,Math.random()*VH*.6,Math.random()*2+1,Math.random()*6]);
function rr(x,y,w,h,r,fill,stroke){ ctx.beginPath(); ctx.roundRect(x,y,w,h,r); if(fill){ctx.fillStyle=fill;ctx.fill();} if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke();} }
function cloud(x,y,s,col){ ctx.fillStyle=col; ctx.beginPath(); for(const [dx,dy,r] of [[0,0,26],[28,-12,30],[58,0,24],[30,8,26]]){ ctx.moveTo(x+dx*s+r*s,y+dy*s); ctx.arc(x+dx*s,y+dy*s,r*s,0,7); } ctx.fill(); }
function hills(cam,vw,f,span,base,amp,col,stitch){
  const off=(cam*f)%span;
  ctx.fillStyle=col;
  for(let k=-1;k<vw/span+2;k++){ const cx=k*span-off+span/2;
    ctx.beginPath(); ctx.ellipse(cx,base,span*.55,amp,0,Math.PI,0); ctx.lineTo(cx+span*.55,VH); ctx.lineTo(cx-span*.55,VH); ctx.fill(); }
  if(stitch){ ctx.setLineDash([6,6]); ctx.strokeStyle=stitch; ctx.lineWidth=2; ctx.beginPath();
    for(let k=-1;k<vw/span+2;k++){ const cx=k*span-off+span/2; const a0=Math.PI*1.05; ctx.moveTo(cx+Math.cos(a0)*(span*.55-12),base+Math.sin(a0)*(amp-12)); ctx.ellipse(cx,base,span*.55-12,amp-12,0,a0,-Math.PI*.05); }
    ctx.stroke(); ctx.setLineDash([]); }
}
function drawTrees(cam,vw){
  const span=170, off=(cam*.4)%span;
  for(let k=-1;k<vw/span+2;k++){ const n=Math.floor((cam*.4)/span)+k, cx=k*span-off+60+(hash(n,3)%60), h=90+hash(n,7)%60, by=372;
    ctx.fillStyle='#6b4a3a'; ctx.fillRect(cx-5,by-12,10,14);
    for(let i=0;i<3;i++){ const w=(48-i*12), y0=by-10-i*h*.3; ctx.fillStyle='#1f6a52'; ctx.beginPath(); ctx.moveTo(cx-w,y0); ctx.lineTo(cx+w,y0); ctx.lineTo(cx,y0-h*.45); ctx.fill();
      ctx.fillStyle='#ffffff'; ctx.beginPath(); ctx.moveTo(cx-w*.35,y0-h*.29); ctx.lineTo(cx+w*.35,y0-h*.29); ctx.lineTo(cx,y0-h*.45); ctx.fill(); }
    const lc=['#ff5a5a','#ffd23f','#5ab0ff','#7dff8a'];
    for(let i=0;i<6;i++){ ctx.fillStyle=lc[(i+n)%4]; ctx.globalAlpha=.6+.4*Math.sin(T*.1+i+n); ctx.beginPath(); ctx.arc(cx-26+i*10+(i%2)*3,by-18-(i%3)*h*.25,3,0,7); ctx.fill(); }
    ctx.globalAlpha=1; ctx.fillStyle='#ffd23f'; ctx.beginPath(); for(let i=0;i<5;i++){ const a=-Math.PI/2+i*Math.PI*2/5, b=a+Math.PI/5, ty=by-10-2*h*.3-h*.45-2; ctx.lineTo(cx+Math.cos(a)*8,ty+Math.sin(a)*8); ctx.lineTo(cx+Math.cos(b)*3.5,ty+Math.sin(b)*3.5); } ctx.fill(); }
}
// la chambre la nuit : papier peint, fenêtres, lits, étagères, mobile d'étoiles
function star5(x,y,r,col){ ctx.fillStyle=col; ctx.beginPath(); for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, rr2=i%2?r*.45:r; ctx.lineTo(x+Math.cos(a)*rr2,y+Math.sin(a)*rr2); } ctx.closePath(); ctx.fill(); }
function drawBedroom(cam,vw){
  const floor=GROUND*TILE;
  // papier peint : petites étoiles et points
  const pw=64, po=(cam*.3)%pw;
  for(let x=-po-pw;x<vw+pw;x+=pw) for(let y=24;y<floor-40;y+=64){ const sh=((y/64)|0)%2?pw/2:0; ctx.globalAlpha=.16; star5(x+sh,y,6,'#fff6d0'); ctx.fillStyle='#fff6d0'; ctx.fillRect(x+sh+30,y+30,3,3); }
  ctx.globalAlpha=1;
  // fenêtres sur la nuit, avec la lune et des rideaux
  const ws=900, wo=(cam*.3)%ws;
  for(let k=-1;k<vw/ws+2;k++){ const x=k*ws-wo+120, n=Math.floor(cam*.3/ws)+k;
    rr(x-12,70,184,184,10,'#f2e6d0','#2b2238'); const sk=ctx.createLinearGradient(0,82,0,242); sk.addColorStop(0,'#141a44'); sk.addColorStop(1,'#3a3f86'); ctx.fillStyle=sk; ctx.fillRect(x,82,160,160);
    ctx.fillStyle='#fff'; for(let i=0;i<14;i++){ const h=hash(n,i); ctx.globalAlpha=.5+.5*Math.sin(T*.05+i); ctx.fillRect(x+6+h%148,86+(h>>4)%120,2,2); } ctx.globalAlpha=1;
    ctx.fillStyle='#fff6d0'; ctx.beginPath(); ctx.arc(x+112,124,20,0,7); ctx.fill(); ctx.fillStyle='#141a44'; ctx.beginPath(); ctx.arc(x+121,118,17,0,7); ctx.fill();
    ctx.fillStyle='#f2e6d0'; ctx.fillRect(x+77,82,6,160); ctx.fillRect(x,159,160,6);
    for(const s of [-1,1]){ ctx.fillStyle='#c76d7e'; ctx.beginPath(); const cx=s<0?x-14:x+174; ctx.moveTo(cx,62); ctx.quadraticCurveTo(cx+s*-34,160,cx+s*-8,270); ctx.lineTo(cx+s*18,270); ctx.lineTo(cx+s*18,62); ctx.fill(); }
    ctx.fillStyle='#8a5a36'; ctx.fillRect(x-36,56,232,8); }
  // étagères avec des jouets
  const ss=1100, so=(cam*.35)%ss;
  for(let k=-1;k<vw/ss+2;k++){ const x=k*ss-so+560, n=Math.floor(cam*.35/ss)+k;
    ctx.fillStyle='#8a5a36'; ctx.fillRect(x,196,190,10); ctx.fillStyle='#6b4226'; ctx.fillRect(x+16,206,8,14); ctx.fillRect(x+166,206,8,14);
    rr(x+12,164,32,32,5,'#d9605a','#00000055'); rr(x+48,172,24,24,5,'#5b8fd6','#00000055');
    ctx.fillStyle='#e3b54e'; ctx.beginPath(); ctx.arc(x+96,180,16,0,7); ctx.fill(); ctx.fillStyle='#fff8'; ctx.beginPath(); ctx.arc(x+91,175,5,0,7); ctx.fill();
    const bk=['#4fa97a','#9a83bf','#e39cbd','#5b8fd6']; for(let i=0;i<4;i++){ ctx.fillStyle=bk[(i+n)&3]; ctx.fillRect(x+124+i*14,158+(i%2)*6,12,38-(i%2)*6); } }
  // mobile d'étoiles qui tourne doucement
  const ms=1300, mo=(cam*.4)%ms;
  for(let k=-1;k<vw/ms+2;k++){ const x=k*ms-mo+980;
    ctx.strokeStyle='#e9dcc6'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,40); ctx.moveTo(x-60,46); ctx.quadraticCurveTo(x,30,x+60,46); ctx.stroke();
    for(let i=0;i<4;i++){ const a=T*.01+i*Math.PI/2, ox=Math.cos(a)*60, len=30+i*14; ctx.globalAlpha=.6+.4*Math.abs(Math.sin(a));
      ctx.beginPath(); ctx.moveTo(x+ox,42); ctx.lineTo(x+ox,42+len); ctx.stroke(); star5(x+ox,52+len,11,['#ffd23f','#fff6d0','#e39cbd','#9fc3e8'][i]); } ctx.globalAlpha=1; }
  // lits avec une couverture à carreaux
  const bs=1500, bo=(cam*.5)%bs;
  for(let k=-1;k<vw/bs+2;k++){ const x=k*bs-bo+300;
    rr(x,floor-150,26,150,8,'#8a5a36','#2b2238'); rr(x+300,floor-100,22,100,8,'#8a5a36','#2b2238');
    rr(x+20,floor-84,290,44,10,'#f2e6d0','#2b2238'); rr(x+34,floor-108,80,34,14,'#ffffff','#2b2238');
    rr(x+110,floor-90,200,56,12,'#5b8fd6','#2b2238'); ctx.fillStyle='#ffffff33'; for(let i=0;i<5;i++) ctx.fillRect(x+124+i*38,floor-88,14,52);
    ctx.fillStyle='#6b4226'; ctx.fillRect(x+24,floor-36,8,36); ctx.fillRect(x+298,floor-36,8,36); }
  // veilleuse : une petite lumière douce
  const ls=1700, lo=(cam*.55)%ls;
  for(let k=-1;k<vw/ls+2;k++){ const x=k*ls-lo+1150; const gl=ctx.createRadialGradient(x,floor-60,4,x,floor-60,90); gl.addColorStop(0,'#fff0b080'); gl.addColorStop(1,'#fff0b000'); ctx.fillStyle=gl; ctx.fillRect(x-90,floor-150,180,150);
    rr(x-10,floor-40,20,40,4,'#e9dcc6','#2b2238'); ctx.fillStyle='#ffe9a0'; ctx.beginPath(); ctx.moveTo(x-24,floor-40); ctx.lineTo(x+24,floor-40); ctx.lineTo(x+14,floor-74); ctx.lineTo(x-14,floor-74); ctx.fill(); }
  // plinthe
  ctx.fillStyle='#e9dcc6'; ctx.fillRect(0,floor-14,vw,14); ctx.fillStyle='#c9b89c'; ctx.fillRect(0,floor-14,vw,3);
}
// le grand coffre à jouets, au bout du niveau (juste avant la gare)
function drawToyChest(){
  const x=goalX-250, fy=GROUND*TILE, w=130, h=78;
  // jouets qui dépassent
  ctx.fillStyle='#e3b54e'; ctx.beginPath(); ctx.arc(x+34,fy-h-8,18,0,7); ctx.fill();
  rr(x+58,fy-h-30,30,30,5,'#5b8fd6','#00000055'); ctx.fillStyle='#fff'; ctx.font='700 18px Fredoka, sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('A',x+73,fy-h-14);
  star5(x+104,fy-h-16,16,'#ffd23f');
  // couvercle ouvert
  ctx.save(); ctx.translate(x+4,fy-h); ctx.rotate(-1.15); rr(0,-22,w-8,22,8,'#b07a4a','#2b2238'); ctx.restore();
  // coffre
  rr(x,fy-h,w,h,10,'#c48b57','#2b2238'); ctx.fillStyle='#a8743f'; ctx.fillRect(x+6,fy-h+30,w-12,6); ctx.fillRect(x+6,fy-h+56,w-12,6);
  rr(x+w/2-12,fy-h+8,24,22,5,'#e3b54e','#2b2238'); ctx.fillStyle='#2b2238'; ctx.fillRect(x+w/2-2,fy-h+15,4,8);
  star5(x+28,fy-h/2+6,9,'#fff6d0'); star5(x+w-28,fy-h/2+6,9,'#fff6d0');
}
function drawCandy(cam,vw){
  const span=230, off=(cam*.4)%span, cols=['#ff5fa8','#7a5cff','#3ccfcf','#ffb13d'];
  for(let k=-1;k<vw/span+2;k++){ const n=Math.floor((cam*.4)/span)+k, cx=k*span-off+80+(hash(n,5)%60), top=200+hash(n,9)%70;
    ctx.fillStyle='#fff'; ctx.fillRect(cx-3,top,6,380-top);
    ctx.fillStyle=cols[n&3]; ctx.beginPath(); ctx.arc(cx,top,30,0,7); ctx.fill();
    ctx.strokeStyle='#ffffffcc'; ctx.lineWidth=5; ctx.beginPath(); for(let a=0;a<Math.PI*5;a+=.3){ const r=a*1.8; ctx.lineTo(cx+Math.cos(a+T*.01)*r,top+Math.sin(a+T*.01)*r); } ctx.stroke(); }
}
function drawPeaks(cam,vw){
  const span=520, off=(cam*.15)%span;
  for(let k=-1;k<vw/span+2;k++){ const n=Math.floor(cam*.15/span)+k, cx=k*span-off+span/2, top=110+hash(n,11)%70, w=300, B=380, t=.32, sy=top+(B-top)*t;
    ctx.fillStyle='#93acd0'; ctx.beginPath(); ctx.moveTo(cx-w,B); ctx.lineTo(cx,top); ctx.lineTo(cx+w,B); ctx.fill();
    ctx.fillStyle='#7f9bc4'; ctx.beginPath(); ctx.moveTo(cx,top); ctx.lineTo(cx+w,B); ctx.lineTo(cx+w*.3,B); ctx.fill();
    ctx.fillStyle='#fff'; ctx.beginPath(); ctx.moveTo(cx-w*t,sy); ctx.lineTo(cx,top); ctx.lineTo(cx+w*t,sy); ctx.lineTo(cx+w*t*.45,sy-10); ctx.lineTo(cx+w*t*.1,sy+6); ctx.lineTo(cx-w*t*.4,sy-8); ctx.fill(); }
}
function drawForest(cam,vw){
  const span=150, off=(cam*.4)%span;
  for(let k=-1;k<vw/span+2;k++){ const n=Math.floor(cam*.4/span)+k, cx=k*span-off+40+hash(n,13)%60;
    if(n%3===0){ const h=60+hash(n,2)%40, by=380;
      ctx.fillStyle='#f3e6d0'; ctx.fillRect(cx-9,by-h,18,h);
      ctx.fillStyle='#e8473f'; ctx.beginPath(); ctx.ellipse(cx,by-h,44,26,0,Math.PI,0); ctx.fill();
      ctx.fillStyle='#fff'; ctx.beginPath(); for(const [dx,dy,r] of [[-22,-8,6],[0,-18,7],[20,-8,5]]){ ctx.moveTo(cx+dx+r,by-h+dy); ctx.arc(cx+dx,by-h+dy,r,0,7); } ctx.fill();
    } else { const top=110+hash(n,4)%60;
      ctx.fillStyle='#6b4a32'; ctx.fillRect(cx-11,top+40,22,380-top-40);
      ctx.fillStyle='#2f7a4a'; ctx.beginPath(); for(const [dx,dy,r] of [[0,0,46],[-34,24,34],[34,24,34],[0,40,36]]){ ctx.moveTo(cx+dx+r,top+dy); ctx.arc(cx+dx,top+dy,r,0,7); } ctx.fill();
      ctx.fillStyle='#43a062'; ctx.beginPath(); ctx.arc(cx-12,top-10,20,0,7); ctx.fill(); } }
}
function drawCastle(cam,vw){
  const span=760, off=(cam*.2)%span, base=400, col='#3b2d5c', col2='#2f2450';
  for(let k=-1;k<vw/span+2;k++){ const cx=k*span-off+span/2;
    ctx.fillStyle=col; ctx.fillRect(cx-150,250,300,base-250); for(let i=0;i<8;i++) ctx.fillRect(cx-150+i*40,236,22,16);
    for(const tx of [-170,130]){ ctx.fillStyle=col2; ctx.fillRect(cx+tx,170,40,base-170);
      ctx.fillStyle='#7a1f3d'; ctx.beginPath(); ctx.moveTo(cx+tx-8,172); ctx.lineTo(cx+tx+20,112); ctx.lineTo(cx+tx+48,172); ctx.fill(); }
    ctx.fillStyle=col2; ctx.fillRect(cx-30,130,60,base-130); for(let i=0;i<3;i++) ctx.fillRect(cx-30+i*24,116,14,16);
    ctx.strokeStyle='#d8d0e8'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(cx,116); ctx.lineTo(cx,80); ctx.stroke();
    const wv=Math.sin(T*.1)*4; ctx.fillStyle='#ffd23f'; ctx.beginPath(); ctx.moveTo(cx,80); ctx.lineTo(cx+26,88+wv); ctx.lineTo(cx,96); ctx.fill();
    for(const [wx,wy] of [[-10,160],[-110,290],[90,290],[-160,210],[140,210],[-10,250]]){ ctx.globalAlpha=.75+.25*Math.sin(T*.15+wx); rr(cx+wx,wy,20,26,8,'#ffd27a'); }
    ctx.globalAlpha=1; ctx.fillStyle='#1d1630'; ctx.beginPath(); ctx.moveTo(cx-34,base); ctx.lineTo(cx-34,340); ctx.arc(cx,340,34,Math.PI,0); ctx.lineTo(cx+34,base); ctx.fill(); }
}
function drawVolcano(cx){
  const top=150;
  for(let i=0;i<7;i++){ const t=(T*.5+i*36)%250, a=1-t/250; ctx.fillStyle=`rgba(90,70,85,${a*.7})`; ctx.beginPath(); ctx.arc(cx+Math.sin((t+i*30)*.03)*18+t*.25,top-10-t,14+t*.14,0,7); ctx.fill(); }
  ctx.fillStyle='#2a1424'; ctx.beginPath(); ctx.moveTo(cx-420,VH); ctx.lineTo(cx-70,top+6); ctx.quadraticCurveTo(cx,top-6,cx+70,top+6); ctx.lineTo(cx+420,VH); ctx.fill();
  ctx.fillStyle='#3a1d30'; ctx.beginPath(); ctx.moveTo(cx+70,top+6); ctx.lineTo(cx+420,VH); ctx.lineTo(cx+120,VH); ctx.lineTo(cx+20,top+20); ctx.fill();
  const g=ctx.createRadialGradient(cx,top+4,4,cx,top+4,110); g.addColorStop(0,'#ffe066cc'); g.addColorStop(.35,'#ff7a3d88'); g.addColorStop(1,'#ff7a3d00');
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(cx,top+4,110,0,7); ctx.fill();
  ctx.fillStyle='#ffb13d'; ctx.beginPath(); ctx.ellipse(cx,top+4,58,8,0,0,7); ctx.fill();
  ctx.lineCap='round';
  for(const [dx,len,w] of [[-30,200,10],[18,150,8],[42,240,7]]){
    ctx.strokeStyle='#ff5a1f'; ctx.lineWidth=w+4; ctx.beginPath(); ctx.moveTo(cx+dx*.6,top+8);
    for(let s=0;s<=len;s+=20) ctx.lineTo(cx+dx+Math.sign(dx)*s*.55+Math.sin(s*.08+dx)*8,top+8+s);
    ctx.stroke(); ctx.strokeStyle='#ffc23d'; ctx.lineWidth=w*.45; ctx.stroke(); }
  ctx.lineCap='butt';
}
const skyCache={};
function drawBG(L,cam,vw){
  let g=skyCache[L.name]; if(!g){ g=ctx.createLinearGradient(0,0,0,VH); g.addColorStop(0,L.sky[0]); g.addColorStop(1,L.sky[1]); skyCache[L.name]=g; }
  ctx.fillStyle=g; ctx.fillRect(0,0,vw,VH);
  if(L.bedroom){ drawBedroom(cam,vw); return; }
  const sx=vw-140;
  if(L.night){ ctx.fillStyle='#fff'; for(const [x,y,s,ph] of STARS){ ctx.globalAlpha=.5+.5*Math.sin(T*.05+ph); ctx.fillRect(((x-cam*.1)%(VW*2)+VW*2)%(VW*2),y,s,s); } ctx.globalAlpha=1;
    ctx.fillStyle='#fff6d0'; ctx.beginPath(); ctx.arc(sx,90,40,0,7); ctx.fill(); ctx.fillStyle=L.sky[0]; ctx.beginPath(); ctx.arc(sx+18,80,36,0,7); ctx.fill(); }
  else if(!L.volcano){ ctx.fillStyle='#fff3a0'; ctx.beginPath(); ctx.arc(sx,90,44,0,7); ctx.fill(); ctx.fillStyle='#ffe066'; ctx.beginPath(); ctx.arc(sx,90,34,0,7); ctx.fill(); }
  if(L.volcano){ const span=1400, off=(cam*.12)%span; for(let k=-1;k<=1;k++) drawVolcano(k*span-off+vw*.55);
    for(const [x,y,s,ph] of STARS){ const ey=((y*3-T*(.4+s*.3))%VH+VH)%VH, ex=((x-cam*.3+Math.sin(T*.02+ph)*12)%vw+vw)%vw; ctx.globalAlpha=.4+.4*Math.sin(T*.08+ph); ctx.fillStyle=s>2?'#ffd23f':'#ff6a2a'; ctx.fillRect(ex,ey,s,s); }
    ctx.globalAlpha=1; }
  const cc=L.night?'#ffffff22':L.volcano?'#5a3a4a99':'#ffffffdd';
  for(let i=0;i<7;i++){ const x=((i*310-cam*.2)%(VW+400)+VW+400)%(VW+400)-200; cloud(x,60+(i*53)%120,.8+(i%3)*.2,cc); }
  if(L.mountains) drawPeaks(cam,vw);
  hills(cam,vw,.25,420,330,150,L.hill1,false);
  if(L.castle) drawCastle(cam,vw);
  if(L.trees) drawTrees(cam,vw);
  if(L.forest) drawForest(cam,vw);
  if(L.candy) drawCandy(cam,vw);
  hills(cam,vw,.5,300,380,110,L.hill2,L.stitch||'#ffffff55');
  if(L.snow){ ctx.fillStyle='#fff'; for(const [x,y,s,ph] of STARS){ const fy=(y*2+T*(.6+s*.35))%VH, fx=((x+Math.sin(T*.02+ph)*20-cam*.35)%vw+vw)%vw; ctx.globalAlpha=.8; ctx.beginPath(); ctx.arc(fx,fy,s+.5,0,7); ctx.fill(); } ctx.globalAlpha=1; }
}
function hash(a,b){ return (((a*73856093)^(b*19349663))>>>0)%100000; }
const BLOCK_COL=['#d9605a','#5b8fd6','#e3b54e','#4fa97a'];   // cubes en jouet, couleurs douces
function drawTile(c,tx,ty,L){
  const x=tx*TILE, b=bumps[tx+','+ty]||0, y=ty*TILE-(c==='^'?0:Math.sin(b/10*Math.PI)*8);
  if(c==='#'){
    ctx.fillStyle=L.soil; ctx.fillRect(x,y,TILE,TILE);
    const h=hash(tx,ty); ctx.fillStyle=L.dark; ctx.fillRect(x+(h%24)+3,y+((h>>5)%22)+6,4,4); ctx.fillRect(x+((h>>9)%20)+6,y+((h>>3)%18)+10,3,3);
    if(tile(tx,ty-1)!=='#'){ ctx.fillStyle=L.top; ctx.fillRect(x,y,TILE,12);
      ctx.beginPath(); for(let i=0;i<4;i++){ ctx.moveTo(x+8+i*8,y+12); ctx.arc(x+4+i*8,y+12,4,0,Math.PI); } ctx.fill();
      ctx.setLineDash([5,4]); ctx.strokeStyle=L.stitch||'#ffffff88'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(x,y+6); ctx.lineTo(x+TILE,y+6); ctx.stroke(); ctx.setLineDash([]);
      if(L.ice){ ctx.fillStyle='#bfe3ff'; ctx.fillRect(x,y+12,TILE,3); ctx.fillStyle='#ffffff'; ctx.fillRect(x+4+(h%14),y+2,9,2);
        if(h%3===0){ ctx.fillStyle='#d6efff'; ctx.beginPath(); ctx.moveTo(x+10,y+15); ctx.lineTo(x+14,y+24); ctx.lineTo(x+18,y+15); ctx.fill(); } } }
    if(tile(tx-1,ty)!=='#'){ ctx.fillStyle=L.dark; ctx.fillRect(x,y+12,3,TILE-12); } if(tile(tx+1,ty)!=='#'){ ctx.fillStyle=L.dark; ctx.fillRect(x+TILE-3,y+12,3,TILE-12); }
  } else if(c==='S'){
    rr(x+1,y+1,TILE-2,TILE-2,4,'#c98b52','#6b4226'); ctx.fillStyle='#dba06a'; ctx.fillRect(x+4,y+4,TILE-8,5);
    ctx.strokeStyle='#9c6436'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(x+6,y+14); ctx.quadraticCurveTo(x+16,y+18,x+26,y+13); ctx.moveTo(x+6,y+23); ctx.quadraticCurveTo(x+16,y+27,x+26,y+22); ctx.stroke();
  } else if(c==='B'){
    const col=BLOCK_COL[(tx+ty)%4]; rr(x+1,y+1,TILE-2,TILE-2,5,col,'#00000055');
    ctx.fillStyle='#ffffff44'; ctx.fillRect(x+4,y+4,TILE-8,4); ctx.fillStyle='#0000002a'; ctx.fillRect(x+4,y+TILE-8,TILE-8,4);
    ctx.fillStyle='#fff'; ctx.font='700 18px Fredoka, sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('ABCD'[(tx*3+ty)%4],x+16,y+17);
  } else if(c==='?'||c==='U'){
    const used=c==='U'; const sh=used?0:Math.sin(T*.08+tx)*.5+.5;
    rr(x+1,y+1,TILE-2,TILE-2,4,used?'#b7a3b0':(L.box||'#ff6fb5'),'#00000055');
    ctx.fillStyle=used?'#9a8794':(L.ribbon||'#ffd23f'); ctx.fillRect(x+13,y+1,6,TILE-2); ctx.fillRect(x+1,y+13,TILE-2,6);
    if(!used){ ctx.fillStyle=`rgba(255,255,255,${.25+sh*.35})`; ctx.fillRect(x+4,y+4,6,6);
      ctx.fillStyle=L.ribbon||'#ffd23f'; ctx.beginPath(); ctx.ellipse(x+10,y+3,6,4,-.4,0,7); ctx.ellipse(x+22,y+3,6,4,.4,0,7); ctx.fill(); }
  } else if(c==='^'){
    const s=Math.sin(b/12*Math.PI)*7;
    rr(x-1,y+8+s,TILE+2,TILE-8-s,12,'#b9a6ff','#6e5ab8'); ctx.fillStyle='#8f7be0'; ctx.beginPath(); ctx.arc(x+16,y+19+s/2,3,0,7); ctx.fill();
  } else if(c==='o'){   // bouton de couture qui flotte doucement
    const cx=x+16, cy=ty*TILE+16+Math.sin(T*.07+tx*.9)*3, sx=.82+.18*Math.cos(T*.05+tx);
    ctx.fillStyle='#c98f00'; ctx.beginPath(); ctx.ellipse(cx,cy+1.5,11*sx,11,0,0,7); ctx.fill();
    ctx.fillStyle='#ffd23f'; ctx.beginPath(); ctx.ellipse(cx,cy,10*sx,10,0,0,7); ctx.fill();
    ctx.strokeStyle='#e0a800'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.ellipse(cx,cy,6.5*sx,6.5,0,0,7); ctx.stroke();
    ctx.fillStyle='#b07f00'; ctx.beginPath(); for(const [dx,dy] of [[-2.4,-2.4],[2.4,-2.4],[-2.4,2.4],[2.4,2.4]]){ ctx.moveTo(cx+dx*sx+1.5,cy+dy); ctx.arc(cx+dx*sx,cy+dy,1.5,0,7); } ctx.fill();
    ctx.fillStyle='#ffffffaa'; ctx.beginPath(); ctx.arc(cx-4*sx,cy-5,2,0,7); ctx.fill();
  }
}
// netteté : le jeu est dessiné en 960x480 "logique", multiplié par "scale" selon la taille de l'écran
let scale=1, layerScale=1;
function resize(){
  const r=stage.getBoundingClientRect(), fit=Math.min(r.width/VW,(r.height||r.width/2)/VH)*(devicePixelRatio||1);
  const s=Math.max(1,Math.min(3,Math.ceil(fit*2)/2));
  if(s===scale) return;
  scale=s; cv.width=VW*s; cv.height=VH*s;
  if(LEVELS[levelIdx]&&W) buildLayer(LEVELS[levelIdx]);
}
// le sol et les blocs en bois ne bougent jamais : on les dessine une seule fois par niveau
function buildLayer(L){
  layerScale=Math.max(1,Math.min(scale,Math.floor(16000/(W*TILE)*2)/2));
  layer=document.createElement('canvas'); layer.width=W*TILE*layerScale; layer.height=ROWS*TILE*layerScale;
  ctx=layer.getContext('2d'); ctx.setTransform(layerScale,0,0,layerScale,0,0);
  for(let ty=0;ty<ROWS;ty++) for(let tx=0;tx<W;tx++) if(STATIC.has(grid[ty][tx])) drawTile(grid[ty][tx],tx,ty,L);
  // rails après le train
  const gy=GROUND*TILE, x0=goalX-120;
  ctx.fillStyle='#7a4e2e'; for(let x=x0;x<W*TILE;x+=22) ctx.fillRect(x,gy-5,12,6);
  ctx.fillStyle='#8d8fa0'; ctx.fillRect(x0,gy-7,W*TILE-x0,3);
  ctx=main;
}
function drawLava(cam,vw){
  const y=VH-22; ctx.fillStyle='#ff5a1f'; ctx.beginPath(); ctx.moveTo(cam,VH);
  for(let x=cam-(cam%16);x<=cam+vw+16;x+=16) ctx.lineTo(x,y+Math.sin(x*.05+T*.08)*4);
  ctx.lineTo(cam+vw+16,VH); ctx.fill();
  ctx.fillStyle='#ffc23d'; for(let x=cam-(cam%48);x<cam+vw;x+=48){ const b=(T*.6+x)%60; ctx.beginPath(); ctx.arc(x+20,y+8-b*.2,3*(1-b/60)+1,0,7); ctx.fill(); }
}
function drawWalker(e){
  const cx=e.x+e.w/2, by=e.y+e.h;
  if(e.dead){ ctx.fillStyle='#8a8f9e'; ctx.beginPath(); ctx.ellipse(cx,by-4,16,5,0,0,7); ctx.fill(); return; }
  const cy=by-13, st=Math.sin(T*.25+e.x*.1)*3;
  ctx.fillStyle='#4a4e5c'; ctx.beginPath(); ctx.ellipse(cx-6,by-2+(st>0?-2:0),5,3,0,0,7); ctx.ellipse(cx+6,by-2+(st<0?-2:0),5,3,0,0,7); ctx.fill();
  ctx.fillStyle='#8a8f9e'; ctx.beginPath(); for(let i=0;i<10;i++){ const a=i/10*Math.PI*2+T*.02, px=cx+Math.cos(a)*10, py=cy+Math.sin(a)*9; ctx.moveTo(px+6,py); ctx.arc(px,py,6,0,7); } ctx.fill();
  ctx.fillStyle='#a3a8b6'; ctx.beginPath(); ctx.arc(cx,cy,11,0,7); ctx.fill();
  const ex=e.dir*2;
  ctx.fillStyle='#fff'; ctx.beginPath(); ctx.ellipse(cx-5+ex,cy-1,4,5,0,0,7); ctx.ellipse(cx+5+ex,cy-1,4,5,0,0,7); ctx.fill();
  ctx.fillStyle='#1d1630'; ctx.beginPath(); ctx.arc(cx-5+ex*1.6,cy,2.2,0,7); ctx.arc(cx+5+ex*1.6,cy,2.2,0,7); ctx.fill();
  ctx.strokeStyle='#1d1630'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(cx-10+ex,cy-8); ctx.lineTo(cx-2+ex,cy-5); ctx.moveTo(cx+10+ex,cy-8); ctx.lineTo(cx+2+ex,cy-5); ctx.stroke();
}
function drawFlyer(e){
  const cx=e.x+e.w/2, cy=e.y+e.h/2, d=e.dir;
  if(e.dead) ctx.globalAlpha=e.dead/30;
  const fl=Math.abs(Math.sin(T*.6));
  ctx.fillStyle='#ffffffcc'; ctx.strokeStyle='#7a8aa8'; ctx.lineWidth=1.5;
  ctx.beginPath(); ctx.ellipse(cx-3*d,cy-10,7,11*fl+2,-.3*d,0,7); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(cx+5*d,cy-10,6,9*fl+2,.3*d,0,7); ctx.fill(); ctx.stroke();
  ctx.fillStyle='#ffcf33'; ctx.beginPath(); ctx.ellipse(cx,cy,13,10,0,0,7); ctx.fill();
  ctx.fillStyle='#2b2238'; ctx.fillRect(cx-4,cy-9,4,18); ctx.fillRect(cx-10,cy-7,3,14);
  ctx.beginPath(); ctx.moveTo(cx-13*d,cy); ctx.lineTo(cx-19*d,cy+2); ctx.lineTo(cx-12*d,cy+4); ctx.fill();
  ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(cx+6*d,cy-2,4,0,7); ctx.fill(); ctx.fillStyle='#1d1630'; ctx.beginPath(); ctx.arc(cx+7*d,cy-2,2,0,7); ctx.fill();
  ctx.globalAlpha=1;
}
function drawHeroAt(id,x,y,face,frame,g=ctx){
  if(id==='custom'&&customImg){
    g.save(); g.translate(x+16,y); if(face<0) g.scale(-1,1);
    const s=Math.min(32/customImg.width,32/customImg.height), w=customImg.width*s, h=customImg.height*s;
    g.drawImage(customImg,-w/2,32-h,w,h); g.restore(); return;
  }
  const sm=g.imageSmoothingEnabled; g.imageSmoothingEnabled=true;
  g.drawImage(SPR[HEROES[id]?id:'fox'][frame][face<0?'l':'r'],x-SPR_PAD_X,y-SPR_PAD_Y,SPR_W,SPR_H); g.imageSmoothingEnabled=sm;
}
function drawPlayer(p){
  if(p.inTrain) return;
  if(p.inv>0&&!p.dying&&(T>>2)%2) return;
  const x=Math.round(p.x+p.w/2-16), y=Math.round(p.y+p.h-32);
  let fr='stand'; if(p.dying||!p.onGround) fr='jump'; else if(Math.abs(p.vx)>.3) fr=(Math.floor(p.walk/14)%2)?'walk1':'walk2';
  if(p.mode===1){ const flap=(!p.onGround&&p.inp.j)?(p.wing>0?Math.sin(T*.6)*.6:-.25):.15; ctx.fillStyle='#fff'; ctx.strokeStyle='#9fb3d1'; ctx.lineWidth=2;
    for(const s of [-1,1]){ ctx.save(); ctx.translate(x+16-p.face*4,y+18); ctx.rotate(s*(-.6-flap)); ctx.beginPath(); ctx.ellipse(s*10,-4,11,6,0,0,7); ctx.fill(); ctx.stroke(); ctx.restore(); } }
  const bob=HEROES[heroIds[p.i]]?.noLegs?Math.round(Math.sin(T*.12+p.i)*2+(fr==='jump'?-2:0)):0;
  drawHeroAt(heroIds[p.i],x,y+bob,p.face,fr);
  if(numPlayers===2){ ctx.font='700 13px Fredoka, sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillStyle=p.i?'#3a86ff':'#ef4b4b'; ctx.fillText('J'+(p.i+1),x+16,y-(HEROES[heroIds[p.i]]?.noLegs?18:8)); }
}
// le petit train. Sans options : celui de la gare, à la fin du niveau.
// o.x : position à l'écran (écran titre), o.cars : nombre de wagons de passagers, o.riders : les héros assis dedans
function drawTrain(o={}){
  const title=o.x!==undefined, dist=title?o.x:trainX, gx=title?o.x:goalX+trainX, gy=GROUND*TILE, wob=dist>0?Math.sin(dist*.3)*1:0, cars=o.cars||1;
  if(!title){   // drapeau de la gare (reste en place)
    ctx.fillStyle='#6b4226'; ctx.fillRect(goalX-60,gy-110,6,110);
    ctx.fillStyle='#ef4b4b'; ctx.beginPath(); ctx.moveTo(goalX-54,gy-110); ctx.lineTo(goalX-18,gy-98); ctx.lineTo(goalX-54,gy-86); ctx.fill(); }
  // wagon de marchandises (cadeaux)
  const cg=gx-84*cars;
  rr(cg,gy-40+wob,70,28,6,'#2ec27e','#1d1630');
  rr(cg+6,gy-60+wob,22,20,3,'#ff6fb5','#1d1630'); rr(cg+32,gy-56+wob,16,16,3,'#ffd23f','#1d1630'); rr(cg+50,gy-62+wob,14,22,3,'#3a86ff','#1d1630');
  ctx.fillStyle='#1d1630'; ctx.fillRect(cg+68,gy-24,18,4);
  // wagons de passagers
  for(let k=cars-1;k>=0;k--){ const wx=gx-84*k;
    if(o.riders) o.riders.slice(k*2,k*2+2).forEach((id,j)=>drawHeroAt(id,wx+4+j*32,gy-58+wob,1,'stand'));
    else if(k===0) players.forEach((p,i)=>{ if(p.inTrain) drawHeroAt(heroIds[i],wx+(numPlayers===2?4+i*32:18),gy-58+wob,1,'stand'); });
    rr(wx,gy-40+wob,70,28,6,'#3a86ff','#1d1630'); ctx.fillStyle='#ffd23f'; ctx.fillRect(wx+6,gy-34+wob,58,5);
    ctx.fillStyle='#1d1630'; ctx.fillRect(wx+66,gy-24,18,4); }
  // locomotive
  rr(gx+80,gy-58+wob,50,46,6,'#ef4b4b','#1d1630'); rr(gx+86,gy-52+wob,24,18,4,'#d8f4ff','#1d1630');
  rr(gx+124,gy-36+wob,46,24,8,'#ef4b4b','#1d1630'); rr(gx+144,gy-62+wob,14,28,3,'#2b2238'); rr(gx+140,gy-66+wob,22,8,3,'#2b2238');
  rr(gx+76,gy-64+wob,58,8,3,'#2b2238'); ctx.fillStyle='#ffd23f'; ctx.beginPath(); ctx.arc(gx+170,gy-26+wob,5,0,7); ctx.fill();
  if(state==='clear'||title){ ctx.fillStyle='#fff4a0'; ctx.globalAlpha=.35; ctx.beginPath(); ctx.moveTo(gx+172,gy-26); ctx.lineTo(gx+300,gy-50); ctx.lineTo(gx+300,gy-2); ctx.fill(); ctx.globalAlpha=1; }
  const a=dist/10, wheels=[cg-gx+14,cg-gx+56]; for(let k=0;k<cars;k++) wheels.push(-84*k+14,-84*k+52); wheels.push(96,124,154);
  ctx.strokeStyle='#1d1630'; ctx.lineWidth=2;
  for(const wx of wheels){ const r=wx>80?11:9, wy=gy-r+1; ctx.fillStyle='#ffd23f'; ctx.beginPath(); ctx.arc(gx+wx,wy,r,0,7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(gx+wx,wy); ctx.lineTo(gx+wx+Math.cos(a)*r,wy+Math.sin(a)*r); ctx.stroke(); }
  // bielle
  ctx.strokeStyle='#8d8fa0'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(gx+96+Math.cos(a)*6,gy-10+Math.sin(a)*6); ctx.lineTo(gx+154+Math.cos(a)*6,gy-10+Math.sin(a)*6); ctx.stroke();
}
function drawParts(){
  for(const q of parts){ ctx.globalAlpha=Math.min(1,q.life/q.max*1.5);
    if(q.kind==='btn'){ ctx.fillStyle='#ffd23f'; ctx.beginPath(); ctx.arc(q.x,q.y,8,0,7); ctx.fill(); ctx.fillStyle='#b07f00'; ctx.beginPath(); ctx.arc(q.x-2,q.y-2,1.4,0,7); ctx.arc(q.x+2,q.y+2,1.4,0,7); ctx.fill(); }
    else if(q.kind==='star'){ ctx.fillStyle=q.color; ctx.save(); ctx.translate(q.x,q.y); ctx.rotate(q.life*.2); ctx.fillRect(-4,-1.5,8,3); ctx.fillRect(-1.5,-4,3,8); ctx.restore(); }
    else if(q.kind==='conf'){ ctx.fillStyle=q.color; ctx.save(); ctx.translate(q.x,q.y); ctx.rotate(q.rot); ctx.fillRect(-q.size/2,-q.size/4,q.size,q.size/2); ctx.restore(); }
    else if(q.kind==='text'){ ctx.font='700 18px Fredoka, sans-serif'; ctx.textAlign='center'; ctx.lineWidth=4; ctx.strokeStyle='#1d1630'; ctx.strokeText(q.text,q.x,q.y); ctx.fillStyle='#fff'; ctx.fillText(q.text,q.x,q.y); }
    else { ctx.fillStyle=q.color; ctx.beginPath(); ctx.arc(q.x,q.y,q.size*(q.max>40?1+(1-q.life/q.max):1),0,7); ctx.fill(); }
  } ctx.globalAlpha=1;
}
function heart(hx,hy,s=1){ ctx.fillStyle='#ef4b4b'; ctx.beginPath(); ctx.moveTo(hx,hy+8*s); ctx.bezierCurveTo(hx-14*s,hy-2*s,hx-6*s,hy-12*s,hx,hy-4*s); ctx.bezierCurveTo(hx+6*s,hy-12*s,hx+14*s,hy-2*s,hx,hy+8*s); ctx.fill(); }
function btnIcon(x,y){ ctx.fillStyle='#ffd23f'; ctx.beginPath(); ctx.arc(x,y,10,0,7); ctx.fill(); ctx.fillStyle='#b07f00'; ctx.beginPath(); for(const [dx,dy] of [[-3,-3],[3,-3],[-3,3],[3,3]]){ ctx.moveTo(x+dx+1.6,y+dy); ctx.arc(x+dx,y+dy,1.6,0,7); } ctx.fill(); }
// une pastille du HUD : [ {t:'texte'} | {btn:true} | {hearts:n} ]
function pill(items,x,y,align){
  ctx.font='600 19px Fredoka, sans-serif'; ctx.textBaseline='middle';
  const ws=items.map(it=>it.t!==undefined?ctx.measureText(it.t).width:it.btn?22:Math.min(it.hearts,6)*22);
  const w=ws.reduce((a,b)=>a+b,0)+(items.length-1)*8+28, x0=align==='r'?x-w:align==='c'?x-w/2:x;
  rr(x0,y,w,34,17,'#1d1630bb'); let cx=x0+14;
  items.forEach((it,i)=>{ if(it.t!==undefined){ ctx.fillStyle=it.c||'#fff'; ctx.textAlign='left'; ctx.fillText(it.t,cx,y+18); }
    else if(it.btn) btnIcon(cx+10,y+17);
    else for(let k=0;k<Math.min(it.hearts,6);k++) heart(cx+11+k*22,y+17,.85);
    cx+=ws[i]+8; });
}
function drawHUD(L){
  const lvl=(levelIdx+1)+' · '+L.name;
  if(race&&numPlayers===2){
    pill([{t:lvl},{t:'Course '+wins[0]+' - '+wins[1],c:'#ffd23f'}],VW/2,10,'c');
    players.forEach((p,i)=>{ const it=[{t:'J'+(i+1),c:i?'#7fb4ff':'#ff8a8a'},{t:MODES[p.mode-1].name},{btn:true},{t:p.got+'/'+levelTotal}]; if(p.mode===4) it.push({hearts:p.lives});
      pill(it,i?VW-12:12,52,i?'r':'l'); });
    return;
  }
  pill([{btn:true},{t:levelGot()+'/'+levelTotal}],12,10,'l');
  pill([{t:lvl}],VW/2,10,'c');
  const it=[{t:MODES[mode-1].name}]; if(mode===4) it.push({hearts:lives}); if(mode===5) it.push(timeItem(players.reduce((a,b)=>a.time<b.time?a:b))); pill(it,VW-12,10,'r');
}
function timeItem(p){ const s=Math.max(0,Math.ceil(p.time/60)); return {t:Math.floor(s/60)+':'+String(s%60).padStart(2,'0'),c:s<=10?'#ff6b6b':'#ffd23f'}; }
function banner(text,cx=VW/2,size=46,y=VH/2-40,a=1){ ctx.globalAlpha=a; ctx.font=`700 ${size}px Fredoka, sans-serif`; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineWidth=8; ctx.strokeStyle='#1d1630'; ctx.strokeText(text,cx,y); ctx.fillStyle='#ffd23f'; ctx.fillText(text,cx,y); ctx.globalAlpha=1; }
function drawView(L,vx,vw,cam,viewer){   // viewer : le joueur de cette moitié d'écran
  ctx.save(); ctx.beginPath(); ctx.rect(vx,0,vw,VH); ctx.clip(); ctx.translate(vx,0);
  drawBG(L,cam,vw);
  const cx=Math.round(cam); ctx.translate(-cx,0);
  if(L.volcano) drawLava(cx,vw);
  const sx=Math.max(0,cx), sw=Math.min(vw+TILE,layer.width/layerScale-sx); if(sw>0) ctx.drawImage(layer,sx*layerScale,0,sw*layerScale,VH*layerScale,sx,0,sw,VH);
  const c0=Math.max(0,Math.floor(cam/TILE)), c1=Math.min(W-1,c0+Math.ceil(vw/TILE)+1);
  const mine=allMode()&&viewer?viewer.taken:null;   // course 'Tous les boutons' : chacun voit ses propres boutons
  for(let ty=0;ty<ROWS;ty++) for(let tx=c0;tx<=c1;tx++){ let c=grid[ty][tx]; if(c===' '||STATIC.has(c)) continue;
    if(mine&&(c==='o'||c==='?')&&mine.has(tx+','+ty)){ if(c==='o') continue; c='U'; }
    drawTile(c,tx,ty,L); }
  drawPlats(cam,vw);
  if(L.bedroom) drawToyChest();
  drawTrain();
  // un joueur sans monstres (modes 1 et 2) ne voit pas les monstres de l'autre joueur
  if(!viewer||viewer.mode>=3) for(const e of enemies) if(e.alive&&e.x>cam-60&&e.x<cam+vw+60) (e.type==='w'?drawWalker:drawFlyer)(e);
  if(state!=='menu') for(const p of players) drawPlayer(p);
  drawParts();
  ctx.restore();
}
function draw(){
  const L=LEVELS[levelIdx];
  main.setTransform(scale,0,0,scale,0,0); main.imageSmoothingEnabled=false;
  if(state==='menu'){ drawView(L,0,VW,menuCam); return; }
  if(state==='title'){ drawView(L,0,VW,menuCam); drawTitle(); drawParts(); return; }
  let order=players;
  if(numPlayers===2&&split){ order=true?[players[0],players[1]]:[players[1],players[0]];
    drawView(L,0,VW/2,order[0].cam,order[0]); drawView(L,VW/2,VW/2,order[1].cam,order[1]); ctx.fillStyle='#1d1630'; ctx.fillRect(VW/2-3,0,6,VH); }
  else drawView(L,0,VW,players[0].cam,numPlayers===1?players[0]:{mode:Math.min(...players.map(p=>p.mode))});
  drawHUD(L);
  if(state==='clear'){
    const a=stateT<150?1:Math.max(0,1-(stateT-150)/40);
    if(a>0){ banner(raceWinner>=0?'Le joueur '+(raceWinner+1)+' gagne !':'Niveau terminé !',VW/2,46,VH/2-70,a);
      const got=levelGot(); banner(got===levelTotal?'Tous les boutons !':got+'/'+levelTotal+' boutons',VW/2,28,VH/2-20,a); }
    if(stateT>70){ ctx.font='600 16px Fredoka, sans-serif'; ctx.textAlign='right'; ctx.fillStyle='#ffffffcc'; ctx.fillText('Saute pour continuer',VW-16,VH-16); }
  }
  if(state==='play'||state==='wait') players.forEach(p=>{ if(p.need>0&&!p.inTrain){ const cx=numPlayers===2?(order.indexOf(p)?VW*.75:VW*.25):VW/2, n=levelTotal-gotFor(p); banner((numPlayers===2&&!race?'Il vous manque ':'Il te manque ')+n+' bouton'+(n>1?'s':'')+' !',cx,30,VH/2+10); } });
  if(state==='wait') players.forEach(p=>{ const cx=order.indexOf(p)?VW*.75:VW*.25;
    if(p.inTrain) banner('Arrivé premier !',cx,32,VH/2-70);
    else { banner('Vite ! '+Math.ceil(waitT/60),cx,52,VH/2-70); banner('Le train va partir',cx,24,VH/2-24); } });
  if(state!=='clear') players.forEach(p=>{ if(!p.dying) return; const t=p.mode===4?'Oups ! '+Math.max(0,(race?p.lives:lives)-1)+' vies':p.timeUp?'Temps écoulé !':'Oups !';
    if(numPlayers===1) banner(mode===4?t:'Oups ! On réessaie');
    else if(split) banner(t,order.indexOf(p)?VW*.75:VW*.25,32);
    else banner('J'+(p.i+1)+' : '+t,VW/2,36); });
}
// lisse le mouvement entre deux pas de jeu (écrans 120/144 Hz)
function lerpState(a){
  const back=[];
  const sw=(o,k,pk)=>{ const v=o[pk]; if(v===undefined||Math.abs(o[k]-v)>150) return; back.push([o,k,o[k]]); o[k]=v+(o[k]-v)*a; };
  for(const p of players){ sw(p,'x','px'); sw(p,'y','py'); sw(p,'cam','pc'); }
  for(const e of enemies){ sw(e,'x','px'); sw(e,'y','py'); }
  for(const pl of plats){ sw(pl,'x','px'); sw(pl,'y','py'); }
  const m=menuCam, t=trainX;
  if(menuCam>=prevMenuCam&&menuCam-prevMenuCam<50) menuCam=prevMenuCam+(menuCam-prevMenuCam)*a;
  if(trainX>=prevTrainX) trainX=prevTrainX+(trainX-prevTrainX)*a;
  return ()=>{ for(const [o,k,v] of back) o[k]=v; menuCam=m; trainX=t; };
}

/* ---------- boucle ---------- */
let last=performance.now(), accum=0;
function loop(now){
  accum+=Math.min(100,now-last); last=now;
  while(accum>=STEP){ step(); accum-=STEP; }
  const restore=lerpState(accum/STEP); draw(); restore();
  requestAnimationFrame(loop);
}

