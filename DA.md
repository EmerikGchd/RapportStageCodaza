# Direction artistique : relevé de la charte Codaza

Relevé fait le **19/12/2026** sur **codaza.fr**, pour que le rapport (site 3D et PDF) soit immédiatement reconnaissable comme un document Codaza. Toutes les valeurs sont dans [`assets/design-tokens.css`](assets/design-tokens.css) : aucune couleur ni police n'est écrite ailleurs.

## Méthode

1. **Pages analysées** : accueil `https://codaza.fr/`, page agence `https://codaza.fr/lagence-codaza/`, landing page métier `https://codaza.fr/lp/couvreur/` (ainsi que `/lp/paysagiste/`, `/lp/pisciniste/` et `/lp/batiment/`, qui existent ; `/lp/restaurant/` et `/lp/architecte/` répondent 404).
2. **CSS source** : le site est construit avec WordPress + Bricks + **Automatic.css** (ACSS). Les variables de la charte sont dans `wp-content/uploads/automatic-css/automatic.css` et `automatic-bricks.css`, complétées par 9 blocs `<style>` en ligne dans la page d'accueil.
3. **Styles calculés** : un navigateur headless (Playwright, 1440 × 900 et 390 × 844) a relevé `getComputedStyle` des titres, paragraphes, boutons, ainsi que les couleurs, dégradés, rayons et ombres les plus fréquents de chaque page.
4. **Captures de référence** : accueil et landing page couvreur, en ordinateur et en mobile (gardées hors du dépôt, elles serviront aux comparaisons des phases 2 et 3).

