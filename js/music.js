// Peluche Express 3 : la musique de chaque niveau et les bruitages
/* ---------- son ---------- */
let AC=null, muted=store.get('pe_mute')==='1', mStep=0;
function audio(){ if(!AC){ try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){} } if(AC&&AC.state==='suspended') AC.resume().catch(()=>{}); }
function tone(f,d,type='square',v=.05,slide=0,when=0){
  if(!AC||muted) return; const t=AC.currentTime+when;
  const o=AC.createOscillator(), g=AC.createGain(); o.type=type; o.frequency.setValueAtTime(f,t);
  if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(40,f+slide),t+d);
  g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t+d+.03);
}
const midi=n=>440*2**((n-69)/12);
/* --- instruments doux pour la musique (pas 8-bit) : enveloppes, filtre, réverbération --- */
let MBUS=null, NOISE=null;
function musicBus(){
  if(MBUS) return MBUS;
  const out=AC.createGain(); out.gain.value=.9;
  const lp=AC.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=3200;
  const rev=AC.createConvolver(), len=AC.sampleRate*2.2, ir=AC.createBuffer(2,len,AC.sampleRate);
  for(let c=0;c<2;c++){ const d=ir.getChannelData(c); for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3); }
  rev.buffer=ir; const wet=AC.createGain(); wet.gain.value=.28;
  out.connect(lp); lp.connect(AC.destination); lp.connect(rev); rev.connect(wet); wet.connect(AC.destination);
  NOISE=AC.createBuffer(1,AC.sampleRate*.3,AC.sampleRate); const nd=NOISE.getChannelData(0); for(let i=0;i<nd.length;i++) nd[i]=Math.random()*2-1;
  return MBUS=out;
}
function osc(type,f,t,end,dest,detune=0){ const o=AC.createOscillator(); o.type=type; o.frequency.setValueAtTime(f,t); o.detune.value=detune; o.connect(dest); o.start(t); o.stop(end); return o; }
function env(t,a,peak,dec,dest){ const g=AC.createGain(); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(peak,t+a); g.gain.exponentialRampToValueAtTime(.0001,t+a+dec); g.connect(dest); return g; }
function note(inst,n,d,v){
  if(!AC||muted) return; const bus=musicBus(), t=AC.currentTime+.02, f=midi(n);
  if(inst==='piano'){ const g=env(t,.006,v,d*3+.4,bus); osc('triangle',f,t,t+d*3+.5,g); const h=env(t,.004,v*.35,.35,bus); osc('sine',f*2,t,t+.4,h); }
  else if(inst==='box'){ const g=env(t,.003,v,1.1,bus); osc('sine',f,t,t+1.2,g); const h=env(t,.002,v*.25,.25,bus); osc('sine',f*4,t,t+.3,h); }       // boîte à musique
  else if(inst==='flute'){ const g=AC.createGain(); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+.06); g.gain.setValueAtTime(v,t+d*.8); g.gain.exponentialRampToValueAtTime(.0001,t+d*1.6); g.connect(bus);
    const o=osc('sine',f,t,t+d*1.7,g); const lfo=AC.createOscillator(), lg=AC.createGain(); lfo.frequency.value=5; lg.gain.value=f*.006; lfo.connect(lg).connect(o.frequency); lfo.start(t); lfo.stop(t+d*1.7); }
  else if(inst==='pluck'){ const g=env(t,.003,v,.45,bus); osc('triangle',f,t,t+.5,g); }                                                           // xylophone en bois
  else if(inst==='strings'){ const lp=AC.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=1100; const g=AC.createGain();
    g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v*.5,t+.12); g.gain.setValueAtTime(v*.5,t+d); g.gain.exponentialRampToValueAtTime(.0001,t+d+.6); lp.connect(g).connect(bus);
    osc('sawtooth',f,t,t+d+.7,lp,-7); osc('sawtooth',f,t,t+d+.7,lp,7); }
  else if(inst==='bass'){ const lp=AC.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=500; const g=env(t,.015,v,d*1.4+.2,bus); lp.connect(g);
    osc('triangle',f,t,t+d*1.5+.3,lp); osc('sine',f/2,t,t+d*1.5+.3,lp); }
  else if(inst==='bell'){ const g=env(t,.002,v,.6,bus); osc('sine',f,t,t+.7,g); }
}
function drum(kind,v){
  if(!AC||muted) return; const bus=musicBus(), t=AC.currentTime+.02;
  if(kind==='kick'){ const g=env(t,.003,v,.22,bus); const o=osc('sine',110,t,t+.25,g); o.frequency.exponentialRampToValueAtTime(45,t+.18); }
  else { const src=AC.createBufferSource(); src.buffer=NOISE; const hp=AC.createBiquadFilter(); hp.type='highpass'; hp.frequency.value=6000; const g=env(t,.002,v,.06,bus); src.connect(hp).connect(g); src.start(t); src.stop(t+.1); }
}
const sfx={
  jump:()=>tone(420,.14,'square',.04,380),
  flap:()=>tone(660,.06,'sine',.035,200),
  coin:()=>{tone(988,.07,'square',.035);tone(1480,.14,'square',.035,0,.06);},
  stomp:()=>tone(260,.15,'triangle',.08,-160),
  bump:()=>tone(140,.08,'triangle',.08),
  boing:()=>tone(260,.3,'sine',.08,700),
  pop:()=>{tone(520,.08,'sine',.06,300);tone(880,.1,'sine',.05,0,.08);},
  hurt:()=>{tone(500,.12,'square',.05,-200);tone(330,.3,'square',.05,-200,.13);},
  clear:()=>[72,76,79,84,79,84].forEach((n,i)=>tone(midi(n),.18,'square',.04,0,i*.12)),
  whistle:()=>{ for(const w of [0,.42]) for(const n of [77,81,84]) tone(midi(n),.34,'square',.022,-30,w); },
  chug:()=>tone(90,.07,'triangle',.05,-30),
  over:()=>[67,64,60,55].forEach((n,i)=>tone(midi(n),.3,'triangle',.07,0,i*.22)),
};
// Une musique par niveau : mélodie (notes MIDI, 0 = silence), basse (une note toutes les 4 cases), vitesse, sons
const SONGS={
  'Village de Noël':   {ms:220, w:'piano', v:.11, bw:'bass', bell:true,   // petite mélodie douce au coin du feu
    mel:[72,0,0,69,70,0,67,0,69,0,0,65,67,0,0,0,65,67,69,0,72,0,70,69,67,0,64,0,65,0,0,0], bass:[41,41,46,46,48,48,41,41]},
  'Prairie aux boutons': {ms:160, w:'piano', v:.11, bw:'bass', drums:true,
    mel:[72,0,76,79,77,76,74,0,72,74,76,72,69,0,67,0,72,0,76,79,81,79,77,76,74,76,74,72,72,0,0,0], bass:[48,55,53,55,48,55,50,48]},
  'La Forêt':          {ms:190, w:'flute', v:.10, bw:'bass',
    mel:[69,0,72,0,76,0,74,72,71,0,69,0,67,0,69,0,72,0,76,0,79,0,77,76,74,0,72,0,71,0,0,0], bass:[45,45,43,43,41,41,40,40]},
  'Fort des oreillers':{ms:140, w:'pluck', v:.14, bw:'bass', drums:true,
    mel:[67,72,67,72,76,0,74,72,69,72,69,72,74,0,72,0,67,72,67,72,76,79,77,76,74,72,74,76,72,0,0,0], bass:[48,48,53,55,48,53,55,48]},
  'Montagne enneigée': {ms:200, w:'flute', v:.09, bw:'bass', bell:true,
    mel:[74,0,78,0,81,0,78,0,79,0,76,0,74,0,0,0,74,0,78,0,81,0,86,0,83,81,79,78,76,0,0,0], bass:[50,50,55,55,47,47,57,57]},
  'Nuages de bonbons': {ms:185, w:'box', v:.12, bw:'bass', drums:true,
    mel:[84,83,81,79,81,0,76,0,77,79,81,0,79,0,0,0,84,83,81,79,81,0,84,0,83,81,79,77,76,0,0,0], bass:[48,52,53,55,48,52,55,55]},
  'Le Petit Château':  {ms:210, w:'strings', v:.13, bw:'bass',
    mel:[62,0,65,0,69,0,68,69,70,0,69,0,65,0,0,0,62,0,65,0,69,0,72,70,69,67,65,64,62,0,0,0], bass:[38,38,46,46,41,41,45,45]},
  'Nuit étoilée':     {ms:200, w:'piano', v:.11, bw:'bass', bell:true,
    mel:[67,0,71,74,72,0,71,69,71,0,67,0,69,0,0,0,71,0,74,79,78,0,76,74,76,74,72,71,67,0,0,0], bass:[43,43,48,50,43,47,48,50]},
  'Montagne de braise':{ms:125, w:'piano', v:.11, bw:'strings', drums:true,
    mel:[64,64,67,64,71,0,69,67,64,64,67,64,72,71,69,0,64,64,67,64,71,0,74,72,71,69,67,66,64,0,0,0], bass:[40,40,40,43,40,40,45,47]},
};
const song=()=>SONGS[(LEVELS[levelIdx]||{}).name]||SONGS['Prairie aux boutons'];
/* --- vraies musiques (fichiers dans le dossier music/) : si un niveau a un fichier, on le joue en boucle
       à la place de la petite mélodie. Mets le nom du fichier ici (ex. 'music/noel.ogg'). --- */
