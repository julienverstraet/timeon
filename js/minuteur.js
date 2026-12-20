/* minuteur.js — le temps qui passe.

   C'est ici que se joue l'essentiel des pièges d'une application de minuteur.
   Trois règles, chacune apprise à l'usage :

   1. Ne jamais compter les tics. setInterval dérive, et un onglet en
      arrière-plan est ralenti à un appel par minute, voire gelé. On
      enregistre un horodatage de fin absolu et on recalcule l'affichage par
      différence. Le battement ci-dessous ne sert qu'à redessiner : aucune
      valeur n'en dépend, donc son irrégularité est sans conséquence.

   2. Garder l'écran allumé. Un minuteur visuel dont l'écran s'éteint ne sert
      à rien.

   3. Se resynchroniser au retour de l'arrière-plan, où rien n'a tourné
      normalement.

   Pas de pause, volontairement : un minuteur qu'on met en pause apprend que
   le temps est négociable, ce qui défait ce à quoi il sert. Un arrêt suffit. */
(function (global) {
  'use strict';

  /* 200 ms : le disque d'une durée d'une minute avance de 1,2° par battement,
     ce qui est déjà imperceptible. Plus souvent ne se verrait pas et
     réveillerait l'appareil pour rien. */
  var BATTEMENT = 200;

  /* Au-delà, on considère que la fin a été constatée en retard (onglet en
     arrière-plan, appareil endormi) : on montre l'écran de fin, mais sans
     jouer un signal qui arriverait après coup et ne voudrait plus rien dire. */
  var RETARD_TOLERE = 2000;

  /* La fin est un état stable, l'écran doit donc rester allumé pour qu'on la
     voie. Mais pas indéfiniment si personne ne revient. */
  var VEILLE_APRES_FIN = 5 * 60 * 1000;

  var etat = null;        // { duree, debut, fin }
  var horloge = null;
  var relache = null;     // minuterie de relâchement du verrou d'écran
  var verrou = null;      // WakeLockSentinel

  /* Branchés par app.js. */
  var api = {
    surAvancement: function () {},
    surFin: function () {}
  };

  function actif() { return !!etat; }
  function dureeActuelle() { return etat ? etat.duree : null; }

  /* ---- Verrou d'écran ----
     Demandé sur le geste qui lance le minuteur : hors d'un geste, ou page
     cachée, le navigateur refuse. Le verrou est relâché automatiquement quand
     la page passe en arrière-plan, il faut donc le redemander au retour.
     Là où l'API manque, on dégrade en silence : ni blocage, ni avertissement,
     parce que la personne ne peut rien y faire. */
  async function prendreVerrou() {
    if (!('wakeLock' in navigator) || verrou) return;
    try {
      verrou = await navigator.wakeLock.request('screen');
      verrou.addEventListener('release', function () { verrou = null; });
    } catch (e) { verrou = null; }
  }

  function rendreVerrou() {
    if (relache) { clearTimeout(relache); relache = null; }
    var v = verrou;
    verrou = null;
    if (v) { try { v.release(); } catch (e) {} }
  }

  /* ---- Battement ---- */

  function demarrerHorloge() {
    arreterHorloge();
    horloge = setInterval(dessiner, BATTEMENT);
    dessiner();
  }

  function arreterHorloge() {
    if (horloge) { clearInterval(horloge); horloge = null; }
  }

  /* Part restante du cercle, entre 1 (rien d'écoulé) et 0 (fini).
     Recalculée depuis les horodatages à chaque fois : c'est ce qui rend le
     minuteur juste même après un passage en arrière-plan. */
  function partRestante() {
    if (!etat) return 0;
    var total = etat.fin - etat.debut;
    var reste = etat.fin - Date.now();
    if (reste <= 0) return 0;
    if (reste >= total) return 1;
    return reste / total;
  }

  function dessiner() {
    if (!etat) return;
    var reste = partRestante();
    api.surAvancement(reste, Math.max(0, etat.fin - Date.now()));
    if (reste <= 0) terminer();
  }

  function terminer() {
    if (!etat) return;
    var duree = etat.duree;
    var retard = Date.now() - etat.fin;
    arreterHorloge();
    etat = null;
    Memoire.effacerEnCours();

    /* On garde l'écran allumé le temps que la fin soit vue, puis on relâche. */
    if (relache) clearTimeout(relache);
    relache = setTimeout(rendreVerrou, VEILLE_APRES_FIN);

    if (retard <= RETARD_TOLERE) Signal.jouer(duree.signal);
    api.surFin(duree);
  }

  /* ---- Départ, reprise, arrêt ---- */

  /* Appelé depuis le geste de la personne : c'est le seul moment où l'on peut
     obtenir le verrou d'écran et réveiller le son. */
  /* « depuis » dit d'où l'on vient — l'accueil ou la journée — et rien de
     plus. Il est noté avec les horodatages pour qu'un rechargement en plein
     minuteur ne fasse pas perdre le chemin du retour. */
  function lancer(duree, depuis) {
    var debut = Date.now();
    var fin = debut + duree.ms;
    etat = { duree: duree, debut: debut, fin: fin };
    Memoire.noterEnCours(duree.id, debut, fin, depuis);
    Signal.preparer(duree.signal === 'son' || duree.signal === 'lesdeux');
    /* Une fin précédente a pu programmer le relâchement du verrou d'écran
       dans cinq minutes. On l'annule : sans cela, enchaîner une étape sur la
       suivante laisserait une minuterie qui éteindrait l'écran en plein
       milieu de ce minuteur-ci. */
    if (relache) { clearTimeout(relache); relache = null; }
    prendreVerrou();
    demarrerHorloge();
  }

  /* Au chargement de la page, si un horodatage de fin est encore dans le
     futur : on reprend le minuteur là où il en est au lieu de le perdre.
     Un rechargement accidentel ne doit pas effacer l'attente en cours.

     Pas de verrou d'écran ici : il n'y a pas eu de geste, le navigateur le
     refuserait. Il sera pris au premier retour au premier plan. */
  function reprendre(duree, debut, fin) {
    etat = { duree: duree, debut: debut, fin: fin };
    Signal.preparer(duree.signal === 'son' || duree.signal === 'lesdeux');
    demarrerHorloge();
  }

  function arreter() {
    if (!etat) return;
    etat = null;
    arreterHorloge();
    Memoire.effacerEnCours();
    Signal.arreter();
    rendreVerrou();
  }

  /* ---- Retour au premier plan ----
     L'onglet caché n'a presque rien exécuté : on se resynchronise, on
     reprend le verrou d'écran, et on réveille le son. */
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState !== 'visible') return;
    Signal.reveiller();
    if (!etat) return;
    prendreVerrou();
    demarrerHorloge();
  });

  /* ---- La durée en toutes lettres ----
     Utilisée sur les boutons de l'accueil et dans le réglage. Jamais sur
     l'écran du minuteur : là, il n'y a aucun chiffre. */
  function deuxChiffres(n) { return n < 10 ? '0' + n : String(n); }

  function texte(ms) {
    var s = Math.round(ms / 1000);
    var h = Math.floor(s / 3600);
    var m = Math.floor((s % 3600) / 60);
    var r = s % 60;
    if (h) return m ? (h + ' h ' + deuxChiffres(m)) : (h + ' h');
    if (m && r) return m + ' min ' + r + ' s';
    if (m) return m + (m > 1 ? ' minutes' : ' minute');
    return r + (r > 1 ? ' secondes' : ' seconde');
  }

  /* Le décompte en chiffres, quand il est demandé (voir app.js).
     On arrondit vers le haut : tant qu'il reste une fraction de seconde, le
     compteur affiche cette seconde-là. Sinon il passerait à zéro alors que le
     disque n'est pas encore vide, et les deux se contrediraient. */
  function chiffres(ms) {
    var s = Math.ceil(ms / 1000);
    var h = Math.floor(s / 3600);
    var m = Math.floor((s % 3600) / 60);
    var r = s % 60;
    if (h) return h + ':' + deuxChiffres(m) + ':' + deuxChiffres(r);
    return m + ':' + deuxChiffres(r);
  }

  global.Minuteur = {
    lancer: lancer,
    reprendre: reprendre,
    arreter: arreter,
    actif: actif,
    dureeActuelle: dureeActuelle,
    rendreVerrou: rendreVerrou,
    texte: texte,
    chiffres: chiffres,
    quand: function (surAvancement, surFin) {
      api.surAvancement = surAvancement;
      api.surFin = surFin;
    }
  };
})(window);
