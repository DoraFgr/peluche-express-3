// Statistiques de jeu (Umami, sans cookies, données en Europe) : seulement des chiffres de partie, rien de personnel.
// Rien n'est envoyé ailleurs que sur dorafgr.github.io (voir data-domains dans index.html) : en local, on l'affiche dans la console.
function gameInfo(){
  const two=numPlayers===2;
  return { difficulte: two&&race ? MODES[raceModes[0]-1].name+' / '+MODES[raceModes[1]-1].name : MODES[mode-1].name,
           joueurs: numPlayers, type: !two?'Solo':race?'Course':'Ensemble', tousLesBoutons: raceAll?'oui':'non' };
}
function track(name,data){
  const d=Object.assign(gameInfo(),data||{});
  try{ if(window.umami) window.umami.track(name,d); }catch(e){}
  if(location.hostname!=='dorafgr.github.io') console.log('[stats]',name,d);
}
// morts et temps du niveau en cours : comptés en mémoire, envoyés avec les messages qui partent déjà (aucun message par mort)
let lvlDeaths=[0,0], lvlFrames=0;   // lvlFrames : temps de jeu réel, la pause ne compte pas
function resetLevelStats(){ lvlDeaths=[0,0]; lvlFrames=0; }
function levelStats(){ const d={morts:lvlDeaths[0]+lvlDeaths[1],duree:Math.round(lvlFrames/60)}; if(numPlayers===2){ d.mortsJ1=lvlDeaths[0]; d.mortsJ2=lvlDeaths[1]; } return d; }
// on ferme la page en pleine partie : un dernier petit message (le navigateur l'envoie sans retarder la fermeture)
addEventListener('pagehide',()=>{ if(['play','wait','pause','clear'].includes(state)) track('partie-fermee',Object.assign({niveau:levelIdx+1},levelStats())); });
