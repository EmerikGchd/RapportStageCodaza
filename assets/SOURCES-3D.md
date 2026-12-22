# Modèles et matières 3D

Tout vient de [Poly Haven](https://polyhaven.com), sous licence [CC0](https://polyhaven.com/license) (domaine public : usage et redistribution libres, sans obligation de citer). Les auteurs sont cités par courtoisie.

Les modèles ont été téléchargés en 1K puis allégés avec `gltf-transform` (géométrie simplifiée et quantifiée, textures WebP). Le site ne charge que ceux de la salle visitée.

## Modèles (`assets/modeles/`)

| Fichier | Modèle | Auteur |
|---|---|---|
| `cardboard_box_01.glb` | [Cardboard Box 01](https://polyhaven.com/a/cardboard_box_01) | Rahul Chaudhary |
| `circuit_board.glb` | [Circuit Board](https://polyhaven.com/a/circuit_board) | Benny Weimer |
| `clipboard.glb` | [Clipboard](https://polyhaven.com/a/clipboard) | ProgrammerOnCoffee |
| `drawer_cabinet.glb` | [Drawer Cabinet](https://polyhaven.com/a/drawer_cabinet) | Ulan Cabanilla |
| `modern_arm_chair_01.glb` | [Modern Arm Chair 01](https://polyhaven.com/a/modern_arm_chair_01) | Vibrant Nordic |
| `modern_ceiling_lamp_01.glb` | [Modern Ceiling Lamp 01](https://polyhaven.com/a/modern_ceiling_lamp_01) | James Ray Cock |
| `modern_wooden_cabinet.glb` | [Modern Wooden Cabinet](https://polyhaven.com/a/modern_wooden_cabinet) | Patrik Pangerl |
| `pachira_aquatica_01.glb` | [Pachira Aquatica 01](https://polyhaven.com/a/pachira_aquatica_01) | Rob Tuytel, Rico Cilliers |
| `potted_plant_02.glb` | [Potted Plant 02](https://polyhaven.com/a/potted_plant_02) | Rico Cilliers |
| `potted_plant_04.glb` | [Potted Plant 04](https://polyhaven.com/a/potted_plant_04) | James Ray Cock |
| `power_box_01.glb` | [Power Box 01](https://polyhaven.com/a/power_box_01) | Rico Cilliers, Yann Kervran |
| `rubber_duck_toy.glb` | [Rubber Duck Toy](https://polyhaven.com/a/rubber_duck_toy) | Plat251 |
| `security_camera_02.glb` | [Security Camera 02](https://polyhaven.com/a/security_camera_02) | Garrison Gager, Yann Kervran |
| `stationery_supplies.glb` | [Stationery Supplies](https://polyhaven.com/a/stationery_supplies) | Mateusz Sadek |
| `wall_clock.glb` | [Wall Clock](https://polyhaven.com/a/wall_clock) | PierreB3D |

## Matières (`assets/matieres/`)

| Fichiers | Texture | Auteur |
|---|---|---|
| `parquet*.webp` | [Laminate Floor 02](https://polyhaven.com/a/laminate_floor_02) | Dario Barresi, Charlotte Baglioni |
| `chene.webp` | [Oak Veneer 01](https://polyhaven.com/a/oak_veneer_01) | Jenelle van Heerden |
| `noyer.webp` | [Walnut Veneer](https://polyhaven.com/a/walnut_veneer) | Jenelle van Heerden |
| `tissu-relief.webp` | [Poly Wool Herringbone](https://polyhaven.com/a/poly_wool_herringbone) | colormass, Rico Cilliers |
| `mur-relief.webp` | [Painted Plaster Wall](https://polyhaven.com/a/painted_plaster_wall) | Amal Kumar |

Les couleurs des bois et du sol sont ramenées à celles de `assets/design-tokens.css` au chargement.

## Ajouter un modèle

Déposer un fichier `.glb` dans `assets/modeles/`, puis l'appeler dans `js/details.js` : `mettre(K.modele("nom-du-fichier", { hauteur: 1.2 }), x, y, z)`. Vérifier d'abord que sa licence autorise la redistribution, car le dépôt est public.
