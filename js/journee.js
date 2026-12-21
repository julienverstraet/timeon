'use strict';
function edit(index){
  $('retry')?.remove();
  const list=box('sequence'),grid=box('grid library');
  let drag=null;
  steps.forEach((a,i)=>{
    const row=btn('',()=>changeStep(i),'row');
    row.append(el('span','num',i<cursor?'✓':i+1),picture(a),box('text',el('strong','name',a.name),el('small','',duration(a.seconds))),Commandes.icon('edit'));
    row.disabled=i<cursor;row.draggable=!row.disabled;
    row.ondragstart=e=>{drag=i;e.dataTransfer.setData('text/plain',String(i))};
    row.ondragend=()=>drag=null;
    row.ondragover=e=>{if(drag!==null&&i>=cursor){e.preventDefault();row.classList.add('drop')}};
    row.ondragleave=()=>row.classList.remove('drop');
    row.ondrop=e=>{e.preventDefault();row.classList.remove('drop');if(drag!==null)move(drag,i)};
    list.append(row);
  });
  const start=btn(cursor&&cursor<steps.length?'Reprendre':cursor?'Recommencer':'Démarrer',()=>{
    if(cursor===steps.length)cursor=0;
    previous=null;showDay();
  },'primary');
  start.disabled=!steps.length;
  const back=btn('Annuler',undo,'flat');back.hidden=!previous;
  const title=box('line',heading('Ma journée'),el('span','count',steps.length),back,btn('•••',dayMenu,'square'));
  title.lastChild.ariaLabel='Options de la journée';
  if(!steps.length)list.append(box('empty',picture(library[0]),el('strong','','Par quoi commencer ?'),el('span','','Touche une activité pour l’ajouter ici.'),btn('Utiliser une journée type',templates)));
  const plan=box('panel plan',title,list,box('line bottom',btn('Journées types',templates,'flat'),start));
  if(!steps.length)plan.lastChild.hidden=true;
  const add=btn('+ Créer',()=>activity(null,a=>insert(a)),'accent');
  const bank=box('panel bank',box('line',el('h2','','Activités'),add),grid);
  function fill(filter=''){
    grid.replaceChildren();
    library.forEach(a=>{if(a.name.toLowerCase().includes(filter.toLowerCase()))grid.append(tile(a,()=>insert(a)))});
  }
  fill();
  if(library.length>12){
    const find=el('input');find.type='search';find.autocomplete='off';find.placeholder='Rechercher une activité';find.ariaLabel=find.placeholder;find.oninput=()=>fill(find.value);
    grid.before(find);
  }
  view('edit',box('workspace',plan,bank));
  if(index!==undefined)list.children[index]?.scrollIntoView({block:'nearest',inline:'nearest'});
  else if(cursor)list.children[cursor]?.scrollIntoView({block:'nearest',inline:'nearest'});
}
function changeStep(i){
  function reposition(to){closePanel();move(i,to)}
  const up=btn('← Avant',()=>reposition(i-1)),down=btn('Après →',()=>reposition(i+1));
  up.disabled=i===cursor;down.disabled=i===steps.length-1;
  const extra=el('details');
  extra.append(el('summary','','Déplacer ou remplacer'),box('actions',up,down),
    box('actions',btn('Insérer avant',()=>pick(i)),btn('Remplacer',()=>pick(i,true)),
      btn('Dupliquer',()=>{closePanel();insert(steps[i],i+1)})));
  activity(steps[i],a=>{remember();steps[i]=a;edit(i)},box('stack',extra,btn('Retirer de la journée',()=>{
    closePanel();remember();steps.splice(i,1);edit();
  },'flat danger')));
}
function dayMenu(){
  const bank=btn('Gérer les activités',manage);
  openPanel('Ma journée',bank,btn('Imprimer la journée',()=>{closePanel();window.print()},'wide'),
    btn('Reprendre depuis le début',()=>{closePanel();remember();cursor=0;edit()},'wide'),
    btn('Vider la journée',()=>ask('Vider la journée ?','Vider',()=>{remember();steps=[];cursor=0;edit()}),'danger wide'));
  bank.className='wide';
  if(!steps.length)for(const b of modal.querySelectorAll('button.wide'))b.disabled=b!==bank;
}
function manage(){
  const list=box('grid');
  library.forEach((a,i)=>{
    const remove=i>=baseCount?btn('Retirer de la bibliothèque',()=>{library.splice(i,1);edit();manage()},'wide danger'):null;
    list.append(tile(a,()=>activity(a,b=>{library[i]=b;edit();manage()},remove),'','edit'));
  });
  openPanel('Mes activités',el('small','','Ces modifications concernent les prochains ajouts.'),list);
}
function advance(){cursor++;showDay()}
function showDay(){
  if(cursor>=steps.length){
    const home=btn('Retour à l’accueil',()=>unlock(()=>{
      cursor=0;
      previous=null;
      edit();
      window.scrollTo(0,0);
      $('day').focus({preventScroll:true});
    }),'primary');
    view('show',box('center end-day',picture(library[baseCount-1]),heading('Journée terminée'),
      home,btn('Revoir la journée',()=>{cursor=0;showDay()}),
      btn('Étape précédente',()=>{cursor--;showDay()},'flat')));
    $('tools').replaceChildren();
    window.scrollTo(0,0);
    return;
  }
  const a=steps[cursor], cards=box('cards');
  const visible=steps.slice(cursor,mode?cursor+mode:undefined);
  visible.forEach((item,i)=>{
    const card=box('stage',el('span','tag',i===0?'Maintenant':i===1?'Après':'Ensuite'),picture(item),el('strong','name',item.name));
    if(item.seconds)card.append(el('span','',duration(item.seconds)));
    if(i===0)card.append(btn(item.seconds?'Commencer':'Terminé',()=>item.seconds?launch(item,true):advance(),'primary wide'));
    cards.append(card);
  });
  const back=btn('← Retour',()=>{cursor--;showDay()});back.disabled=!cursor;
  view('show',box('line progress',back,el('strong','','Étape '+(cursor+1)+' sur '+steps.length)),cards);
  window.scrollTo(0,0);
}
quick();
