/* reglage.js — préparer les durées.

   C'est le sens de « personnalisable » dans cette application : on règle une
   fois pour toutes trois à six durées nommées, avec leur pictogramme ; ensuite
   la personne lance elle-même son minuteur. Un champ où taper « 10 » au
   moment de lancer resterait un outil d'adulte — ici, le réglage est l'outil
   d'adulte, et l'accueil est à tout le monde.

   Le réglage a besoin d'Internet pour chercher un pictogramme ; le minuteur en
   marche n'en a pas besoin, parce que l'image est enregistrée sur l'appareil
   au moment du choix. */
(function (global) {
  'use strict';

  function $(id) { return document.getElementById(id); }

  var liste = [];
  var surChangement = function () {};

  /* Durée minimale : en dessous, le disque n'a pas le temps d'être lu. */
  var MS_MIN = 5000;

  /* La journée est éteinte par défaut, et tout ce qu'elle ajoute au réglage
     est conditionné à cet interrupteur : la case « sans minuteur », le
     plafond plus haut, l'accès au composeur. Éteinte, ce panneau est au mot
     près celui d'avant. */
  function sequenceActive() {
    return Memoire.lire('sequence', '0') === '1';
  }

  /* Combien d'activités la bibliothèque accepte. Deux plafonds, deux
     raisons — voir memoire.js. */
  function plafond() {
    return sequenceActive() ? Memoire.MAX_ACTIVITES : Memoire.MAX_DUREES;
  }

  function avecDuree(d) { return d.ms !== null; }

  /* Le même enregistrement joue deux rôles dès que la journée existe. Sur
     l'accueil, c'est une durée, et le pictogramme montre ce qu'on attend :
     « dans dix minutes, le repas ». Dans la journée, c'est une étape, et le
     pictogramme montre l'activité elle-même : « maintenant, le repas ».

     « Ce qui vient après » dit juste le premier et le contraire du second —
     « le repas » n'est pas ce qui vient après le repas. Journée allumée, on
     nomme donc la chose elle-même, ce qui reste vrai des deux côtés. */
  function nomDuChamp() {
    return sequenceActive() ? 'L\u2019activité' : 'Ce qui vient après';
  }

  function nomDuPicto(mot) {
    return (sequenceActive()
      ? 'Choisir le pictogramme de l\u2019activité'
      : 'Choisir le pictogramme de ce qui vient après')
      + (mot ? ' — ' + mot : '');
  }

  /* ---- Rendu d'une ligne ---- */

  function optionsSignal(actuel) {
    var opts = [
      { v: 'silence', t: 'silence (disque vide)' },
      { v: 'son', t: 'son doux' }
    ];
    /* La vibration n'existe pas sur iPhone : on masque l'option là où l'API
       est absente, plutôt que de proposer un réglage sans effet. */
    if (Signal.vibrationPossible()) opts.push({ v: 'vibration', t: 'vibration' });
    /* Cas rare : une valeur enregistrée du temps où l'API existait encore.
       On la montre telle quelle plutôt que d'afficher autre chose que ce qui
       est réellement réglé. */
    if (!opts.some(function (o) { return o.v === actuel; })) {
      opts.push({ v: actuel, t: actuel + ' (indisponible ici)' });
    }
    return opts;
  }

  function faireLigne(d, i) {
    var ligne = document.createElement('div');
    ligne.className = 'ligne';

    // --- le pictogramme ---
    var btnPicto = document.createElement('button');
    btnPicto.type = 'button';
    btnPicto.className = 'ligne-picto';
    btnPicto.setAttribute('aria-label', nomDuPicto(d.mot));
    dessinerPicto(btnPicto, d);
    btnPicto.addEventListener('click', function () {
      ouvrirChoixPicto(function (dataUri, pictoId, motTrouve) {
        d.picto = dataUri;
        d.pictoId = pictoId;
        if (!d.mot && motTrouve) {
          d.mot = motTrouve;
          var champ = ligne.querySelector('.champ-mot input');
          if (champ) champ.value = d.mot;
        }
        dessinerPicto(btnPicto, d);
        enregistrer();
      });
    });
    ligne.appendChild(btnPicto);

    // --- les champs ---
    var champs = document.createElement('div');
    champs.className = 'ligne-champs';

    champs.appendChild(champTexte(nomDuChamp(), d.mot, 'champ-mot', function (v) {
      d.mot = v;
      btnPicto.setAttribute('aria-label', nomDuPicto(v));
      enregistrer();
    }));

    /* Une activité peut n'avoir aucune durée — « on mange, puis on sort »
       n'est pas un minuteur. On garde alors la dernière durée saisie de côté,
       pour la rendre telle quelle si la case est décochée : décocher par
       erreur ne doit pas coûter un réglage. */
    var dernierMs = d.ms === null ? 10 * 60000 : d.ms;
    var minutes = Math.floor(dernierMs / 60000);
    var secondes = Math.round((dernierMs % 60000) / 1000);

    var champMin = champNombre('Minutes', minutes, 0, 360);
    var champSec = champNombre('Secondes', secondes, 0, 59);
    champs.appendChild(champMin.bloc);
    champs.appendChild(champSec.bloc);

    /* On n'écoute que « change » (sortie du champ ou flèches), pas chaque
       frappe : sinon un champ vidé pour être retapé vaudrait zéro pendant
       une seconde, et le plancher le remplirait sous les doigts. */
    function majDuree() {
      if (d.ms === null) return;
      var m = Math.max(0, Math.min(360, parseInt(champMin.input.value, 10) || 0));
      var s = Math.max(0, Math.min(59, parseInt(champSec.input.value, 10) || 0));
      var ms = Math.min(360 * 60000, Math.max(MS_MIN, m * 60000 + s * 1000));
      d.ms = ms;
      dernierMs = ms;
      champMin.input.value = Math.floor(ms / 60000);
      champSec.input.value = Math.round((ms % 60000) / 1000);
      enregistrer();
    }
    champMin.input.addEventListener('change', majDuree);
    champSec.input.addEventListener('change', majDuree);

    var blocSignal = champChoix('Signal de fin', optionsSignal(d.signal), d.signal, function (v) {
      d.signal = v;
      enregistrer();
      /* Faire entendre le signal choisi au moment où on le choisit : c'est le
         seul moyen de savoir ce qu'il vaut avant de s'en servir, et le clic
         est bien le geste que le navigateur attend pour autoriser le son. */
      Signal.preparer(v === 'son');
      Signal.jouer(v);
    });
    champs.appendChild(blocSignal);

    /* Sans durée, il n'y a pas de fin à signaler : les trois champs sont
       désactivés plutôt que retirés, pour que rien ne se déplace sous les
       doigts au moment où on coche. */
    function majEtatDuree() {
      var sans = d.ms === null;
      var select = blocSignal.querySelector('select');
      champMin.input.disabled = sans;
      champSec.input.disabled = sans;
      if (select) select.disabled = sans;
      champMin.bloc.dataset.eteint = sans ? 'oui' : '';
      champSec.bloc.dataset.eteint = sans ? 'oui' : '';
      blocSignal.dataset.eteint = sans ? 'oui' : '';
    }

    /* La case n'existe que si la journée est allumée : sinon on réglerait
       une activité qui ne s'afficherait nulle part. */
    if (sequenceActive()) {
      var sansMin = document.createElement('label');
      sansMin.className = 'champ champ-sans';
      var coche = document.createElement('input');
      coche.type = 'checkbox';
      coche.checked = d.ms === null;
      var dit = document.createElement('span');
      dit.textContent = 'Sans minuteur';
      sansMin.appendChild(coche);
      sansMin.appendChild(dit);
      coche.addEventListener('change', function () {
        d.ms = coche.checked ? null : dernierMs;
        majEtatDuree();
        enregistrer();
        /* On ne redessine pas toute la liste : elle emporterait la case
           qu'on vient de cocher, et le focus avec elle. Seule la note, qui
           compte les durées, a besoin d'être rafraîchie. */
        majNote('');
      });
      champs.appendChild(sansMin);
    }

    majEtatDuree();

    ligne.appendChild(champs);

    // --- déplacer, retirer ---
    var actions = document.createElement('div');
    actions.className = 'ligne-actions';

    actions.appendChild(bouton('Monter', i === 0, function () { deplacer(i, -1); }, 'monter'));
    actions.appendChild(bouton('Descendre', i === liste.length - 1, function () { deplacer(i, 1); }, 'descendre'));

    var retirer = bouton('Retirer', false, function () {
      liste.splice(i, 1);
      enregistrer();
      rendre();
    }, 'effacer');
    retirer.classList.add('btn-retirer');
    actions.appendChild(retirer);

    ligne.appendChild(actions);
    return ligne;
  }

  function dessinerPicto(btn, d) {
    btn.textContent = '';
    if (d.picto) {
      var img = document.createElement('img');
      img.src = d.picto;
      img.alt = '';
      btn.appendChild(img);
    } else {
      /* Une image au-dessus du mot, même ici : la tuile vide doit se
         reconnaître sans être lue. */
      btn.appendChild(icone('image'));
      btn.appendChild(document.createTextNode('Choisir un pictogramme'));
    }
  }

  /* Une image dans chaque bouton, y compris ceux fabriqués ici : on reprend
     par <use> les symboles définis en tête de la page, donc rien n'est
     dessiné deux fois et rien n'est téléchargé. */
  function icone(nom) {
    var SVG = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('class', 'ico');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    var u = document.createElementNS(SVG, 'use');
    u.setAttribute('href', '#i-' + nom);
    svg.appendChild(u);
    return svg;
  }

  /* ---- Petits assembleurs de champs ---- */

  function champTexte(titre, valeur, classe, onChange) {
    var l = document.createElement('label');
    l.className = 'champ ' + classe;
    var s = document.createElement('span');
    s.textContent = titre;
    var i = document.createElement('input');
    i.type = 'text';
    i.autocomplete = 'off';
    i.value = valeur || '';
    i.maxLength = 40;
    i.placeholder = 'Par exemple : récréation';
    i.addEventListener('input', function () { onChange(i.value); });
    l.appendChild(s);
    l.appendChild(i);
    return l;
  }

  function champNombre(titre, valeur, min, max) {
    var l = document.createElement('label');
    l.className = 'champ champ-nombre';
    var s = document.createElement('span');
    s.textContent = titre;
    var i = document.createElement('input');
    i.type = 'number';
    i.inputMode = 'numeric';
    i.min = String(min);
    i.max = String(max);
    i.step = '1';
    i.value = String(valeur);
    l.appendChild(s);
    l.appendChild(i);
    return { bloc: l, input: i };
  }

  function champChoix(titre, options, valeur, onChange) {
    var l = document.createElement('label');
    l.className = 'champ';
    var s = document.createElement('span');
    s.textContent = titre;
    var sel = document.createElement('select');
    options.forEach(function (o) {
      var op = document.createElement('option');
      op.value = o.v;
      op.textContent = o.t;
      if (o.v === valeur) op.selected = true;
      sel.appendChild(op);
    });
    sel.addEventListener('change', function () { onChange(sel.value); });
    l.appendChild(s);
    l.appendChild(sel);
    return l;
  }

  function bouton(texte, desactive, onClick, nomIcone) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn';
    if (nomIcone) b.appendChild(icone(nomIcone));
    b.appendChild(document.createTextNode(texte));
    if (desactive) b.disabled = true;
    b.addEventListener('click', onClick);
    return b;
  }

  /* ---- La liste ---- */

  function deplacer(i, pas) {
    var j = i + pas;
    if (j < 0 || j >= liste.length) return;
    var tmp = liste[i];
    liste[i] = liste[j];
    liste[j] = tmp;
    enregistrer();
    rendre();
  }

  function rendre() {
    var hote = $('reglage-lignes');
    hote.textContent = '';
    liste.forEach(function (d, i) { hote.appendChild(faireLigne(d, i)); });
    $('btn-ajouter').disabled = liste.length >= plafond();
    majAide();
    majNote('');
  }

  /* Le panneau dit ce qu'il contient, et cela change avec l'interrupteur :
     « une durée » et « une activité » cessent d'être la même chose dès que
     la journée existe — une étape peut n'avoir aucune horloge. Le titre, le
     chapô et les deux intitulés de lecture d'écran bougent ensemble, sinon
     le panneau s'annonce « Les durées » au-dessus d'un texte qui parle
     d'activités. */
  function majAide() {
    var journee = sequenceActive();

    /* Composer la journée n'a de sens que si la journée existe. */
    $('btn-composer').hidden = !journee;

    $('reglage-titre').textContent = journee ? 'Les activités' : 'Les durées';
    $('reglage').setAttribute('aria-label', journee ? 'Régler les activités' : 'Régler les durées');
    $('btn-reglage').setAttribute('aria-label', journee ? 'Régler les activités' : 'Régler les durées');

    $('reglage-aide').textContent = journee
      ? 'Les activités, réglées une fois pour toutes. Pour chacune : le pictogramme, '
        + 'un mot, la durée — ou aucune —, et le signal de fin. Celles qui ont une durée '
        + 'deviennent les boutons de l\u2019accueil ; toutes peuvent servir d\u2019étape dans la journée.'
      : 'Commencez par une durée. Vous pouvez en afficher jusqu’à six. Ajoutez un mot et, si vous le souhaitez, une image de la suite.';
  }

  function majNote(message) {
    var n = $('reglage-note');
    var texte = message;
    var combien = liste.filter(avecDuree).length;

    /* En tête, parce que c'est le seul message qui explique un écart visible :
       le panneau montre neuf lignes, l'accueil six boutons. Cela arrive à qui
       éteint la journée après avoir garni sa bibliothèque. Rien n'est perdu,
       mais il faut le dire — un bouton qui manque sans explication est pire
       qu'un bouton en trop. */
    if (!texte && combien > Memoire.MAX_DUREES) {
      texte = 'L\u2019accueil ne montre que les six premières durées. Les autres restent '
        + 'enregistrées, et peuvent servir d\u2019étape dans la journée.';
    }
    /* Le plafond, ensuite : le bouton « Ajouter » est déjà grisé, donc le
       message ne fait qu'en donner la raison. */
    if (!texte && liste.length >= plafond()) {
      texte = sequenceActive()
        ? 'Douze activités au maximum : chaque pictogramme est une image gardée sur l\u2019appareil, '
          + 'et la mémoire du navigateur n\u2019est pas sans fond.'
        : 'Six durées au maximum : au-delà, les boutons de l\u2019accueil deviennent trop petits pour un geste imprécis.';
    }
    if (!texte && !liste.length) {
      texte = sequenceActive() ? 'Ajoutez une première activité.' : 'Ajoutez une première durée.';
    }
    n.textContent = texte || '';
    n.hidden = !texte;
  }

  function enregistrer() {
    Memoire.enregistrerDurees(liste);
    surChangement(liste);
  }

  /* ---- Choix d'un pictogramme ---- */

  var retourChoix = null;

  function ouvrirChoixPicto(callback) {
    retourChoix = callback;
    $('resultats').textContent = '';
    $('etat-recherche').textContent = '';
    $('choix-picto').showModal();
    $('mot-recherche').focus();
  }

  async function chercher(mot) {
    var etat = $('etat-recherche');
    var hote = $('resultats');
    hote.textContent = '';
    if (!mot.trim()) { etat.textContent = ''; return; }
    etat.textContent = 'Recherche…';
    var res;
    try {
      res = await Arasaac.search(mot);
    } catch (e) {
      etat.textContent = e.message;
      return;
    }
    if (!res.length) {
      etat.textContent = 'Aucun pictogramme pour « ' + mot +' ». Essayez un autre mot.';
      return;
    }
    res.forEach(function (p) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', p.keyword || ('pictogramme ' + p.id));
      var img = document.createElement('img');
      img.alt = '';
      /* La recherche renvoie parfois un pictogramme dont l'image n'est pas
         servie — Pictool rencontre le même cas. Plutôt que de laisser une
         case blanche dans la grille, on retire le candidat dès qu'on sait
         qu'il ne s'affichera pas.
         Les vignettes sont chargées tout de suite et non en différé : en
         différé, une case blanche ne disparaîtrait qu'au moment où on la
         fait défiler, et la grille bougerait sous les doigts. C'est aussi la
         raison pour laquelle on en demande deux douzaines et pas soixante. */
      img.addEventListener('error', function () { b.remove(); direCombien(); });
      img.src = Arasaac.thumbUrl(p.id);
      b.appendChild(img);
      b.addEventListener('click', function () { prendre(p, b); });
      hote.appendChild(b);
    });
    direCombien();
  }

  function direCombien() {
    var n = $('resultats').children.length;
    $('etat-recherche').textContent = n
      ? n + (n > 1 ? ' pictogrammes' : ' pictogramme') + ' — appuyez sur celui qui convient.'
      : 'Aucun pictogramme utilisable pour ce mot. Essayez un autre mot.';
  }

  async function prendre(p, bouton) {
    var etat = $('etat-recherche');
    bouton.disabled = true;
    etat.textContent = 'Enregistrement du pictogramme…';
    try {
      var dataUri = await Arasaac.versDataUri(p.id);
      if (retourChoix) retourChoix(dataUri, p.id, p.keyword || '');
      $('choix-picto').close();
    } catch (e) {
      etat.textContent = 'Ce pictogramme n\u2019a pas pu être enregistré. Essayez-en un autre.';
      bouton.disabled = false;
    }
  }

  /* ---- Ouverture ---- */

  function ouvrir() {
    liste = Memoire.durees();
    if (!liste.length) ajouter();
    rendre();
    $('opt-sequence').checked = sequenceActive();
    $('opt-chiffres').checked = Memoire.lire('chiffres', '0') === '1';
    $('reglage').showModal();
  }

  /* Referme la question de l'effacement, qu'on y ait répondu ou non. Appelée
     aussi à la fermeture du panneau : rouvrir le réglage ne doit pas tomber
     sur un « Oui, tout effacer » resté ouvert de la fois d'avant. */
  function rangerEffacement() {
    $('effacer-confirme').hidden = true;
    $('btn-effacer').hidden = false;
  }

  function ajouter() {
    if (liste.length >= plafond()) return;
    liste.push({
      id: Memoire.identifiant(),
      mot: '',
      picto: '',
      pictoId: 0,
      ms: 10 * 60000,       // dix minutes : une durée de départ plausible, à ajuster
      signal: 'silence'
    });
  }

  function brancher() {
    var alertes = document.querySelectorAll('.attente');
    alertes.forEach(function (el) {
      el.querySelector('button').addEventListener('click', Memoire.reessayer);
    });
    Memoire.surAttente(function (enAttente) {
      alertes.forEach(function (el) { el.hidden = !enAttente; });
    });
    $('btn-ajouter').addEventListener('click', function () {
      ajouter();
      enregistrer();
      rendre();
    });
    $('btn-fermer-reglage').addEventListener('click', function () { $('reglage').close(); });
    /* L'interrupteur de la journée. Il n'enlève aucune donnée : il ouvre ou
       ferme un écran, rien de plus. Éteint, la journée composée reste
       enregistrée et on la retrouve telle quelle en rallumant — on ne jette
       pas le travail de quelqu'un parce qu'il a décoché une case. */
    $('opt-sequence').addEventListener('change', function () {
      Memoire.ecrire('sequence', $('opt-sequence').checked ? '1' : '0');
      rendre();   // la case « sans minuteur » apparaît ou disparaît avec lui
      surChangement(Memoire.durees());
    });

    /* Le décompte en chiffres est un réglage global, et non un réglage par
       durée : savoir lire des chiffres est une propriété de la personne, pas
       de l'activité qu'elle attend. */
    $('opt-chiffres').addEventListener('change', function () {
      Memoire.ecrire('chiffres', $('opt-chiffres').checked ? '1' : '0');
      surChangement(Memoire.durees());
    });
    $('btn-fermer-picto').addEventListener('click', function () { $('choix-picto').close(); });

    $('form-recherche').addEventListener('submit', function (e) {
      e.preventDefault();
      chercher($('mot-recherche').value);
    });

    /* ---- Tout effacer, en deux temps ----
       Le premier appui ne fait qu'ouvrir la question ; c'est le second qui
       agit. Et c'est « Annuler » qui reçoit le focus, pas « Oui » : sur un
       geste imprécis ou une tabulation réflexe, le choix sûr doit être celui
       qu'on atteint sans le vouloir. */
    $('btn-effacer').addEventListener('click', function () {
      $('btn-effacer').hidden = true;
      $('effacer-confirme').hidden = false;
      $('btn-effacer-non').focus();
    });

    $('btn-effacer-non').addEventListener('click', rangerEffacement);

    $('btn-effacer-oui').addEventListener('click', function () {
      if (!Memoire.toutOublier()) {
        majNote('Effacement incomplet. Vérifiez le stockage du navigateur.');
        rangerEffacement();
        return;
      }
      liste = [];
      ajouter();
      rendre();
      $('opt-chiffres').checked = false;
      $('opt-sequence').checked = false;
      rangerEffacement();
      majNote('Tout a été retiré de cet appareil.');
      surChangement([]);
    });

    /* Fermer le réglage relit la mémoire : c'est elle qui fait foi, et cela
       garantit que l'accueil montre exactement ce qui est enregistré. */
    $('reglage').addEventListener('close', function () {
      rangerEffacement();
      surChangement(Memoire.durees());
    });
  }

  global.Reglage = {
    ouvrir: ouvrir,
    brancher: brancher,
    quand: function (fn) { surChangement = fn; },
    /* Prêtés à journee.js : composer la journée se sert des mêmes boutons
       Monter / Descendre / Retirer que le réglage des durées. Le geste doit
       être le même partout, et les fabriquer une seconde fois serait les
       laisser diverger un jour. */
    outils: { icone: icone, bouton: bouton }
  };
})(window);
