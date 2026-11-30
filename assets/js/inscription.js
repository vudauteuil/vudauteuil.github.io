/* Vu d'Auteuil : inscription aux brèves sans quitter la page.
 *
 * Le formulaire (_includes/inscription.html) envoie l'adresse à Brevo en
 * arrière-plan. Le lecteur reste sur le site : le formulaire laisse place au
 * message « La Brève dans la Boîte », avec un bouton vers sa messagerie quand
 * elle est connue (Gmail, Proton, Outlook, Orange…). Pour les autres adresses,
 * pas de bouton : le message suffit.
 *
 * Aucun script ni cookie de Brevo : seule l'adresse part chez Brevo.
 * Sans JavaScript, le formulaire s'envoie comme avant.
 */
(function () {
  "use strict";

  var TITRE = "La Brève dans la Boîte";

  var GMAIL = ["Gmail", "https://mail.google.com/mail/u/0/#search/in%3Aanywhere+vudauteuil"];
  var PROTON = ["Proton Mail", "https://mail.proton.me"];
  var OUTLOOK = ["Outlook", "https://outlook.live.com/mail/"];
  var YAHOO = ["Yahoo Mail", "https://mail.yahoo.com"];
  var ORANGE = ["Mail Orange", "https://messagerie.orange.fr"];
  var ICLOUD = ["iCloud Mail", "https://www.icloud.com/mail"];
  var MESSAGERIES = {
    "gmail.com": GMAIL, "googlemail.com": GMAIL,
    "proton.me": PROTON, "protonmail.com": PROTON, "protonmail.ch": PROTON, "pm.me": PROTON,
    "outlook.fr": OUTLOOK, "outlook.com": OUTLOOK, "hotmail.fr": OUTLOOK, "hotmail.com": OUTLOOK,
    "live.fr": OUTLOOK, "live.com": OUTLOOK, "msn.com": OUTLOOK,
    "yahoo.fr": YAHOO, "yahoo.com": YAHOO, "ymail.com": YAHOO,
    "orange.fr": ORANGE, "wanadoo.fr": ORANGE,
    "free.fr": ["la messagerie Free", "https://webmail.free.fr"],
    "sfr.fr": ["la messagerie SFR", "https://webmail.sfr.fr"],
    "neuf.fr": ["la messagerie SFR", "https://webmail.sfr.fr"],
    "laposte.net": ["La Poste Mail", "https://www.laposte.net"],
    "icloud.com": ICLOUD, "me.com": ICLOUD, "mac.com": ICLOUD
  };

  function el(balise, classe, texte) {
    var n = document.createElement(balise);
    if (classe) n.className = classe;
    if (texte) n.textContent = texte;
    return n;
  }

  function messagerie(email) {
    var domaine = (email.split("@")[1] || "").toLowerCase();
    return Object.prototype.hasOwnProperty.call(MESSAGERIES, domaine) ? MESSAGERIES[domaine] : null;
  }

  function effacerErreur(form) {
    var e = form.querySelector(".inscription-erreur");
    if (e) e.parentNode.removeChild(e);
    var champ = form.querySelector('[name="EMAIL"]');
    if (champ) {
      champ.removeAttribute("aria-invalid");
      champ.removeAttribute("aria-describedby");
    }
  }

  function afficherErreur(form, message) {
    effacerErreur(form);
    var champ = form.querySelector('[name="EMAIL"]');
    var p = el("p", "inscription-erreur", message);
    p.id = champ.id + "-erreur";
    p.setAttribute("role", "alert");
    form.querySelector(".inscription-ligne").insertAdjacentElement("afterend", p);
    champ.setAttribute("aria-invalid", "true");
    champ.setAttribute("aria-describedby", p.id);
    champ.focus();
  }

  function messageErreur(reponse) {
    if (reponse && reponse.errors && reponse.errors.EMAIL) {
      return "Cette adresse ne passe pas. Vérifie-la et réessaie.";
    }
    if (reponse && typeof reponse.message === "string" && reponse.message) return reponse.message;
    return "L'inscription n'est pas passée. Réessaie dans un instant.";
  }

  function afficherMerci(form, email) {
    // On garde le formulaire de côté pour « change d'adresse ».
    var reserve = document.createDocumentFragment();
    while (form.firstChild) reserve.appendChild(form.firstChild);

    var bouton = reserve.querySelector('button[type="submit"]');
    var merci = el("div", "merci");
    merci.setAttribute("role", "status");
    merci.setAttribute("tabindex", "-1");

    merci.appendChild(el("p", "merci-titre", TITRE));
    var texte = el("p", "merci-texte");
    texte.appendChild(document.createTextNode("Un e-mail vient de partir vers "));
    texte.appendChild(el("strong", "", email));
    texte.appendChild(document.createTextNode(". Valide ton inscription avec le lien qu’il contient."));
    merci.appendChild(texte);

    var m = messagerie(email);
    if (m) {
      var classes = bouton ? bouton.className.replace("inscription-bouton", "").trim() : "bouton";
      var lien = el("a", classes + " merci-bouton", "Ouvrir " + m[0] + " ");
      lien.href = m[1];
      lien.target = "_blank";
      lien.rel = "noopener";
      var fleche = el("span", "", "→");
      fleche.setAttribute("aria-hidden", "true");
      lien.appendChild(fleche);
      merci.appendChild(lien);
    }

    var note = el("p", "inscription-note merci-note", "Rien reçu d’ici quelques minutes ? Regarde dans les indésirables, ou ");
    var retour = el("button", "merci-retour", "change d’adresse");
    retour.type = "button";
    note.appendChild(retour);
    note.appendChild(document.createTextNode("."));
    merci.appendChild(note);

    form.appendChild(merci);
    merci.focus({ preventScroll: true });

    retour.addEventListener("click", function () {
      form.removeChild(merci);
      form.appendChild(reserve);
      var champ = form.querySelector('[name="EMAIL"]');
      champ.value = email;
      champ.focus();
      champ.select();
    });
  }

  function brancher(form) {
    form.addEventListener("submit", function (evenement) {
      if (!window.fetch || !window.FormData) return; // vieux navigateur : envoi classique
      evenement.preventDefault();
      if (form.getAttribute("aria-busy") === "true") return;

      var champ = form.querySelector('[name="EMAIL"]');
      var bouton = form.querySelector('button[type="submit"]');
      var email = champ.value.trim();
      var libelle = bouton.textContent;
      effacerErreur(form);

      var donnees = new FormData(form);
      donnees.set("EMAIL", email);
      form.setAttribute("aria-busy", "true");
      bouton.disabled = true;
      bouton.textContent = "Envoi…";

      function fin() {
        form.removeAttribute("aria-busy");
        bouton.disabled = false;
        bouton.textContent = libelle;
      }

      var adresse = form.action + (form.action.indexOf("?") === -1 ? "?" : "&") + "isAjax=1";
      fetch(adresse, { method: "POST", body: donnees, credentials: "omit" })
        .then(function (r) {
          return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, d: d }; });
        })
        .then(function (res) {
          fin();
          if (res.ok && res.d && res.d.success) afficherMerci(form, email);
          else afficherErreur(form, messageErreur(res.d));
        })
        .catch(function () {
          fin();
          afficherErreur(form, "La connexion a lâché. Réessaie dans un instant.");
        });
    });
  }

  var formulaires = document.querySelectorAll("form.inscription");
  for (var i = 0; i < formulaires.length; i++) brancher(formulaires[i]);
})();
