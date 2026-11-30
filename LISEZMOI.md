# Vu d'Auteuil : mise en route

Ce dossier contient ton site complet. Une fois en ligne, tu n'auras plus à toucher à ces fichiers : tu écriras et modifieras tes brèves dans l'éditeur Pages CMS, depuis ton ordinateur ou ton téléphone.

Compte environ 30 minutes, une seule fois.

---

## 1. Créer ton compte GitHub

GitHub héberge gratuitement le site.

1. Va sur github.com et crée un compte.
2. Choisis bien ton nom d'utilisateur : il apparaîtra dans l'adresse du site tant que tu n'as pas ton propre nom de domaine. Par exemple, avec le nom `vudauteuil`, le site sera sur `https://vudauteuil.github.io`.

## 2. Créer le dépôt du site

1. En haut à droite, clique sur **+** puis **New repository**.
2. Nom du dépôt : exactement `ton-nom-utilisateur.github.io` (par exemple `vudauteuil.github.io`).
3. Coche **Public**. La formule gratuite de GitHub Pages exige un dépôt public.
4. Ne coche rien d'autre et clique sur **Create repository**.

## 3. Envoyer les fichiers

1. Dézippe le dossier sur ton ordinateur.
2. Sur la page du dépôt vide, clique sur le lien **uploading an existing file**.
3. Ouvre le dossier dézippé, sélectionne **tout son contenu** (pas le dossier lui-même) et glisse-le dans la fenêtre de GitHub.
4. En bas, clique sur **Commit changes**.

**Vérifie le fichier `.pages.yml`.** Son nom commence par un point, donc ton ordinateur le cache et il peut ne pas avoir été envoyé. S'il n'apparaît pas dans la liste des fichiers du dépôt :

1. Clique sur **Add file** puis **Create new file**.
2. Nom du fichier : `.pages.yml`
3. Colle tout le contenu du fichier `pages-cms-config.txt` (ouvre-le avec un éditeur de texte).
4. Clique sur **Commit changes**.

## 4. Mettre le site en ligne

1. Dans le dépôt, va dans **Settings** puis **Pages** (menu de gauche).
2. Sous **Build and deployment**, choisis **Deploy from a branch**, puis la branche **main** et le dossier **/ (root)**. Clique sur **Save**.
3. Attends une à deux minutes. Le site est en ligne sur `https://ton-nom-utilisateur.github.io`.

Si le site ne s'affiche pas, ouvre l'onglet **Actions** du dépôt : chaque mise en ligne y apparaît, avec une croix rouge en cas d'erreur. Envoie-moi le message d'erreur et je corrige.

## 5. Brancher l'éditeur Pages CMS

1. Va sur app.pagescms.org et connecte-toi avec ton compte GitHub.
2. Autorise Pages CMS à accéder à ton dépôt du site quand il te le demande.
3. Ouvre le dépôt dans Pages CMS. Le menu affiche : **Brèves**, **Réglages du site**, **L'épopée**, **La galerie des tifos**, **Le lexique**, **Les chants**, **Pages fixes**.

## 6. Premiers réglages

Dans **Réglages du site** : ton nom de plume, ton slogan, tes liens Instagram et X. Enregistre.

Dans **Pages fixes** : complète **À propos** et **Mentions légales** (les passages entre crochets).

---

## Au quotidien : écrire une brève

1. Dans Pages CMS, ouvre **Brèves** et crée une nouvelle entrée.
2. Remplis le formulaire : titre, date du match, compétition, adversaire, score, buteurs, chapeau, photo, notes du virage.
3. Écris le texte dans l'éditeur. Le bouton **citation** met une phrase en exergue, en grandes capitales.
4. Enregistre. La brève est en ligne environ une minute plus tard, en tête de l'accueil.

**Garder un brouillon** : décoche **Publiée** avant d'enregistrer. La brève est sauvegardée mais n'apparaît pas sur le site. Recoche la case quand elle est prête.

**Modifier une brève** : ouvre-la dans la liste, change ce que tu veux, enregistre.

**Mettre à jour l'épopée** : dans **L'épopée**, change la phrase de chaque chapitre (« Leader à la trêve… »). Le lien vers le dernier épisode se met à jour tout seul, et la page /epopee/ liste tous les épisodes de chaque compétition.

