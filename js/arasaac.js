(function (global) {
  'use strict';

  var API = 'https://api.arasaac.org/v1';
  var STATIC = 'https://static.arasaac.org/pictograms';
  var LANG = 'fr';
  var MAX_RESULTS = 24;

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
        var res = await fetch(endpoints[i], { cache: 'no-store', credentials: 'omit' });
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

  // Partage entre les vues pour la durée de la page. Le navigateur peut aussi
  // garder l'image, pour retrouver ses activités même avec un réseau faible.
  const images = new Map();
  const options = {cache:'force-cache', credentials:'omit'};
  async function load(id) {
    let response = await fetch(thumbUrl(id), options);
    if (response.status===404) response=await fetch(imageUrl(id,500), options);
    if (!response.ok) throw Error('Image indisponible');
    const blob = await response.blob();
    const src = URL.createObjectURL(blob);
    const img = new Image();
    img.src = src;
    try { await img.decode(); return src; }
    catch (error) { URL.revokeObjectURL(src); throw error; }
  }
  function image(id) {
    if (!Number.isSafeInteger(id) || id < 1) return Promise.reject(Error('Identifiant invalide'));
    if (!images.has(id)) images.set(id,load(id).catch(error=>{
      images.delete(id);
      throw error;
    }));
    return images.get(id);
  }
  global.Arasaac = { search, image };
})(window);
