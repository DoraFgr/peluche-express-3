// Peluche Express 3 : les personnages (couleurs et dessin)
/* =====================================================================
   MODIFIE TES PERSONNAGES ICI
   Les héros sont dessinés en peluches toutes rondes, comme dans Peluche Express 1.
   kind : la sorte d'animal (fox, bear, bunny, cat, seahorse)
   pal : les couleurs   b corps   l clair (museau, ventre)   k contour
                         p rose (joues, oreilles)   d foncé (bout des oreilles)   r écharpe
   Pour les hippocampes : c crête   f nageoires   y ventre   h cœur
   ===================================================================== */
const HEROES = {
  fox:      { name:'Filou',    kind:'fox',   pal:{b:'#f37b1d',l:'#fff6ea',k:'#8a3d0c',p:'#ff9fb0',d:'#3a2216',r:'#2a9df4'} },
  seahorse: { name:'Orie',     kind:'seahorse', noLegs:true, pal:{b:'#6f93d8',k:'#3d5ea8',c:'#7b6fd6',f:'#f6a530',y:'#ffd54a',h:'#ec4f82'} },
  seahorse2:{ name:'Marin',    kind:'seahorse', noLegs:true, pal:{b:'#5fcfae',k:'#2f8a73',c:'#7cc843',f:'#f6a530',y:'#ffd54a',h:'#ec4f82'} },
  bear:     { name:'Nounours', kind:'bear',  pal:{b:'#b5794a',l:'#efd2a8',k:'#5e3a20',p:'#f39ab4',d:'#5e3a20',r:'#e8473f'} },
  bunny:    { name:'Pompon',   kind:'bunny', pal:{b:'#f6f1ea',l:'#ffffff',k:'#8a7d92',p:'#f7a6c4',d:'#f7a6c4',r:'#3a86ff'} },
  cat:      { name:'Mimi',     kind:'cat',   pal:{b:'#9aa0ad',l:'#e9ecf2',k:'#4a4e5c',p:'#f78fa0',d:'#6b7080',r:'#ef4b4b'} },
};
// LES COULEURS : pour chaque copain, la première est sa couleur normale. name : le nom qu'il prend avec cette couleur.
// Pour en ajouter une : copie une ligne, change le nom et les couleurs (mêmes lettres que plus haut).
const HERO_COLORS = {
  fox:[ {name:'Filou'},
    {name:'Flocon',   pal:{b:'#eef3f8',l:'#ffffff',k:'#5f7188',p:'#ffa9bd',d:'#8fa3bd',r:'#e8473f'}},
    {name:'Cendre',   pal:{b:'#545a68',l:'#eef0f5',k:'#1f222a',p:'#ff9fb0',d:'#1f222a',r:'#ffd23f'}},
    {name:'Noisette', pal:{b:'#b5501f',l:'#f7e3c8',k:'#5a230a',p:'#ff9fb0',d:'#2a1a10',r:'#3fa34d'}},
    {name:'Praline',  pal:{b:'#ff8fc0',l:'#fff0f7',k:'#a83a72',p:'#ff5fa2',d:'#7a2a5a',r:'#7b6fd6'}},
    {name:'Azur',     pal:{b:'#4f8fe8',l:'#eaf3ff',k:'#1f4a8f',p:'#ff9fb0',d:'#1a2f66',r:'#ffd23f'}} ],
  seahorse:[ {name:'Orie'},
    {name:'Corail',   pal:{b:'#f48a8a',k:'#b0484f',c:'#f6a530',f:'#7b6fd6',y:'#ffe08a',h:'#ec4f82'}},
    {name:'Lilas',    pal:{b:'#b08ae0',k:'#6b4aa8',c:'#ec4f82',f:'#5fcfae',y:'#ffd54a',h:'#ec4f82'}} ],
  seahorse2:[ {name:'Marin'},
    {name:'Soleil',   pal:{b:'#f5c542',k:'#a87a10',c:'#f37b1d',f:'#3a86ff',y:'#fff3b0',h:'#ec4f82'}},
    {name:'Perle',    pal:{b:'#e9eef5',k:'#7f8aa0',c:'#8fd3f4',f:'#f7a6c4',y:'#ffffff',h:'#ec4f82'}} ],
  bear:[ {name:'Nounours'},
    {name:'Miel',     pal:{b:'#e8a83a',l:'#fbe3b0',k:'#7a4f0c',p:'#f39ab4',d:'#7a4f0c',r:'#3a86ff'}},
    {name:'Banquise', pal:{b:'#f2f4f7',l:'#ffffff',k:'#7f8aa0',p:'#f39ab4',d:'#a9b4c6',r:'#3fa34d'}},
    {name:'Guimauve', pal:{b:'#f7a6c4',l:'#fff0f6',k:'#a8487a',p:'#ff6fa8',d:'#a8487a',r:'#7b6fd6'}} ],
  bunny:[ {name:'Pompon'},
    {name:'Caramel',  pal:{b:'#c98d5a',l:'#f6e3cc',k:'#6e4424',p:'#f7a6c4',d:'#f7a6c4',r:'#3fa34d'}},
    {name:'Réglisse', pal:{b:'#4d4a57',l:'#d9d6e0',k:'#1e1c24',p:'#f7a6c4',d:'#f7a6c4',r:'#ffd23f'}},
    {name:'Lavande',  pal:{b:'#c3b1ec',l:'#f4efff',k:'#6b55a8',p:'#f7a6c4',d:'#f7a6c4',r:'#ef4b4b'}} ],
  cat:[ {name:'Mimi'},
    {name:'Roussette',pal:{b:'#f0923a',l:'#fff0dc',k:'#8a4a10',p:'#f78fa0',d:'#b8621c',r:'#3a86ff'}},
    {name:'Minuit',   pal:{b:'#34323d',l:'#cfcbd8',k:'#121118',p:'#f78fa0',d:'#121118',r:'#ffd23f'}},
    {name:'Neige',    pal:{b:'#f6f4f1',l:'#ffffff',k:'#8a8494',p:'#f78fa0',d:'#c9c2d0',r:'#7b6fd6'}} ],
};
const colorsOf=id=>HERO_COLORS[id]||[{name:HEROES[id]?.name||''}];
const heroName=(id,c)=>colorsOf(id)[c]?.name||HEROES[id]?.name||'';
const FRAMES=['stand','walk1','walk2','jump'];

