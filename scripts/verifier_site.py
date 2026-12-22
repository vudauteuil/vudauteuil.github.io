"""Vérifie le site construit (_site) avant sa mise en ligne.

Lancé automatiquement par GitHub (.github/workflows/site.yml). S'il manque
une page essentielle ou l'image de partage d'une brève, la mise en ligne
s'arrête et le site en ligne reste tel qu'il était.
"""

from __future__ import annotations

import datetime
import html
import json
import re
import sys
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent / "_site"
ESSENTIELS = [
    "index.html",
    "sitemap.xml",
    "robots.txt",
    "breves/index.html",
    "epopee/index.html",
    "barometre/index.html",
    "tifos/index.html",
    "lexique/index.html",
    "chants/index.html",
    "premiere-fois-au-virage/index.html",
    "rouge-et-bleu/index.html",
    "assets/js/rouge-et-bleu.js",
    "assets/js/inscription.js",
    "assets/email/logo.png",
    "plus-ou-moins/index.html",
    "mentions-legales/index.html",
    "assets/partage/vu-dauteuil.png",
    "favicon.ico",
    "assets/icones/favicon.svg",
    "assets/icones/favicon-192.png",
    "assets/icones/apple-touch-icon.png",
]
MENU = [
    "/breves/",
    "/epopee/",
    "/barometre/",
    "/tifos/",
    "/lexique/",
    "/chants/",
    "/premiere-fois-au-virage/",
    "/rouge-et-bleu/",
    "/newsletter/",
]


def texte(chemin: Path) -> str:
    return chemin.read_text(encoding="utf-8")


def meta(page: str, nom: str) -> str:
    m = re.search(rf'<meta (?:property|name)="{re.escape(nom)}" content="([^"]*)"', page)
    return html.unescape(m.group(1)) if m else "(absent)"


def visible(page: str, debut: str, fin: str) -> str:
    bloc = page.split(debut, 1)[-1].split(fin, 1)[0]
    bloc = re.sub(r"<script.*?</script>", " ", bloc, flags=re.S)
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", bloc))).strip()


def valeur_du_jeu(v):
    """Une valeur de duel : ("date", n) pour AAAA-MM-JJ, ("nombre", x) sinon, None si illisible."""
    s = "" if v is None else str(v).strip()
    m = re.match(r"^(\d{1,4})-(\d{2})-(\d{2})", s)
    if m:
        try:
            return ("date", datetime.date(int(m[1]), int(m[2]), int(m[3])).toordinal())
        except ValueError:
            return None
    s = re.sub(r"[\s\u00a0\u202f]", "", s).replace(",", ".", 1).lstrip("≈~")
    try:
        return ("nombre", float(s))
    except ValueError:
        return None


