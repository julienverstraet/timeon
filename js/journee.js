/* journee.js — la séquence : maintenant, après, et la suite.

   Le second écran de Time'On. Il ne répond pas à la même question que le
   minuteur : celui-ci dit combien de temps, celui-là dit dans quel ordre. La
   plupart des activités d'une journée n'ont d'ailleurs pas de durée fixe — « on
   mange, puis on sort » n'est pas un minuteur.

   Si les deux tiennent dans la même application, c'est que ce qu'ils
   partagent n'est ni l'écran ni la fonction : c'est le vocabulaire, la liste
   des activités préparées. Et à l'usage ils s'entrelacent sans arrêt —
   « maintenant on range, dix minutes, après on sort ». Changer d'application
   en plein milieu, ce serait de la friction au moment où il y en a le moins
   de disponible.

   Deux listes, un seul vocabulaire : la bibliothèque est une palette où l'on
   puise en boucle ; la journée est un parcours qu'on fait une fois, dans
   l'ordre. Voir memoire.js pour le modèle. */
(function (global) {
  'use strict';

  function $(id) { return document.getElementById(id); }

  var etapes = [];
  var surLancer = function () {};
  var surRapport = function () {};

  function active() { return Memoire.lire('sequence', '0') === '1'; }

  /* ---- Retrouver l'activité derrière une étape ----
     Une étape ne garde qu'un renvoi, jamais une copie : l'identifiant est
     stable, et c'est lui qui fait foi. Renommer une activité ou changer son
     pictogramme se voit donc aussitôt dans la journée, sans rien recomposer. */
  function resoudre(e, biblio = Memoire.durees()) {
    for (var i = 0; i < biblio.length; i++) {
      if (biblio[i].id === e.ref) return biblio[i];
    }
    /* L'activité a été retirée de la bibliothèque depuis que l'étape a été
       posée. On montre la copie de secours plutôt que de laisser un trou que
       personne ne saurait expliquer. Sans durée, parce que le secours n'en
       garde pas : on ne sait plus combien de temps elle durait, et inventer
       un chiffre serait pire que de n'en montrer aucun. */
    return {
      id: e.ref,
      mot: e.secours.mot,
      picto: e.secours.picto,
      pictoId: 0,
      ms: null,
      signal: 'silence',
      perdue: true
    };
  }

  function restantes() {
    return etapes.filter(function (e) { return !e.fait; });
  }

  function courante() {
    var r = restantes();
    if (!r.length) return null;
    return { etape: r[0], activite: resoudre(r[0]) };
  }

  /* ---- L'écran ---- */

  function vignette(a, classe) {
    if (a.picto) {
      var img = document.createElement('img');
      img.className = classe;
      img.src = a.picto;
      /* Le mot est écrit juste en dessous : le répéter dans alt ferait tout
         entendre deux fois. Sans mot, en revanche, l'image est la seule
         chose présente, et il faut bien dire quelque chose. */
      img.alt = a.mot ? '' : 'étape sans nom';
      return img;
    }
    var vide = document.createElement('span');
    vide.className = classe;
    vide.dataset.vide = 'oui';
    vide.textContent = a.mot ? '' : 'étape sans nom';
    return vide;
  }

  function faireEtape(e, rang, estCourante, tete, activites) {
    var a = resoudre(e,activites);

    var li = document.createElement('li');
    li.className = 'etape';
    li.dataset.rang = rang;
    /* Le rang de l'étape courante, dit à la machine comme il est dit à
       l'œil. Les suivantes n'en portent pas : elles ne sont pas « l'étape
       en cours », et un lecteur d'écran lit déjà l'ordre de la liste. */
    if (estCourante) li.setAttribute('aria-current', 'step');

    /* Les trois groupes sont nommés, et pas seulement dessinés plus ou moins
       gros : « maintenant », « après », « ensuite ». Lus dans l'ordre, les
       trois mots racontent l'enchaînement à eux seuls, pour qui ne se fie
       pas à la taille des cases. */
    var etiquette = document.createElement('span');
    etiquette.className = 'etape-rang';
    etiquette.textContent = rang === 'maintenant' ? 'maintenant'
      : (rang === 'apres' ? 'après' : 'ensuite');
    /* « ensuite » nomme le groupe, pas chaque case : seule la première de la
       suite l'affiche. Les autres gardent l'étiquette, rendue invisible.
       Elle tient alors la même place, donc les cases d'une rangée s'alignent
       sans calcul de marge — et un lecteur d'écran ne la lit pas, puisque
       visibility:hidden retire aussi du texte de l'arbre d'accessibilité. */
    if (rang === 'suite' && !tete) etiquette.dataset.muet = 'oui';
    li.appendChild(etiquette);

    /* Seule l'étape courante est un bouton. Les suivantes se voient et se
       lisent, mais ne se touchent pas : on ne saute pas une case parce qu'un
       doigt a dérapé, et l'ordre est précisément ce que l'écran promet. */
    var tuile = document.createElement(estCourante ? 'button' : 'div');
    tuile.className = 'etape-tuile';

    tuile.appendChild(vignette(a, 'etape-picto'));

    if (a.mot) {
      var mot = document.createElement('span');
      mot.className = 'etape-mot';
      mot.textContent = a.mot;
      tuile.appendChild(mot);
    }

    if (a.ms !== null) {
      var temps = document.createElement('span');
      temps.className = 'etape-temps';
      temps.textContent = Minuteur.texte(a.ms);
      tuile.appendChild(temps);
    }

    if (estCourante) {
      tuile.type = 'button';
      /* Annoncer l'étape par son nom, et non « étape 3 sur 7 » : le nom est
         l'information, le rang ne l'est pas. Et dire ce que l'appui fait,
         parce qu'il ne fait pas la même chose selon qu'il y a une durée. */
      tuile.setAttribute('aria-label',
        'maintenant : ' + (a.mot || 'étape sans nom')
        + (a.ms !== null ? ', ' + Minuteur.texte(a.ms) + ' — lancer le minuteur'
                         : ' — marquer comme fait'));
      tuile.addEventListener('click', function () { toucher(a); });
    }

    li.appendChild(tuile);
    return li;
  }

  function dessiner() {
    var hote = $('etapes');
    hote.textContent = '';

    var r = restantes();
    var faites = etapes.length - r.length;

    hote.hidden = !r.length;
    $('journee-vide').hidden = etapes.length > 0;
    /* « fini », et rien d'autre : aucune félicitation, aucun score, aucune
       série. Se repérer dans sa journée n'est pas une performance. */
    $('journee-fini').hidden = !(etapes.length > 0 && !r.length);
    /* Le retour en arrière n'apparaît que s'il y a quelque chose à défaire,
       mais dès qu'il y en a : on se trompe de case, et c'est normal. Il
       disparaît en revanche une fois la journée faite — là, défaire étape
       par étape pour revoir la rangée oblige à reconstituer de tête où l'on
       en est, et c'est précisément ce que cet écran doit épargner. */
    $('btn-defaire').hidden = faites === 0 || !r.length;
    /* Un seul geste pour revoir la journée entière, et seulement à la fin. */
    $('btn-revoir-tout').hidden = !(etapes.length > 0 && !r.length);

    if(Memoire.lire('court','0')==='1') r=r.slice(0,2);
    const activites=r.length?Memoire.durees():[];
    r.forEach(function (e, i) {
      var rang = i === 0 ? 'maintenant' : (i === 1 ? 'apres' : 'suite');
      hote.appendChild(faireEtape(e, rang, i === 0, i === 2,activites));
    });
  }

  /* ---- Avancer, revenir ---- */

  function toucher(a) {
    /* Avec une durée, on passe à l'écran du minuteur, inchangé — c'est tout
       l'intérêt de la fusion. L'étape sera marquée faite au retour, et
       seulement si le temps est allé jusqu'au bout. Sans durée, il n'y a
       rien à attendre : l'étape se marque faite tout de suite. */
    if (a.ms !== null) { surLancer(a); return; }
    avancer();
  }

  function avancer() {
    var r = restantes();
    if (!r.length) return;
    r[0].fait = true;
    enregistrer();
    annoncer();
  }

  /* Marque faite l'étape qui porte cet identifiant, si c'est bien celle en
     cours. Appelée au retour d'un minuteur arrivé à son terme. */
  function marquerFait(id) {
    var c = courante();
    if (!c || c.etape.ref !== id) return;
    c.etape.fait = true;
    enregistrer();
  }

  /* Revoir la journée entière, d'un seul geste : on remet toutes les coches
     à zéro. C'est exactement ce que fait le passage d'un jour à l'autre,
     mais demandé plutôt que subi. La séquence elle-même n'est pas touchée —
     on ne recompose rien, on revient au début de la même journée. */
  function revoirTout() {
    etapes.forEach(function (e) { e.fait = false; });
    enregistrer();
    annoncer();
  }

  function reculer() {
    /* La dernière étape cochée, et non la précédente dans l'ordre : c'est
       celle qu'on vient de quitter, donc celle qu'on voulait défaire. */
    for (var i = etapes.length - 1; i >= 0; i--) {
      if (etapes[i].fait) { etapes[i].fait = false; break; }
    }
    enregistrer();
    annoncer();
  }

  /* Une annonce quand l'étape change, par son nom. Pas d'annonce au simple
     affichage : on ne récite pas la journée à chaque retour sur l'écran. */
  function annoncer() {
    var c = courante();
    var a = $('annonce');
    if (!a) return;
    a.textContent = c
      ? 'Maintenant : ' + (c.activite.mot || 'étape sans nom') + '.'
      : 'Fini.';
  }

  /* ---- Composer la journée ---- */

  function faireLigneComposeur(e, i, activites) {
    var a = resoudre(e,activites);

    var ligne = document.createElement('div');
    ligne.className = 'ligne';

    var vue = document.createElement('span');
    vue.className = 'etape-vignette';
    if(a.picto) vue.appendChild(vignette(a, 'etape-vignette-img')); else vue.textContent=i+1;
    ligne.appendChild(vue);

    var nom = document.createElement('div');
    nom.className = 'etape-nom';
    nom.textContent = a.mot || 'étape sans nom';
    var sous = document.createElement('small');
    if (a.perdue) {
      sous.textContent = 'activité retirée du réglage — gardée telle quelle';
    } else {
      sous.textContent = a.ms !== null ? Minuteur.texte(a.ms) : 'sans minuteur';
    }
    nom.appendChild(sous);
    ligne.appendChild(nom);

    /* Monter / Descendre / Retirer : exactement les boutons du réglage, pris
       chez lui. Le geste doit être le même partout, et c'est aussi la
       primitive de réordonnancement qui existait déjà. */
    var actions = document.createElement('div');
    actions.className = 'ligne-actions';
    var outils = Reglage.outils;
    actions.appendChild(outils.bouton('Monter', i === 0, function () { deplacer(i, -1); }, 'monter'));
    actions.appendChild(outils.bouton('Descendre', i === etapes.length - 1, function () { deplacer(i, 1); }, 'descendre'));
    var retirer = outils.bouton('Retirer', false, function () {
      etapes.splice(i, 1);
      enregistrer();
      dessinerComposeur();
    }, 'effacer');
    retirer.classList.add('btn-retirer');
    actions.appendChild(retirer);
    ligne.appendChild(actions); Pratique.glisser(vue,i,etapes,()=>{enregistrer();dessinerComposeur();});

    return ligne;
  }

  function deplacer(i, pas) {
    var j = i + pas;
    if (j < 0 || j >= etapes.length) return;
    var tmp = etapes[i];
    etapes[i] = etapes[j];
    etapes[j] = tmp;
    enregistrer();
    dessinerComposeur();
  }

  function dessinerPalette() {
    var hote = $('composer-palette');
    hote.textContent = '';
    var biblio = Memoire.durees();

    $('composer-titre-palette').hidden = !biblio.length;

    biblio.forEach(function (a) {
      var b = document.createElement('button');
      b.type = 'button';
      if(a.picto)b.appendChild(vignette(a,''));
      var nom = document.createElement('span');
      nom.textContent = a.mot || (a.ms ? Minuteur.texte(a.ms) : 'Sans nom');
      b.appendChild(nom);
      b.setAttribute('aria-label',
        'Ajouter ' + (a.mot || 'une activité sans nom') + ' à la journée');
      b.disabled = etapes.length >= Memoire.MAX_ETAPES;
      b.addEventListener('click', function () { ajouterEtape(a); });
      hote.appendChild(b);
    });
  }

  function ajouterEtape(a) {
    if (etapes.length >= Memoire.MAX_ETAPES) return;
    etapes.push({
      ref: a.id,
      fait: false,
      /* La copie de secours est prise ici, au moment où l'étape est posée :
         plus tard, l'activité peut très bien ne plus exister. */
      secours: { mot: a.mot, picto: a.picto }
    });
    enregistrer();
    dessinerComposeur();
  }

  function dessinerComposeur() {
    var hote = $('composer-etapes');
    hote.textContent = '';
    const activites=Memoire.durees();
    etapes.forEach(function (e, i) { hote.appendChild(faireLigneComposeur(e, i,activites)); });
    Pratique.modeles(etapes,e=>resoudre(e,activites),arr=>{etapes=arr;enregistrer();dessinerComposeur();}); dessinerPalette();
    majNoteComposeur('');
  }

  function majNoteComposeur(message) {
    var n = $('composer-note');
    var texte = message;
    if (!texte && !Memoire.durees().length) {
      texte = 'Aucune activité préparée pour l\u2019instant. Réglez-en une d\u2019abord : '
        + 'la journée se compose à partir d\u2019elles.';
    }
    if (!texte && etapes.length >= Memoire.MAX_ETAPES) {
      texte = 'Douze étapes au maximum : au-delà, la rangée ne se lit plus d\u2019un coup, '
        + 'et c\u2019est tout ce qu\u2019on lui demande.';
    }
    if (!texte && !etapes.length && Memoire.durees().length) {
      texte = 'Appuyez sur une activité pour l\u2019ajouter à la journée.';
    }
    n.textContent = texte || '';
    n.hidden = !texte;
  }

  function enregistrer() {
    Memoire.enregistrerJournee(etapes);
    dessiner();
    surRapport();
  }

  /* ---- Relecture ---- */

  /* Le seul chemin par lequel la journée se remet à jour : on relit tout
     depuis la mémoire, elle seule fait foi. Appelée au démarrage, à la
     fermeture du réglage, et après « tout effacer ». */
  function rafraichir() {
    etapes = Memoire.journee();
    dessiner();
  }

  function brancher() {
    $('btn-composer').addEventListener('click', ouvrirComposeur);
    $('btn-composer-vide').addEventListener('click', ouvrirComposeur);
    $('btn-fermer-composer').addEventListener('click', function () { $('composer').close(); });
    $('btn-defaire').addEventListener('click', reculer);
    $('btn-revoir-tout').addEventListener('click', revoirTout);
  }

  function ouvrirComposeur() {
    etapes = Memoire.journee();
    dessinerComposeur();
    $('composer').showModal();
  }

  global.Journee = {
    brancher: brancher,
    rafraichir: rafraichir,
    dessiner: dessiner,
    active: active,
    courante: courante,
    avancer: avancer,
    revoirTout: revoirTout,
    marquerFait: marquerFait,
    annoncer: annoncer,
    quand: function (lancer, rapport) {
      surLancer = lancer;
      surRapport = rapport;
    }
  };
})(window);
