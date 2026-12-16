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
  var MAX_DUREES = 6;   // au-delà, les boutons deviennent trop petits

  function lire(cle, defaut) {
    try {
      var v = localStorage.getItem(PREFIXE + cle);
      return v === null ? defaut : v;
    } catch (e) { return defaut; }
  }

  function ecrire(cle, valeur) {
    try { localStorage.setItem(PREFIXE + cle, String(valeur)); return true; }
    catch (e) { return false; }
  }

  function oublier(cle) {
    try { localStorage.removeItem(PREFIXE + cle); } catch (e) {}
  }

  /* ---- Les durées préparées ----
     Une durée : { id, mot, picto, pictoId, ms, signal }
       picto   : l'image elle-même, en data URI — voir arasaac.js
       pictoId : gardé seulement pour retrouver l'original si besoin
       signal  : 'silence' | 'son' | 'vibration' */

  function identifiant() {
    return 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  function nettoyer(d) {
    if (!d || typeof d !== 'object') return null;
    var ms = Math.round(Number(d.ms));
    if (!isFinite(ms) || ms < 1000) return null;       // moins d'une seconde n'a pas de sens
    if (ms > 6 * 3600 * 1000) ms = 6 * 3600 * 1000;    // garde-fou : six heures
    var signal = (d.signal === 'son' || d.signal === 'vibration') ? d.signal : 'silence';
    return {
      id: typeof d.id === 'string' && d.id ? d.id : identifiant(),
      mot: typeof d.mot === 'string' ? d.mot.slice(0, 40) : '',
      picto: typeof d.picto === 'string' && d.picto.indexOf('data:image/') === 0 ? d.picto : '',
      pictoId: Number(d.pictoId) || 0,
      ms: ms,
      signal: signal
    };
  }

  function durees() {
    var brut = lire('durees', '');
    if (!brut) return [];
    var liste;
    try { liste = JSON.parse(brut); } catch (e) { return []; }
    if (!Array.isArray(liste)) return [];
    return liste.map(nettoyer).filter(Boolean).slice(0, MAX_DUREES);
  }

  /* Renvoie false si l'enregistrement a échoué — le plus souvent parce que
     les images de pictogrammes ont rempli le quota. L'appelant le dit alors
     clairement plutôt que de laisser croire que c'est enregistré. */
  function enregistrerDurees(liste) {
    var propre = (liste || []).map(nettoyer).filter(Boolean).slice(0, MAX_DUREES);
    return ecrire('durees', JSON.stringify(propre));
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
    return { id: o.id, debut: debut, fin: fin };
  }

  function noterEnCours(id, debut, fin) {
    ecrire('encours', JSON.stringify({ id: id, debut: debut, fin: fin }));
  }

  function effacerEnCours() { oublier('encours'); }

  /* ---- Tout retirer de cet appareil ----
     Puisque rien n'est ailleurs, l'effacement doit être complet et visible :
     on balaie toutes les clés « timeon. », et pas seulement celles qu'on
     pense avoir écrites. Une clé oubliée ici, c'est une donnée qui survit à
     un effacement annoncé comme total. */
  function toutOublier() {
    try {
      var aRetirer = [];
      for (var i = 0; i < localStorage.length; i++) {
        var cle = localStorage.key(i);
        if (cle && cle.indexOf(PREFIXE) === 0) aRetirer.push(cle);
      }
      aRetirer.forEach(function (c) { localStorage.removeItem(c); });
    } catch (e) {}
  }

  global.Memoire = {
    lire: lire,
    ecrire: ecrire,
    oublier: oublier,
    identifiant: identifiant,
    durees: durees,
    enregistrerDurees: enregistrerDurees,
    enCours: enCours,
    noterEnCours: noterEnCours,
    effacerEnCours: effacerEnCours,
    toutOublier: toutOublier,
    MIN_DUREES: MIN_DUREES,
    MAX_DUREES: MAX_DUREES
  };
})(window);