def verifier_jeu(page: str) -> list[str]:
    """La banque de duels de Rouge et Bleu : chaque duel doit avoir un gagnant."""
    m = re.search(r'<script type="application/json" id="pom-donnees">(.*?)</script>', page, flags=re.S)
    if not m:
        return ["Données du jeu absentes de /rouge-et-bleu/"]
    try:
        donnees = json.loads(m.group(1)) or {}
    except ValueError as e:
        return [f"Données du jeu illisibles : {e}"]
    erreurs = []
    lancement = str(donnees.get("lancement") or "")[:10]
    if not re.match(r"^\d{4}-\d{2}-\d{2}$", lancement):
        erreurs.append("Jeu : le premier jour du jeu (« lancement ») est manquant ou illisible")
    duels = donnees.get("duels") or []
    if len(duels) < 10:
        erreurs.append(f"Jeu : la banque ne compte que {len(duels)} duel(s), il en faut au moins 10")
    vus = {}
    for i, d in enumerate(duels, 1):
        ou = f"Jeu, duel n°{i} ({str(d.get('question') or '').strip()[:50] or 'sans question'})"
        for champ, libelle in (("question", "Question"), ("a_nom", "Choix de gauche : nom"), ("b_nom", "Choix de droite : nom")):
            if not str(d.get(champ) or "").strip():
                erreurs.append(f"{ou} : le champ « {libelle} » est vide")
        a, b = valeur_du_jeu(d.get("a_valeur")), valeur_du_jeu(d.get("b_valeur"))
        if a is None or b is None:
            erreurs.append(f"{ou} : valeur illisible (écris un nombre, ou une date AAAA-MM-JJ)")
        elif a[0] != b[0]:
            erreurs.append(f"{ou} : une valeur est une date et l'autre un nombre")
        elif a[1] == b[1]:
            erreurs.append(f"{ou} : les deux valeurs sont égales, il n'y a pas de gagnant")
        if str(d.get("sens") or "") not in ("plus grand", "plus petit"):
            erreurs.append(f"{ou} : « Qui gagne ? » doit valoir « plus grand » ou « plus petit »")
        cle = "|".join(str(d.get(k) or "").strip() for k in ("categorie", "question", "a_nom", "b_nom"))
        if cle in vus:
            erreurs.append(f"{ou} : doublon du duel n°{vus[cle]}")
        vus.setdefault(cle, i)
    pieges = sum(1 for d in duels if d.get("piege") in (True, "true"))
    jours = len(duels) // 10
    print(f"Jeu : {len(duels)} duels, dont {pieges} pièges · premier jour {lancement} · environ {jours} jours avant que la banque recommence")
    if re.match(r"^\d{4}-\d{2}-\d{2}$", lancement) and jours:
        fin_banque = datetime.date.fromisoformat(lancement) + datetime.timedelta(days=jours - 1)
        reste = (fin_banque - datetime.date.today()).days
        print(f"Jeu : duels inédits jusqu'au {fin_banque.isoformat()} environ" + (f" — attention, plus que {reste} jour(s) : ajoute des duels" if reste < 7 else ""))
    return erreurs

