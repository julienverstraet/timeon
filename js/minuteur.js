'use strict';
let clock=null,interval,wake;
function quick(){
  $('retry')?.remove();
  const grid=box('grid times');
  for(const s of [30,60,120,300,600,900,1200,1800]){
    const b=btn('',()=>launch({seconds:s,name:'Minuteur'}),'tile');
    const dial=el('span','mini');dial.style.setProperty('--angle',Math.max(28,s/1800*360)+'deg');
    b.append(dial,el('strong','',duration(s)));grid.append(b);
  }
  const custom=btn('Autre durée',()=>{
    const time=timeFields(180);
    openPanel('Autre durée',time.node,btn('Commencer',()=>{
      const seconds=time.read();if(!seconds){const m=time.node.querySelector('input');m.setCustomValidity('Indique une durée supérieure à zéro.');m.reportValidity();m.setCustomValidity('');return}
      closePanel();launch({name:'Minuteur',seconds});
    },'primary wide'));
  },'accent');
  const panel=box('panel',box('line',heading('Minuteur'),custom),grid);
  const saved=library.filter(a=>a.seconds);
  if(saved.length){
    const tiles=box('grid');
    saved.forEach(a=>{const b=tile(a,()=>launch(a),'','play');b.append(el('small','',duration(a.seconds)));tiles.append(b)});
    panel.append(el('h2','sub','Mes activités'),tiles);
  }
  panel.append(btn('+ Créer un minuteur',()=>activity(null,a=>quick(),null,300),'wide'));
  view('quick',panel);window.scrollTo(0,0);
}
async function keepAwake(){
  if(!clock||wake||document.hidden||!navigator.wakeLock)return;
  try{
    const token=await navigator.wakeLock.request('screen');
    if(!clock||wake){token.release();return}
    wake=token;token.onrelease=()=>{if(wake===token)wake=null};
  }catch{}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(clock)Signal.reveiller();tick();keepAwake()}});
function stopClock(){
  clearInterval(interval);clock=null;
  wake?.release();wake=null;
  Signal.arreter();
}
function launch(a,day=false){
  Signal.preparer(['son','lesdeux'].includes(sound));
  const total=a.seconds*1000;
  clock={a,day,total,end:Date.now()+total,paused:null};
  keepAwake();
  renderClock();interval=setInterval(tick,200);
}
function renderClock(){
  const {a,day,paused}=clock;
  const disc=box('disc');disc.id='disc';
  const text=el('strong','digits');text.id='time';text.role='timer';text.hidden=!digits;
  const controls=box('actions');
  if(!protectedMode)controls.append(btn(paused===null?'Pause':'Reprendre',pauseClock,'primary'),btn('Arrêter',exitClock));
  else if(paused!==null)controls.append(btn('Reprendre',pauseClock,'primary'));
  disc.append(picture(a));
  const stage=box('center timer',heading(a.name),disc,text,controls);
  if(day&&steps[cursor+1])stage.append(box('line next','Après',picture(steps[cursor+1]),steps[cursor+1].name));
  view('clock',stage);window.scrollTo(0,0);tick();
}
function pauseClock(){
  if(!clock)return;
  if(clock.paused===null)clock.paused=Math.max(0,clock.end-Date.now());
  else{clock.end=Date.now()+clock.paused;clock.paused=null}
  renderClock();
}
function exitClock(){
  const day=clock.day;
  stopClock();if(day)showDay();else quick();
}
function clockOptions(){
  function adjust(delta){
    closePanel();
    const left=Math.max(0,(clock.paused??(clock.end-Date.now()))+delta);
    if(clock.paused!==null)clock.paused=left;
    else clock.end=Date.now()+left;
    clock.total=Math.max(left,clock.total);
    tick();
  }
  openPanel('Minuteur',box('actions',btn('− 1 min',()=>adjust(-60000)),btn('+ 1 min',()=>adjust(60000))),
    btn(clock.paused===null?'Pause':'Reprendre',()=>{closePanel();pauseClock()},'wide'),
    btn('Recommencer',()=>{const {a,day}=clock;closePanel();stopClock();launch(a,day)},'wide'),
    btn('Arrêter',()=>{closePanel();exitClock()},'wide danger'));
}
function tick(){
  if(!clock)return;
  const {a,day,total,end,paused}=clock;
  const left=paused??(end-Date.now());
  if(left<=0){
    closePanel();stopClock();if(left>-3000)Signal.jouer(sound);
    if(day){
      cursor++;
      if(cursor>=steps.length)return showDay();
    }
    view('show',box('center',picture(a),heading('Terminé'),btn(day?'Suite':'Retour',day?showDay:quick,'primary')));
    $('tools').replaceChildren();return;
  }
  const s=Math.ceil(left/1000);
  $('disc').style.setProperty('--angle',Math.min(360,left/total*360)+'deg');
  $('time').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
}
