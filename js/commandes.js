'use strict';
// Symboles des commandes. Les activités conservent leurs pictogrammes ARASAAC.
const Commandes=(()=>{
  const paths={
    one:'M5 3h14v18H5Z',
    pair:'M2 5h8v14H2ZM14 5h8v14h-8Z',
    silent:'M3 9h4l5-5v16l-5-5H3ZM16 9l6 6m-6 0 6-6',
    vibration:'M7 4h10v16H7ZM4 8v8m16-8v8M1 10v4m22-4v4',
    home:'M2 11 12 3l10 8M5 9v12h5v-7h4v7h5V9',
    day:'M5 5h14q2 0 2 2v13H3V7q0-2 2-2ZM7 3v4m10-4v4M3 10h18M7 14h2m4 0h3m-9 3h2',
    timer:'M20 14a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM9 2h6m-3 0v4m6 2 2-2m-8 8 3-4',
    settings:'M9 5l1-3h4l1 3 3 1 2-1 2 4-2 2v2l2 2-2 4-3-1-2 1-1 3h-4l-1-3-2-1-3 1-2-4 2-2v-2L2 9l2-4 3 1ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
    sliders:'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10M7 4h4v4H7ZM13 10h4v4h-4ZM7 16h4v4H7Z',
    screen:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
    lock:'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3m-4 5v2',
    finger:'M9 12V5a1.6 1.6 0 0 1 3.2 0v6-2a1.6 1.6 0 0 1 3.2 0v2a1.6 1.6 0 0 1 3.2 0v1q3-1 3 2v2l-3 6H10l-7-8q-1-3 2-2l4 3ZM3 8a7 7 0 0 1 2-6',
    play:'M6 4v16l14-8Z',pause:'M6 4h3v16H6ZM15 4h3v16h-3Z',stop:'M5 5h14v14H5Z',
    skip:'M4 5v14l11-7ZM19 5v14',check:'M3 12l6 6L21 5',
    next:'M3 12h17m-7-7 7 7-7 7',back:'M21 12H4m7-7-7 7 7 7',
    undo:'M9 4 3 10l6 6M3 10h12q6 0 6 6v3',
    restart:'M4 10a8.5 8.5 0 1 1 1 7M4 4v6h6',
    plus:'M12 4v16M4 12h16',minus:'M4 12h16',close:'M5 5l14 14M19 5 5 19',
    insert:'M12 8v12M6 14h12M3 3h18',append:'M12 4v12M6 10h12M3 21h18',
    swap:'M3 7h17l-4-4M21 17H4l4 4',
    copy:'M9 9h12v12H9ZM5 15H3V3h12v2',
    trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15m-9 4v7m4-7v7',
    edit:'M4 16 17 3l4 4L8 20l-5 1ZM14 6l4 4',
    grid:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',
    print:'M6 8V3h12v5M6 17H2V8h20v9h-4M6 14h12v7H6ZM17 11h1',
    template:'M6 6V3h15v15h-2M3 7h13v14H3ZM6 11h7m-7 4h7m-7 3h4',
    star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',
    info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 7v.3M10 11h2v6m-2 0h4',
    picture:'M3 4h18v16H3ZM3 17l6-6 5 5 3-3 4 4M17 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0Z',
    search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6',
    sound:'M3 9h4l5-5v16l-5-5H3ZM16 9q3 3 0 6m3-9q6 6 0 12',
    cup:'M3 7h14v6q0 6-7 6t-7-6ZM17 8h2a3 3 0 0 1 0 6h-2M5 22h12M7 2v2m5-2v2',
    type:'M2 19 8 5l6 14m-9-5h6M14 9h8m-4 0v10',
    digits:'M2 5h20v14H2ZM6 10l2-1v6m5-6h4v3h-4v3h4',
    disc:'M12 3a9 9 0 1 0 9 9h-9ZM16 3v5h5q-1-4-5-5Z',
    morning:'M2 17h20M6 17a6 6 0 0 1 12 0M12 3v4M4 7l2 2m14-2-2 2M6 21h12',
    moon:'M20.8 14.3A9.2 9.2 0 0 1 9.7 3.2a9.3 9.3 0 1 0 11.1 11.1Z',
    sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1'
  };
  const names={
    home:['Retour à l’accueil'],day:['Ma journée'],timer:['Minuteur','Avec minuteur','Autre durée','Minutes','Secondes'],
    settings:['Réglages'],sliders:['Options','•••','Affichage et son'],screen:['⛶'],
    lock:['Accompagnant','Protéger les commandes','Mes données'],finger:['Maintenir 2 secondes'],
    play:['Démarrer','Reprendre','Commencer'],pause:['Pause'],stop:['Arrêter'],skip:['Passer cette étape'],
    check:['Terminé','Valider','Confirmer'],next:['Après →','Suite'],back:['Étape précédente','← Retour','Retour','← Avant'],
    undo:['Annuler'],restart:['Recommencer','Revoir la journée','Reprendre depuis le début','Réessayer'],
    plus:['+ Créer','+ Créer un minuteur','+ Nouvelle activité','Ajouter','+ 1 min'],minus:['− 1 min'],
    close:['Fermer','×'],insert:['Insérer avant'],append:['Ajouter à la suite'],
    swap:['Déplacer ou remplacer','Remplacer','Remplacer la journée','Changer l’activité'],
    copy:['Dupliquer'],trash:['Vider','Vider la journée','Retirer','Retirer le pictogramme','Retirer de la journée','Retirer de la bibliothèque','Effacer mes données','Tout effacer'],
    edit:['Modifier la journée','Activité'],grid:['Gérer les activités'],print:['Imprimer la journée'],
    template:['Journées types','Utiliser une journée type'],star:['Garder cette journée comme modèle'],
    info:['À propos'],picture:['Pictogramme ARASAAC'],search:['Chercher'],sound:['Signal de fin','Tester le signal'],
    cup:['Insérer une pause'],type:['Texte en capitales'],digits:['Temps en chiffres'],disc:['Disque']
  };
  const keys=new Map(Object.entries(names).flatMap(([key,labels])=>labels.map(label=>[label,key])));
  function icon(key){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('class','command');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.setAttribute('aria-hidden','true');
    svg.setAttribute('focusable','false');
    const path=document.createElementNS(svg.namespaceURI,'path');
    path.setAttribute('d',paths[key]);
    if(['play','stop','pause','skip'].includes(key))path.setAttribute('fill','currentColor');
    svg.append(path);
    return svg;
  }
  function mark(node,label,key=keys.get(label)){
    if(!key)return node;
    const text=label.replace(/^[+←] | →$/g,'');
    if(['×','⛶','•••'].includes(label))node.replaceChildren(icon(key));
    else if(label==='+ 1 min'||label==='− 1 min'){
      node.replaceChildren(icon(key),'1 min');
      node.ariaLabel=key==='plus'?'Ajouter une minute':'Retirer une minute';
    }else node.replaceChildren(icon(key),text);
    return node;
  }
  return {icon,mark};
})();