// petits outils de dessin
function mixHex(c,t,a){ const n=parseInt(c.slice(1),16), m=parseInt(t.slice(1),16); const ch=s=>Math.round(((n>>s)&255)*(1-a)+((m>>s)&255)*a); return 'rgb('+ch(16)+','+ch(8)+','+ch(0)+')'; }
function soft(g,c,x,y,r){ const gr=g.createRadialGradient(x-r*.35,y-r*.45,r*.1,x,y,r*1.15); gr.addColorStop(0,mixHex(c,'#ffffff',.3)); gr.addColorStop(.6,c); gr.addColorStop(1,mixHex(c,'#000000',.14)); return gr; }
function shape(g,fill,line,path,lw=1.1){ g.beginPath(); path(); g.fillStyle=fill; g.fill(); if(line){ g.strokeStyle=line; g.lineWidth=lw; g.lineJoin='round'; g.stroke(); } }
const ell=(g,x,y,rx,ry,r=0)=>()=>g.ellipse(x,y,rx,ry,r,0,Math.PI*2);
const tri=(g,pts)=>()=>{ g.moveTo(pts[0],pts[1]); for(let i=2;i<pts.length;i+=2) g.lineTo(pts[i],pts[i+1]); g.closePath(); };
function eye(g,x,y,rx,ry){ shape(g,'#1a1220',null,ell(g,x,y,rx,ry)); shape(g,'#ffffff',null,ell(g,x-rx*.35,y-ry*.4,rx*.38,rx*.38)); }

