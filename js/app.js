/* app.js — les écrans, et ce qui les relie.

   Deux écrans seulement : les durées préparées, et le minuteur. La fin n'est
   pas un troisième écran mais un état du second — ainsi le cadran ne change
   ni de place ni de taille au moment où le temps s'épuise, et le repère tient
   jusqu'au bout. */
(function (global) {
  'use strict';

  function $(id) { return document.getElementById(id); }

  var durees = [];
  var avecChiffres = false;   // décompte numérique : option, décochée par défaut

  /* ============ Thème clair / sombre ============
     Par défaut on suit le réglage de l'appareil. Dès que la personne appuie
     sur le bouton, son choix l'emporte et il est mémorisé. Même mécanique que
     dans Pictool et Com'On. */

  function themeActuel() {
    var t = document.documentElement.dataset.theme;
    if (t === 'clair' || t === 'sombre') return t;
    return (global.matchMedia && global.matchMedia('(prefers-color-scheme: light)').matches)
      ? 'clair' : 'sombre';
  }

  function majBoutonTheme() {
    var clair = themeActuel() === 'clair';
    // on montre l'icône du thème vers lequel on irait
    $('icone-soleil').hidden = clair;
    $('icone-lune').hidden = !clair;
    $('btn-theme').setAttribute('aria-label',
      clair ? 'Passer en thème sombre' : 'Passer en thème clair');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = clair ? '#EEF2F6' : '#1D2733';
  }

  function appliquerTheme(t) {
    if (t === 'clair' || t === 'sombre') {
      document.documentElement.dataset.theme = t;
      Memoire.ecrire('theme', t);
    } else {
      delete document.documentElement.dataset.theme;
      Memoire.oublier('theme');
    }
    majBoutonTheme();
  }

  /* ============ Écran d'accueil ============ */

  function dessinerAccueil() {
    var hote = $('durees');
    hote.textContent = '';

    durees.forEach(function (d) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'duree';

      if (d.picto) {
        var img = document.createElement('img');
        img.className = 'duree-picto';
        img.src = d.picto;
        img.alt = '';
        b.appendChild(img);
      } else {
        /* Une durée réglée sans pictogramme reste utilisable : mieux vaut un
           bouton qui marche qu'un bouton absent. */
        var vide = document.createElement('span');
        vide.className = 'duree-picto';
        vide.dataset.vide = 'oui';
        vide.textContent = 'sans pictogramme';
        b.appendChild(vide);
      }

      if (d.mot) {
        var mot = document.createElement('span');
        mot.className = 'duree-mot';
        mot.textContent = d.mot;
        b.appendChild(mot);
      }

      var temps = document.createElement('span');
      temps.className = 'duree-temps';
      temps.textContent = Minuteur.texte(d.ms);
      b.appendChild(temps);

      b.setAttribute('aria-label',
        (d.mot ? d.mot + ', ' : '') + 'dans ' + Minuteur.texte(d.ms));

      b.addEventListener('click', function () { lancer(d); });
      hote.appendChild(b);
    });

    var rien = durees.length < Memoire.MIN_DUREES;
    $('accueil-vide').hidden = !rien;
    hote.hidden = rien;
  }

  /* ============ Écran du minuteur ============ */

  function montrerEcran(nom) {
    document.body.dataset.ecran = nom;
    $('ecran-accueil').hidden = nom !== 'accueil';
    $('ecran-minuteur').hidden = nom !== 'minuteur';
  }

  function preparerCadran(d) {
    var img = $('cadran-image');
    var sans = $('cadran-sans-picto');
    if (d.picto) {
      img.src = d.picto;
      img.hidden = false;
      sans.hidden = true;
    } else {
      img.removeAttribute('src');
      img.hidden = true;
      sans.textContent = d.mot || 'après';
      sans.hidden = false;
    }
    $('cadran-mot').textContent = d.mot || '';
    $('cadran').setAttribute('aria-label',
      d.mot ? 'Minuteur : ' + d.mot : 'Minuteur');
  }

  function etatMarche(d) {
    var ecran = $('ecran-minuteur');
    ecran.dataset.etat = 'marche';
    $('cadran-fini').hidden = true;
    $('cadran-chiffres').hidden = !avecChiffres;
    $('cadran-chiffres').textContent = avecChiffres ? Minuteur.chiffres(d.ms) : '';
    $('btn-arret').hidden = false;
    $('btn-retour').hidden = true;
    preparerCadran(d);
    montrerEcran('minuteur');
  }

  function etatFini(d) {
    var ecran = $('ecran-minuteur');
    ecran.dataset.etat = 'fini';
    $('cadran').style.setProperty('--reste', 0);
    $('cadran-chiffres').hidden = true;   // « fini » prend sa place
    $('cadran-fini').hidden = false;
    $('btn-arret').hidden = true;
    $('btn-retour').hidden = false;
    /* Le bouton de retour prend la place exacte du bouton d'arrêt, mais le
       focus ne le suit pas tout seul : sans cela, la navigation au clavier
       repartirait du début du document. */
    if (document.activeElement === document.body) $('btn-retour').focus();
    annoncer('Fini' + (d.mot ? ' : ' + d.mot : '') + '.');
  }

  function lancer(d) {
    etatMarche(d);
    $('cadran').style.setProperty('--reste', 1);
    Minuteur.lancer(d);
    annoncer('Minuteur lancé' + (d.mot ? ' : ' + d.mot : '')
      + ', ' + Minuteur.texte(d.ms) + '.');
  }

  function retourAccueil() {
    Minuteur.arreter();
    Minuteur.rendreVerrou();
    $('ecran-minuteur').dataset.etat = 'marche';
    $('cadran-fini').hidden = true;
    montrerEcran('accueil');
  }

  /* Une seule annonce au départ, une seule à la fin : un lecteur d'écran qui
     récite le décompte seconde par seconde rend la page inutilisable. */
  function annoncer(texte) {
    $('annonce').textContent = texte;
  }

  /* ============ Démarrage ============ */

  function reprendreSiBesoin() {
    var ec = Memoire.enCours();
    if (!ec) return false;

    var d = durees.filter(function (x) { return x.id === ec.id; })[0];
    /* Un horodatage déjà passé veut dire que l'attente s'est terminée pendant
       que la page était fermée. On ne rejoue pas une fin d'il y a une heure :
       on repart de l'accueil. */
    if (!d || ec.fin <= Date.now()) { Memoire.effacerEnCours(); return false; }

    etatMarche(d);
    Minuteur.reprendre(d, ec.debut, ec.fin);
    return true;
  }

  function demarrer() {
    var theme = Memoire.lire('theme', '');
    if (theme === 'clair' || theme === 'sombre') document.documentElement.dataset.theme = theme;
    majBoutonTheme();

    durees = Memoire.durees();
    dessinerAccueil();

    avecChiffres = Memoire.lire('chiffres', '0') === '1';

    Minuteur.quand(
      function (reste, msRestant) {
        $('cadran').style.setProperty('--reste', reste);
        if (avecChiffres) $('cadran-chiffres').textContent = Minuteur.chiffres(msRestant);
      },
      function (d) { etatFini(d); }
    );

    Reglage.brancher();
    /* Le seul chemin par lequel l'accueil se remet à jour : on relit tout
       depuis la mémoire, thème compris. « Tout effacer » retire aussi le
       thème, et sans cette relecture l'écran garderait un réglage qui
       n'existe plus. */
    Reglage.quand(function () {
      durees = Memoire.durees();
      avecChiffres = Memoire.lire('chiffres', '0') === '1';
      var t = Memoire.lire('theme', '');
      if (t === 'clair' || t === 'sombre') document.documentElement.dataset.theme = t;
      else delete document.documentElement.dataset.theme;
      majBoutonTheme();
      dessinerAccueil();
    });

    $('btn-theme').addEventListener('click', function () {
      appliquerTheme(themeActuel() === 'clair' ? 'sombre' : 'clair');
    });
    $('btn-reglage').addEventListener('click', function () { Reglage.ouvrir(); });
    $('btn-regler-vide').addEventListener('click', function () { Reglage.ouvrir(); });
    $('btn-arret').addEventListener('click', retourAccueil);
    $('btn-retour').addEventListener('click', retourAccueil);

    if (!reprendreSiBesoin()) montrerEcran('accueil');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', demarrer);
  } else {
    demarrer();
  }
})(window);
