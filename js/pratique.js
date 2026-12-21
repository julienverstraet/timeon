'use strict';
function picture(a){
  if(!a.picto)return '';
  const n=el('span','picture');
  n.setAttribute('aria-hidden','true');
  const img=new Image();
  img.alt='';
  n.append(img);
  function unavailable(){
    n.remove();
    if(!$('retry')){
      const notice=box('','Certains pictogrammes ARASAAC sont indisponibles. ',
        btn('Réessayer',()=>{
          notice.remove();
          if(screen==='quick')quick();else edit();
        },'flat'));
      notice.id='retry';
      document.querySelector('header').after(notice);
    }
  }
  Arasaac.image(a.picto).then(src=>{
    img.onerror=unavailable;
    img.src=src;
  }).catch(unavailable);
  return n;
}
function tile(a,fn,cls='',action='plus'){
  const b=btn('',fn,'tile '+cls);
  b.append(picture(a),Commandes.icon(action),el('strong','name',a.name));
  return b;
}
function pick(index,replace=false){
  const list=box('grid');
  function select(a){
    if(replace && screen==='show'){
      openPanel('Changement',box('change',box('old',picture(steps[index]),steps[index].name),
        '→',box('',picture(a),a.name)),btn('Confirmer',()=>apply(a),'wide primary'));
    }else apply(a);
  }
  function apply(a){
    closePanel();
    if(!replace)return insert(a,index);
    remember();
    steps[index]={...a};
    if(screen==='show')showDay();else edit(index);
  }
  library.forEach(a=>list.append(tile(a,()=>select(a),'',replace?'swap':'plus')));
  openPanel(replace?'Remplacer par…':'Insérer avant',list,btn('+ Nouvelle activité',()=>activity(null,select),'wide'));
}
function templates(){
  const list=box('stack');
  for(const m of models){
    const b=btn('',()=>apply(m),'model');
    b.append(Commandes.icon(m.name==='Matinée'?'morning':m.name==='Après-midi'?'sun':'template'),box('text',el('strong','',m.name),el('small','',m.items.map(a=>a.name).join(' · '))));
    const remove=btn('×',()=>ask('Retirer ce modèle ?','Retirer',()=>{models.splice(models.indexOf(m),1);templates()}),'square','trash');
    remove.ariaLabel='Retirer '+m.name;
    list.append(box('line',b,remove));
  }
  function apply(m){
    function load(append){
      remember();
      if(!append){steps=[];cursor=0}
      steps.push(...copy(m.items));closePanel();edit();
    }
    if(!steps.length)return load(false);
    openPanel(m.name,btn('Ajouter à la suite',()=>load(true),'wide primary'),btn('Remplacer la journée',()=>load(false),'wide'));
  }
  const save=btn('Garder cette journée comme modèle',()=>{
    const field=el('input');field.autocomplete='off';field.placeholder='Ex. Lundi matin';field.maxLength=40;
    openPanel('Nom du modèle',field,btn('Ajouter',()=>{
      if(!field.value.trim())return field.focus();
      models.push({name:field.value.trim(),items:copy(steps)});templates();
    },'wide primary'));field.focus();
  },'wide');
  save.disabled=!steps.length;
  openPanel('Journées types',list,save,el('small','','Les modèles personnalisés disparaissent à la fermeture ou au rechargement.'));
}
