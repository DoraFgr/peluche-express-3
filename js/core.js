// Peluche Express 3 : réglages de base, état du jeu, blocs et physique
/* ------------------------------------------------------------------ */
const TILE=32, ROWS=15, VW=960, VH=480, GROUND=13, STEP=1000/60;
const cv=document.getElementById('game'), main=cv.getContext('2d');
let ctx=main;
const stage=document.getElementById('stage'), menuEl=document.getElementById('menu'), msg=document.getElementById('msg');
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const loadJSON=(k,d)=>{ try{ const v=JSON.parse(store.get(k)); return v??d; }catch(e){ return d; } };

/* ---------- sprites ---------- */
let customImg=null;
function setCustom(url){ const im=new Image(); im.onload=()=>{customImg=im; if(state==='menu') renderMenu();}; im.src=url; }

/* ---------- état ---------- */
let state='menu', mode=4, levelIdx=0, lives=3, levelTotal=0;
// au lancement, le menu revient toujours au départ : 1 joueur, aller jusqu'au train, Filou (puis Classique choisi)
let numPlayers=1;
let race=false;
let raceAll=false;   // 'Tous les boutons' : le train attend qu'on ait tous les boutons (1 joueur, Ensemble ou Course)
const needAll=()=>raceAll;
const allMode=()=>race&&numPlayers===2;   // en Course : chacun ses propres boutons (comme ses monstres)
const gotFor=p=>allMode()?p.got:levelGot();
let raceModes=loadJSON('pe_racemodes',[1,4]); if(!Array.isArray(raceModes)||raceModes.length!==2) raceModes=[1,4];
let heroIds=['fox','bear'], heroColors=[0,0];   // heroColors : numéro de la couleur (0 = la couleur normale)
heroIds=heroIds.map((h,i)=>HEROES[h]?h:['fox','bear'][i]);  // "Ajouter un dessin" est retiré pour l'instant
let pBtn=[0,0], levelStartBtn=[0,0], allTotal=0, wins=[0,0], raceWinner=-1;
let grid=[], W=0, enemies=[], parts=[], bumps={}, T=0, stateT=0, goalX=0, trainX=0, menuCam=0, prevMenuCam=0, prevTrainX=0;
let layer=null, players=[];
let split=false, sharedCam=0, hard=false, plats=[];
let unlocked=Math.max(0,Math.min(+store.get('pe_unlocked')||0,LEVELS.length-1));
const startLvl=0;   // on commence toujours au niveau 1
const touch={l:false,r:false,j:false,run:false};
const viewW=()=>numPlayers===2&&split?VW/2:VW;
const modeOf=i=>race&&numPlayers===2?raceModes[i]:mode;

function newPlayer(i){ const p={i,mode:modeOf(i),x:(3+i*1.5)*TILE,y:GROUND*TILE-30,w:22,h:30,vx:0,vy:0,onGround:false,coyote:0,face:1,walk:0,inv:0,inTrain:false,dying:0,jumpBuf:0,prevJ:true,cam:0,got:0,grace:0,pend:[],taken:new Set(),need:0,lives:3,out:false,inp:{l:0,r:0,j:0,run:0}}; p.safe={x:p.x,y:p.y}; return p; }