def main() -> int:
    erreurs = []
    for f in ESSENTIELS:
        if not (SITE / f).is_file():
            erreurs.append(f"Page ou fichier manquant : {f}")

    breves = sorted(SITE.glob("breves/*/*/*/*/index.html"))
    print(f"{len(breves)} brève(s) construite(s)")
    for b in breves:
        page = texte(b)
        image = meta(page, "og:image")
        print(f"- {b.parent.relative_to(SITE)} : {meta(page, 'twitter:card')} · {image}")
        if "/assets/partage/" not in image:
            erreurs.append(f"Pas d'image de partage pour {b.parent.relative_to(SITE)}")
        elif "vu-dauteuil.png" not in image:
            nom = image.split("/assets/partage/", 1)[1]
            if not (SITE / "assets" / "partage" / nom).is_file():
                erreurs.append(f"Image de partage introuvable : {nom}")
        # Les définitions du lexique, pour la bulle des mots surlignés.
        donnees = re.search(r'<script type="application/json" id="lexique-donnees">(.*?)</script>', page, flags=re.S)
        if not donnees:
            erreurs.append(f"Définitions du lexique absentes de {b.parent.relative_to(SITE)}")
        else:
            try:
                lexique = json.loads(donnees.group(1))
            except ValueError as e:
                erreurs.append(f"Définitions du lexique illisibles sur {b.parent.relative_to(SITE)} : {e}")
            else:
                liens = re.findall(r'href="/lexique/#([^"]+)"', page.split('class="corps"', 1)[-1])
                manquants = sorted({a for a in liens if a not in lexique})
                print(f"  lexique : {len(lexique)} définitions, {len(liens)} mot(s) surligné(s)")
                if manquants:
                    # Simple avertissement : le lien mène quand même à la page du lexique.
                    print(f"  attention, mots absents du lexique : {', '.join(manquants)}")

    accueil = SITE / "index.html"
    if accueil.is_file():
        print(f"Accueil : {meta(texte(accueil), 'twitter:card')} · {meta(texte(accueil), 'og:image')}")
        icones = re.findall(r'<link rel="(?:icon|apple-touch-icon)" href="([^"]+)"', texte(accueil))
        print("Icônes déclarées :", " · ".join(icones))
        for ic in icones:
            if not (SITE / ic.lstrip("/")).is_file():
                erreurs.append(f"Icône déclarée mais absente : {ic}")
        if "/assets/icones/favicon-192.png" not in icones:
            erreurs.append("L'icône PNG lue par Google n'est pas déclarée sur l'accueil")
    baro = SITE / "barometre" / "index.html"
    if baro.is_file():
        print("Baromètre :", visible(texte(baro), "<main", "</main>")[:900])
    lex = SITE / "lexique" / "index.html"
    if lex.is_file():
        ancres = re.findall(r'<div class="mot" id="([^"]+)"', texte(lex))
        print(f"Lexique : {len(ancres)} mots ·", " ".join(ancres))
    chants = SITE / "chants" / "index.html"
    if chants.is_file():
        ancres = re.findall(r'<article class="chant" id="([^"]+)"', texte(chants))
        print(f"Chants : {len(ancres)} chants ·", " ".join(ancres))

    jeu = SITE / "rouge-et-bleu" / "index.html"
    if jeu.is_file():
        erreurs.extend(verifier_jeu(texte(jeu)))

    # Le menu : chaque rubrique ouvre sa propre page, soulignée quand on y est.
    for rubrique in MENU:
        f = SITE / rubrique.strip("/") / "index.html"
        if not f.is_file():
            continue
        page = texte(f)
        nav = page.split('aria-label="Navigation principale"', 1)[-1].split("</nav>", 1)[0]
        if re.search(r'href="[^"]*/#', nav):
            erreurs.append(f"Le menu de {rubrique} renvoie encore vers l'accueil")
        if not re.search(rf'href="{re.escape(rubrique)}" aria-current="page"', nav):
            erreurs.append(f"La rubrique {rubrique} n'est pas soulignée sur sa propre page")
        titre = re.search(r"<h1[^>]*>(.*?)</h1>", page, flags=re.S)
        print(f"Page {rubrique} :", html.unescape(re.sub(r"<[^>]+>", "", titre.group(1))).strip() if titre else "(sans titre)")

    # L'accueil montre un extrait de chaque rubrique, avec un lien vers sa page.
    if accueil.is_file():
        corps = texte(accueil).split('id="contenu"', 1)[-1].split("</main>", 1)[0]
        for rubrique in ["/breves/", "/epopee/", "/tifos/", "/lexique/", "/chants/"]:
            if f'href="{rubrique}"' not in corps:
                erreurs.append(f"L'accueil ne renvoie pas vers la page {rubrique}")
        liens = re.findall(r'<a class="billet-lien" href="(/[a-z-]+/)">([^<]+)</a>', corps)
        print("Accueil, liens vers les pages :", " · ".join(f"{html.unescape(t).strip()} ({u})" for u, t in liens))

    # La mesure d'audience : marqueur Wysistat et mentions légales vont ensemble.
    mentions = SITE / "mentions-legales" / "index.html"
    if accueil.is_file() and mentions.is_file():
        marqueur = "wysistat.com/ws.jsa" in texte(accueil)
        ml = texte(mentions)
        opposition = "wysistat.com/opt-out/verification.html" in ml
        compte = re.search(r"_setNom', \"([^\"]*)\"", texte(accueil))
        print("Mesure d'audience :", f"Wysistat, compte {compte.group(1)}" if compte else ("Wysistat" if marqueur else "désactivée"))
        if 'id="mesure-audience"' not in ml:
            erreurs.append("Les mentions légales n'ont pas de paragraphe « Mesure d'audience »")
        if marqueur and not opposition:
            erreurs.append("Le marqueur Wysistat est posé, mais les mentions légales n'ont pas le module d'opposition")
        if opposition and not marqueur:
            erreurs.append("Les mentions légales annoncent Wysistat, mais le marqueur n'est pas posé")
        # Seules les pages du site comptent (pas la page de renvoi de l'ancien jeu).
        for f in sorted(SITE.rglob("*.html")):
            if 'id="contenu"' in texte(f) and ("wysistat.com/ws.jsa" in texte(f)) != marqueur:
                erreurs.append(f"Marqueur Wysistat présent sur certaines pages seulement (ex. : {f.relative_to(SITE)})")
                break

    # La newsletter : si le site propose l'inscription, les mentions légales en parlent.
    if accueil.is_file() and mentions.is_file():
        inscription = 'class="newsletter"' in texte(accueil)
        print("Newsletter :", "inscription ouverte" if inscription else "pas encore de lien d'inscription")
        if inscription and 'id="newsletter"' not in texte(mentions):
            erreurs.append("La newsletter est proposée, mais les mentions légales n'en parlent pas")
        if inscription:
            acc = texte(accueil)
            for nom, f in (("l'accueil", accueil), ("la page Newsletter", SITE / "newsletter" / "index.html")):
                contenu = texte(f) if f.is_file() else ""
                if 'class="inscription"' not in contenu or 'name="EMAIL"' not in contenu or "sibforms.com/serve/" not in contenu:
                    erreurs.append(f"Le formulaire d'inscription Brevo est absent ou incomplet sur {nom}")
            if "sibforms.com/forms" in acc or "sibforms.com/forms/end-form" in acc:
                erreurs.append("Un script ou une feuille de style Brevo est chargé sur le site")
            # Le lecteur reste sur le site : envoi en arrière-plan, puis page Bienvenue.
            if "/assets/js/inscription.js" not in acc:
                erreurs.append("Le script d'inscription (assets/js/inscription.js) n'est pas chargé sur l'accueil")
            bienvenue = SITE / "bienvenue" / "index.html"
            if not bienvenue.is_file():
                erreurs.append("La page /bienvenue/ (après confirmation de l'inscription) est absente")
            else:
                bv = texte(bienvenue)
                titre = re.search(r"<h1[^>]*>(.*?)</h1>", bv, flags=re.S)
                print("Page /bienvenue/ :", html.unescape(re.sub(r"<[^>]+>", "", titre.group(1))).strip() if titre else "(sans titre)")
                if '<meta name="robots" content="noindex">' not in bv:
                    erreurs.append("La page /bienvenue/ devrait être exclue des moteurs de recherche (noindex)")
                plan_site = SITE / "sitemap.xml"
                if plan_site.is_file() and "/bienvenue/" in texte(plan_site):
                    erreurs.append("La page /bienvenue/ ne doit pas figurer dans le plan du site")

    # Le flux RSS a été retiré du site (décembre 2026) : il ne doit pas revenir.
    if (SITE / "feed.xml").is_file():
        erreurs.append("Le flux RSS a été retiré : feed.xml ne devrait plus exister")
    plan = SITE / "sitemap.xml"
    if plan.is_file():
        print("Plan du site :", " ".join(re.findall(r"<loc>([^<]+)</loc>", texte(plan))))

    # Aucune instruction de mise en page ne doit apparaître en clair sur le site.
    fuites = re.compile(r"« include |\{%|%\}|\{\{|\}\}")
    for f in sorted(SITE.rglob("*.html")):
        corps = re.sub(r"<(script|style).*?</\1>", " ", texte(f), flags=re.S)
        for m in fuites.finditer(corps):
            extrait = corps[max(0, m.start() - 40):m.end() + 40].replace("\n", " ")
            erreurs.append(f"Code visible sur {f.relative_to(SITE)} : …{extrait}…")
            break
    for f, motif in [("index.html", r'<span class="lb-score">([^<]*)</span>\s*<span class="lb-date">([^<]*)</span>'),
                     ("epopee/index.html", r'<span class="episode-match">([^<]*)</span>')]:
        if (SITE / f).is_file():
            print(f"Scores sur {f} :", re.findall(motif, texte(SITE / f))[:3])

    for e in erreurs:
        print("ERREUR :", e)
    return 1 if erreurs else 0


if __name__ == "__main__":
    sys.exit(main())