Remarque : le site applique une limite de débit (HTTP 429 « Ralentissez », TigerProtect d'o2switch). Les pages ont été lues une à une, avec des pauses.

## Couleurs

| Variable | Valeur | Où je l'ai trouvée |
|---|---|---|
| `--cz-primary` | `#827DFF` | `automatic.css` : `--primary` / `--primary-hex`. Le violet Codaza : mots-clés des titres, lien actif du menu, bordure des boutons secondaires, icônes. |
| `--cz-primary-semi-light` | `#524DFF` | `automatic.css` : `--primary-semi-light` |
| `--cz-primary-light` | `#B5B3FF` | `automatic.css` : `--primary-light` |
| `--cz-primary-hover` | `#D3D1FF` | `automatic.css` : `--primary-hover` |
| `--cz-primary-ultra-light` | `#E6E5FF` | `automatic.css` : `--primary-ultra-light` (texte des boutons au survol) |
| `--cz-primary-dark` | `#040080` | `automatic.css` : `--primary-dark` ; style calculé de la section sombre de `/lp/couvreur/` (`radial-gradient(circle, #110C2B 0%, #040080 70%)`) |
| `--cz-base` | `#110C2B` | `automatic.css` : `--base` / `--base-hex`. Le navy Codaza : début du dégradé des titres, logo, fonds sombres. |
| `--cz-base-dark` | `#281C63` | `automatic.css` : `--base-dark` (dernier arrêt du dégradé des boutons) |
| `--cz-base-semi-dark` | `#38278B` | `automatic.css` : `--base-semi-dark` (arrêt du dégradé des boutons) |
| `--cz-base-semi-light` | `#8474D8` | `automatic.css` : `--base-semi-light` |
| `--cz-base-light` | `#CAC3EE` | `automatic.css` : `--base-light` |
| `--cz-base-ultra-light` | `#EDEBF9` | `automatic.css` : `--base-ultra-light` |
| `--cz-violet-profond` | `#392891` | style en ligne de l'accueil : `--btn-background-hover` ; dégradé `linear-gradient(#110C2B, #392891)` |
| `--cz-violet-moyen` | `#4C39A6` | style en ligne de l'accueil : `--btn-background-hover` |
| `--cz-lueur-violette` | `#631ED8` | style calculé de `/lp/couvreur/` : `radial-gradient(circle at 50% 0%, #110C2B 45%, #631ED8 78%, #D283FF 90%, #FFEEFF 98%)` |
| `--cz-lueur-mauve` | `#D283FF` | même dégradé |
| `--cz-lueur-rose` | `#FFEEFF` | même dégradé |
| `--cz-lavande` | `#C9C4FF` | style calculé de `/lp/couvreur/` : `linear-gradient(90deg, #FFFFFF 0%, #C9C4FF 100%)` |
| `--cz-blanc` | `#FFFFFF` | `automatic.css` : `--white` ; fond de toutes les pages |
| `--cz-texte` | `#595959` | style calculé du `body` (couleur du corps de texte) = `--neutral-semi-dark` |
| `--cz-texte-fort` | `#404040` | `automatic.css` : `--neutral-dark` ; texte fréquent sur `/lp/couvreur/` |
| `--cz-texte-doux` | `#A6A6A6` | `automatic.css` : `--neutral-semi-light` |
| `--cz-encre-douce` | `#4A4661` | style calculé de `/lp/couvreur/` (66 éléments, texte secondaire) |
| `--cz-neutre` | `#ADADAD` | `automatic.css` : `--neutral` |
| `--cz-gris-clair` | `#F7F7F7` | `automatic.css` : `--neutral-ultra-light` ; fond des cartes d'avis de `/lp/couvreur/` |
| `--cz-trait` | `#DDDEDF` | style calculé : couleur de bordure la plus fréquente (accueil et LP) |
| `--cz-etoile` | `#E9A23B` | style calculé de `/lp/couvreur/` : étoiles des avis clients |

Relevées mais **non reprises** : `#34D7A1` (vert, 6 éléments de `/lp/couvreur/`, usage non identifié), `#4F47D6` et `#605BBF` (variantes ponctuelles de violet), noir `#000` (textes techniques de Bricks).

### Dégradés

| Variable | Valeur | Où |
|---|---|---|
| `--cz-degrade-titre` | `linear-gradient(90deg, #110C2B 0%, #827DFF 107.58%)` | style calculé des `h1`, `h2`, `h3` : **tous les grands titres sont en texte dégradé navy → violet** (`background-clip: text`) |
| `--cz-degrade-bouton` | `radial-gradient(72.94% 72.94% at 50% 0%, #827DFF 0%, #38278B 78.74%, #281C63 91.34%)` | `automatic.css` : `--btn-background` ; style calculé de « Je contacte Codaza », « Mon audit gratuit » |
| `--cz-degrade-bouton-survol` | `radial-gradient(72.94% 72.94% at 50% 0%, #4C39A6 0%, #392891 21.26%, #110C2B 100%)` | style en ligne de l'accueil : `--btn-background-hover` |
| `--cz-degrade-sombre` | `radial-gradient(circle at 50% 0%, #110C2B 45%, #631ED8 78%, #D283FF 90%, #FFEEFF 98%)` | section sombre de `/lp/couvreur/` |
| `--cz-degrade-nuit` | `linear-gradient(#110C2B 0%, #392891 100%)` | style calculé (accueil et LP) |
| `--cz-degrade-clair` | `linear-gradient(90deg, #FFFFFF 0%, #C9C4FF 100%)` | style calculé de `/lp/couvreur/` |
| `--cz-degrade-halo` | recomposé | **seule valeur reconstruite** : le halo violet en bas des en-têtes de codaza.fr est une image de fond. Je l'ai recomposé avec les couleurs relevées (blanc → `#E6E5FF` → `#C9C4FF`, lueur `#827DFF` et `#D283FF`). |

## Polices

| Variable | Valeur | Où |
|---|---|---|
| `--cz-police-titre` | **Space Grotesk**, graisses 400 et 500 | `@font-face` en ligne de l'accueil (`space-grotesk-v22-latin-regular.woff2`, `-500.woff2`) ; style calculé de tous les `h1`–`h3`, des chiffres clés (« 4,7/5 », « +200 ») et des surtitres |
| `--cz-police-texte` | **Plus Jakarta Sans**, graisses 400 et 600 | `@font-face` en ligne (`plus-jakarta-sans-v12-latin-regular.woff2`, `-600.woff2`) ; style calculé du `body` et des boutons |
| `--cz-graisse-titre` | 500 | `automatic.css` : `--heading-font-weight: 500` |
| `--cz-graisse-bouton` | 600 | `automatic.css` : `--btn-font-weight: 600` |

Les fichiers de polices du rapport ne sont **pas** copiés de codaza.fr : ce sont les mêmes familles, sous licence SIL OFL 1.1, prises dans les paquets npm `@fontsource/space-grotesk` et `@fontsource/plus-jakarta-sans` (licences dans `assets/fonts/`). Elles sont hébergées dans le dépôt : aucun appel à un CDN.

### Tailles relevées (styles calculés, 1440 px)

| Élément | Valeur sur codaza.fr | Variable |
|---|---|---|
| `h1` de l'accueil | 63,95 px, interligne 66,16 px, graisse 500 | `--cz-taille-h1` (max 4rem), `--cz-interligne-titre` |
| `h1` des LP, `h2` de section | 47,98 px | `--cz-taille-h2` (max 3rem) |
| `h2` secondaire | 35,99 px | — |
| `h3` de carte | 20,8 px | `--cz-taille-h3` |
| Surtitre (`h2` « Agence web à Saint-Étienne ») | 16 px, espacement 1,52 px, Space Grotesk 400 | `--cz-surtitre-espacement` |
| Corps de texte | 16 px / 23,15 px, Plus Jakarta Sans 400 | `--cz-taille-texte`, `--cz-interligne-texte` |
| Texte des cartes | 12 px | `--cz-taille-petit` |

## Formes

| Variable | Valeur | Où |
|---|---|---|
| `--cz-rayon-pilule` | 999 px | `--btn-border-radius: var(--radius-circle)` (calculé : 720 px) : **tous les boutons sont des pilules** |
| `--cz-rayon-m` | 12 px | `--radius` / `--radius-m` ; rayon le plus fréquent (cartes, 118 éléments sur la LP) |
| `--cz-rayon-carte` | 22 px | style calculé des cartes de prestations |
| `--cz-rayon-s`, `-l`, `-xl`, `-xxl`, `-xs` | 8 / 18 / 27 / 40,5 / 5,33 px | `automatic.css` |
| `--cz-ombre-carte` | `0 10px 25px -5px rgb(0 0 0 / .2), 0 8px 10px -6px rgb(0 0 0 / .1)` | style calculé de l'accueil |
| `--cz-ombre-douce` | `0 10px 24px -16px rgb(17 12 43 / .35)` | style calculé de `/lp/couvreur/` (cartes du quiz) |
| `--cz-ombre-contour` | `0 0 0 1px rgb(17 12 43 / .08)` | style calculé de `/lp/couvreur/` |
| `--cz-ombre-l` | `0 0 60px rgb(0 0 0 / .2)` | `automatic.css` : `--box-shadow-l` |
| `--cz-verre-flou` | `blur(16px) saturate(180%)` | style en ligne : `backdrop-filter` des cartes du héros |
| `--cz-verre-fond`, `--cz-verre-bord` | `rgb(181 179 255 / .1)`, `rgb(255 255 255 / .2)` | style calculé des cartes en verre du héros (« 4,7/5 », « +200 ») |

### Voiles translucides

`--cz-voile-blanc` (blanc à 72 %), `--cz-voile-blanc-fort` (blanc à 86 %), `--cz-voile-nuit` (`#110C2B` à 45 %) et `--cz-voile-violet` (`#827DFF` à 16 %) : des couleurs de la palette avec de la transparence, pour les cartes et la barre posées sur la scène 3D et le fond du plan. Elles reprennent les cartes en verre du héros de codaza.fr.

### Matières de la scène 3D : les locaux

La 3D s'inspire des photos des locaux publiées sur codaza.fr (accueil et page « L'agence », relevées le 22/12/2026). Les photos servent de référence : elles ne sont pas copiées dans le dépôt. Les teintes `--loc-*` ont été relevées à la pipette, puis ajustées à l'œil pour corriger la balance des blancs et l'exposition.