**Ajouter un mot au lexique** : dans **Le lexique**, ajoute une ligne. Le mot apparaît sur la page /lexique/, à sa lettre. Coche « Afficher aussi sur l'accueil » pour le montrer en page d'accueil (huit mots au maximum).

**Faire un lien vers le lexique dans une brève** : sélectionne le mot dans le texte, clique sur le bouton lien et colle l'adresse `/lexique/#` suivie du mot, en minuscules, sans accent et avec des tirets à la place des espaces. Exemples : `/lexique/#craquage`, `/lexique/#deplacement`, `/lexique/#douzieme-homme`.

**Les pages du menu** : chaque rubrique a sa propre page : /breves/, /epopee/, /barometre/, /tifos/, /lexique/, /chants/, /premiere-fois-au-virage/ et /rouge-et-bleu/. L'accueil n'en montre qu'un extrait, avec un lien vers la page complète. Tout se met à jour tout seul à partir de Pages CMS.

**Le baromètre** (/barometre/) se calcule tout seul à partir des notes de chaque brève. Écris toujours le nom de l'homme du soir de la même façon, sinon il compte pour deux joueurs. La saison suivie est celle indiquée dans **L'épopée**.

**Les images de partage** : quand on partage une brève sur WhatsApp, X ou Instagram, une image apparaît avec le titre, le score et la note du virage. Elle est fabriquée toute seule à chaque mise en ligne : tu n'as rien à faire. Si tu ajoutes une photo principale à la brève, elle sert de fond à l'image.

**Ajouter un tifo** : dans **La galerie des tifos**, ajoute une fiche avec ta photo. Sans photo, le texte « affiché » apparaît en grand à la place. La page /tifos/ montre toute la galerie ; l'accueil, les trois premiers tifos de la liste (change l'ordre en faisant glisser les fiches).

