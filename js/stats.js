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
