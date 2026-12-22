'use strict';
// Ce que Time'On garde d'une visite à l'autre : activités, journées types,
// journée préparée et réglages. Tout reste dans ce navigateur (localStorage).
// Une occurrence est indépendante de sa fiche.
// Identifiants ARASAAC communs à Com’On et Time’On.
const defaultPause={name:'Pause',picto:27339,seconds:300};
const library = [
  {name:'Arrivée',picto:6009,seconds:0},
  {name:'Travail',picto:16087,seconds:0},
  {...defaultPause},
  {name:'Repas',picto:2349,seconds:0},
  {name:'Sortie',picto:35111,seconds:0},
  {name:'Départ',picto:5896,seconds:0}
];
const baseCount=library.length;
const copy = items => items.map(a=>({...a}));
const models = [
  {name:'Matinée',items:copy([0,1,2,3].map(i=>library[i]))},
  {name:'Après-midi',items:copy([4,2,5].map(i=>library[i]))}
];
let steps=[], cursor=0, previous=null, screen='edit', mode=2, protectedMode=false;
let color='#7663ce', digits=true, sound='silence', caps=false;
let theme=''; // Vide tant que personne n'a choisi : on suit l'appareil.
function remember(){
  previous={steps:copy(steps),cursor};
}
function undo(){
  if(!previous) return;
  ({steps,cursor}=previous);
  previous=null;
  edit();
}
function insert(activity,index=steps.length){
  remember();
  steps.splice(index,0,{...activity});
  edit(index);
}
function move(from,to){
  if(from<cursor || to<cursor || to>=steps.length || from===to) return;
  remember();
  steps.splice(to,0,steps.splice(from,1)[0]);
  edit(to);
}

// ---- Conservation ----
const PREFIX='timeon.', KEY=PREFIX+'donnees';
const today=()=>new Date().toDateString();
let stored=null;   // le texte tel qu'il est dans le navigateur
let current='';    // le dernier état traité, pour ne pas réécrire à l'identique
let day=today();
let pending=false; // vrai si la dernière écriture a été refusée

function snapshot(){
  return JSON.stringify({version:1,library,models,steps,cursor,date:today(),
    settings:{theme,mode,protectedMode,color,digits,sound,caps}});
}
// Appelée à chaque affichage et à chaque réglage. Si le navigateur refuse,
// le travail reste à l'écran et un bandeau le dit.
function persist(){
  const text=snapshot();
  if(text!==current){
    try{
      localStorage.setItem(KEY,text);
      stored=current=text;
      day=today();
    }catch{
      pending=true;
      if($('unsaved'))return;
      const notice=box('','Enregistrement impossible. Garde cette page ouverte pour ne pas perdre ta préparation. ',
        btn('Réessayer',()=>persist(),'flat'));
      notice.id='unsaved';
      document.querySelector('header').after(notice);
      return;
    }
  }
  pending=false;
  $('unsaved')?.remove();
}

// On relit avec méfiance : une valeur abîmée ne doit pas empêcher l'ouverture.
function cleanActivity(a){
  if(!a||typeof a.name!=='string'||!a.name.trim())return null;
  const seconds=Math.round(Number(a.seconds));
  const clean={name:a.name.trim().slice(0,50),seconds:seconds>0?Math.min(seconds,35999):0};
  if(Number.isSafeInteger(a.picto)&&a.picto>0)clean.picto=a.picto;
  return clean;
}
const cleanList=list=>Array.isArray(list)?list.map(cleanActivity).filter(Boolean):[];
function cleanModels(list){
  return list.filter(m=>m&&typeof m.name==='string'&&m.name.trim())
    .map(m=>({name:m.name.trim().slice(0,40),items:cleanList(m.items)}))
    .filter(m=>m.items.length);
}
function applySettings(s){
  if(['light','dark'].includes(s.theme))theme=s.theme;
  if([0,1,2].includes(s.mode))mode=s.mode;
  if(['#7663ce','#287cab','#228170','#bf6520'].includes(s.color))color=s.color;
  if(['silence','son','vibration','lesdeux'].includes(s.sound))sound=s.sound;
  if(typeof s.protectedMode==='boolean')protectedMode=s.protectedMode;
  if(typeof s.digits==='boolean')digits=s.digits;
  if(typeof s.caps==='boolean')caps=s.caps;
  document.body.classList.toggle('caps',caps);
  document.body.style.setProperty('--disc',color);
}

// Reprend une fois les préparations d'avant le 21 décembre 2026, rangées
// autrement. Les anciennes clés restent en place, car elles peuvent contenir
// des photos que cette version n'affiche pas. « Tout effacer » les retire.
function importOld(){
  const raw=key=>localStorage.getItem(PREFIX+key);
  const list=key=>{try{return JSON.parse(raw(key))}catch{return null}};
  const array=value=>Array.isArray(value)?value:[];
  const known=new Map();
  for(const d of array(list('durees'))){
    const a=d&&cleanActivity({name:d.mot||'Minuteur',picto:Number(d.pictoId),seconds:d.ms/1000});
    if(!a)continue;
    known.set(d.id,a);
    if(!library.some(b=>b.name===a.name&&b.picto===a.picto&&b.seconds===a.seconds))library.push({...a});
  }
  const convert=items=>array(items).map(e=>known.get(e?.ref)||{name:e?.secours?.mot});
  steps=cleanList(convert(list('journee')?.etapes));
  models.push(...cleanModels(array(list('modeles')).map(m=>({name:m?.nom,items:convert(m?.etapes)}))));
  applySettings({
    theme:{clair:'light',sombre:'dark'}[raw('theme')],
    color:{bleu:'#287cab',vert:'#228170',orange:'#bf6520'}[raw('teinte')],
    protectedMode:raw('protection')==='1',
    digits:raw('chiffres')===null?undefined:raw('chiffres')==='1'
  });
}
function load(){
  current=snapshot();
  try{
    stored=localStorage.getItem(KEY);
    if(stored===null)return importOld();
    const d=JSON.parse(stored);
    const activities=cleanList(d.library);
    if(activities.length>=baseCount)library.splice(0,library.length,...activities);
    if(Array.isArray(d.models))models.splice(0,models.length,...cleanModels(d.models));
    steps=cleanList(d.steps);
    // La journée préparée reste, son avancement repart de zéro chaque jour.
    if(d.date===today()&&Number.isInteger(d.cursor))cursor=Math.min(Math.max(d.cursor,0),steps.length);
    applySettings(d.settings||{});
  }catch{ /* stockage refusé ou illisible : on démarre avec les exemples */ }
}
// On retire toutes les clés de Time'On, y compris les anciennes, et aucune
// de celles des autres applications de la suite.
function eraseAll(){
  try{
    Object.keys(localStorage).filter(k=>k.startsWith(PREFIX)).forEach(k=>localStorage.removeItem(k));
  }catch{closePanel();return say('Effacement impossible')}
  location.reload();
}
// Au retour sur la page, un autre onglet a pu changer les données, ou la nuit
// passer. On relit, sauf si un minuteur tourne ou si une fenêtre est ouverte.
document.addEventListener('visibilitychange',()=>{
  if(document.hidden||pending||clock||modal.open)return;
  let text;
  try{text=localStorage.getItem(KEY)}catch{return}
  if(text!==stored||day!==today())location.reload();
});
load();