// peluche à quatre pattes (renard, ours, lapin, chat), tournée vers la droite, pieds en bas (y=32)
function drawAnimal(g,h,fr){
  const P=h.pal, K=P.k;
  const legs={stand:[[12.5,28.6],[19.5,28.6]],walk1:[[10.5,28.6],[21.5,27.6]],walk2:[[14.5,28.6],[17.5,28.6]],jump:[[11.5,26.6],[20.5,26.6]]}[fr];
  // queue (derrière)
  if(h.kind==='fox'){ const tail=()=>{ g.moveTo(11,25.5); g.bezierCurveTo(4,26,-1.5,20,0,12.5); g.bezierCurveTo(1,8.5,4.5,8,6,10.5); g.bezierCurveTo(7,15,8,19.5,12.5,22); g.closePath(); };
    shape(g,soft(g,P.b,5,17,8),K,tail); g.save(); g.beginPath(); tail(); g.clip(); shape(g,P.l,null,ell(g,2.6,10,4.2,3.6,-.5)); g.restore(); g.beginPath(); tail(); g.strokeStyle=K; g.lineWidth=1.1; g.stroke(); }
  if(h.kind==='cat'){ g.lineCap='round'; g.beginPath(); g.moveTo(10,26); g.quadraticCurveTo(3,25,4.5,16); g.strokeStyle=K; g.lineWidth=3.6; g.stroke(); g.strokeStyle=P.b; g.lineWidth=2.2; g.stroke(); }
  if(h.kind==='bunny') shape(g,'#ffffff',K,ell(g,8.6,24.5,3,2.8));
  if(h.kind==='bear') shape(g,P.b,K,ell(g,9.2,25,2.2,2));
  // pattes
  legs.forEach(([x,y],i)=>{ const lc=h.kind==='fox'?P.d:P.b; shape(g,i?soft(g,lc,x,y,3.4):mixHex(lc,'#000000',.12),K,ell(g,x,y,2.7,3.4)); if(h.kind!=='fox') shape(g,P.l,null,ell(g,x+.4,y+2,1.8,1)); });
  // corps et ventre
  shape(g,soft(g,P.b,16,23.5,7),K,ell(g,16,23.5,7.3,6.2));
  shape(g,P.l,null,ell(g,17.6,24.6,4.3,3.9));
  g.setLineDash([.9,.9]); g.beginPath(); g.moveTo(17.6,21.4); g.lineTo(17.6,27.8); g.strokeStyle=mixHex(P.l,'#000000',.2); g.lineWidth=.5; g.stroke(); g.setLineDash([]);   // couture
  // bras
  const arm={stand:[21.6,23,.5],walk1:[22.4,22.4,-.2],walk2:[20.8,23.2,.9],jump:[22.6,18.8,-.9]}[fr];
  shape(g,soft(g,P.b,arm[0],arm[1],3),K,ell(g,arm[0],arm[1],1.9,3,arm[2]));
  // écharpe
  shape(g,P.r,mixHex(P.r,'#000000',.3),ell(g,16,18.2,7.4,2.1),.8);
  shape(g,P.r,mixHex(P.r,'#000000',.3),tri(g,[9.6,18.5,12.2,18.8,10.8,23.6,8.6,23]),.8);
  // oreilles (derrière la tête)
  if(h.kind==='fox'){ for(const t of [[7.4,9,8.2,-1.6,14.6,4.8],[17,4.4,22.4,-1.8,24.4,8.6]]){ shape(g,soft(g,P.b,t[2],t[3]+5,6),K,tri(g,t)); shape(g,P.l,null,tri(g,[(t[0]*2+t[2])/3+.4,(t[1]*2+t[3])/3+.8,t[2],t[3]+2.6,(t[4]*2+t[2])/3-.2,(t[5]*2+t[3])/3+.8])); shape(g,P.d,null,tri(g,[t[0]+(t[2]-t[0])*.7,t[1]+(t[3]-t[1])*.7,t[2],t[3],t[4]+(t[2]-t[4])*.7,t[5]+(t[3]-t[5])*.7])); } }
  if(h.kind==='cat'){ for(const t of [[8.2,8.6,9.4,1.2,14.2,5.2],[17.8,4.6,22.6,1.2,23.8,8.6]]){ shape(g,soft(g,P.b,t[2],t[3]+4,5),K,tri(g,t)); shape(g,P.p,null,tri(g,[(t[0]*2+t[2])/3,(t[1]*2+t[3])/3+.6,t[2],t[3]+1.6,(t[4]*2+t[2])/3,(t[5]*2+t[3])/3+.6])); } }
  if(h.kind==='bear'){ for(const [x,y] of [[8.6,6.6],[22.8,6]]){ shape(g,soft(g,P.b,x,y,3.3),K,ell(g,x,y,3.3,3.3)); shape(g,P.p,null,ell(g,x,y+.3,1.8,1.8)); } }
  if(h.kind==='bunny'){ for(const [x,y,r] of [[11.6,.6,-.18],[19.2,0,.22]]){ shape(g,soft(g,P.b,x,y,4),K,ell(g,x,y,2.7,6.2,r)); shape(g,P.p,null,ell(g,x,y+.6,1.3,4.4,r)); } }
  // tête
  if(h.kind==='fox'){
    const head=()=>{ g.moveTo(7,11); g.bezierCurveTo(7,4,13,2.6,17,3.2); g.bezierCurveTo(21.5,3.8,24,7,25,9.6); g.bezierCurveTo(27.5,11,29.8,12.2,30,13.6); g.bezierCurveTo(30,15,27.6,16,24,17.4); g.bezierCurveTo(21,19.4,16,19.8,12,18.4); g.bezierCurveTo(8.2,17,7,14.2,7,11); };
    shape(g,soft(g,P.b,15.5,10.5,10),K,head);
    g.save(); g.beginPath(); head(); g.clip(); shape(g,P.l,null,()=>{ g.moveTo(8,14.6); g.quadraticCurveTo(14,11.6,19.6,12.6); g.quadraticCurveTo(25,11.8,31,13.6); g.lineTo(31,21); g.lineTo(8,21); g.closePath(); }); g.restore();   // joues et menton blancs
    g.beginPath(); head(); g.strokeStyle=K; g.lineWidth=1.1; g.stroke();
    eye(g,15.6,9.8,1.4,1.9); eye(g,20.6,9.6,1.3,1.8);
    shape(g,'#2a1a1a',null,ell(g,29.4,13.4,1.4,1.1));
    g.beginPath(); g.moveTo(23,15.6); g.quadraticCurveTo(24.6,17,26.6,15.5); g.strokeStyle=K; g.lineWidth=.7; g.lineCap='round'; g.stroke();
    g.globalAlpha=.5; shape(g,P.p,null,ell(g,12.6,14.2,1.7,1)); g.globalAlpha=1;
  } else {
  shape(g,soft(g,P.b,16.5,11.5,9.5),K,ell(g,16.5,11.5,9.8,8));
  shape(g,P.l,null,ell(g,22.2,14.6,4,3));
  eye(g,16.8,10.6,1.5,2); eye(g,22.4,10.6,1.4,1.9);
  shape(g,h.kind==='bunny'||h.kind==='cat'?P.p:'#2a1a1a',null,ell(g,25.3,13.6,1.5,1.1));
  g.beginPath(); g.moveTo(22.2,15.4); g.quadraticCurveTo(23.5,17,25,15.3); g.strokeStyle=K; g.lineWidth=.7; g.lineCap='round'; g.stroke();
  g.globalAlpha=.55; shape(g,P.p,null,ell(g,13.8,14.6,1.8,1.1)); g.globalAlpha=1;
  }
  if(h.kind==='cat'){ g.strokeStyle=K; g.lineWidth=.45; g.beginPath(); for(const dy of [-.6,.6]){ g.moveTo(25.4,14.4); g.lineTo(28.8,14.2+dy*2.2); } g.stroke(); }
}

