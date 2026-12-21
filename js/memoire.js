'use strict';
// Mémoire de la page uniquement. Une occurrence est indépendante de sa fiche.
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
