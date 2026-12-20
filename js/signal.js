/* signal.js — le signal de fin : silence, son doux, ou vibration.

   Pourquoi un choix, et pas une alarme : une alarme sonore est une agression
   sensorielle pour une partie des personnes à qui cette application
   s'adresse. Le silence est une option à part entière, pas un repli — le
   disque vide dit déjà que c'est fini. */
(function (global) {
  'use strict';

  var ctx = null;

  function vibrationPossible() {
    /* Deux conditions, et non une seule.

       D'abord l'API : navigator.vibrate existe sur Android, pas sur iPhone.
       Mais elle existe aussi sur un ordinateur de bureau, qui n'a pourtant
       aucun vibreur — le navigateur l'expose et accepte l'appel sans que
       rien ne se passe. S'en tenir à l'API laisserait donc sur PC un réglage
       sans effet, c'est-à-dire exactement ce qu'on cherchait à éviter.

       D'où la seconde : l'appareil doit être piloté au doigt. Un PC sans
       écran tactile n'a aucun point de contact. Un portable tactile en a,
       mais son pointeur principal reste la souris, donc « pointer: coarse »
       y est faux. Restent les téléphones et les tablettes — ceux qui vibrent.

       C'est une déduction, pas une certitude : le web ne sait pas dire s'il
       y a un vibreur. Elle donne la bonne réponse sur tous les appareils
       qu'on peut nommer, et dans le doute elle masque l'option plutôt que
       d'en proposer une qui ne ferait rien. */
    if (typeof navigator === 'undefined') return false;
    if (typeof navigator.vibrate !== 'function') return false;
    if (!(navigator.maxTouchPoints > 0)) return false;
    return !!(global.matchMedia && global.matchMedia('(pointer: coarse)').matches);
  }

  /* À appeler sur le geste qui lance le minuteur, jamais à la fin.

     Un son déclenché « à froid », sans geste de l'utilisateur, est bloqué par
     le navigateur : il faut donc créer et réveiller l'AudioContext au départ,
     c'est-à-dire au moment où la personne appuie sur une durée. */
  function preparer(avecSon) {
    if (!avecSon) return;
    try {
      var Ctor = global.AudioContext || global.webkitAudioContext;
      if (!Ctor) return;
      if (!ctx) ctx = new Ctor();
      if (ctx.state === 'suspended') ctx.resume();
    } catch (e) { return; /* pas de son sur cet appareil : on continue sans */ }
    armerGeste();
  }

  /* Un cas que le départ normal ne couvre pas : la page est rechargée alors
     que le minuteur tournait déjà, et il est repris sans qu'on ait appuyé sur
     quoi que ce soit. Le navigateur garde alors le son endormi, faute de
     geste. On le réveille au premier contact avec la page, quel qu'il soit —
     un simple appui sur le disque suffit.

     Si personne ne touche l'écran d'ici la fin, le son ne sortira pas. On ne
     peut pas faire mieux depuis une page web ; la fin reste visible, et c'est
     elle qui porte l'information. */
  var enAttenteDeGeste = false;

  function armerGeste() {
    if (enAttenteDeGeste || !ctx) return;
    enAttenteDeGeste = true;
    var reveil = function () {
      enAttenteDeGeste = false;
      document.removeEventListener('pointerdown', reveil, true);
      document.removeEventListener('keydown', reveil, true);
      try { ctx.resume(); } catch (e) {}
    };
    document.addEventListener('pointerdown', reveil, true);
    document.addEventListener('keydown', reveil, true);
  }

  /* Le contexte est suspendu quand la page passe en arrière-plan. On le
     réveille au retour, sinon le son de fin ne sortirait pas. */
  function reveiller() {
    try { if (ctx && ctx.state === 'suspended') ctx.resume(); } catch (e) {}
  }

  /* Une note sinusoïdale, montée et éteinte progressivement : un son qui
     démarre ou s'arrête net produit un claquement, et ce claquement est
     exactement ce qu'on cherche à éviter ici. */
  function note(frequence, depart, duree, volume) {
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = frequence;
    gain.gain.setValueAtTime(0.0001, depart);
    gain.gain.linearRampToValueAtTime(volume * Number(Memoire.lire("volume","65")) / 100, depart + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, depart + duree);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(depart);
    osc.stop(depart + duree + 0.05);
  }

  /* Deux notes douces, une quinte montante, plutôt qu'un fichier audio :
     rien à télécharger, rien à mettre en cache, et un volume qu'on maîtrise.
     Montant, parce que la fin de l'attente est une bonne nouvelle. */
  function sonDoux() {
    if (!ctx) return;
    reveiller();
    var t = ctx.currentTime + 0.02;
    note(440, t, 0.9, 0.16);          // la
    note(660, t + 0.34, 1.3, 0.14);   // mi, une quinte au-dessus
  }

  function jouer(type) {
    if (type === 'son' || type === 'lesdeux') {
      sonDoux();
    } if ((type === 'vibration' || type === 'lesdeux') && vibrationPossible()) {
      /* Deux impulsions brèves séparées d'une pause : reconnaissable sans
         être insistant. Refusé si la page n'a pas le focus — on n'en fait
         pas un cas d'erreur. */
      try { navigator.vibrate([180, 140, 180]); } catch (e) {}
    }
    /* 'silence' : rien. Le disque vide et le pictogramme suffisent. */
  }

  /* À l'arrêt manuel : on coupe une vibration éventuellement en cours. */
  function arreter() {
    if (vibrationPossible()) { try { navigator.vibrate(0); } catch (e) {} }
  }

  global.Signal = {
    preparer: preparer,
    reveiller: reveiller,
    jouer: jouer,
    arreter: arreter,
    vibrationPossible: vibrationPossible
  };
})(window);
