'use strict';
const $=id=>document.getElementById(id);
const main=$('main'), modal=$('modal');
function el(tag,cls='',label=''){
  const n=document.createElement(tag);
  n.className=cls;
  n.textContent=label;
  if(tag==='summary')Commandes.mark(n,label);
  return n;
}
function box(cls,...children){
  const n=el('div',cls);
  n.append(...children);
  return n;
}
const systemTheme=window.matchMedia('(prefers-color-scheme: dark)');
function setTheme(dark){
  document.documentElement.dataset.theme=dark?'dark':'light';
  const button=$('theme');
  button.replaceChildren(Commandes.icon(dark?'sun':'moon'));
  button.title=dark?'Passer au thème clair':'Passer au thème sombre';
  button.setAttribute('aria-label',button.title);
}
function followTheme(){setTheme(systemTheme.matches)}
followTheme();
systemTheme.addEventListener('change',followTheme);
$('theme').onclick=()=>{
  systemTheme.removeEventListener('change',followTheme);
  setTheme(document.documentElement.dataset.theme!=='dark');
};
for(const id of ['day','quick','about'])Commandes.mark($(id),$(id).textContent);
function btn(label,fn,cls='',symbol){
  const b=el('button',cls,label);
  if(label)Commandes.mark(b,label,symbol);
  b.type='button';
  b.onclick=fn;
  return b;
}
function heading(title){return el('h1','',title)}
function duration(s){
  if(!s)return 'Sans minuteur';
  return [s>=60?Math.floor(s/60)+' min':'',s%60?s%60+' s':''].filter(Boolean).join(' ');
}
function openPanel(title,...nodes){
  const h=el('h2','',title);
  h.id='modalTitle';
  const x=btn('×',closePanel,'square');
  x.ariaLabel='Fermer la fenêtre';
  modal.replaceChildren(box('line',h,x),...nodes);
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
}
function closePanel(){modal.close();modal.replaceChildren()}
modal.oncancel=e=>{e.preventDefault();closePanel()};
function ask(title,yes,fn){
  openPanel(title,box('actions',btn('Annuler',closePanel),btn(yes,()=>{closePanel();fn()},'primary')));
}
let timeout;
function say(message){
  $('status').textContent=message;
  clearTimeout(timeout);
  timeout=setTimeout(()=>$('status').textContent='',2400);
}
function view(id,...nodes){
  screen=id;
  const reading=id==='show'||id==='clock';
  document.body.classList.toggle('reading',reading);
  $('day').setAttribute('aria-pressed',String(id==='edit'));
  $('quick').setAttribute('aria-pressed',String(id==='quick'));
  $('tools').replaceChildren(btn('Réglages',settings,'flat'));
  if(reading){
    const controls=btn(protectedMode?'Accompagnant':'Options',()=>unlock(options),'flat');
    $('tools').replaceChildren(controls);
    if(document.fullscreenEnabled)$('tools').prepend(btn('⛶',async()=>{
      try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
      catch{say('Plein écran indisponible')}
    },'square'));
    if($('tools').children.length===2)$('tools').firstChild.ariaLabel='Plein écran';
  }
  main.replaceChildren(...nodes);
  $('status').textContent='';
}
function unlock(fn){
  if(!protectedMode)return fn();
  const hold=btn('Maintenir 2 secondes',()=>{},'primary wide hold');
  let timer;
  function cancel(){clearTimeout(timer);hold.classList.remove('holding')}
  function start(){
    cancel();hold.classList.add('holding');
    timer=setTimeout(()=>{if(modal.contains(hold)&&modal.open){cancel();closePanel();fn()}},2000);
  }
  hold.onpointerdown=e=>{hold.setPointerCapture(e.pointerId);start()};
  hold.onkeydown=e=>{if(!e.repeat&&[' ','Enter'].includes(e.key))start()};
  for(const k of ['pointerup','pointerleave','pointercancel','keyup','blur'])hold.addEventListener(k,cancel);
  openPanel('Accompagnant',hold);
}
function options(){
  if(screen==='clock')return clockOptions();
  openPanel('Accompagnant',
    btn('Modifier la journée',()=>{closePanel();edit()},'primary wide'),
    btn('Changer l’activité',()=>pick(cursor,true),'wide'),
    btn('Insérer une pause',()=>{closePanel();remember();steps.splice(cursor,0,{...defaultPause});showDay()},'wide'),
    btn('Passer cette étape',()=>{closePanel();advance()},'wide'),
    btn('Réglages',settings,'wide'));
}
$('day').onclick=()=>edit();
$('quick').onclick=()=>quick();
$('about').onclick=()=>openPanel('Time’On',
  el('p','','Conçu par Julien, éducateur spécialisé, avec Claude et ChatGPT.'),
  el('p','','Les activités, les images et les réglages restent en mémoire jusqu’au rechargement. Les pictogrammes sont chargés depuis ARASAAC. La recherche transmet les mots saisis à ce service.'),
  el('p','','Pictogrammes ARASAAC · Sergio Palao, gouvernement d’Aragon · CC BY-NC-SA.'),
  Object.assign(el('a','','Consulter ARASAAC'),{href:'https://arasaac.org',target:'_blank',rel:'noopener'}));
window.addEventListener('pagehide',e=>{
  if(e.persisted)document.body.hidden=true;
});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