| Ce qu'on voit sur les photos | Dans la 3D | Variables |
|---|---|---|
| Murs crème, plafond et fenêtres PVC blancs, radiateurs, vue sur des immeubles clairs et des toits de tuiles | Couloir et salles, vue dessinée par la fenêtre | `--loc-mur`, `--loc-plafond`, `--loc-ciel`, `--loc-tuile` |
| Parquet clair | Sol | `--loc-parquet` |
| Salle de réunion : table laquée, chaises beiges à cannelures, plante en pot gris, gourde noire | Salle 02 | `--loc-laque`, `--loc-velours`, `--loc-gres` |
| Bureau en noyer à pieds inclinés, fauteuil noir en résille, bras d'écran | Salles 10 et 16 | `--loc-noyer`, `--loc-noir`, `--loc-acier` |
| Bureaux des développeurs : plateau clair, caissons noirs, cactus, canard en plastique | Salles 03 à 09, 12 et 14 | `--loc-chene`, `--loc-terre`, `--loc-canard` |
| Coin café : tasseaux de bois, étagères, machine à café | Salles 06, 10 et 13, couloir | `--loc-tasseau` |
| Fresque « Ensemble pour atteindre les sommets du digital » et ses étoiles en relief | Hall, salle 01 et sortie | `--3d-fresque-haut`, `--3d-fresque-bas` (couleurs de la charte) |

