'use strict';
function field(label,input){const n=el('label');n.append(Commandes.mark(el('span','field-name',label),label),input);return n}
function selectField(label,values,value,change){
  const group=el('fieldset','choice');
  group.append(Commandes.mark(el('legend','',label),label));
  const options=box('choices');
  const symbols={0:['grid'],1:['one'],2:['pair'],silence:['silent'],son:['sound'],vibration:['vibration'],lesdeux:['sound','vibration']};
  function highlight(selected){
    [...options.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(values[i][0]===selected)));
  }
  for(const [key,text] of values){
    const button=btn('',()=>{highlight(key);change(key);persist()});
    if(String(key).startsWith('#')){
      const dot=el('span','swatch');
      dot.style.backgroundColor=key;
      button.append(dot);
    }else{
      const drawings=box('symbols',...symbols[key].map(Commandes.icon));
      button.append(drawings);
    }
    button.append(el('span','',text));
    options.append(button);
  }
  highlight(value);group.append(options);return group;
}
function toggle(label,value,change){
  const n=el('input');n.type='checkbox';n.checked=value;n.onchange=()=>{change(n.checked);persist()};
  return field(label,n);
}
function settings(){
  const more=el('details');more.append(el('summary','','Affichage et son'),
    toggle('Texte en capitales',caps,v=>{caps=v;document.body.classList.toggle('caps',v)}),
    toggle('Temps en chiffres',digits,v=>digits=v),
    selectField('Disque',[['#7663ce','Violet'],['#287cab','Bleu'],['#228170','Vert'],['#bf6520','Orange']],color,v=>{color=v;document.body.style.setProperty('--disc',v)}),
    selectField('Signal de fin',[['silence','Silence'],['son','Son doux'],...(Signal.vibrationPossible()?[['vibration','Vibration'],['lesdeux','Son et vibration']]:[])],sound,v=>sound=v),
    btn('Tester le signal',()=>{Signal.preparer(true);Signal.jouer(sound)}));
  const data=el('details');data.append(el('summary','','Mes données'),
    el('small','','Les activités, les journées et les réglages restent dans ce navigateur.'),
    btn('Effacer mes données',confirmErase,'wide danger'));
  openPanel('Réglages',
    selectField('Ma journée',[[2,'Maintenant / Après'],[1,'Une activité'],[0,'Journée entière']],mode,v=>{mode=+v;if(screen==='show')showDay()}),
    toggle('Protéger les commandes',protectedMode,v=>{protectedMode=v;if(screen==='show')showDay()}),
    el('small','','En mode protégé, maintenir le bouton de confirmation 2 secondes pour modifier ou arrêter.'),more,data,
    btn('Fermer',closePanel,'wide primary'));
}
function confirmErase(){
  const cancel=btn('Annuler',settings);
  openPanel('Effacer mes données ?',
    el('p','','Tes activités, tes journées types, ta journée et tes réglages seront retirés de ce navigateur. On ne pourra pas les retrouver.'),
    box('actions',cancel,btn('Tout effacer',eraseAll,'danger')));
  cancel.focus();
}
function timeFields(seconds=0){
  function input(n,max){
    const i=el('input');i.type='number';i.min=0;i.max=max;i.value=n;i.inputMode='numeric';
    i.onfocus=()=>i.select();return i;
  }
  const m=input(Math.floor(seconds/60),599),s=input(seconds%60,59);
  return {node:box('line timeFields',field('Minutes',m),field('Secondes',s)),read(){
    for(const n of [m,s])if(!n.reportValidity())return null;
    return Number(m.value)*60+Number(s.value);
  }};
}
function activity(original,save,extra=null,initial=0){
  const draft={seconds:initial,...original};
  const name=el('input');name.autocomplete='off';name.maxLength=50;name.value=draft.name||'';name.placeholder='Nom de l’activité';name.required=true;
  const time=timeFields(draft.seconds);
  const warning=el('small','danger');warning.role='alert';
  const timed=toggle('Avec minuteur',!!draft.seconds,v=>{time.node.hidden=!v;if(v&&!time.read())time.node.querySelector('input').value=5});
  time.node.hidden=!draft.seconds;
  const images=el('details'),preview=box('preview'),results=box('grid'),word=el('input');
  const msg=el('small');msg.role='status';
  const ok=btn(original?'Valider':'Ajouter',()=>{
    name.value=name.value.trim();if(!name.reportValidity())return;
    const seconds=time.node.hidden?0:time.read();
    if(seconds===null)return;
    if(!time.node.hidden&&!seconds){warning.textContent='Indique une durée ou décoche « Avec minuteur ».';time.node.querySelector('input').focus();return}
    const a={...draft,name:name.value,seconds};
    if(!original)library.push({...a});
    closePanel();save(a);
  },'primary wide');
  const remove=btn('Retirer le pictogramme',()=>{delete draft.picto;refresh()});
  function refresh(){
    preview.replaceChildren(picture(draft));
    remove.hidden=!draft.picto;
  }
  word.autocomplete='off';word.placeholder='Mot à chercher';word.ariaLabel='Recherche ARASAAC';
  let request=0;
  async function search(){
    if(!word.value.trim())return word.focus();
    const current=++request;
    results.replaceChildren();msg.textContent='Recherche…';
    try{
      const data=await Arasaac.search(word.value);
      if(current!==request)return;
      msg.textContent=data.length?'Choisir un pictogramme':'Aucun résultat.';
      for(const item of data){
        const b=btn('',()=>{
          request++;draft.picto=item.id;refresh();results.replaceChildren();msg.textContent='';
          if(!name.value)name.value=item.keyword||word.value;
        });
        const img=new Image();img.alt=item.keyword||word.value;img.width=64;
        b.disabled=true;b.append(img);results.append(b);
        Arasaac.image(item.id).then(src=>{img.src=src;b.disabled=false}).catch(()=>{
          b.remove();if(current===request&&!results.children.length)msg.textContent='Images indisponibles.';
        });
      }
    }catch{if(current===request)msg.textContent='ARASAAC indisponible. Réessaie avec une connexion Internet.'}
  }
  word.onkeydown=e=>{if(e.key==='Enter')search()};
  images.append(el('summary','','Pictogramme ARASAAC'),preview,remove,
    el('small','','Le mot recherché est envoyé à ARASAAC. Éviter les noms personnels.'),
    box('line',word,btn('Chercher',search)),msg,results);
  refresh();
  openPanel(original?'Modifier l’activité':'Nouvelle activité',field('Activité',name),timed,time.node,warning,images,ok);
  if(extra)modal.append(extra);
  if(!original)name.focus();
}