// Musiques de Kevin MacLeod (incompetech.com), licence Creative Commons Attribution 4.0 : voir music/CREDITS.txt
const MUSIC_FILES={
  'Village de Noël':     'music/noel.mp3',       // Dreamy Flashback
  'Prairie aux boutons': 'music/prairie.mp3',    // Carpe Diem
  'La Forêt':            'music/foret.mp3',      // Thatched Villagers
  'Fort des oreillers':  'music/oreillers.mp3',  // Glitter Blast
  'Montagne enneigée':   'music/neige.mp3',      // Frost Waltz (Alternate)
  'Nuages de bonbons':   'music/bonbons.mp3',    // Teddy Bear Waltz
  'Le Petit Château':    'music/chateau.mp3',    // Village Consort
  'Nuit étoilée':        'music/nuit.mp3',       // Mining by Moonlight
  'Montagne de braise':  'music/braise.mp3',     // Psychedelic Crater
};
const MUSIC_VOL=.35;               // plus bas que les bruitages
let mEl=null, mSrc='';
const musicFile=()=>MUSIC_FILES[(LEVELS[levelIdx]||{}).name]||'';
function musicFileTick(){
  const f=musicFile(), on=!muted&&(state==='play'||state==='wait'||state==='clear');
  if(!f||!on){ if(mEl&&!mEl.paused) mEl.pause(); if(state==='menu'||state==='title'||state==='over'||state==='win') mSrc=''; return; }
  if(!mEl){ mEl=new Audio(); mEl.loop=true; mEl.volume=MUSIC_VOL; }
  if(mSrc!==f){ mSrc=f; mEl.src=f; mEl.currentTime=0; }   // nouveau niveau : on recommence au début
  if(mEl.paused) mEl.play().catch(()=>{});
}
setInterval(musicFileTick,250);
function musicTick(){ const S=song();
  if(AC&&!muted&&!musicFile()&&(state==='play'||state==='wait')){
    const d=S.ms/1000, n=S.mel[mStep%S.mel.length]; if(n) note(S.w,n,d,S.v);
    if(mStep%4===0) note(S.bw,S.bass[(mStep/4|0)%S.bass.length]+(S.bw==='strings'?12:0),d*3,S.bw==='strings'?.09:.16);
    if(S.bell&&mStep%4===2) note('bell',88+(mStep%8?0:4),d,.025);
    if(S.drums){ if(mStep%8===0) drum('kick',.22); if(mStep%2===1) drum('shaker',.03); }
    mStep++; }
  setTimeout(musicTick,S.ms); }
setTimeout(musicTick,500);