Les bois, le sol, le tissu et le relief des murs viennent de photos de matières, et une partie des objets (plantes, canard, fauteuil, meuble bas, horloge…) de modèles 3D numérisés, tous sous licence CC0 : voir `assets/SOURCES-3D.md`. Les baies de serveurs sont modélisées dans `js/serveurs.js`.

La disposition des pièces et le reste du mobilier (baie de serveurs, coffre, bibliothèque…) sont imaginés pour illustrer chaque partie du rapport : ce n'est pas un plan des vrais locaux.

### Boutons

- **Principal** : pilule, fond `--cz-degrade-bouton`, texte blanc, Plus Jakarta Sans 600 16 px, padding 12 px 24 px ; au survol `--cz-degrade-bouton-survol`.
- **Secondaire** (« Je découvre les services ») : pilule transparente, bordure 2 px `#827DFF`, texte `#827DFF`.

## Ce qui fait l'identité Codaza (à reproduire)

- Fond **blanc**, beaucoup d'air, puis un **halo violet-mauve** en bas des en-têtes.
- **Titres en Space Grotesk 500, dégradé navy → violet**, souvent avec un mot-clé plus violet.
- **Boutons pilule** au dégradé radial violet → navy.
- Cartes en **verre dépoli** sur le halo, cartes blanches ou gris très clair ailleurs, rayon 12 à 22 px.
- **Section sombre** navy avec une lueur violette, mauve et rose sur les bords.
- Décors : l'**étoile à quatre branches** violette, le **X arrondi**, la **flèche en papier**, de fins contours circulaires, le grand mot « codaza » en contour.
- Le logo : le **« 7. »** stylisé + « codaza » en minuscules, navy.
- Ton des textes : direct, vouvoiement, « pas de jargon inutile ni de promesses creuses » ; valeurs affichées : sportivité, réactivité, proximité, qualité.

## Accessibilité

Le violet `#827DFF` sur blanc a un contraste d'environ 3:1 : il est réservé aux grands titres, aux icônes et aux décors. Pour un **texte courant** en violet (liens), le rapport utilise `--accent-texte` = `#38278B` (`--base-semi-dark`), lisible en AA.

## Logo

Le logo n'est **pas** téléchargé. Emplacement prévu : `assets/logo-codaza.svg` (à fournir). Tant qu'il manque, le site et le PDF affichent le mot « codaza » en Space Grotesk 500 navy.
