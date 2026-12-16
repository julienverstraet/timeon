/* arasaac.js — accès à la banque de pictogrammes ARASAAC.

   Repris et simplifié depuis Pictool : ici on n'a besoin que de chercher un
   pictogramme au moment du réglage, et de l'enregistrer sur l'appareil. Pas
   d'export PDF, donc pas de choix de résolution pour l'impression.

   L'API et les images autorisent le CORS (Access-Control-Allow-Origin: *) :
   aucun serveur intermédiaire n'est nécessaire.
   Aucune donnée personnelle ne part : uniquement des mots de vocabulaire. */
(function (global) {
  'use strict';

  var API = 'https://api.arasaac.org/v1';
  var STATIC = 'https://static.arasaac.org/pictograms';
  var LANG = 'fr';
  var MAX_RESULTS = 48;

  /* 300 px : la plus petite taille publiée par ARASAAC. C'est largement
     assez pour la tuile centrale du cadran, et c'est ce qui permet de tenir
     une demi-douzaine de durées dans localStorage (voir versDataUri). */
  var TAILLE = 300;

  function imageUrl(id, size) {
    var t = size || TAILLE;
    return STATIC + '/' + id + '/' + id + '_' + t + '.png';
  }

  function thumbUrl(id) {
    return imageUrl(id, TAILLE);
  }

  /* Garde le mot-clé le plus proche de la recherche, pour pré-remplir le
     mot de la durée. */
  function bestKeyword(picto, query) {
    var list = (picto.keywords || [])
      .map(function (k) { return k && k.keyword; })
      .filter(Boolean);
    if (!list.length) return '';
    var q = (query || '').trim().toLowerCase();
    for (var i = 0; i < list.length; i++) {
      if (list[i].toLowerCase() === q) return list[i];
    }
    return list[0];
  }

  /* Recherche par mot : `bestsearch` donne les correspondances exactes
     (les plus pertinentes), `search` élargit ensuite le choix. */
  async function search(word) {
    var q = (word || '').trim();
    if (!q) return [];
    var enc = encodeURIComponent(q);
    var endpoints = [
      API + '/pictograms/' + LANG + '/bestsearch/' + enc,
      API + '/pictograms/' + LANG + '/search/' + enc
    ];

    var out = [];
    var seen = new Set();
    var reached = false;

    for (var i = 0; i < endpoints.length; i++) {
      var list = null;
      try {
        var res = await fetch(endpoints[i], { cache: 'default' });
        reached = true;
        if (!res.ok) continue;           // 404 = aucun résultat pour ce mot
        list = await res.json();
      } catch (err) {
        continue;                        // réseau indisponible : on tente l'endpoint suivant
      }
      if (!Array.isArray(list)) continue;

      for (var j = 0; j < list.length; j++) {
        var p = list[j];
        var id = p && p._id;
        if (!id || seen.has(id)) continue;
        seen.add(id);
        out.push({ id: id, keyword: bestKeyword(p, q) });
        if (out.length >= MAX_RESULTS) return out;
      }
    }

    if (!reached) {
      throw new Error('Impossible de joindre ARASAAC. Vérifiez la connexion Internet.');
    }
    return out;
  }

  function loadImage(src, crossOrigin) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      if (crossOrigin) img.crossOrigin = 'anonymous';
      img.onload = function () { resolve(img); };
      img.onerror = function () { reject(new Error('Pictogramme non chargé : ' + src)); };
      img.src = src;
    });
  }

  /* Enregistre le pictogramme sous forme d'image, et non d'identifiant.

     C'est le point qui permet au minuteur de tourner sans réseau : les
     images ARASAAC viennent d'Internet, mais une fois converties en data URI
     elles tiennent dans localStorage et ne sont plus jamais redemandées.
     Un pictogramme en 300 px pèse quelques dizaines de kilo-octets, et
     localStorage en accepte environ cinq méga-octets : largement de quoi
     tenir une demi-douzaine de durées.

     Le PNG d'ARASAAC est transparent ; on l'aplatit sur du blanc, parce que
     le pictogramme est posé sur une tuile blanche dans les deux thèmes — un
     trait noir sur fond sombre serait illisible. */
  async function versDataUri(id) {
    var img = await loadImage(imageUrl(id, TAILLE), true);
    var canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || TAILLE;
    canvas.height = img.naturalHeight || TAILLE;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/png');
  }

  global.Arasaac = {
    search: search,
    imageUrl: imageUrl,
    thumbUrl: thumbUrl,
    loadImage: loadImage,
    versDataUri: versDataUri
  };
})(window);
