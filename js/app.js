/* app.js — les écrans, et ce qui les relie.

   Trois écrans : les durées préparées, la journée, et le minuteur. La fin
   n'est pas un quatrième écran mais un état du minuteur — ainsi le cadran ne
   change ni de place ni de taille au moment où le temps s'épuise, et le
   repère tient jusqu'au bout.

   La journée n'existe que si elle a été allumée dans le réglage. Éteinte,
   l'accueil est au millimètre celui d'avant : quelqu'un qui ne veut qu'un
   minuteur ne doit rien voir de neuf. */
(function (global) {
  'use strict';

  function $(id) { return document.getElementById(id); }

  var durees = [];            // celles que l'accueil montre, voir Memoire.minuteurs()
  var avecChiffres = false;   // décompte numérique : option, décochée par défaut

  /* D'où le minuteur en cours a été lancé, pour savoir où revenir ensuite :
     « accueil » ou « journee ». Relu depuis la mémoire après un rechargement,
     sinon le retour ramènerait toujours à l'accueil. */
  var origine = 'accueil';

  /* Ce que fait le bouton une fois le temps écoulé : revenir, ou enchaîner.
     Posé par etatFini, qui seul sait s'il reste une étape après celle-ci. */
  var actionFin = null;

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
    $('ecran-journee').hidden = nom !== 'journee';
    $('ecran-minuteur').hidden = nom !== 'minuteur';
  }

  /* La bande d'accès à la journée, en tête de l'accueil. Elle dit aussi où
     l'on en est : savoir que c'est le repas qui vient ne doit pas coûter un
     changement d'écran. Masquée entièrement si la journée est éteinte. */
  function majAccesJournee() {
    var allumee = Journee.active();
    $('acces-journee').hidden = !allumee;
    if (!allumee) return;

    var c = Journee.courante();
    var suite;
    if (!Memoire.journee().length) suite = 'à composer';
    else if (!c) suite = 'fini';
    else suite = 'maintenant : ' + (c.activite.mot || 'étape sans nom');

    $('btn-journee-suite').textContent = suite;
    $('btn-journee').setAttribute('aria-label', 'La journée — ' + suite);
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

    /* Le temps est allé jusqu'au bout : l'étape de la journée est faite.
       Marquée ici, et non au retour, pour qu'elle le reste même si personne
       ne revient sur l'écran. Un minuteur arrêté en cours de route, lui, ne
       marque rien : l'activité n'a pas eu lieu.
       Marquée avant de nommer le bouton, parce que c'est elle qui décide
       s'il reste une étape après celle-ci. */
    if (origine === 'journee') Journee.marquerFait(d.id);

    /* Le bouton dit ce qu'il fait, et il ne fait pas toujours la même chose.
       Depuis l'accueil, il ramène : « Retour ». Depuis la journée, s'il
       reste une étape, il n'y a rien à rebrousser — on continue : « Suivant ».
       Et quand la journée est finie, « Retour » de nouveau, vers l'écran qui
       affiche « fini ». */
    var suite = origine === 'journee' ? Journee.courante() : null;
    actionFin = suite ? suivante : revenir;
    $('btn-retour-mot').textContent = suite ? 'Suivant' : 'Retour';
    $('btn-retour-icone').setAttribute('href', suite ? '#i-suivant' : '#i-retour');

    /* Le bouton prend la place exacte du bouton d'arrêt, mais le focus ne le
       suit pas tout seul : sans cela, la navigation au clavier repartirait du
       début du document. */
    if (document.activeElement === document.body) $('btn-retour').focus();
    annoncer('Fini' + (d.mot ? ' : ' + d.mot : '') + '.');
  }

  function lancer(d, depuis) {
    origine = depuis === 'journee' ? 'journee' : 'accueil';
    etatMarche(d);
    $('cadran').style.setProperty('--reste', 1);
    Minuteur.lancer(d, origine);
    annoncer('Minuteur lancé' + (d.mot ? ' : ' + d.mot : '')
      + ', ' + Minuteur.texte(d.ms) + '.');
  }

  /* Revenir d'où l'on venait, et non toujours à l'accueil : lancé depuis la
     journée, le minuteur y ramène, sans quoi il faudrait refaire le chemin à
     chaque étape — c'est précisément la friction que la fusion évite. */
  function revenir() {
    Minuteur.arreter();
    Minuteur.rendreVerrou();
    $('ecran-minuteur').dataset.etat = 'marche';
    $('cadran-fini').hidden = true;

    if (origine === 'journee' && Journee.active()) {
      Journee.rafraichir();
      majAccesJournee();
      montrerEcran('journee');
    } else {
      montrerEcran('accueil');
    }
    origine = 'accueil';
  }

  /* Passer à l'étape suivante sans repasser par l'écran de la journée.

     Relevé à l'usage : une fois le temps écoulé, revenir à la liste pour y
     appuyer sur la case d'après fait deux gestes là où il en faut un, et
     juste au moment où l'on enchaîne. Ce bouton ne coupe rien — il n'existe
     qu'une fois le minuteur terminé, quand il n'y a plus rien à interrompre.
     Arrêter en cours de route reste l'autre bouton, et ne marque rien. */
  function suivante() {
    var c = Journee.courante();

    /* L'étape suivante a une durée : on enchaîne sans quitter cet écran. Le
       minuteur repart du geste de la personne, donc le verrou d'écran et le
       son sont accordés comme à un lancement ordinaire — et le verrou n'est
       pas relâché entre les deux, l'écran doit rester allumé d'un bout à
       l'autre de la journée. */
    if (c && c.activite.ms !== null) {
      $('ecran-minuteur').dataset.etat = 'marche';
      $('cadran-fini').hidden = true;
      lancer(c.activite, 'journee');
      return;
    }

    /* Sans durée, il n'y a pas de minuteur à montrer : l'étape se vit sur
       l'écran de la journée, qui l'affiche en grand. C'est aussi le chemin
       quand il ne reste plus rien — l'écran y dit « fini ». */
    revenir();
    Journee.annoncer();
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

    /* On cherche dans toute la bibliothèque, pas seulement dans ce que
       l'accueil montre : la journée peut lancer une activité qui est au-delà
       des six premières, et un rechargement ne doit pas la perdre. */
    var d = Memoire.durees().filter(function (x) { return x.id === ec.id; })[0];
    /* Un horodatage déjà passé veut dire que l'attente s'est terminée pendant
       que la page était fermée. On ne rejoue pas une fin d'il y a une heure :
       on repart de l'accueil. */
    if (!d || d.ms === null || ec.fin <= Date.now()) { Memoire.effacerEnCours(); return false; }

    origine = ec.depuis === 'journee' ? 'journee' : 'accueil';
    etatMarche(d);
    Minuteur.reprendre(d, ec.debut, ec.fin);
    return true;
  }

  function demarrer() {
    var theme = Memoire.lire('theme', '');
    if (theme === 'clair' || theme === 'sombre') document.documentElement.dataset.theme = theme;
    majBoutonTheme();

    durees = Memoire.minuteurs();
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
      durees = Memoire.minuteurs();
      avecChiffres = Memoire.lire('chiffres', '0') === '1';
      var t = Memoire.lire('theme', '');
      if (t === 'clair' || t === 'sombre') document.documentElement.dataset.theme = t;
      else delete document.documentElement.dataset.theme;
      majBoutonTheme();
      dessinerAccueil();
      Journee.rafraichir();
      majAccesJournee();
      /* La journée vient peut-être d'être éteinte pendant qu'on était dessus,
         ou tout vient d'être effacé : on ne laisse personne sur un écran qui
         n'existe plus. */
      if (!Journee.active() && document.body.dataset.ecran === 'journee') montrerEcran('accueil');
    });

    /* La journée lance le minuteur de son étape courante, et c'est le même
       écran de minuteur, inchangé. Le second rappel sert à tenir à jour la
       bande de l'accueil quand la composition change. */
    Journee.quand(
      function (a) { lancer(a, 'journee'); },
      majAccesJournee
    );
    Journee.brancher();
    Journee.rafraichir();
    majAccesJournee();

    $('btn-journee').addEventListener('click', function () {
      Journee.rafraichir();
      montrerEcran('journee');
    });
    $('btn-journee-retour').addEventListener('click', function () {
      majAccesJournee();
      montrerEcran('accueil');
    });

    $('btn-theme').addEventListener('click', function () {
      appliquerTheme(themeActuel() === 'clair' ? 'sombre' : 'clair');
    });
    $('btn-reglage').addEventListener('click', function () { Reglage.ouvrir(); });
    $('btn-regler-vide').addEventListener('click', function () { Reglage.ouvrir(); });
    $('btn-arret').addEventListener('click', revenir);
    $('btn-retour').addEventListener('click', function () { (actionFin || revenir)(); });

    if (!reprendreSiBesoin()) montrerEcran('accueil');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', demarrer);
  } else {
    demarrer();
  }
})(window);