function loadLevel(i,showEnemies){
  levelIdx=i; const L=LEVELS[i]; W=L.width+TRACK;
  grid=Array.from({length:ROWS},()=>Array(W).fill(' '));
  for(let x=0;x<W;x++) if(!L.holes.some(([s,n])=>x>=s&&x<s+n)){ grid[GROUND][x]='#'; grid[GROUND+1][x]='#'; }
  const keepLives=players.map(p=>p.lives);
  players=Array.from({length:numPlayers},(_,k)=>newPlayer(k));
  players.forEach((p,k)=>{ if(keepLives[k]) p.lives=keepLives[k]; });
  enemies=[]; plats=[]; levelTotal=0;
  if(showEnemies===undefined&&i>unlocked){ unlocked=i; store.set('pe_unlocked',String(i)); }
  const withEnemies = showEnemies ?? players.some(p=>p.mode>=3);
  hard = !showEnemies && players.every(p=>p.mode===5);   // plateformes rapides si tout le monde est en Extrême
  // en Course à deux, chacun a ses propres monstres, selon sa difficulté (owner = le joueur)
  const owners = (showEnemies===undefined&&race&&numPlayers===2) ? players.filter(p=>p.mode>=3).map(p=>p.i) : (withEnemies?[null]:[]);
  for(const [x,y,s,h=1] of L.stuff) for(let r=0;r<h;r++) [...s].forEach((ch,k)=>{
    const tx=x+k, ty=y+r; if(ch===' '||tx>=W||ty>=ROWS) return;
    if(ch==='M'||ch==='V'){ if(r===0) plats.push({x:tx*TILE,y:ty*TILE+2,w:96,h:14,bx:tx*TILE,by:ty*TILE+2,axis:ch==='M'?'h':'v',ph:tx*.7,dx:0,dy:0}); return; }
    if(ch==='w'||ch==='f'){ return; }
    else { grid[ty][tx]=ch; if(ch==='?'||ch==='o') levelTotal++; }
  });
  for(const o of owners){ const hd=o===null?hard:players[o].mode===5, list=[];
    for(const [x,y,s] of L.stuff) [...s].forEach((ch,k)=>{ if((ch==='w'||ch==='f')&&x+k<W) list.push(makeEnemy(ch,x+k,y)); });
    if(hd) addExtremeMonsters(L,list);
    list.forEach(e=>{ e.owner=o; e.hard=hd; }); enemies.push(...list); }
  enemies.forEach(e=>e.home={x:e.x,y:e.y,bx:e.bx,by:e.by,ph:e.ph,dir:e.dir});
  goalX=(L.width-10)*TILE; trainX=0; prevTrainX=0;
  mStep=0; parts=[]; bumps={}; levelStartBtn=[...pBtn]; split=numPlayers===2; sharedCam=0; raceWinner=-1;
  buildLayer(L);
}
// Extrême : on mélange les monstres au lieu de juste les copier
function addExtremeMonsters(L,enemies){
  const groundOK=tx=>tile(tx,GROUND)==='#'&&tile(tx,GROUND-1)===' ';
  const extra=[];
  for(const e of enemies){ const tx=Math.floor(e.x/TILE);
    if(e.type==='w'){
      const w=makeEnemy('w',tx,GROUND-1); w.x=e.x+20; w.y=e.y; w.dir=1; extra.push(w);           // un 2e marcheur à côté
      const f=makeEnemy('f',tx,6+(tx%3)); f.ph+=1.5; extra.push(f);                                 // une abeille au-dessus
    } else {
      const f=makeEnemy('f',tx,Math.floor(e.by/TILE)); f.ph+=Math.PI; f.by-=48; extra.push(f);      // une 2e abeille
      for(const d of [0,1,-1,2,-2]) if(groundOK(tx+d)){ extra.push(makeEnemy('w',tx+d,GROUND-1)); break; }  // un marcheur en dessous
    }
  }
  enemies.push(...extra);
  // les longs passages vides reçoivent une abeille
  for(let x=14;x<L.width-16;x+=10) if(!enemies.some(e=>Math.abs(e.x/TILE-x)<6)) enemies.push(makeEnemy('f',x,6+(x%3)));
}
function makeEnemy(t,tx,ty){
  return t==='w' ? {type:'w',x:tx*TILE+3,y:ty*TILE+8,w:26,h:24,vx:0,vy:0,dir:-1,alive:true,dead:0}
                 : {type:'f',x:tx*TILE+3,y:ty*TILE,w:26,h:22,bx:tx*TILE+3,by:ty*TILE,ph:tx,dir:-1,alive:true,dead:0};
}

/* ---------- blocs & physique ---------- */
const SOLID=new Set(['#','S','B','?','U','^']);
const STATIC=new Set(['#','S']);
function tile(tx,ty){ if(ty<0||ty>=ROWS||tx<0||tx>=W) return ' '; return grid[ty][tx]; }
function solid(tx,ty){ if(tx<0||tx>=W) return true; if(ty<0||ty>=ROWS) return false; return SOLID.has(grid[ty][tx]); }
function moveX(o){
  o.x+=o.vx; o.hitWall=false;
  const t0=Math.floor(o.y/TILE), t1=Math.floor((o.y+o.h-1)/TILE);
  if(o.vx>0){ const tx=Math.floor((o.x+o.w)/TILE); for(let ty=t0;ty<=t1;ty++) if(solid(tx,ty)){ o.x=tx*TILE-o.w-.01; o.vx=0; o.hitWall=true; break; } }
  else if(o.vx<0){ const tx=Math.floor(o.x/TILE); for(let ty=t0;ty<=t1;ty++) if(solid(tx,ty)){ o.x=(tx+1)*TILE; o.vx=0; o.hitWall=true; break; } }
}
function moveY(o){
  o.y+=o.vy; o.onGround=false; o.head=null;
  const t0=Math.floor(o.x/TILE), t1=Math.floor((o.x+o.w-1)/TILE);
  if(o.vy>0){ const ty=Math.floor((o.y+o.h)/TILE); for(let tx=t0;tx<=t1;tx++) if(solid(tx,ty)){ o.y=ty*TILE-o.h; o.vy=0; o.onGround=true; break; } }
  else if(o.vy<0){ const ty=Math.floor(o.y/TILE); let best=null,bd=1e9; const cx=o.x+o.w/2;
    for(let tx=t0;tx<=t1;tx++) if(solid(tx,ty)){ const d=Math.abs(tx*TILE+16-cx); if(d<bd){bd=d;best=tx;} }
    if(best!==null){ o.y=(ty+1)*TILE; o.vy=0; o.head=[best,ty]; } }
}
const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;

