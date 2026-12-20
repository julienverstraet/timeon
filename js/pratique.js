/* Interface complémentaire de Time'On. Pas de dépendance externe. */
const Pratique = (() => {
  const $ = id => document.getElementById(id);
  const el = (tag, cls, txt) => {
    const n = document.createElement(tag);
    if(cls) n.className=cls;
    if(txt) n.textContent=txt;
    return n;
  };
  const btn = (txt,fn) => {
    const b=el('button','btn',txt);
    b.type='button'; b.onclick=fn; return b;
  };
  const minutes=[1,2,5,10];
  const lire=Memoire.lire, ecrire=Memoire.ecrire;
  const actif=k=>lire(k,k==='confort'?'1':'0')==='1';
  const couleurs={violet:'#8069db',bleu:'#3184c5',vert:'#258974',orange:'#c97638'};
  function style(){
    const root=document.documentElement;
    root.classList.toggle('doux',actif('confort'));
    root.style.setProperty('--cadran',couleurs[lire('teinte','violet')]||couleurs.violet);
  }
  function disque(){
    const n=el('span','mini');
    n.setAttribute('aria-hidden','true');
    return n;
  }
  function direct(id){
    const m=minutes.find(n=>'express-'+n===id);
    return m && {id,ms:m*60000,signal:'silence',mot:'',picto:''};
  }
  function rapides(lancer,vide){
    const zone=$('choix-rapide');
    if(!zone.childElementCount) minutes.forEach(m=>{
      const b=btn(m+' min',()=>lancer(direct('express-'+m)));
      b.prepend(disque());zone.append(b);
    });
    $('rapide').hidden=!vide;
  }
  function ouvrir(){
    Pratique.index=0;
    document.querySelectorAll('#reglage details').forEach(x=>x.open=false);
    for(const k of ['protection','court','confort']) $(k).checked=actif(k);
    $('teinte').value=lire('teinte','violet');
    $('reglage').querySelector('.panneau-corps').scrollTop=0;
    style();
  }
  function deplier(hote){
    const rows=[...hote.children];
    Pratique.index=Math.min(rows.length-1,Math.max(0,Pratique.index));
    rows.forEach((row,i)=>{
      row.classList.toggle('replie',Pratique.index!==i);
      row.querySelector('.titre-ligne').hidden=Pratique.index===i;
    });
    if($('reglage').open) rows[Pratique.index]?.scrollIntoView({block:'nearest'});
  }
  function equiper(row,d,i,liste,actions,signal,plafond,maj){
    const champs=row.querySelector('.ligne-champs');
    const [min,sec]=champs.querySelectorAll('input[type=number]');
    const titre=btn('',()=>{Pratique.index=i;deplier(row.parentNode)});
    titre.classList.add('titre-ligne');row.prepend(titre);
    const choix=el('div','raccourcis');
    const custom=el('details','precision'), label=el('summary');
    custom.append(label,min.parentNode,sec.parentNode);
    const more=el('details','plus');
    more.append(el('summary','','Plus d’options'),signal,actions);
    const tester=btn('Écouter',()=>{Signal.preparer(true);Signal.jouer('son')});
    const vol=el('label','volume','Volume ');
    const slider=el('input');slider.type='range'; slider.value=lire('volume','65');
    slider.oninput=()=>{ecrire('volume',slider.value);document.querySelectorAll('.volume input').forEach(n=>n.value=slider.value)};
    vol.append(slider,tester);signal.after(vol);
    const copie=btn('Dupliquer',()=>{
      if(liste.length>=plafond())return;
      Pratique.index=i+1;
      liste.splice(i+1,0,{...d,id:Memoire.identifiant()});maj();
    });
    copie.disabled=liste.length>=plafond();actions.prepend(copie);
    function refresh(){
      const temps=d.ms===null?'Sans minuteur':Minuteur.texte(d.ms);
      titre.textContent=(d.mot||'Activité '+(i+1))+' · '+temps+'  ›';
      label.textContent=minutes.includes(d.ms/60000)?'Autre durée':temps;
      choix.hidden=custom.hidden=apercu.hidden=d.ms===null;
      vol.hidden=d.ms===null||!['son','lesdeux'].includes(d.signal);
      [...choix.children].forEach((b,k)=>b.setAttribute('aria-pressed',d.ms===minutes[k]*60000));
    }
    minutes.forEach(n=>choix.append(btn(n+' min',()=>{
      min.value=n; sec.value=0; min.dispatchEvent(new Event('change',{bubbles:true}));
    })));
    champs.prepend(choix,custom);
    const apercu=btn('Aperçu',()=>{
      const dialog=el('dialog','panneau exemple'),centre=el('div','cadran-centre');
      const cadran=el('div','cadran');cadran.style.setProperty('--reste',.72);
      if(d.picto){const image=el('img');image.src=d.picto;image.alt='';centre.append(image)}
      else if(d.mot.length<=12) centre.append(el('span','sans-picto',d.mot||Minuteur.texte(d.ms)));
      else centre.hidden=true;
      cadran.append(centre);dialog.append(cadran);
      if((d.picto||d.mot.length>12)&&d.mot)dialog.append(el('p','cadran-mot',d.mot));
      dialog.append(el('p','',Minuteur.texte(d.ms)),btn('Fermer',()=>dialog.close()));
      document.body.append(dialog);dialog.onclose=()=>dialog.remove();dialog.showModal();
    });
    apercu.classList.add('apercu');custom.after(apercu);champs.append(more);
    row.addEventListener('change',refresh);row.addEventListener('input',refresh);

    refresh();
  }
  function proteger(b){
    let timer,autorise=false;
    const annuler=()=>{clearTimeout(timer);b.classList.remove('maintien')};
    function debut(){
      if(!actif('protection'))return;
      annuler();b.classList.add('maintien');
      timer=setTimeout(()=>{annuler();$('indice').hidden=true;autorise=true;b.click();autorise=false},2000);
    }
    b.addEventListener('pointerdown',e=>{if(e.isPrimary&&e.button===0)debut()});
    b.addEventListener('keydown',e=>{if(!e.repeat&&[' ','Enter'].includes(e.key))debut()});
    for(const evt of ['pointerup','pointerleave','pointercancel','keyup','blur']) b.addEventListener(evt,annuler);
    b.addEventListener('contextmenu',e=>{if(actif('protection'))e.preventDefault()});
    b.addEventListener('click',e=>{
      if(!actif('protection')||autorise)return;
      e.stopImmediatePropagation();e.preventDefault();
      const n=$('indice'); n.hidden=false;clearTimeout(n.attente);
      n.attente=setTimeout(()=>n.hidden=true,2100);
    },true);
  }
  function sortir(){
    if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});

  }
  function init(){
    style();
    $('danger').append(document.querySelector('#reglage .effacer'));
    const indice=el('div','','Maintenir 2 secondes');indice.id='indice';indice.hidden=true;
    indice.setAttribute('role','status'); document.body.append(indice);
    ['btn-arret','btn-reglage','btn-regler-vide','btn-composer-vide','btn-theme'].forEach(id=>proteger($(id)));
    for(const k of ['court','confort','protection','teinte']){
      $(k).onchange=()=>{
        ecrire(k,k==='teinte'?$(k).value:$(k).checked?'1':'0');style();Journee.rafraichir();
      };
    }
    const grand=$('plein');
    grand.hidden=!document.fullscreenEnabled;
    const immersion=()=>document.fullscreenElement;
    const maj=()=>grand.textContent=immersion()?'Quitter le plein écran':'Plein écran';
    grand.onclick=async()=>{
      if(immersion())sortir();
      else {
        try{await document.documentElement.requestFullscreen()}
        catch{grand.hidden=true}
      }
      maj();
    };
    document.addEventListener('fullscreenchange',maj);
    $('btn-retour').addEventListener('click',()=>setTimeout(maj));
    $('btn-arret').addEventListener('click',()=>setTimeout(maj));
    $('exporter').onclick=exporter;
    $('importer').onclick=()=>$('fichier').click();
    $('fichier').onchange=importer;
    $('btn-fermer-reglage').textContent='Terminé';
    $('btn-ajouter').textContent='+ Ajouter';
    $('reglage').addEventListener('close',style);
    $('choix-picto').addEventListener('close',()=>{$('source').value='';$('utiliser').onclick=$('zoom').oninput=$('carre').onpointermove=$('carre').onpointerdown=null;});
  }
  function photo(callback,image){
    $('sans').hidden=!image;
    const zone=$('recadrer'), fichier=$('source'),canvas=$('carre'),zoom=$('zoom');
    zone.hidden=true;
    $('photo').onclick=()=>fichier.click();
    $('sans').onclick=()=>{callback('',0,'');$('choix-picto').close()};
    fichier.onchange=async()=>{
      const f=fichier.files[0]; if(!f)return;
      const url=URL.createObjectURL(f),img=new Image();
      try{
        img.src=url;await img.decode();
        if(!$('choix-picto').open||fichier.files[0]!==f)return;
        const ctx=canvas.getContext('2d');
        let x=0,y=0,last;
        zoom.value=1;zone.hidden=false;
        function tracer(){
          const facteur=360/Math.max(img.width,img.height)*Number(zoom.value);
          const w=img.width*facteur,h=img.height*facteur;
          const limite=(v,l)=>Math.sign(v)*Math.min(Math.abs(v),Math.abs(l-360)/2);
          x=limite(x,w);y=limite(y,h);
          ctx.fillStyle='#fff';ctx.fillRect(0,0,360,360);
          ctx.drawImage(img,(360-w)/2+x,(360-h)/2+y,w,h);
        }
        zoom.oninput=tracer;tracer();
        canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId); last=e};
        canvas.onpointermove=e=>{
          if(!canvas.hasPointerCapture(e.pointerId))return;
          const r=360/canvas.clientWidth;
          x+=(e.clientX-last.clientX)*r;y+=(e.clientY-last.clientY)*r;last=e;tracer();
        };
        $('utiliser').onclick=()=>{callback(canvas.toDataURL('image/jpeg',.88),0,'');$('choix-picto').close()};
      }catch{alert('Image illisible. Essayez un fichier JPG ou PNG.')}
      finally{URL.revokeObjectURL(url)}
    };
  }
  function glisser(poignee,index,etapes,maj){
    poignee.classList.add('poignee');poignee.title='Faire glisser';
    poignee.onpointerdown=e=>{
      poignee.setPointerCapture(e.pointerId);
      let cible=index;
      const rows=[...$('composer-etapes').children];
      const nettoyer=()=>rows.forEach(n=>n.classList.remove('depot'));
      poignee.onpointermove=p=>{
        const row=document.elementFromPoint(p.clientX,p.clientY)?.closest('.ligne');
        nettoyer();cible=rows.indexOf(row);
        if(cible>=0)row.classList.add('depot');
      };
      poignee.onlostpointercapture=()=>{nettoyer();poignee.onpointermove=null};
      poignee.onpointerup=()=>{
        if(cible<0||cible===index)return;
        etapes.splice(cible,0,etapes.splice(index,1)[0]);maj();
      };
    };
  }
  function modeles(etapes,resoudre,charger){
    const cont=$('modeles'),nom=$('nom-modele'),resume=$('resume');
    let liste;
    try{liste=JSON.parse(lire('modeles','[]'));if(!Array.isArray(liste))liste=[]}catch{liste=[]}
    resume.replaceChildren();
    etapes.forEach((e,i)=>{
      const a=resoudre(e),n=el('span','',a.mot||'Étape '+(i+1));
      if(a.picto){const img=el('img');img.src=a.picto;img.alt='';n.prepend(img)}
      resume.append(n);
    });
    const garder=()=>{ecrire('modeles',JSON.stringify(liste));afficher()};
    function afficher(){
      cont.replaceChildren();
      liste.forEach(m=>{
        const ligne=el('div','outils');
        ligne.append(btn(m.nom,()=>{
          if(etapes.length&&!confirm('Remplacer la journée en cours par « '+m.nom+' » ?'))return;
          nom.value=m.nom;charger(m.etapes.map(e=>({...e,fait:false})));
        }),btn('Retirer',()=>{if(confirm('Supprimer ce modèle ?')){liste=liste.filter(x=>x!==m);garder()}}));
        cont.append(ligne);
      });
    }
    $('garder').disabled=!etapes.length;
    $('garder').onclick=()=>{
      const name=nom.value.trim();if(!name){nom.focus();return}
      if(liste.some(m=>m.nom===name)&&!confirm('Remplacer ce modèle ?'))return;
      liste=liste.filter(m=>m.nom!==name);
      liste.push({nom:name,etapes:etapes.map(e=>({ref:e.ref,secours:{mot:resoudre(e).mot,picto:''}}))});
      garder();nom.value='';
    };
    afficher();
  }
  const cles=['durees','journee','modeles','theme','sequence','chiffres','protection','court','teinte','confort','volume'];
  function exporter(){
    const data={version:'TimeOn-1'};
    cles.forEach(k=>data[k]=lire(k,null));
    const a=el('a');a.download='TimeOn.json';
    a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
    a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }
  function verifier(data){
    const test=ok=>{if(!ok)throw Error('Sauvegarde Time’On invalide.')};
    test(data.version==='TimeOn-1');
    cles.forEach(k=>test(data[k]===null||typeof data[k]==='string'));
    const image=s=>s===''||typeof s==='string'&&/^data:image\/(png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(s);
    const liste=JSON.parse(data.durees||'[]');
    test(Array.isArray(liste)&&liste.length<=12);
    liste.forEach(a=>test(typeof a.id==='string'&&typeof a.mot==='string'&&image(a.picto)&&(a.ms===null||Number.isFinite(a.ms)&&a.ms>=1000&&a.ms<=21600000)));
    const etapes=l=>{
      test(Array.isArray(l)&&l.length<=12);
      l.forEach(e=>test(typeof e.ref==='string'&&typeof e.secours.mot==='string'&&image(e.secours.picto)));
    };
    if(data.journee)etapes(JSON.parse(data.journee).etapes);
    const jours=JSON.parse(data.modeles||'[]');test(Array.isArray(jours));
    jours.forEach(j=>{test(typeof j.nom==='string');etapes(j.etapes)});
    test(!data.teinte||Object.hasOwn(couleurs,data.teinte));
    test(Number(data.volume)>=0&&Number(data.volume)<=100);
  }
  async function importer(){
    const f=$('fichier').files[0];if(!f)return;
    $('fichier').value='';
    try{
      if(f.size>12000000)throw Error('Fichier trop volumineux.');
      const data=JSON.parse(await f.text());verifier(data);
      if(document.querySelector('.attente:not([hidden])'))throw Error('Enregistrez les modifications en attente avant de continuer.');
      if(!confirm('Remplacer les réglages, les activités et la journée par cette sauvegarde ?'))return;
      const avant=cles.map(k=>localStorage.getItem('timeon.'+k));
      const appliquer=vals=>{
        cles.forEach(k=>localStorage.removeItem('timeon.'+k));
        vals.forEach((v,i)=>{if(v!==null)localStorage.setItem('timeon.'+cles[i],v)});
      };
      try{appliquer(cles.map(k=>data[k]))}
      catch{appliquer(avant);throw Error('Espace insuffisant. Les réglages précédents sont conservés.')}
      location.reload();
    }catch(e){alert('Import impossible. '+e.message)}
  }
  return {init,ouvrir,rapides,direct,disque,equiper,deplier,photo,glisser,modeles,sortir,index:0};
})();
