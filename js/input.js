// Peluche Express 3 : clavier, écran tactile et manettes
/* ---------- commandes : clavier, tactile, manettes ---------- */
const held=new Set(), tapped=new Set();
const K=c=>held.has(c)||tapped.has(c);
const KEYMAP={
  solo:{l:['KeyA','ArrowLeft'],r:['KeyD','ArrowRight'],j:['Space','KeyW','ArrowUp','KeyZ'],run:['ShiftLeft','ShiftRight','KeyX']},
  p1:  {l:['ArrowLeft'],r:['ArrowRight'],j:['ArrowUp','Enter','Numpad0'],run:[]},   // joueur 1 : flèches
  p2:  {l:['KeyA'],r:['KeyD'],j:['KeyW','Space'],run:[]},                          // joueur 2 : W A D
};
function pads(){ try{ return [...(navigator.getGamepads?.()||[])].filter(g=>g&&g.connected); }catch(e){ return []; } }
// Xbox et PlayStation : en mode "standard", A/✕ = 0, B/○ = 1, X/□ = 2, Y/△ = 3, croix = 12-15, Start/Options = 9
function padInp(g){
  const b=i=>!!g.buttons[i]?.pressed, ax=g.axes[0]||0;
  let l=ax<-.4||b(14), r=ax>.4||b(15);
  if(g.mapping!=='standard'){ // certaines manettes (souvent PlayStation sans pilote) envoient la croix comme un "chapeau"
    for(const h of [g.axes[9],g.axes[6]]){ if(h===undefined||Math.abs(h)>1.05) continue; if(h>.4&&h<1.05) l=true; if(h<-.1&&h>-.8) r=true; }
    if(g.axes[6]!==undefined&&Math.abs(g.axes[6])===1&&g.axes.length<=8){ if(g.axes[6]<0) l=true; else r=true; }
  }
  return {l, r, j:b(0)||b(1), run:b(2)||b(3)||b(6)||b(7)};
}
function padKind(g){ const id=(g.id||'').toLowerCase();
  if(/054c|playstation|dualshock|dualsense|wireless controller/.test(id)) return 'PlayStation';
  if(/xbox|xinput|045e/.test(id)) return 'Xbox';
  return ''; }
function padOf(i){ const ps=pads(); return numPlayers===1?ps[0]:ps[i]; }
function rumble(i){ try{ padOf(i)?.vibrationActuator?.playEffect?.('dual-rumble',{duration:180,strongMagnitude:.6,weakMagnitude:.4}); }catch(e){} }
function readInputs(){
  const ps=pads();
  players.forEach((p,i)=>{
    const map=numPlayers===1?KEYMAP.solo:(i?KEYMAP.p2:KEYMAP.p1), any=a=>a.some(K);
    const inp={l:any(map.l),r:any(map.r),j:any(map.j),run:any(map.run)};
    const mine=numPlayers===1?ps:(ps[i]?[ps[i]]:[]);
    for(const g of mine){ const q=padInp(g); for(const k in inp) inp[k]=inp[k]||q[k]; }
    if(i===0) for(const k in inp) inp[k]=inp[k]||touch[k];
    p.jumpEdge=inp.j&&!p.prevJ;
    if(p.jumpEdge) p.jumpBuf=p.mode===5?4:8;
    p.prevJ=inp.j; p.inp=inp;
  });
}
const padPrev={}, padAxis={};
function focusables(){ return msg.classList.contains('show')?[...document.querySelectorAll('#msgB button')]:[...menuEl.querySelectorAll('button, label')]; }
function moveFocus(d){ const l=focusables(); if(!l.length) return; const i=l.indexOf(document.activeElement); l[i<0?(d>0?0:l.length-1):(i+d+l.length)%l.length].focus(); }
function padGlobal(){
  for(const g of pads()){
    const now=g.buttons.map(b=>b.pressed), prev=padPrev[g.index]||[], ed=i=>now[i]&&!prev[i];
    const ax=g.axes[0]||0, ay=g.axes[1]||0, dir=(ax>.5||ay>.5)?1:(ax<-.5||ay<-.5)?-1:0;
    if(state==='title'){ if(now.some((b,i)=>b&&!prev[i])) showMenu(); }
    else if(state==='menu'||msg.classList.contains('show')){
      if(ed(12)||ed(14)||(dir<0&&padAxis[g.index]!==dir)) moveFocus(-1);
      if(ed(13)||ed(15)||(dir>0&&padAxis[g.index]!==dir)) moveFocus(1);
      if(ed(0)){ const a=document.activeElement; if(focusables().includes(a)) a.click(); else moveFocus(1); }
      if(ed(9)&&state==='pause') togglePause();
    } else {
      if(ed(9)) togglePause();
      if(ed(8)) showMenu();
    }
    padPrev[g.index]=now; padAxis[g.index]=dir;
  }
}
addEventListener('gamepadconnected',e=>{ const g=e.gamepad, k=padKind(g), slot=pads().findIndex(q=>q.index===g.index);
  toast('Manette '+(k?k+' ':'')+'connectée → joueur '+(slot<0?1:Math.min(slot,1)+1)); });
addEventListener('gamepaddisconnected',()=>toast('Manette débranchée'));
let toastT=0; function toast(t){ const el=document.getElementById('toast'); el.textContent=t; el.classList.add('show'); clearTimeout(toastT); toastT=setTimeout(()=>el.classList.remove('show'),2200); }