**Ajouter un chant** : dans **Les chants**, ajoute une fiche (nom, air d'origine, quand on le chante, son histoire). Raconte le chant avec tes mots, sans recopier les paroles. Le carnet complet est sur la page /chants/ ; l'accueil montre les trois premiers chants. Chaque chant a sa propre adresse, comme les mots du lexique : `/chants/#o-ville-lumiere`, `/chants/#tous-ensemble-on-chantera`.

**Le jeu Rouge et Bleu** (/rouge-et-bleu/) : un jeu quotidien. Chaque jour à minuit, le site tire 10 duels dans la banque, les mêmes pour tout le monde : 2 records du club, 2 records de joueur, 2 histoire, 2 économie, 1 identité, 1 fun fact, et un piège en dernier. Une fois la partie finie, la mort subite enchaîne les duels déjà parus jusqu'à la première erreur. La banque se gère dans **Le jeu : Rouge et Bleu** :

- **Ajoute toujours les nouveaux duels à la fin de la liste.** Le site les prend dans l'ordre, sans répétition tant qu'il en reste. Ne réordonne pas et ne supprime pas les anciens : ça changerait les parties déjà jouées.
- **Dix duels par jour**, donc environ 70 par semaine. Garde à peu près cette répartition : 2 records du club, 2 records de joueur, 2 histoire, 2 économie, 1 identité et 1 fun fact pour 1 piège.
- **Piège** : coche la case pour un duel à l'écart serré ou à la réponse qui surprend. Il en faut un par jour.
- **Qui gagne ?** : « plus grand » si le plus grand nombre l'emporte, « plus petit » pour le plus petit nombre ou la date la plus ancienne.
- **Valeur** : un nombre (`200`, `836,1`) ou une date au format `1982-05-15`. Les deux valeurs doivent être différentes, sinon il n'y a pas de gagnant et la mise en ligne s'arrête avec un message qui dit quel duel corriger.
- **Texte affiché** (facultatif) : ce que voit le joueur à la place de la valeur, par exemple `6-0` ou `mai 1982`.
- **Une source par duel**, avec son lien. Pour un palmarès qui bouge encore (titres, matchs d'un joueur en activité), écris la date dans l'unité : « titres, au 28 novembre 2026 ».
- **Le premier jour du jeu** ne se change pas : les numéros des jours et les parties déjà jouées en dépendent.

Quand la banque est vidée, elle recommence au début : le jeu ne s'arrête jamais, mais les duels reviennent. Pour savoir jusqu'à quand tu as des duels inédits, ouvre `/rouge-et-bleu/?test` : la date s'affiche en bas du jeu, avec un lien « Effacer ma partie du jour » pour rejouer pendant tes essais.

**L'icône du site** (« Vd'A », l'apostrophe en bande Hechter) s'affiche dans les onglets, les favoris et les résultats Google. Ses fichiers sont `favicon.ico` et le dossier `assets/icones/` : n'en change pas les noms, Google les retient. Après un changement, Google met de quelques jours à quelques semaines à afficher la nouvelle icône.

**Photos** : remplis toujours le champ de description (ou la légende) : c'est ce que lisent les personnes malvoyantes et Google. Utilise tes propres photos, ou celles dont l'auteur t'a donné l'accord. Pas de captures d'écran de comptes Instagram ou X.

---

## Plus tard

**Ton nom de domaine** (par exemple vudauteuil.fr) : achète-le chez un registraire français, puis indique-le dans **Settings > Pages > Custom domain** sur GitHub. GitHub affiche la marche à suivre.

**La newsletter (Brevo)** : dans Brevo, copie le lien de partage (« URL hébergée ») de ton formulaire d'inscription, puis colle-le dans **Réglages du site**, champ « Lien d'inscription à la newsletter ». Un champ e-mail apparaît alors sur l'accueil (bloc « Le coup de sifflet final, dans ta boîte ») et sous chaque brève (bloc « Ne ratez pas le prochain numéro »), avec le lien du menu et le paragraphe « Newsletter » des mentions légales. Aucun script Brevo n'est chargé sur le site : un petit script du site (`assets/js/inscription.js`) envoie seulement l'adresse à Brevo, en arrière-plan. Le lecteur reste sur la page et lit « La Brève dans la Boîte », avec un bouton vers sa messagerie quand elle est connue (Gmail, Proton, Outlook, Orange, Free, SFR…). Brevo envoie ensuite l'e-mail de confirmation depuis contact@vudauteuil.fr. Le lien de cet e-mail ramène sur la page **/bienvenue/** du site : dans Brevo, formulaire d'inscription, réglage de la double confirmation, l'URL de redirection doit être `https://vudauteuil.fr/bienvenue/`. Le texte de cet e-mail se modifie dans Brevo (Marketing > Templates, « Vu d'Auteuil · Confirmation d'inscription ») ; une copie de référence est gardée dans `_emails/confirmation-inscription.html`. Le logo en tête de l'e-mail est l'image `https://vudauteuil.fr/assets/email/logo.png` ; si tu changes le nom du site, lance `python scripts/images_partage.py --logo-email` pour la refaire. Ce paragraphe annonce qu'aucun pixel ne mesure l'ouverture des e-mails : garde donc activé, dans Brevo, le consentement au suivi par pixel par contact, avec « Non » pour les contacts au consentement inconnu.

**La mesure d'audience (Wysistat)** : dans **Réglages du site**, champ « Mesure d'audience : nom du compte Wysistat ». Colle le nom de ton compte, c'est-à-dire le mot entre apostrophes après `_setNom` dans le marqueur Wysistat pour site web. Le marqueur se pose alors sur toutes les pages, et les mentions légales décrivent la mesure avec le module qui permet de la refuser. Vide le champ pour tout arrêter : les mentions légales l'indiquent alors d'elles-mêmes. N'ajoute jamais d'adresse e-mail ni d'identifiant de visiteur au marqueur : c'est ce qui le dispense de bandeau de cookies.

**Changer le nom ou le logo** : dans **Réglages du site**, champs « Logo, début » et « Logo, fin ». Le nom technique du site est dans `_config.yml`, ligne `title`.

**Changer les couleurs** : en haut du fichier `assets/css/style.css`.

---

## Comment le site est mis en ligne

Depuis novembre 2026, c'est un petit programme de GitHub qui construit le site à chaque enregistrement (fichier `.github/workflows/site.yml`) : il fabrique les images de partage, puis le site, puis le met en ligne. Chaque mise en ligne apparaît dans l'onglet **Actions** du dépôt.

Réglage à faire une seule fois : **Settings > Pages > Build and deployment > Source : GitHub Actions**.

Si une mise en ligne échoue, une croix rouge apparaît dans l'onglet **Actions** et le site reste tel qu'il était. Envoie-moi le message d'erreur et je corrige.
