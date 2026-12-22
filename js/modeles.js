// Modèles 3D numérisés (Poly Haven, CC0) : chargés à la demande, une seule fois chacun.
// Chaque modèle est recentré, posé sur y = 0 (ou plaqué contre z = 0 avec `mur`) et mis à l'échelle.

import * as THREE from "../vendor/three/three.module.js";
import { GLTFLoader } from "../vendor/three/addons/loaders/GLTFLoader.js";

export function creerModeles({ anisotropie = 4, onCharge = () => {} }) {
  const chargeur = new GLTFLoader(), fichiers = new Map();
  let attente = 0;
  const ouvrir = (nom) => {
    if (!fichiers.has(nom)) {
      fichiers.set(nom, chargeur.loadAsync(new URL(`../assets/modeles/${nom}.glb`, import.meta.url).href).then(({ scene }) => {
        scene.traverse((o) => {
          if (!o.isMesh) return;
          o.castShadow = o.receiveShadow = true;
          if (o.material.map) o.material.map.anisotropy = anisotropie;
        });
        return scene;
      }));
    }
    return fichiers.get(nom);
  };

  // `hauteur` ou `largeur` en mètres ; `garder` : ne prendre que certaines pièces du fichier.
  const modele = (nom, { hauteur, largeur, garder, mur = false } = {}) => {
    const g = new THREE.Group();
    g.userData.mobile = true; // arrive après coup : jamais fusionné avec le reste
    attente++;
    ouvrir(nom).then((source) => {
      const o = source.clone(true);
      for (const p of [...o.children]) if (garder && !garder.test(p.name)) o.remove(p);
      const b = new THREE.Box3().setFromObject(o), t = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3());
      const e = hauteur ? hauteur / t.y : largeur ? largeur / t.x : 1;
      o.position.set(-c.x, mur ? -c.y : -b.min.y, mur ? -b.min.z : -c.z);
      const cadre = new THREE.Group();
      cadre.scale.setScalar(e);
      cadre.add(o);
      g.add(cadre);
    }).catch((e) => console.warn(`Modèle « ${nom} » indisponible :`, e.message)).finally(() => {
      attente--;
      onCharge();
    });
    return g;
  };
  return { modele, enAttente: () => attente };
}
