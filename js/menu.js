// Peluche Express 3 : le menu et le démarrage
/* ---------- menus ---------- */
function showMsg(t,txt,btns,img){ msg.classList.toggle('end',!!img); if(img) document.getElementById('msgI').src=img; document.getElementById('msgT').textContent=t; document.getElementById('msgP').textContent=txt;
  const b=document.getElementById('msgB'); b.innerHTML=''; btns.forEach(([label,fn,alt])=>{ const e=document.createElement('button'); e.className='btn'+(alt?' alt':''); e.textContent=label; e.onclick=()=>{audio();fn();}; b.appendChild(e); });
  msg.classList.add('show'); b.firstChild?.focus(); }
function hideMsg(){ msg.classList.remove('show'); }
function save(){ store.set('pe_heroes',JSON.stringify(heroIds)); store.set('pe_colors',JSON.stringify(heroColors)); store.set('pe_np',String(numPlayers)); store.set('pe_race',race?'1':'0'); store.set('pe_raceall',raceAll?'1':'0'); store.set('pe_racemodes',JSON.stringify(raceModes)); }
const chip=(act,v,label,on,p='')=>`<button class="chip${on?' on':''}" data-act="${act}" data-v="${v}" data-p="${p}">${label}</button>`;
function renderMenu(){
  const sig=el=>el&&el.dataset?el.dataset.act+'|'+el.dataset.v+'|'+el.dataset.p:'';
  const was=sig(document.activeElement);
  let h=`<h2>Joueurs</h2><div class="row">${chip('np',1,'1 joueur',numPlayers===1)}${chip('np',2,'2 joueurs',numPlayers===2)}`;
  if(numPlayers===2) h+=`<span style="width:12px"></span>${chip('race',0,'Ensemble',!race)}${chip('race',1,'Course',race)}`;
  h+='</div>';
  h+=`<h2>Pour finir le niveau</h2><div class="row">${chip('raceall',0,"Aller jusqu'au train",!raceAll)}${chip('raceall',1,'Trouver tous les boutons',raceAll)}</div>`;
  for(let pi=0;pi<numPlayers;pi++){
    h+=`<h2>${numPlayers===2?'Copain du joueur '+(pi+1):'Choisis ton copain'}</h2><div class="row">`
      +Object.keys(HEROES).map(id=>`<button class="hero${heroIds[pi]===id?' on':''}" data-act="hero" data-v="${id}" data-p="${pi}"><canvas width="120" height="144"></canvas>${heroIds[pi]===id?heroName(id,heroColors[pi]):HEROES[id].name}</button>`).join('')
      +`</div>`
      // les couleurs du copain choisi : toujours une rangée, au même endroit
      +`<div class="row colors"><b>Couleur :</b>${colorsOf(heroIds[pi]).map((c,ci)=>`<button class="swatch${heroColors[pi]===ci?' on':''}" data-act="color" data-v="${ci}" data-p="${pi}" aria-label="${c.name}"><canvas width="84" height="72"></canvas></button>`).join('')}</div>`;
    if(numPlayers===2&&race) h+=`<div class="row diff"><b>Difficulté :</b>${MODES.map(m=>chip('diff',m.n,`<span>${m.n}</span>${m.name}`,raceModes[pi]===m.n,pi)).join('')}</div>`;
  }
  if(!(numPlayers===2&&race)) h+=`<h2>Choisis un mode</h2><div class="modes">${MODES.map(m=>`<button class="mode${mode===m.n?' on':''}" data-act="mode" data-v="${m.n}" data-p=""><b><span>${m.n}</span>${m.name}</b>${m.d}</button>`).join('')}</div>`;
  h+=`<div class="row gorow"><button class="go" data-act="go" data-v="" data-p="">C'est parti !</button></div>`;   // toujours là : on choisit, puis on part
  h+=`<p class="credits">Musique : Kevin MacLeod (incompetech.com), licence <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener" tabindex="-1">CC BY 4.0</a></p>`;
  menuEl.innerHTML=h;
  menuEl.querySelectorAll('.hero').forEach(el=>{ const g=el.querySelector('canvas').getContext('2d'), id=el.dataset.v, p=+el.dataset.p;
    if(id!=='custom'||customImg){ g.scale(3,3); drawHeroAt(id,SPR_PAD_X,SPR_PAD_Y,1,'stand',g,heroIds[p]===id?heroColors[p]:0); }
    else { g.fillStyle='#ef4b4b'; g.font='700 26px Fredoka, sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('+',16,17); } });
  // chaque bouton de couleur montre la tête du copain dans cette couleur
  menuEl.querySelectorAll('.swatch').forEach(el=>{ const g=el.querySelector('canvas').getContext('2d'), p=+el.dataset.p; g.scale(3,3); drawHeroAt(heroIds[p],-2,3,1,'stand',g,+el.dataset.v); });
  if(was) [...menuEl.querySelectorAll('[data-act]')].find(el=>sig(el)===was)?.focus();
}
menuEl.addEventListener('click',e=>{
  const el=e.target.closest('[data-act]'); if(!el||e.target.tagName==='INPUT') return;
  const act=el.dataset.act, v=el.dataset.v, p=+el.dataset.p;
  if(act==='np'){ numPlayers=+v; players=[]; loadLevel(startLvl,true); }
  else if(act==='race') race=v==='1';
  else if(act==='raceall') raceAll=v==='1';
  else if(act==='hero'){ if(heroIds[p]!==v) heroColors[p]=0; heroIds[p]=v; }
  else if(act==='color') heroColors[p]=+v;
  else if(act==='custom'){ if(customImg&&heroIds[p]!=='custom'){ e.preventDefault(); heroIds[p]='custom'; } else return; }
  else if(act==='diff') raceModes[p]=+v;
  else if(act==='mode') mode=+v;
  else if(act==='go'){ save(); startGame(numPlayers===2&&race?undefined:mode); return; }
  save(); renderMenu();
});
menuEl.addEventListener('keydown',e=>{ const el=e.target; if(el.tagName==='LABEL'&&(e.key==='Enter'||e.key===' ')){ e.preventDefault(); const p=+el.dataset.p; if(customImg&&heroIds[p]!=='custom'){ heroIds[p]='custom'; save(); renderMenu(); } else el.querySelector('input').click(); } });
menuEl.addEventListener('change',e=>{
  const inp=e.target; if(inp.type!=='file') return; const f=inp.files[0], pi=+inp.dataset.p; if(!f) return;
  const im=new Image(); im.onload=()=>{
    const c=document.createElement('canvas'), s=Math.min(1,64/Math.max(im.width,im.height)); c.width=Math.max(1,Math.round(im.width*s)); c.height=Math.max(1,Math.round(im.height*s));
    c.getContext('2d').drawImage(im,0,0,c.width,c.height); const url=c.toDataURL('image/png'); store.set('pe_custom',url); heroIds[pi]='custom'; save(); URL.revokeObjectURL(im.src); setCustom(url); };
  im.src=URL.createObjectURL(f);
});

/* ---------- clavier & tactile ---------- */
const GAMEKEYS=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'];
addEventListener('keydown',e=>{
  audio(); const c=e.code;
  if(state==='title'){ if(c==='Enter'||c==='NumpadEnter'||c==='Space'||/^Key[A-Z]$/.test(c)){ e.preventDefault(); held.add(c); showMenu(); } return; }   // Entrée, Espace ou une lettre (pas le volume, etc.)
  if(state!=='menu'&&!msg.classList.contains('show')&&GAMEKEYS.includes(c)) e.preventDefault();
  // menu : flèches pour se déplacer (haut/bas = rangée par rangée)
  if((state==='menu'||msg.classList.contains('show'))&&e.target.tagName!=='INPUT'&&/^Arrow/.test(c)){ e.preventDefault();
    if(c==='ArrowUp') moveFocusV(-1); else if(c==='ArrowDown') moveFocusV(1); else moveFocus(c==='ArrowLeft'?-1:1); return; }
  if(!held.has(c)){
    if(state==='menu'&&!(race&&numPlayers===2)&&/^(Digit|Numpad)[1-5]$/.test(c)&&e.target.tagName!=='INPUT'){ mode=+c.slice(-1); renderMenu(); }
    else if(c==='KeyF'&&e.target.tagName!=='INPUT') goFullscreen();
    else if(c==='KeyP') togglePause();
    else if(c==='KeyM'){ muted=!muted; store.set('pe_mute',muted?'1':'0'); toast(muted?'Son coupé':'Son activé'); }
    else if(c==='Escape'&&state!=='menu') showMenu();
  }
  held.add(c); tapped.add(c);
});
addEventListener('keyup',e=>held.delete(e.code));
addEventListener('blur',()=>held.clear());
addEventListener('pointerdown',audio);
stage.addEventListener('click',()=>{ if(state==='title') showMenu(); });
document.querySelectorAll('#pad button').forEach(b=>{
  const k=b.dataset.k;
  b.addEventListener('pointerdown',e=>{ e.preventDefault(); audio(); touch[k]=true; b.setPointerCapture?.(e.pointerId); });
  const off=()=>{ touch[k]=false; };
  b.addEventListener('pointerup',off); b.addEventListener('pointercancel',off); b.addEventListener('lostpointercapture',off);
  b.addEventListener('contextmenu',e=>e.preventDefault());
});

/* ---------- démarrage ---------- */
const savedCustom=store.get('pe_custom'); if(savedCustom) setCustom(savedCustom);
document.getElementById('fs').onclick=()=>{ audio(); goFullscreen(); };
document.addEventListener('fullscreenchange',()=>{ document.getElementById('fs').textContent=document.fullscreenElement?'Quitter le plein écran':'Plein écran'; });
const stageRO=new ResizeObserver(resize); stageRO.observe(stage);
showTitle();
requestAnimationFrame(t=>{ last=t; loop(t); });
