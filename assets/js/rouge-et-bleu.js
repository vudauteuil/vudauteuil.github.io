/* Vu d'Auteuil : « Rouge et Bleu », le jeu quotidien.
 *
 * Les duels viennent de la banque _data/rouge_et_bleu.yml (Pages CMS, menu
 * « Le jeu : Rouge et Bleu »). Rien à modifier ici pour ajouter des duels.
 *
 * Chaque jour, 10 duels tirés dans la banque, les mêmes pour tout le monde :
 * 2 records du club, 2 records de joueur, 2 histoire, 2 économie, 1 identité,
 * 1 fun fact, et un piège en dernier. Les duels sont pris dans l'ordre de la
 * banque, sans répétition tant qu'il en reste ; ensuite, la banque recommence.
 * 1 point par bonne réponse ; avec « Je suis sûr », +2 si juste et −2 si faux.
 * Après la partie, la mort subite enchaîne les duels déjà parus jusqu'à la
 * première erreur. Tout reste dans le navigateur du joueur (rien n'est envoyé).
 */
(function (racine, fabrique) {
  var outils = fabrique();
  if (typeof module === "object" && module.exports) module.exports = outils;
  else racine.RougeEtBleu = outils;
})(this, function () {
  "use strict";

  /* ---------- Fonctions pures : elles ne touchent pas à la page ---------- */

  var PLAN = ["Record du club", "Record du club", "Record d'un joueur", "Record d'un joueur", "Histoire", "Histoire",
              "Économie", "Économie", "Identité du club", "Fun fact"];
  var MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  var JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
  var NOTES = [
    "La revanche, c'est demain.",
    "Soirée compliquée. Ça arrive aux meilleurs.",
    "Les pièges t'ont fait douter.",
    "Bonne partie. Quelques ballons perdus en route.",
    "Très solide. Ta place est au premier rang.",
    "Sans faute. Tout le virage se lève pour toi."
  ];

  function texte(v) { return v === undefined || v === null ? "" : String(v).trim(); }

  // « 2026-11-28 », « 2026-11-28 00:00:00 +0100 » ou une date : on garde AAAA-MM-JJ.
  function cleDate(v) {
    if (v instanceof Date) return v.getFullYear() + "-" + String(v.getMonth() + 1).padStart(2, "0") + "-" + String(v.getDate()).padStart(2, "0");
    var m = texte(v).match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? m[1] + "-" + m[2] + "-" + m[3] : "";
  }
  function versUTC(cle) { var m = cle.match(/^(\d{4})-(\d{2})-(\d{2})$/); return m ? Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : NaN; }
  function decaler(cle, n) { var d = new Date(versUTC(cle) + n * 86400000); return d.toISOString().slice(0, 10); }
  function numeroDuJour(lancement, cle) { return Math.round((versUTC(cle) - versUTC(lancement)) / 86400000) + 1; }

  function dateLisible(cle, avecJour) {
    var m = cle.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return cle;
    var d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    var s = d.getDate() + (d.getDate() === 1 ? "er" : "") + " " + MOIS[d.getMonth()];
    return avecJour ? JOURS[d.getDay()] + " " + s : s;
  }

  // Un nombre (« 47929 », « 49 575 », « 836,1 ») ou une date (« 1982-05-15 »).
  function enNombre(v) {
    var s = texte(v);
    var m = s.match(/^(-?\d{1,4})-(\d{2})-(\d{2})$/);
    if (m) return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    s = s.replace(/[\s  ]/g, "").replace(",", ".").replace(/^[≈~]/, "");
    return s === "" ? NaN : Number(s);
  }

  // Ce qui s'affiche sur le tableau : le texte choisi, sinon le nombre avec ses espaces.
  function affichage(valeur, choisi) {
    var a = texte(choisi);
    if (a) return a;
    var s = texte(valeur);
    if (/^\d{5,}$/.test(s)) return s.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    return s;
  }

  function sensDe(v) { return /petit|ancien|moins|min/i.test(texte(v)) ? "min" : "max"; }
  function oui(v) { return v === true || /^(true|oui|vrai|1)$/i.test(texte(v)); }

  function gagnant(duel) {
    var a = enNombre(duel.a.valeur), b = enNombre(duel.b.valeur);
    if (!(a === a) || !(b === b) || a === b) return null;
    return (duel.sens === "min" ? a < b : a > b) ? "a" : "b";
  }

  // Un identifiant stable, tiré du contenu du duel : il ne bouge pas si on ajoute des duels.
  function empreinte(s) {
    var h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
    return h.toString(36);
  }

  function preparerDuel(brut) {
    brut = brut || {};
    var cote = function (k) {
      return { nom: texte(brut[k + "_nom"]), precision: texte(brut[k + "_precision"]), valeur: texte(brut[k + "_valeur"]),
               affiche: affichage(brut[k + "_valeur"], brut[k + "_affiche"]) };
    };
    var d = {
      categorie: texte(brut.categorie) || "Histoire", piege: oui(brut.piege), question: texte(brut.question),
      sens: sensDe(brut.sens), unite: texte(brut.unite), a: cote("a"), b: cote("b"),
      anecdote: texte(brut.anecdote), source: texte(brut.source), lien: texte(brut.lien)
    };
    d.id = empreinte([d.categorie, d.question, d.a.nom, d.b.nom].join("|"));
    return d;
  }

  // La banque, dans l'ordre du fichier. Les duels sans gagnant et les doublons sont écartés.
  function preparerBanque(donnees) {
    var vus = {};
    var duels = ((donnees && Array.isArray(donnees.duels)) ? donnees.duels : []).map(preparerDuel).filter(function (d) {
      if (!d.question || gagnant(d) === null || vus[d.id]) return false;
      vus[d.id] = true;
      return true;
    });
    return { lancement: cleDate(donnees && donnees.lancement), duels: duels };
  }

  function graine(n) {
    var a = (n * 2654435761) >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function melanger(t, hasard) {
    var a = t.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(hasard() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; }
    return a;
  }

  // Les 10 duels d'un jour, pris dans l'ordre de la banque parmi ceux pas encore sortis.
  function tirerUnJour(duels, sortis, numero) {
    var pris = [];
    var libre = function (d) { return !sortis[d.id] && pris.indexOf(d) < 0; };
    var premier = function (test) { for (var i = 0; i < duels.length; i++) if (libre(duels[i]) && test(duels[i])) return duels[i]; return null; };
    var piege = premier(function (d) { return d.piege; });
    var plan = PLAN.slice();
    if (piege) {
      pris.push(piege);
      var k = plan.indexOf(piege.categorie);
      plan.splice(k >= 0 ? k : plan.length - 1, 1);
    }
    plan.forEach(function (cat) {
      var d = premier(function (x) { return !x.piege && x.categorie === cat; })
        || premier(function (x) { return !x.piege; })   // catégorie épuisée : on prend ailleurs
        || premier(function () { return true; });       // dernier recours : un piège en renfort
      if (d) pris.push(d);
    });
    if (pris.length < Math.min(PLAN.length, duels.length)) return null;
    var corps = melanger(pris.filter(function (d) { return d !== piege; }), graine(numero));
    return piege ? corps.concat([piege]) : corps;
  }

  // Les tirages des jours 1 à n. Quand la banque est vidée, un nouveau tour commence.
  function tirages(duels, n) {
    var jours = [], sortis = {}, finDuPremierTour = null;
    for (var j = 1; j <= n; j++) {
      var jour = tirerUnJour(duels, sortis, j);
      if (!jour) {
        if (finDuPremierTour === null) finDuPremierTour = j - 1;
        sortis = {};
        jour = tirerUnJour(duels, sortis, j) || [];
      }
      jour.forEach(function (d) { sortis[d.id] = true; });
      jours.push(jour);
    }
    jours.finDuPremierTour = finDuPremierTour;
    return jours;
  }

  // Le dernier jour avant que la banque ne recommence (pour savoir quand ajouter des duels).
  function reserve(duels) {
    var t = tirages(duels, Math.ceil(duels.length / 9) + 2);
    return t.finDuPremierTour === null ? t.length : t.finDuPremierTour;
  }

  function points(r) { return r.sur ? (r.ok ? 2 : -2) : (r.ok ? 1 : 0); }
  function total(reponses) { return reponses.reduce(function (s, r) { return s + (r ? points(r) : 0); }, 0); }
  function score(reponses) { return Math.max(0, total(reponses)); }
  function signe(p) { return p > 0 ? "+" + p : (p < 0 ? "−" + Math.abs(p) : "0"); }

  function note(s, max) {
    var r = max ? s / max : 0;
    if (r >= 1) return NOTES[5];
    if (r >= 0.8) return NOTES[4];
    if (r >= 0.6) return NOTES[3];
    if (r >= 0.4) return NOTES[2];
    if (r >= 0.2) return NOTES[1];
    return NOTES[0];
  }

  function emoji(r) { return r.ok ? (r.sur ? "🌟" : "🟦") : (r.sur ? "🟥" : "⬜"); }
  function partageDuJour(numero, reponses, max, adresse) {
    return "Rouge et Bleu · Vu d'Auteuil\nJour n°" + numero + " : " + score(reponses) + "/" + max + "\n" + reponses.map(emoji).join("") + "\n" + adresse;
  }
  function partageMortSubite(suite, record, adresse) {
    return "Rouge et Bleu · Vu d'Auteuil\nMort subite : " + suite + " d'affilée (record : " + record + ")\n" + adresse;
  }

  // Série de jours joués d'affilée.
  function majSerie(serie, aujourdhui) {
    var s = { derniere: serie && serie.derniere || null, compte: serie && serie.compte || 0, meilleure: serie && serie.meilleure || 0 };
    if (s.derniere === aujourdhui) return s;
    s.compte = s.derniere === decaler(aujourdhui, -1) ? s.compte + 1 : 1;
    s.derniere = aujourdhui;
    if (s.compte > s.meilleure) s.meilleure = s.compte;
    return s;
  }
  function serieAffichee(serie, aujourdhui) {
    if (!serie || !serie.derniere) return 0;
    return (serie.derniere === aujourdhui || serie.derniere === decaler(aujourdhui, -1)) ? serie.compte : 0;
  }

  // La mort subite pioche dans les duels déjà parus : ceux des jours passés,
  // et ceux du jour une fois la partie finie. Les duels ratés passent en premier.
  function reserveMortSubite(tiragesParus, jourFini, aRevoir, aujourdhui, hasard) {
    var vus = {}, duels = [];
    tiragesParus.forEach(function (jour, i) {
      if (i === tiragesParus.length - 1 && !jourFini) return;
      jour.forEach(function (d) { if (!vus[d.id]) { vus[d.id] = true; duels.push(d); } });
    });
    var dus = duels.filter(function (d) { return aRevoir[d.id] && aRevoir[d.id] <= aujourdhui; });
    var autres = duels.filter(function (d) { return dus.indexOf(d) < 0; });
    return { duels: melanger(dus, hasard).concat(melanger(autres, hasard)), revisions: dus.map(function (d) { return d.id; }) };
  }

  var outils = {
    PLAN: PLAN, cleDate: cleDate, decaler: decaler, numeroDuJour: numeroDuJour, dateLisible: dateLisible,
    enNombre: enNombre, affichage: affichage, sensDe: sensDe, gagnant: gagnant, preparerBanque: preparerBanque,
    tirerUnJour: tirerUnJour, tirages: tirages, reserve: reserve, points: points, total: total, score: score,
    signe: signe, note: note, partageDuJour: partageDuJour, partageMortSubite: partageMortSubite,
    majSerie: majSerie, serieAffichee: serieAffichee, reserveMortSubite: reserveMortSubite
  };

  /* ---------- Le jeu dans la page ---------- */

  if (typeof document === "undefined") return outils;

  function demarrer() {
    var racine = document.getElementById("pom");
    var source = document.getElementById("pom-donnees");
    if (!racine || !source) return;

    var CLE = "vda-rouge-et-bleu:v1";
    var ANCIENNE_CLE = "vda-plus-ou-moins:v1";
    var $ = function (id) { return document.getElementById(id); };
    var lent = false;
    try { lent = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
    var test = /[?&]test\b/.test(window.location.search);
    var adresse = racine.getAttribute("data-adresse") || "https://vudauteuil.fr/rouge-et-bleu/";

    var donnees = {};
    try { donnees = JSON.parse(source.textContent || "{}"); } catch (e) { donnees = {}; }
    var banque = preparerBanque(donnees);
    var parId = {};
    banque.duels.forEach(function (d) { parId[d.id] = d; });

    var memo = {}, E = null, minuteries = [], horloge = null, cacheTirages = null;

    function charger() {
      try { var brut = window.localStorage.getItem(CLE); memo = brut ? JSON.parse(brut) : null; } catch (e) { memo = null; }
      if (!memo) {
        memo = {};
        // Ceux qui ont joué à l'ancienne version (« Plus ou moins ») gardent leur série.
        try {
          var ancien = JSON.parse(window.localStorage.getItem(ANCIENNE_CLE) || "null");
          if (ancien && ancien.parties) {
            Object.keys(ancien.parties).sort().forEach(function (cle) {
              if (ancien.parties[cle] && ancien.parties[cle].fini) memo.serie = majSerie(memo.serie, cle);
            });
            if (ancien.record) memo.record = ancien.record;
          }
        } catch (e) {}
      }
      if (!memo.jours) memo.jours = {};
      if (!memo.revoir) memo.revoir = {};
    }
    function garder() { try { window.localStorage.setItem(CLE, JSON.stringify(memo)); } catch (e) {} }
    function aujourdhui() { return cleDate(new Date()); }
    function numero() { return banque.lancement ? numeroDuJour(banque.lancement, aujourdhui()) : 0; }
    function tiragesParus() {
      var n = numero();
      if (!cacheTirages || cacheTirages.n !== n) cacheTirages = { n: n, t: n > 0 ? tirages(banque.duels, n) : [] };
      return cacheTirages.t;
    }
    function haut() { try { racine.scrollIntoView({ behavior: lent ? "auto" : "smooth", block: "start" }); } catch (e) {} }
    function arreter() { minuteries.forEach(function (x) { clearInterval(x); clearTimeout(x); }); minuteries = []; }
    function el(tag, classe, contenu) {
      var n = document.createElement(tag);
      if (classe) n.className = classe;
      if (contenu !== undefined) n.textContent = contenu;
      return n;
    }

    // La partie du jour. Une fois commencée, elle garde ses duels, même si la banque change dans la journée.
    function ouvrirJour() {
      var cle = aujourdhui(), n = numero();
      if (n < 1 || !banque.duels.length) { E = null; afficher(); return; }
      var garde = memo.jours[cle];
      var duels = garde && Array.isArray(garde.ids) ? garde.ids.map(function (id) { return parId[id]; }) : null;
      if (!duels || duels.some(function (d) { return !d; })) {
        var t = tiragesParus();
        duels = t[t.length - 1] || [];
        garde = null;
      }
      var reponses = garde && Array.isArray(garde.reponses) ? garde.reponses.slice(0, duels.length) : [];
      E = { mode: "jour", cle: cle, numero: n, duels: duels, i: reponses.length, reponses: reponses, revele: false, sur: false,
            fini: !!(garde && garde.fini) || reponses.length >= duels.length };
      afficher();
    }
    function enregistrerJour(fini) {
      memo.jours[E.cle] = { ids: E.duels.map(function (d) { return d.id; }), reponses: E.reponses.slice(), fini: fini };
      // On ne garde que les 60 derniers jours.
      var cles = Object.keys(memo.jours).sort();
      while (cles.length > 60) delete memo.jours[cles.shift()];
    }

    /* Le tableau d'affichage : une case par caractère, les chiffres défilent. */
    function tableau(n, valeur, options) {
      options = options || {};
      n.innerHTML = "";
      n.setAttribute("aria-label", options.libelle || valeur);
      n.classList.toggle("pom-tableau--long", valeur.length > 6);
      n.classList.toggle("pom-tableau--tres-long", valeur.length > 9);
      var cases = Array.from(valeur).map(function (c) {
        var s = el("span", "pom-case" + (c === " " ? " pom-case--vide" : (/[,.:\/\-–]/.test(c) ? " pom-case--signe" : "")) + (options.attente ? " pom-case--attente" : ""));
        s.setAttribute("aria-hidden", "true");
        s.textContent = c === " " ? " " : c;
        n.appendChild(s);
        return { s: s, c: c };
      });
      if (!options.anime || lent) return;
      cases.filter(function (x) { return /\d/.test(x.c); }).forEach(function (x, k) {
        var tours = 5 + k * 2;
        x.s.textContent = String(Math.floor(Math.random() * 10));
        var iv = setInterval(function () {
          tours--;
          x.s.textContent = tours <= 0 ? x.c : String(Math.floor(Math.random() * 10));
          x.s.classList.remove("pom-case--bascule");
          void x.s.offsetWidth;
          x.s.classList.add("pom-case--bascule");
          if (tours <= 0) clearInterval(iv);
        }, 55);
        minuteries.push(iv);
      });
    }

    function enTete() {
      var etiquette = $("pom-etiquette");
      if (E && E.mode === "mort") etiquette.textContent = "Le jeu · Mort subite";
      else if (E) etiquette.textContent = "Le jeu · Jour n°" + E.numero + " · " + dateLisible(E.cle, true);
      else etiquette.textContent = "Le jeu";
      var n = serieAffichee(memo.serie, aujourdhui());
      var chip = $("pom-serie");
      chip.hidden = n < 1;
      chip.textContent = "Série : " + n + " jour" + (n > 1 ? "s" : "");
    }

    function progression() {
      var barre = $("pom-progression");
      barre.innerHTML = "";
      barre.hidden = E.mode !== "jour";
      if (E.mode !== "jour") return;
      E.duels.forEach(function (d, k) {
        var r = E.reponses[k];
        barre.appendChild(el("span", "pom-pas" + (r ? (r.ok ? " pom-pas--juste" : " pom-pas--faux") + (r.sur ? " pom-pas--sur" : "") : (k === E.i ? " pom-pas--ici" : ""))));
      });
    }

    function afficherDuel(anime) {
      arreter();
      $("pom-jeu").hidden = false;
      $("pom-fin").hidden = true;
      $("pom-vide").hidden = true;
      var jour = E.mode === "jour";
      var d = E.duels[E.i];
      var r = E.revele ? E.reponses[E.i] : null;
      var g = gagnant(d);
      var piege = jour && E.i === E.duels.length - 1;
      var revision = !jour && E.revisions.indexOf(d.id) >= 0;

      $("pom-categorie").textContent = d.categorie;
      var marque = $("pom-marque");
      marque.hidden = !(piege || revision);
      marque.className = "pom-marque" + (piege ? " pom-marque--piege" : "");
      marque.textContent = piege ? "Le piège" : "Révision";
      $("pom-compteur").textContent = jour
        ? (E.i + 1) + " / " + E.duels.length + " · " + signe(total(E.reponses.slice(0, E.revele ? E.i + 1 : E.i))).replace("+", "") + " pts"
        : "D'affilée : " + E.suite + " · Record : " + Math.max(memo.record || 0, E.suite);
      $("pom-question").textContent = d.question;

      var bouton = $("pom-sur");
      var surActif = r ? !!r.sur : !!E.sur;
      bouton.hidden = !jour;
      bouton.disabled = !!r;
      bouton.setAttribute("aria-pressed", String(surActif));
      $("pom-arene").classList.toggle("pom-arene--mise", jour && surActif && !r);

      ["a", "b"].forEach(function (k) {
        var cote = d[k], btn = $("pom-cote-" + k);
        $("pom-nom-" + k).textContent = cote.nom;
        $("pom-precision-" + k).textContent = cote.precision;
        btn.disabled = !!r;
        btn.classList.remove("pom-cote--gagne", "pom-cote--perd");
        var ancien = btn.querySelector(".pom-tampon");
        if (ancien) ancien.remove();
        if (r) {
          tableau($("pom-valeur-" + k), cote.affiche, { anime: anime, libelle: cote.affiche + " " + d.unite });
          $("pom-unite-" + k).textContent = d.unite;
          btn.classList.add(k === g ? "pom-cote--gagne" : "pom-cote--perd");
          if (r.choix === k) {
            var p = jour ? points(r) : null;
            var t = el("span", "pom-tampon");
            if (jour) {
              t.classList.add(p > 0 ? "pom-tampon--juste" : (p < 0 ? "pom-tampon--faux" : "pom-tampon--nul"));
              t.textContent = p === 0 ? "Raté" : signe(p);
            } else {
              t.classList.add(r.ok ? "pom-tampon--juste" : "pom-tampon--faux");
              t.textContent = r.ok ? "✓" : "Raté";
            }
            btn.appendChild(t);
          }
          btn.setAttribute("aria-label", cote.nom + " : " + cote.affiche + " " + d.unite + (k === g ? ", bonne réponse" : ""));
        } else {
          tableau($("pom-valeur-" + k), "???", { attente: true, libelle: "valeur cachée" });
          $("pom-unite-" + k).textContent = "";
          btn.setAttribute("aria-label", "Choisir " + cote.nom);
        }
      });
      verdict(d, r, g, piege);
      progression();
      enTete();
    }

    function verdict(d, r, g, piege) {
      var v = $("pom-verdict");
      var jour = E.mode === "jour";
      v.innerHTML = "";
      if (!r) {
        v.appendChild(el("p", "pom-aide", !jour
          ? "Mort subite : enchaîne les bonnes réponses, la première erreur met fin à la série. Les duels ratés reviennent ici en révision, à partir du lendemain."
          : (piege ? "Dernier duel, et c'est le piège. Méfie-toi de ta première intuition."
            : (E.i === 0 ? "Choisis le bon côté. Sûr de toi ? Active « Je suis sûr » avant de choisir : la réponse compte double, dans les deux sens."
              : "Choisis le bon côté. Avec « Je suis sûr », c'est +2 si juste et −2 si faux."))));
        v.appendChild(el("p", "pom-clavier", jour ? "Au clavier : ← et → pour choisir, S pour « Je suis sûr »." : "Au clavier : ← et → pour choisir."));
        return;
      }
      var titre;
      if (jour) titre = r.ok ? (r.sur ? "Sûr et juste : +2." : "Bien vu : +1.") : (r.sur ? "Raté alors que tu étais sûr : −2. C'était " + d[g].nom + "." : "Raté. C'était " + d[g].nom + ".");
      else titre = r.ok ? "Bien vu. " + E.suite + " d'affilée." : "Raté. C'était " + d[g].nom + ". Mort subite.";
      v.appendChild(el("p", "pom-verdict-titre " + (r.ok ? "pom-juste" : "pom-faux"), titre));
      if (d.anecdote) v.appendChild(el("p", "pom-anecdote", d.anecdote));
      if (d.source) {
        var src = el("p", "pom-source", "Source : ");
        if (/^https?:\/\//.test(d.lien)) {
          var a = el("a", "", d.source);
          a.href = d.lien;
          a.rel = "noopener";
          a.target = "_blank";
          src.appendChild(a);
        } else src.appendChild(document.createTextNode(d.source));
        v.appendChild(src);
      }
      var actions = el("div", "pom-actions");
      var suite = el("button", "bouton pom-bouton");
      suite.type = "button";
      suite.id = "pom-suivant";
      if (jour) suite.textContent = E.i + 1 >= E.duels.length ? "Voir mon score" : "Duel suivant";
      else suite.textContent = r.ok && E.i + 1 < E.duels.length ? "Duel suivant" : "Voir le résultat";
      suite.addEventListener("click", continuer);
      actions.appendChild(suite);
      v.appendChild(actions);
    }

    function basculerSur() {
      if (!E || E.mode !== "jour" || E.revele || E.fini) return;
      E.sur = !E.sur;
      $("pom-sur").setAttribute("aria-pressed", String(E.sur));
      $("pom-arene").classList.toggle("pom-arene--mise", E.sur);
    }

    function choisir(k) {
      if (!E || E.fini || E.revele || $("pom-jeu").hidden) return;
      var d = E.duels[E.i];
      var ok = k === gagnant(d);
      var r = { id: d.id, choix: k, ok: ok };
      if (E.mode === "jour") r.sur = !!E.sur;
      E.reponses[E.i] = r;
      E.revele = true;
      E.sur = false;
      if (!ok) memo.revoir[d.id] = decaler(aujourdhui(), 1);
      else if (memo.revoir[d.id]) delete memo.revoir[d.id];
      if (E.mode === "jour") enregistrerJour(false);
      else if (ok) E.suite++;
      garder();
      afficherDuel(true);
      var b = $("pom-suivant");
      if (b) minuteries.push(setTimeout(function () { try { b.focus({ preventScroll: true }); } catch (e) { b.focus(); } }, lent ? 0 : 450));
    }

    function continuer() {
      if (E.mode === "mort") {
        var der = E.reponses[E.i];
        if (!der || !der.ok) { finirMortSubite(false); return; }
        E.i++;
        E.revele = false;
        if (E.i >= E.duels.length) { finirMortSubite(true); return; }
        afficherDuel(false);
        haut();
        return;
      }
      E.i++;
      E.revele = false;
      E.sur = false;
      if (E.i >= E.duels.length) { finirJour(); return; }
      afficherDuel(false);
      haut();
    }

    function finirJour() {
      E.fini = true;
      enregistrerJour(true);
      memo.serie = majSerie(memo.serie, E.cle);
      garder();
      afficherFin(true);
      haut();
    }

    function reserveDuJour() {
      var garde = memo.jours[aujourdhui()];
      return reserveMortSubite(tiragesParus(), !!(garde && garde.fini), memo.revoir, aujourdhui(), Math.random);
    }

    function lancerMortSubite() {
      var res = reserveDuJour();
      if (!res.duels.length) return;
      E = { mode: "mort", duels: res.duels, revisions: res.revisions, i: 0, reponses: [], revele: false, fini: false, suite: 0, sur: false };
      afficherDuel(false);
      haut();
    }

    function finirMortSubite(vide) {
      E.fini = true;
      E.vide = vide;
      E.nouveauRecord = E.suite > (memo.record || 0);
      if (E.nouveauRecord) memo.record = E.suite;
      garder();
      afficherFin(true);
      haut();
    }

    function afficherFin(anime) {
      arreter();
      $("pom-jeu").hidden = true;
      $("pom-fin").hidden = false;
      $("pom-vide").hidden = true;
      var mort = E.mode === "mort";
      var sous = $("pom-fin-sous");
      if (mort) {
        $("pom-fin-libelle").textContent = "Mort subite";
        tableau($("pom-score"), String(E.suite), { anime: anime, libelle: E.suite + " d'affilée" });
        $("pom-note").textContent = E.vide ? "Tu as épuisé tous les duels parus. Chapeau."
          : (E.suite === 0 ? "Éliminé dès le premier duel." : (E.suite === 1 ? "1 duel d'affilée." : E.suite + " duels d'affilée."));
        sous.hidden = false;
        sous.className = "pom-fin-sous" + (E.nouveauRecord ? " pom-juste" : "");
        sous.textContent = E.nouveauRecord ? "Nouveau record !" : "Ton record : " + Math.max(memo.record || 0, E.suite);
      } else {
        var s = score(E.reponses), max = E.duels.length * 2;
        $("pom-fin-libelle").textContent = "Jour n°" + E.numero;
        tableau($("pom-score"), s + "/" + max, { anime: anime, libelle: s + " sur " + max });
        $("pom-note").textContent = note(s, max);
        sous.hidden = true;
      }
      var carres = $("pom-carres");
      carres.innerHTML = "";
      carres.hidden = mort;
      if (!mort) E.reponses.forEach(function (r) { carres.appendChild(el("span", "pom-carre " + (r.ok ? "pom-carre--juste" : "pom-carre--faux") + (r.sur ? " pom-carre--sur" : ""))); });

      var liste = $("pom-recap");
      liste.innerHTML = "";
      E.reponses.forEach(function (r, k) {
        var d = E.duels[k];
        if (!d) return;
        var g = gagnant(d), l = g === "a" ? "b" : "a";
        var li = el("li");
        li.appendChild(el("span", "pom-pastille " + (r.ok ? "pom-pastille--juste" : "pom-pastille--faux") + (r.sur ? " pom-pastille--sur" : ""), r.ok ? "✓" : "✗"));
        var corps = el("div");
        var libelle = d.categorie + (!mort && k === E.duels.length - 1 ? " · Le piège" : "") + (mort && E.revisions.indexOf(d.id) >= 0 ? " · Révision" : "");
        corps.appendChild(el("p", "pom-recap-question", libelle + " · " + d.question));
        corps.appendChild(el("p", "pom-recap-reponse", d[g].nom + " : " + d[g].affiche + " · " + d[l].nom + " : " + d[l].affiche));
        li.appendChild(corps);
        var pts = el("span", "pom-recap-points");
        if (!mort) {
          var p = points(r);
          pts.classList.add(p > 0 ? "pom-juste" : (p < 0 ? "pom-faux" : "pom-nul"));
          pts.textContent = signe(p);
        }
        li.appendChild(pts);
        liste.appendChild(li);
      });
      $("pom-recap-titre").hidden = !E.reponses.length;
      $("pom-copie").hidden = true;
      $("pom-secours").hidden = true;

      var res = reserveDuJour();
      var bMort = $("pom-mort");
      bMort.hidden = res.duels.length < 1;
      bMort.textContent = mort ? "Rejouer la mort subite" : "Mort subite : jusqu'à la première erreur";
      $("pom-retour").hidden = !mort;
      compteARebours();
      enTete();
    }

    function afficherVide() {
      arreter();
      $("pom-jeu").hidden = true;
      $("pom-fin").hidden = true;
      $("pom-vide").hidden = false;
      $("pom-vide-texte").textContent = banque.lancement && banque.duels.length
        ? "Le premier jour de jeu est le " + dateLisible(banque.lancement, true) + ". Reviens ce jour-là."
        : "Le jeu arrive bientôt.";
      enTete();
    }

    // Avant minuit : le temps qui reste. Après minuit : la nouvelle partie s'ouvre toute seule.
    function compteARebours() {
      if (horloge) clearInterval(horloge);
      var cle = aujourdhui();
      var tic = function () {
        if (aujourdhui() !== cle) { clearInterval(horloge); horloge = null; ouvrirJour(); return; }
        var maintenant = new Date(), minuit = new Date(maintenant);
        minuit.setHours(24, 0, 0, 0);
        var min = Math.max(0, Math.ceil((minuit - maintenant) / 60000));
        $("pom-prochaine").textContent = "Prochaine partie dans " + Math.floor(min / 60) + " h " + String(min % 60).padStart(2, "0") + " min.";
      };
      tic();
      horloge = setInterval(tic, 30000);
    }

    function afficher() {
      if (!E) { afficherVide(); return; }
      if (E.fini) afficherFin(false);
      else afficherDuel(false);
    }

    function partager() {
      var t = E.mode === "mort"
        ? partageMortSubite(E.suite, Math.max(memo.record || 0, E.suite), adresse)
        : partageDuJour(E.numero, E.reponses, E.duels.length * 2, adresse);
      var secours = function () {
        $("pom-secours").hidden = false;
        var zone = $("pom-texte-partage");
        zone.value = t;
        zone.focus();
        zone.select();
      };
      var copier = function () {
        try {
          if (!navigator.clipboard || !navigator.clipboard.writeText) { secours(); return; }
          navigator.clipboard.writeText(t).then(function () {
            $("pom-copie").hidden = false;
            minuteries.push(setTimeout(function () { $("pom-copie").hidden = true; }, 2500));
          }, secours);
        } catch (e) { secours(); }
      };
      // Sur téléphone, le menu de partage ouvre directement WhatsApp, Instagram…
      if (navigator.share && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || "")) {
        navigator.share({ text: t }).catch(function (e) { if (!e || e.name !== "AbortError") copier(); });
      } else copier();
    }

    function effacer() {
      delete memo.jours[aujourdhui()];
      garder();
      ouvrirJour();
      haut();
    }

    $("pom-cote-a").addEventListener("click", function () { choisir("a"); });
    $("pom-cote-b").addEventListener("click", function () { choisir("b"); });
    $("pom-sur").addEventListener("click", basculerSur);
    $("pom-partager").addEventListener("click", partager);
    $("pom-mort").addEventListener("click", lancerMortSubite);
    $("pom-retour").addEventListener("click", function () { ouvrirJour(); haut(); });
    var reset = $("pom-effacer");
    reset.hidden = !test;
    reset.addEventListener("click", effacer);
    if (test) {
      var info = $("pom-reserve");
      var jours = reserve(banque.duels);
      info.hidden = false;
      info.textContent = "Banque : " + banque.duels.length + " duels, dont " + banque.duels.filter(function (d) { return d.piege; }).length +
        " pièges. Sans nouveau duel, elle recommence après le jour n°" + jours + ", le " + dateLisible(decaler(banque.lancement, jours - 1), true) + ".";
    }
    document.addEventListener("keydown", function (e) {
      if (!E || E.fini || E.revele || $("pom-jeu").hidden) return;
      var tag = (e.target && e.target.tagName) || "";
      if (tag === "TEXTAREA" || tag === "INPUT") return;
      if (e.key === "ArrowLeft") { e.preventDefault(); choisir("a"); }
      else if (e.key === "ArrowRight") { e.preventDefault(); choisir("b"); }
      else if (e.key === "s" || e.key === "S") { e.preventDefault(); basculerSur(); }
    });

    charger();
    racine.classList.add("pom--pret");
    ouvrirJour();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", demarrer);
  else demarrer();
  return outils;
});
