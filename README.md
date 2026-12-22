# Dans les couloirs de Codaza

Rapport de stage d'**Emerik Guichard**, BTS SIO option SLAM (2ᵉ année), lycée George Brassens.
Stage chez **Codaza**, agence digitale à Saint-Étienne, du 9 au 27 novembre 2026. Tuteur : Nicolas, fondateur.

Le rapport existe sous deux formes, qui partagent le même contenu :

- **un site 3D** : on avance dans des locaux inspirés des photos de l'agence Codaza, chaque porte ouvre une salle, c'est-à-dire une partie du rapport. Une version simple en 2D, accessible et légère, est toujours disponible (bouton « Version simple ») ;
- **un PDF classique** : [`rapport-stage-emerik-guichard.pdf`](rapport-stage-emerik-guichard.pdf), avec page de garde, sommaire paginé, parties numérotées, en-têtes et pieds de page.

![Aperçu du site 3D](captures/apercu-site.png)

Le site est 100 % statique (HTML, CSS, modules JavaScript ES), sans étape de build : il fonctionne tel quel sur GitHub Pages.

## Arborescence

```
.
├── index.html                  Site : scène 3D + version simple
├── print.html                  Version imprimable (source du PDF)
├── da.html                     Aperçu de la palette Codaza
├── DA.md                       Relevé de la charte Codaza (source de chaque couleur et police)
├── rapport-stage-emerik-guichard.pdf
├── content/
│   ├── rapport.js              ← LE contenu du rapport (source unique)
│   └── team.json               Équipe Codaza (organigramme)
├── assets/
│   ├── design-tokens.css       Toutes les couleurs, polices, rayons et ombres (--cz-*, --3d-*)
│   └── fonts/                  Polices auto-hébergées (licence OFL)
├── css/
│   ├── site.css                Styles du site
│   └── print.css               Mise en page A4 du PDF
├── js/
│   ├── main.js                 Démarrage, modes 3D / simple, plan, navigation
│   ├── scene.js                Couloir, portes, salles, lumière et caméra (Three.js)
│   ├── details.js              Aménagement de chaque salle
│   ├── mobilier.js             Bureaux, chaises, plantes, écrans… modélisés d'après les photos
│   ├── matieres.js             Matières (parquet, noyer, velours…)
│   ├── modeles.js              Chargement des modèles 3D numérisés
│   ├── serveurs.js             Baies de serveurs
│   ├── ecrans.js               Images des écrans, tableaux, affiches et fresque
│   ├── fusion.js               Regroupement des objets fixes (performances)
│   ├── render.js, schemas.js, texte.js   Rendu HTML partagé (site et PDF)
│   └── print.js                Construction de la version imprimable
├── scripts/generer-pdf.mjs     Génération du PDF (Playwright)
├── scripts/version.mjs         Version anti-cache des fichiers (npm run version:fichiers)
├── vendor/three/               Three.js copié dans le dépôt (aucun CDN)
├── captures/                   Captures d'écran
└── package.json                Outils de développement uniquement (PDF)
```

## Modifier le contenu

Tout le texte est dans **`content/rapport.js`** : les métadonnées (`meta`), le pipeline, la cascade et la liste des `salles`. Chaque salle a une plaque, un titre, une accroche et une liste de blocs (`texte`, `intertitre`, `liste`, `chiffres`, `etapes`, `schema`, `exemple`, `encadre`, `pannes`, `competences`, `telechargement`).

- Dans le texte : `**gras**`, `` `code` ``. Les mentions `[À COMPLÉTER : …]` et `[À VÉRIFIER : …]` sont surlignées pour être repérées facilement.
- Le site 3D, la version simple et le PDF lisent ce même fichier : une modification apparaît partout. Pensez seulement à **régénérer le PDF**.
- L'équipe de l'organigramme est dans `content/team.json`.
- Pour afficher le logo officiel : déposez `assets/logo-codaza.svg` puis renseignez `meta.logo: "assets/logo-codaza.svg"`.
- Les couleurs se changent uniquement dans `assets/design-tokens.css`.

Pour voir le site en local (les modules ES ne se chargent pas en `file://`) :

```bash
python3 -m http.server 8000
```

puis ouvrir <http://localhost:8000>. Ajouter `?qualite-haute` à l'adresse désactive la baisse automatique de qualité de la 3D.

## Régénérer le PDF

Node.js 18 ou plus récent est nécessaire. npm ne sert qu'à cette étape, jamais au site.

```bash
npm install
```

```bash
npx playwright install chromium
```

```bash
npm run pdf
```

Le script ouvre `print.html` dans Chromium, calcule les numéros de page du sommaire, puis écrit `rapport-stage-emerik-guichard.pdf` à la racine. Pensez à le commiter. La commande met aussi à jour la version des fichiers dans les pages HTML ; après une modification du CSS ou du JS sans refaire le PDF, lancer `npm run version:fichiers`.

## Publier avec GitHub Pages

1. Sur GitHub, ouvrir le dépôt puis **Settings → Pages**.
2. Dans « Build and deployment », choisir **Source : Deploy from a branch**.
3. Choisir la branche **`main`** et le dossier **`/ (root)`**, puis **Save**.
4. Après une à deux minutes, le site est en ligne à l'adresse <https://emerikgchd.github.io/RapportStageCodaza/>.

## Confidentialité

Le site est public : aucun nom de prospect, aucune adresse email, aucun numéro de téléphone, aucune clé, aucune URL de webhook, aucun identifiant de feuille ou de compte. Les exemples (« Boulangerie X », « Paysagiste Y ») sont fictifs. Seuls les prénoms et rôles de l'équipe Codaza apparaissent.

## Crédits

- Contenu : Emerik Guichard, d'après le projet Acquisition_Auto réalisé chez Codaza.
- Identité visuelle : relevée sur codaza.fr (voir `DA.md`).
- 3D : [Three.js](https://threejs.org) (licence MIT), copié dans `vendor/three/`.