// l'hippocampe de Peluche Express 1 : il flotte, pas de pattes
function drawSeahorse(g,h,fr){
  const P=h.pal, K=P.k, w={stand:0,walk1:1,walk2:-1,jump:0}[fr];
  if(fr==='jump'){ g.translate(16,14); g.rotate(-.12); g.translate(-16,-14); }
  // queue en spirale
  g.lineCap='round'; g.beginPath(); g.moveTo(15,22); g.bezierCurveTo(16,28,13,31.5+w*.3,9.5,31); g.bezierCurveTo(6+w*.4,30.5,5.6,26.5,8.6,26); g.bezierCurveTo(10.4,25.8,10.8,27.6,9.6,28.2);
  g.strokeStyle=K; g.lineWidth=5.6; g.stroke(); g.strokeStyle=P.b; g.lineWidth=3.6; g.stroke();
  // crête le long du dos
  for(const [x,y,r] of [[11.8,-6.4,2.3],[9.2,-3,2.4],[8.2,1.2,2.3],[8.4,5.6,2.1],[9.2,10.2,1.9],[10.4,14.4,1.7]]) shape(g,soft(g,P.c,x,y,r),mixHex(P.c,'#000000',.3),ell(g,x,y,r,r),.9);
  shape(g,P.c,mixHex(P.c,'#000000',.3),tri(g,[15.4,-6.6,16.8,-10.4,18,-6.4]),.9);   // petite houppe
  // nageoire du dos
  shape(g,P.f,mixHex(P.f,'#000000',.25),ell(g,10.4,18,2,3.4,.3+w*.15),.9);
  // corps
  shape(g,soft(g,P.b,16,15,8),K,()=>{ g.moveTo(11.5,4); g.bezierCurveTo(10,12,11,20,14.5,24); g.bezierCurveTo(19,25,22.6,20,22.4,13); g.bezierCurveTo(22.2,8,20.5,5,18.5,4); g.closePath(); });
  // ventre jaune avec des rayures
  g.save(); shape(g,P.y,null,()=>{ g.moveTo(17.2,6.2); g.bezierCurveTo(22.8,8,23,18,17.4,23.4); g.bezierCurveTo(15.4,18,15.4,11,17.2,6.2); }); g.clip();
  g.strokeStyle=mixHex(P.y,'#c06a00',.35); g.lineWidth=.55; for(let y=9;y<24;y+=2.3){ g.beginPath(); g.moveTo(14,y); g.quadraticCurveTo(19,y+1.2,24,y-.4); g.stroke(); } g.restore();
  // cœur rose avec une note de musique
  shape(g,P.h,mixHex(P.h,'#000000',.25),()=>{ const x=19.4,y=12.6; g.moveTo(x,y+3.2); g.bezierCurveTo(x-4,y+.4,x-2.6,y-3.2,x,y-1.2); g.bezierCurveTo(x+2.6,y-3.2,x+4,y+.4,x,y+3.2); },.6);
  g.strokeStyle='#fff'; g.fillStyle='#fff'; g.lineWidth=.45; g.beginPath(); g.moveTo(19.9,13.4); g.lineTo(19.9,10.8); g.lineTo(21,11.3); g.stroke(); g.beginPath(); g.ellipse(19.3,13.5,.75,.55,-.4,0,7); g.fill();
  // tête et museau
  shape(g,soft(g,P.b,17,-1,8.5),K,()=>{ g.ellipse(16.6,-.6,8.3,7.4,0,0,Math.PI*2); g.moveTo(22,0); g.ellipse(25,2.4,3.7,2.7,-.15,0,Math.PI*2); });
  g.save(); shape(g,soft(g,P.b,17,-1,8.5),null,ell(g,16.6,-.6,8.1,7.2)); shape(g,soft(g,P.b,24,2,4),null,ell(g,25,2.4,3.5,2.5,-.15)); g.restore();   // cache la couture tête/museau
  // nageoire-oreille orange
  shape(g,P.f,mixHex(P.f,'#000000',.25),ell(g,11.4,1.4,2.1,3.4,-.15+w*.1),.9);
  // yeux, sourcil, sourire, joue
  eye(g,19.4,-1.4,1.9,2.4);
  g.strokeStyle=K; g.lineWidth=.6; g.lineCap='round'; g.beginPath(); g.moveTo(17.8,-5.2); g.quadraticCurveTo(19.4,-6.2,20.8,-5.3); g.stroke();
  g.beginPath(); g.moveTo(21.8,3); g.quadraticCurveTo(23.6,5,26,3.6); g.stroke();
  g.globalAlpha=.5; shape(g,"#ff8fb0",null,ell(g,16.6,2.8,1.7,1.1)); g.globalAlpha=1;
}

