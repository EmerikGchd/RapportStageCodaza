// Matières réalistes de la scène : peinture, parquet, noyer, velours, plantes…
// Les teintes viennent des photos des locaux (variables --loc-*) et de la charte (--cz-*).
// Les textures (fil du bois, lames de parquet, tissu) sont dessinées dans des canvas : aucune image à charger.

import * as THREE from "../vendor/three/three.module.js";

// Hasard reproductible : la scène est identique à chaque visite.
export function hasard(graine = 1) {
  let a = graine * 7919;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function toile(l, h, dessiner) {
  const c = document.createElement("canvas");
  c.width = l;
  c.height = h;
  dessiner(c.getContext("2d"), l, h);
  return c;
}

export function creerMatieres({ css, anisotropie = 4, mobile = false }) {
  const token = (nom) => css.getPropertyValue(nom).trim();
  const couleur = (nom) => new THREE.Color().setStyle(token(nom));
  // Nuance d'un token : k < 0 assombrit, k > 0 éclaircit ; `a` = opacité.
  const nuance = (nom, k = 0, a = 1) => {
    const c = new THREE.Color().setStyle(token(nom), THREE.NoColorSpace);
    c.lerp(new THREE.Color().setStyle(token(k < 0 ? "--loc-noir" : "--cz-blanc"), THREE.NoColorSpace), Math.abs(k));
    return `rgb(${Math.round(c.r * 255)} ${Math.round(c.g * 255)} ${Math.round(c.b * 255)} / ${a})`;
  };
  const texture = (canvas, repete = false) => {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = anisotropie;
    if (repete) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  };

  // Fil du bois, horizontal ; 1 répétition = 1,2 m × 0,6 m (voir projeter()).
  const bois = (nom, contraste, graine) => {
    const t = texture(toile(1024, 512, (x, l, h) => {
      const r = hasard(graine);
      x.fillStyle = token(nom);
      x.fillRect(0, 0, l, h);
      for (let i = 0; i < 260; i++) {
        const y = r() * h, amp = 2 + r() * 9, f = 1 + Math.floor(r() * 2), ph = r() * 6.28;
        x.strokeStyle = nuance(nom, r() < 0.62 ? -0.6 : 0.3, contraste * (0.25 + r() * 0.75));
        x.lineWidth = 0.6 + r() * r() * 5;
        x.beginPath();
        for (let u = 0; u <= l; u += 32) x.lineTo(u, y + Math.sin((u / l) * 6.283 * f + ph) * amp);
        x.stroke();
      }
    }), true);
    return t;
  };
  // Lames de parquet : 2 m × 2 m par répétition.
  const parquet = () => texture(toile(mobile ? 1024 : 2048, mobile ? 1024 : 2048, (x, l, h) => {
    const r = hasard(5), rangs = 14, hr = h / rangs;
    for (let i = 0; i < rangs; i++) {
      const d = r() * l, coupe = l * (0.4 + r() * 0.2);
      for (const [debut, large] of [[d, coupe], [d + coupe, l - coupe]]) {
        const ton = (r() - 0.55) * 0.26, grains = Array.from({ length: 26 }, () => [r(), r(), r(), r()]);
        for (const dec of [0, -l]) {
          const x0 = debut + dec;
          x.save();
          x.beginPath();
          x.rect(x0, i * hr, large, hr);
          x.clip();
          x.fillStyle = nuance("--loc-parquet", ton);
          x.fillRect(x0, i * hr, large, hr);
          for (const [a, b, c, e] of grains) {
            x.strokeStyle = nuance("--loc-parquet", a < 0.65 ? -0.55 : 0.35, 0.05 + c * 0.13);
            x.lineWidth = 0.8 + e * e * 5;
            const y = (i + b) * hr;
            x.beginPath();
            x.moveTo(x0, y);
            x.bezierCurveTo(x0 + large * 0.3, y + (c - 0.5) * 14, x0 + large * 0.6, y - (e - 0.5) * 18, x0 + large, y + (a - 0.5) * 8);
            x.stroke();
          }
          x.strokeStyle = nuance("--loc-parquet", -0.75, 0.55);
          x.lineWidth = l / 1024 * 1.4;
          x.strokeRect(x0, i * hr, large, hr);
          x.restore();
        }
      }
    }
  }), true);
  // Grain de peinture / de tissu, utilisé comme relief.
  const grain = (taille, n) => {
    const t = new THREE.CanvasTexture(toile(taille, taille, (x) => {
      const im = x.createImageData(taille, taille), r = hasard(n);
      for (let i = 0; i < im.data.length; i += 4) {
        im.data[i] = im.data[i + 1] = im.data[i + 2] = 110 + r() * 60;
        im.data[i + 3] = 255;
      }
      x.putImageData(im, 0, 0);
    }));
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  };
  const resille = () => texture(toile(64, 64, (x) => {
    x.fillStyle = nuance("--loc-noir", 0.1, 1);
    for (let i = 0; i < 64; i += 8) {
      x.fillRect(i, 0, 5, 64);
      x.fillRect(0, i, 64, 5);
    }
  }), true);

  const std = (o) => new THREE.MeshStandardMaterial(o);
  const uni = (nom, roughness = 0.6, metalness = 0, plus = {}) => std({ color: couleur(nom), roughness, metalness, ...plus });
  const RECETTES = {
    mur: () => uni("--loc-mur", 0.92, 0, mobile ? {} : { bumpMap: grain(256, 3), bumpScale: 0.25 }),
    plafond: () => uni("--loc-plafond", 0.95, 0, { emissive: couleur("--loc-plafond"), emissiveIntensity: 0.34 }),
    blanc: () => uni("--loc-plafond", 0.45),
    parquet: () => std({ map: parquet(), roughness: 0.42, envMapIntensity: 0.7 }),
    noyer: () => std({ map: bois("--loc-noyer", 0.5, 11), roughness: 0.45 }),
    chene: () => std({ map: bois("--loc-chene", 0.28, 12), roughness: 0.5 }),
    tasseau: () => std({ map: bois("--loc-tasseau", 0.3, 13), roughness: 0.62 }),
    fondTasseau: () => std({ color: couleur("--loc-tasseau").multiplyScalar(0.28), roughness: 0.95 }),
    feutre: () => uni("--loc-noir", 1),
    velours: () => new THREE.MeshPhysicalMaterial({ color: couleur("--loc-velours"), roughness: 0.85, sheen: 0.7, sheenRoughness: 0.45, sheenColor: couleur("--loc-plafond") }),
    tissu: () => uni("--cz-primary-light", 0.95, 0, mobile ? {} : { bumpMap: grain(128, 9), bumpScale: 0.6 }),
    laque: () => uni("--loc-laque", 0.16),
    noir: () => uni("--loc-noir", 0.5),
    noirMat: () => uni("--loc-noir", 0.85),
    resille: () => std({ map: resille(), transparent: true, roughness: 0.8, side: THREE.DoubleSide }),
    acier: () => uni("--loc-acier", 0.3, 0.85),
    gres: () => uni("--loc-gres", 0.85),
    terre: () => uni("--loc-terre", 0.9),
    terreau: () => uni("--loc-noyer", 1),
    feuille: () => uni("--loc-feuille", 0.45, 0, { side: THREE.DoubleSide }),
    feuilleClaire: () => uni("--loc-feuille-claire", 0.6, 0, { side: THREE.DoubleSide }),
    canard: () => uni("--loc-canard", 0.35),
    bec: () => uni("--loc-tuile", 0.4),
    papier: () => uni("--cz-blanc", 0.9),
    navy: () => uni("--cz-base", 0.5),
    coeur: () => uni("--cz-violet-moyen", 0.5),
    violet: () => uni("--cz-primary", 0.5),
    lavande: () => uni("--cz-primary-light", 0.6),
    mauve: () => uni("--cz-lueur-mauve", 0.5),
    verre: () => std({ color: couleur("--cz-blanc"), roughness: 0.03, metalness: 0, transparent: true, opacity: 0.12 }),
    depoli: () => std({ color: couleur("--loc-ciel"), roughness: 0.6, emissive: couleur("--loc-ciel"), emissiveIntensity: 0.35 }),
    dalle: () => new THREE.MeshBasicMaterial({ color: couleur("--loc-soleil").lerp(couleur("--cz-blanc"), 0.6), toneMapped: false }),
    ledVerte: () => new THREE.MeshBasicMaterial({ color: couleur("--loc-feuille-claire").multiplyScalar(1.6) }),
    ledViolette: () => new THREE.MeshBasicMaterial({ color: couleur("--cz-primary").multiplyScalar(1.3) }),
  };
  const cache = new Map();
  const m = (nom) => {
    if (!cache.has(nom)) cache.set(nom, RECETTES[nom]());
    return cache.get(nom);
  };
  return { m, token, couleur, nuance, texture };
}

// Échelle réelle des textures, en mètres par répétition.
const ECHELLES = { parquet: [2, 2], noyer: [1.2, 0.6], chene: [1.2, 0.6], tasseau: [1.2, 0.6] };

// Plaque la texture à l'échelle réelle, fil du bois dans la plus grande longueur de chaque face.
export function projeter(geo, nom, decalage = 0) {
  const [eu, ev] = ECHELLES[nom] || [1, 1];
  const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv;
  geo.computeBoundingBox();
  const t = geo.boundingBox.getSize(new THREE.Vector3()).toArray();
  for (let i = 0; i < p.count; i++) {
    const c = [p.getX(i), p.getY(i), p.getZ(i)];
    const a = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))];
    const axe = a[0] > a[1] && a[0] > a[2] ? 0 : a[1] > a[2] ? 1 : 2;
    const [u, v] = [0, 1, 2].filter((k) => k !== axe).sort((k, l) => t[l] - t[k]);
    uv.setXY(i, c[u] / eu + decalage, c[v] / ev + decalage * 1.7);
  }
  return geo;
}
