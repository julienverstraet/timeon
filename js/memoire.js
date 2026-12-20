/* memoire.js — ce que l'application garde, et où.

   Tout est dans localStorage, sur l'appareil. Rien ne part ailleurs : pas de
   compte, pas de serveur, pas de synchronisation. Une clé par sujet, toutes
   préfixées « timeon. », comme Com'On préfixe les siennes « comon. ».

   localStorage peut être refusé (navigation privée stricte, cookies tiers
   bloqués, quota atteint). Chaque accès est donc protégé : l'application
   continue de fonctionner, elle oublie simplement d'une visite à l'autre.
   Mieux vaut un minuteur qui marche sans mémoire qu'une page blanche. */
(function (global) {
  'use strict';

  var PREFIXE = 'timeon.';
  var MIN_DUREES = 1;   // en deçà, l'accueil affiche l'invitation au réglage

  /* Trois plafonds, et ils ne disent pas la même chose.

     MAX_DUREES — combien de durées l'accueil peut montrer. Au-delà, les
     boutons deviennent trop petits pour un geste imprécis. C'est une limite
     d'affichage, et elle n'a pas bougé d'un pouce.

     MAX_ACTIVITES — combien la bibliothèque peut en garder. Depuis que la
     journée puise dans le même vocabulaire, celui-ci a besoin de plus de mots
     que l'accueil n'a de place : une matinée fait déjà six étapes. La séquence
     est une liste qui défile, pas une grille de cibles pour le pouce, donc la
     raison du premier plafond ne s'y applique pas. Un plafond reste pourtant
     nécessaire : chaque pictogramme est une image enregistrée sur l'appareil.

     MAX_ETAPES — la longueur d'une journée. Au-delà, la rangée ne se lit plus
     d'un coup d'œil, et c'est tout ce qu'on lui demande. */
  var MAX_DUREES = 6;
  var MAX_ACTIVITES = 12;
  var MAX_ETAPES = 12;

  // Conserver la dernière valeur refusée, y compris au retour d'un panneau.
  var attente = new Map(), signaler = function () {};
  function maj() { signaler(attente.size > 0); }
  function reessayer() {
    Array.from(attente).forEach(function (item) { ecrire(item[0], item[1]); });
  }
  function lire(cle, defaut) {
    if (attente.has(cle)) return attente.get(cle);
    try {
      var v = localStorage.getItem(PREFIXE + cle);
      return v === null ? defaut : v;
    } catch (e) { return defaut; }
  }

  function ecrire(cle, valeur) {
    var ok = true;
    try {
      localStorage.setItem(PREFIXE + cle, String(valeur));
      attente.delete(cle);
    } catch (e) {
      ok = false;
      if (cle !== 'theme' && cle !== 'encours') attente.set(cle, String(valeur));
    }
    maj();
    return ok;
  }

  function oublier(cle) {
    attente.delete(cle); maj();
    try { localStorage.removeItem(PREFIXE + cle); } catch (e) {}
  }

  /* ---- Les durées préparées ----
     Une activité : { id, mot, picto, pictoId, ms, signal }
       picto   : l'image elle-même, en data URI — voir arasaac.js
       pictoId : gardé seulement pour retrouver l'original si besoin
       ms      : la durée, ou null pour une activité sans minuteur
       signal  : 'silence' | 'son' | 'vibration' */

  function identifiant() {
    return 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  function nettoyer(d) {
    if (!d || typeof d !== 'object') return null;

    /* « Pas de minuteur » s'écrit ms === null, et rien d'autre.

       Une journée contient des étapes sans horloge — « on mange, puis on
       sort » n'est pas un minuteur. Restait à choisir comment l'écrire. Un
       ms à zéro aurait obligé à relâcher le garde-fou d'en dessous, et zéro
       est précisément ce que produit un enregistrement abîmé : Number(null),
       Number(''), Number(false) valent tous zéro, et tous passeraient. Un
       null testé avant toute conversion est au contraire un cas nommé, qui
       n'existe que si quelqu'un l'a écrit exprès. Le garde-fou « moins d'une
       seconde n'a pas de sens » reste donc entier pour tout le reste : on
       ajoute un cas, on n'ouvre pas une porte. */
    var ms;
    if (d.ms === null) {
      ms = null;
    } else {
      ms = Math.round(Number(d.ms));
      if (!isFinite(ms) || ms < 1000) return null;       // moins d'une seconde n'a pas de sens
      if (ms > 6 * 3600 * 1000) ms = 6 * 3600 * 1000;    // garde-fou : six heures
    }

    var signal = (d.signal === 'lesdeux' || d.signal === 'son' || d.signal === 'vibration') ? d.signal : 'silence';
    return {
      id: typeof d.id === 'string' && d.id ? d.id : identifiant(),
      mot: typeof d.mot === 'string' ? d.mot.slice(0, 40) : '',
      picto: typeof d.picto === 'string' && d.picto.indexOf('data:image/') === 0 ? d.picto : '',
      pictoId: Number(d.pictoId) || 0,
      ms: ms,
      signal: signal
    };
  }

  /* La bibliothèque entière, telle qu'elle est enregistrée — y compris les
     activités sans durée, que l'accueil ne montre pas. On ne coupe pas à
     MAX_DUREES ici : ce serait rendre moins que ce qui est gardé, et le
     premier enregistrement qui suivrait effacerait la différence pour de
     bon. On ne jette jamais en silence ce qu'on sait relire. */
  function durees() {
    var brut = lire('durees', '');
    if (!brut) return [];
    var liste;
    try { liste = JSON.parse(brut); } catch (e) { return []; }
    if (!Array.isArray(liste)) return [];
    return liste.map(nettoyer).filter(Boolean).slice(0, MAX_ACTIVITES);
  }

  /* Celles qui ont une durée, dans l'ordre, et pas plus que l'accueil ne peut
     en montrer. C'est ce que l'écran d'accueil affiche. */
  function minuteurs() {
    return durees().filter(function (d) { return d.ms !== null; }).slice(0, MAX_DUREES);
  }

  /* Renvoie false si l'enregistrement a échoué — le plus souvent parce que
     les images de pictogrammes ont rempli le quota. L'appelant le dit alors
     clairement plutôt que de laisser croire que c'est enregistré. */
  function enregistrerDurees(liste) {
    var propre = (liste || []).map(nettoyer).filter(Boolean).slice(0, MAX_ACTIVITES);
    return ecrire('durees', JSON.stringify(propre));
  }

  /* ---- La journée ----
     Une liste ordonnée de renvois vers la bibliothèque, chacun portant son
     état : { ref, fait, secours: { mot, picto } }.

     Clé séparée des durées, et c'est le cœur du modèle. Si la journée était
     la bibliothèque, cocher « le repas » le retirerait de la palette. Or la
     palette se consulte en boucle, plusieurs fois par jour ; la journée se
     parcourt une fois, dans l'ordre. Mêmes éléments, relation différente.

     « secours » est une copie du mot et du pictogramme au moment où l'étape
     est posée. Elle sert le jour où l'activité est retirée de la bibliothèque :
     la journée montre alors l'étape telle qu'elle était, au lieu de se vider
     sans explication. */

  function deuxChiffres(n) { return n < 10 ? '0' + n : String(n); }

  /* La date du jour selon l'appareil, et non en temps universel : « un autre
     jour » veut dire le jour de la personne. Avec toISOString(), une journée
     composée à 1 h du matin à Paris serait déjà datée de la veille. */
  function aujourdhui() {
    var d = new Date();
    return d.getFullYear() + '-' + deuxChiffres(d.getMonth() + 1) + '-' + deuxChiffres(d.getDate());
  }

  function nettoyerEtape(e, remiseAZero) {
    if (!e || typeof e !== 'object') return null;
    if (typeof e.ref !== 'string' || !e.ref) return null;   // un renvoi sans cible n'est pas une étape
    var s = (e.secours && typeof e.secours === 'object') ? e.secours : {};
    return {
      ref: e.ref,
      fait: remiseAZero ? false : e.fait === true,
      secours: {
        mot: typeof s.mot === 'string' ? s.mot.slice(0, 40) : '',
        picto: typeof s.picto === 'string' && s.picto.indexOf('data:image/') === 0 ? s.picto : ''
      }
    };
  }

  /* La séquence persiste, la progression se remet à zéro. Une routine est le
     plus souvent la même chaque jour : ce qui est quotidien, c'est
     l'avancement, pas l'ordre. À l'ouverture un autre jour on garde donc la
     séquence et on efface les coches. La séquence elle-même n'est jamais
     effacée sans qu'on le demande. */
  function journee() {
    var brut = lire('journee', '');
    if (!brut) return [];
    var o;
    try { o = JSON.parse(brut); } catch (e) { return []; }
    if (!o || !Array.isArray(o.etapes)) return [];
    var neuf = o.date !== aujourdhui();
    return o.etapes
      .map(function (e) { return nettoyerEtape(e, neuf); })
      .filter(Boolean)
      .slice(0, MAX_ETAPES);
  }

  /* Enregistrer rafraîchit la date : toucher à la journée, c'est la journée
     d'aujourd'hui. Renvoie false si le quota refuse, comme pour les durées. */
  function enregistrerJournee(etapes) {
    var propre = (etapes || [])
      .map(function (e) { return nettoyerEtape(e, false); })
      .filter(Boolean)
      .slice(0, MAX_ETAPES);
    return ecrire('journee', JSON.stringify({ date: aujourdhui(), etapes: propre }));
  }

  /* ---- Le minuteur en cours ----
     On enregistre l'horodatage de fin absolu, pas le temps restant : au
     rechargement, un temps restant serait faux de tout le temps passé hors
     de la page, alors qu'un horodatage reste juste. */

  function enCours() {
    var brut = lire('encours', '');
    if (!brut) return null;
    var o;
    try { o = JSON.parse(brut); } catch (e) { return null; }
    if (!o || typeof o.id !== 'string') return null;
    var fin = Number(o.fin);
    var debut = Number(o.debut);
    if (!isFinite(fin) || !isFinite(debut) || fin <= debut) return null;
    return { id: o.id, debut: debut, fin: fin, depuis: o.depuis === 'journee' ? 'journee' : '' };
  }

  function noterEnCours(id, debut, fin, depuis) {
    ecrire('encours', JSON.stringify({ id: id, debut: debut, fin: fin, depuis: depuis || '' }));
  }

  function effacerEnCours() { oublier('encours'); }

  /* ---- Tout retirer de cet appareil ----
     Puisque rien n'est ailleurs, l'effacement doit être complet et visible :
     on balaie toutes les clés « timeon. », et pas seulement celles qu'on
     pense avoir écrites. Une clé oubliée ici, c'est une donnée qui survit à
     un effacement annoncé comme total. C'est aussi ce qui fait que la
     journée et l'interrupteur de séquence sont couverts sans rien ajouter. */
  function toutOublier() {
    try {
      var aRetirer = [];
      for (var i = 0; i < localStorage.length; i++) {
        var cle = localStorage.key(i);
        if (cle && cle.indexOf(PREFIXE) === 0) aRetirer.push(cle);
      }
      aRetirer.forEach(function (c) { localStorage.removeItem(c); });
      attente.clear(); maj();
      return true;
    } catch (e) { return false; }
  }

  global.Memoire = {
    surAttente: function (f) { signaler = f; maj(); },
    reessayer: reessayer,
    lire: lire,
    ecrire: ecrire,
    oublier: oublier,
    identifiant: identifiant,
    durees: durees,
    minuteurs: minuteurs,
    enregistrerDurees: enregistrerDurees,
    journee: journee,
    enregistrerJournee: enregistrerJournee,
    enCours: enCours,
    noterEnCours: noterEnCours,
    effacerEnCours: effacerEnCours,
    toutOublier: toutOublier,
    MIN_DUREES: MIN_DUREES,
    MAX_DUREES: MAX_DUREES,
    MAX_ACTIVITES: MAX_ACTIVITES,
    MAX_ETAPES: MAX_ETAPES
  };
})(window);