// on dessine chaque pose une seule fois, en grand, puis on la réduit dans le jeu (rapide et doux)
const SPR_RES=4, SPR_PAD_X=4, SPR_PAD_Y=12, SPR_W=40, SPR_H=48;
const SPR={};
function makeSpr(h){ const S={};
  for(const fr of FRAMES){
    const c=document.createElement('canvas'); c.width=SPR_W*SPR_RES; c.height=SPR_H*SPR_RES; const g=c.getContext('2d');
    g.scale(SPR_RES,SPR_RES); g.translate(SPR_PAD_X,SPR_PAD_Y);
    (h.kind==='seahorse'?drawSeahorse:drawAnimal)(g,h,fr);
    const f=document.createElement('canvas'); f.width=c.width; f.height=c.height; const fg=f.getContext('2d'); fg.translate(c.width,0); fg.scale(-1,1); fg.drawImage(c,0,0);
    S[fr]={r:c,l:f};
  } return S; }
// chaque couleur n'est dessinée qu'au moment où on s'en sert la première fois
function sprOf(id,c){ const k=c?id+'~'+c:id; if(!SPR[k]){ const v=c&&colorsOf(id)[c]?.pal; SPR[k]=makeSpr(v?Object.assign({},HEROES[id],{pal:v}):HEROES[id]); } return SPR[k]; }
for(const id in HEROES) sprOf(id,0);

