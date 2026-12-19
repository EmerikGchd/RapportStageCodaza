// Un ou deux objets « low-poly » par salle, pour rappeler son thème.
// Chaque objet regarde vers +z ; la scène l'oriente vers la porte.
// Les couleurs viennent toutes de assets/design-tokens.css (via `m(nomDuToken)`).

import * as THREE from "../vendor/three/three.module.js";

const boite = (m, l, h, p, x = 0, y = 0, z = 0) => {
  const o = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), m);
  o.position.set(x, y, z);
  return o;
};
const cylindre = (m, rh, rb, h, x = 0, y = 0, z = 0, seg = 16) => {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(rh, rb, h, seg), m);
  o.position.set(x, y, z);
  return o;
};
const sphere = (m, r, x = 0, y = 0, z = 0) => {
  const o = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), m);
  o.position.set(x, y, z);
  return o;
};

// L'étoile à quatre branches, motif décoratif de codaza.fr.
export function etoile(m, taille = 0.5, epaisseur = 0.12) {
  const f = new THREE.Shape();
  const n = 4, creux = 0.28;
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2 + Math.PI / 2;
    const r = i % 2 === 0 ? 1 : creux;
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    i === 0 ? f.moveTo(x, y) : f.lineTo(x, y);
  }
  f.closePath();
  const g = new THREE.ExtrudeGeometry(f, { depth: epaisseur / taille, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.06, bevelSegments: 1 });
  g.center();
  const o = new THREE.Mesh(g, m);
  o.scale.setScalar(taille);
  return o;
}

// L'avion en papier (la flèche de codaza.fr), en quatre triangles.
function avionPapier(m) {
  const g = new THREE.BufferGeometry();
  const v = new Float32Array([
    0, 0, -0.9, -0.7, 0, 0.5, 0, 0, 0.3,
    0, 0, -0.9, 0, 0, 0.3, 0.7, 0, 0.5,
    0, 0, -0.9, 0, 0, 0.3, 0, -0.22, 0.45,
    0, 0, -0.9, 0, -0.22, 0.45, 0, 0, 0.3,
  ]);
  g.setAttribute("position", new THREE.BufferAttribute(v, 3));
  g.computeVertexNormals();
  return new THREE.Mesh(g, m);
}

function table(m, mPied, l = 1.6, p = 0.9, h = 0.75) {
  const g = new THREE.Group();
  g.add(boite(m, l, 0.06, p, 0, h, 0));
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(boite(mPied, 0.06, h, 0.06, x * (l / 2 - 0.08), h / 2, z * (p / 2 - 0.08)));
  return g;
}

function chaise(m) {
  const g = new THREE.Group();
  g.add(boite(m, 0.42, 0.06, 0.42, 0, 0.46, 0));
  g.add(boite(m, 0.42, 0.5, 0.05, 0, 0.72, -0.2));
  g.add(cylindre(m, 0.03, 0.03, 0.46, 0, 0.23, 0, 6));
  return g;
}

function ecran(mCadre, mEcran, l, h) {
  const g = new THREE.Group();
  g.add(boite(mCadre, l + 0.08, h + 0.08, 0.05));
  const e = boite(mEcran, l, h, 0.01, 0, 0, 0.03);
  g.add(e);
  return g;
}

const flotter = (o, amplitude = 0.08, vitesse = 1) => {
  let y0 = null; // lu au premier appel : la position est souvent fixée après coup
  o.userData.anim = (t) => {
    y0 ??= o.position.y;
    o.position.y = y0 + Math.sin(t * vitesse) * amplitude;
    o.rotation.y = t * 0.4 * vitesse;
  };
  return o;
};

const CONSTRUCTEURS = {
  accueil(m) {
    const g = new THREE.Group();
    g.add(boite(m("--3d-mobilier"), 2.2, 1.05, 0.6, 0, 0.525, 0));
    g.add(boite(m("--3d-porte"), 2.3, 0.06, 0.7, 0, 1.08, 0));
    g.add(flotter(etoile(m("--3d-porte"), 0.45), 0.1));
    g.children.at(-1).position.set(0, 2.0, -0.4);
    return g;
  },
  reunion(m) {
    const g = new THREE.Group();
    g.add(table(m("--3d-mobilier"), m("--3d-mobilier-sombre"), 2.2, 1.1));
    for (const [x, z, r] of [[-0.6, 0.85, Math.PI], [0.6, 0.85, Math.PI], [-0.6, -0.85, 0], [0.6, -0.85, 0]]) {
      const c = chaise(m("--3d-mobilier-sombre"));
      c.position.set(x, 0, z);
      c.rotation.y = r;
      g.add(c);
    }
    // Tableau des 7 étapes : sept post-it.
    const t = boite(m("--3d-mobilier"), 2.4, 1.2, 0.04, 0, 1.7, -1.9);
    g.add(t);
    for (let i = 0; i < 7; i++) g.add(boite(m(i === 3 ? "--3d-accent-chaud" : "--3d-porte"), 0.22, 0.22, 0.02, -0.9 + i * 0.3, 1.7 + (i % 2 ? 0.2 : -0.15), -1.87));
    return g;
  },
  machines(m) {
    const g = new THREE.Group();
    g.add(boite(m("--3d-mobilier-sombre"), 3.2, 0.5, 0.7, 0, 0.6, 0));
    for (let i = 0; i < 8; i++) {
      const c = boite(m(i === 5 ? "--3d-accent-chaud" : "--3d-porte"), 0.26, 0.26, 0.26, -1.4 + i * 0.4, 1.0, 0);
      g.add(c);
    }
    for (const x of [-1.2, 1.2]) g.add(cylindre(m("--3d-mobilier"), 0.08, 0.08, 2.4, x, 2.0, -0.2, 10));
    const tuyau = cylindre(m("--3d-mobilier"), 0.08, 0.08, 2.4, 0, 2.8, -0.2, 10);
    tuyau.rotation.z = Math.PI / 2;
    g.add(tuyau);
    g.userData.anim = (t) => g.children.slice(1, 9).forEach((c, i) => (c.rotation.y = t + i * 0.4));
    return g;
  },
  collecte(m) {
    const g = new THREE.Group();
    g.add(table(m("--3d-mobilier"), m("--3d-mobilier-sombre"), 2.4, 1.4));
    // Carte et épingles : les cinq villes.
    g.add(boite(m("--3d-mur-bas"), 2.0, 0.02, 1.1, 0, 0.79, 0));
    for (const [x, z] of [[-0.5, 0.1], [0.4, -0.3], [-0.1, 0.35], [0.7, 0.25], [-0.75, -0.3]]) {
      g.add(cylindre(m("--3d-mobilier-sombre"), 0.015, 0.015, 0.3, x, 0.94, z, 6));
      g.add(sphere(m("--3d-porte"), 0.07, x, 1.1, z));
    }
    return g;
  },
  enrichissement(m) {
    const g = new THREE.Group();
    // Barres du score : avis, note, ancienneté, métier, capacité.
    [0.9, 0.6, 0.6, 0.4, 1.2].forEach((h, i) => g.add(boite(m(i === 4 ? "--3d-accent-chaud" : "--3d-porte"), 0.34, h * 1.4, 0.34, -1 + i * 0.5, (h * 1.4) / 2, 0)));
    g.add(boite(m("--3d-mobilier-sombre"), 2.8, 0.04, 0.7, 0, 0.02, 0));
    return g;
  },
  verification(m) {
    const g = new THREE.Group();
    g.add(table(m("--3d-mobilier"), m("--3d-mobilier-sombre"), 1.8, 0.8));
    const e = ecran(m("--3d-mobilier-sombre"), m("--3d-mur-bas"), 1.2, 0.7);
    e.position.set(0, 1.25, -0.1);
    g.add(e);
    const loupe = new THREE.Group();
    const anneau = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.05, 8, 24), m("--3d-porte"));
    const manche = cylindre(m("--3d-mobilier-sombre"), 0.045, 0.045, 0.5, 0.36, -0.36, 0, 8);
    manche.rotation.z = Math.PI / 4;
    loupe.add(anneau, manche);
    loupe.position.set(0.3, 1.35, 0.35);
    g.add(loupe);
    loupe.userData.anim = (t) => (loupe.position.x = 0.3 + Math.sin(t * 0.8) * 0.3);
    return g;
  },
  cascade(m) {
    const g = new THREE.Group();
    // Quatre marches : site, Hunter, Dropcontact, Claude.
    for (let i = 0; i < 4; i++) g.add(boite(m(i % 2 ? "--3d-mobilier" : "--3d-porte"), 0.8, 1.6 - i * 0.4, 0.8, -1.2 + i * 0.8, (1.6 - i * 0.4) / 2, 0));
    const env = boite(m("--3d-mobilier"), 0.5, 0.32, 0.04, 0, 0, 0);
    g.add(env);
    g.userData.anim = (t) => {
      const k = (t * 0.25) % 1;
      env.position.set(-1.2 + k * 2.6, 1.85 - k * 1.3 + Math.abs(Math.sin(k * Math.PI * 4)) * 0.15, 0);
    };
    return g;
  },
  preaudits(m) {
    const g = new THREE.Group();
    g.add(table(m("--3d-mobilier"), m("--3d-mobilier-sombre"), 1.6, 0.8));
    for (let i = 0; i < 6; i++) {
      const f = boite(m(i % 2 ? "--3d-mobilier" : "--3d-mur-bas"), 0.42, 0.015, 0.58, -0.3, 0.8 + i * 0.02, 0);
      f.rotation.y = (i - 3) * 0.05;
      g.add(f);
    }
    // Pré-audit sur un chevalet.
    const p = new THREE.Group();
    p.add(boite(m("--3d-mobilier"), 0.7, 1.0, 0.03, 0, 0, 0));
    p.add(boite(m("--3d-plaque"), 0.7, 0.22, 0.035, 0, 0.39, 0));
    p.add(boite(m("--3d-porte"), 0.3, 0.08, 0.04, -0.14, -0.38, 0));
    p.position.set(0.45, 1.3, -0.1);
    p.rotation.x = -0.12;
    g.add(p);
    return g;
  },
  envoi(m) {
    const g = new THREE.Group();
    const a = avionPapier(m("--3d-mobilier"));
    a.scale.setScalar(0.8);
    g.add(a);
    for (let i = 0; i < 5; i++) g.add(boite(m("--3d-porte"), 0.05, 0.05, 0.22, 0, 0, 0));
    g.userData.anim = (t) => {
      const p = (k) => new THREE.Vector3(Math.sin(k) * 1.1, 1.5 + Math.sin(k * 2) * 0.25, Math.cos(k) * 0.6);
      const k = t * 0.6;
      a.position.copy(p(k));
      a.lookAt(p(k + 0.05));
      a.rotateY(Math.PI);
      a.rotateZ(Math.sin(k * 2) * 0.3);
      for (let i = 0; i < 5; i++) {
        const d = g.children[i + 1];
        d.position.copy(p(k - 0.35 - i * 0.22));
        d.lookAt(p(k - 0.3 - i * 0.22));
      }
    };
    g.add(cylindre(m("--3d-mobilier-sombre"), 0.5, 0.6, 0.1, 0, 0.05, 0, 24));
    return g;
  },
  hubspot(m) {
    const g = new THREE.Group();
    // Deux socles reliés : Make → HubSpot.
    for (const x of [-1, 1]) {
      g.add(cylindre(m("--3d-mobilier"), 0.3, 0.35, 0.9, x, 0.45, 0));
      g.add(sphere(m(x < 0 ? "--3d-porte" : "--3d-accent-chaud"), 0.28, x, 1.25, 0));
    }
    const lien = cylindre(m("--3d-mobilier-sombre"), 0.035, 0.035, 2, 0, 1.25, 0, 8);
    lien.rotation.z = Math.PI / 2;
    g.add(lien);
    const bulle = sphere(m("--3d-mobilier"), 0.09, 0, 1.25, 0);
    g.add(bulle);
    g.userData.anim = (t) => (bulle.position.x = Math.sin(t * 1.5) * 0.7);
    return g;
  },
  tableau(m) {
    const g = new THREE.Group();
    const e = ecran(m("--3d-mobilier-sombre"), m("--3d-plaque"), 2.6, 1.4);
    e.position.set(0, 1.6, -0.6);
    g.add(e);
    const barres = [];
    [0.3, 0.55, 0.45, 0.8, 0.65, 1.0].forEach((h, i) => {
      const b = boite(m(i === 5 ? "--3d-accent-chaud" : "--3d-porte"), 0.22, 1, 0.03, -0.9 + i * 0.36, 1.0, -0.55);
      b.userData.h = h;
      barres.push(b);
      g.add(b);
    });
    g.userData.anim = (t) =>
      barres.forEach((b, i) => {
        const h = b.userData.h * (0.85 + 0.15 * Math.sin(t + i));
        b.scale.y = h;
        b.position.y = 1.0 + h / 2;
      });
    g.add(table(m("--3d-mobilier"), m("--3d-mobilier-sombre"), 1.4, 0.6));
    return g;
  },
  passation(m) {
    const g = new THREE.Group();
    // Le coffre : l'archive chiffrée remise à Codaza.
    g.add(boite(m("--3d-mobilier-sombre"), 1.0, 1.0, 0.9, 0, 0.5, 0));
    const roue = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 8, 20), m("--3d-porte"));
    roue.position.set(0, 0.55, 0.46);
    g.add(roue);
    g.add(cylindre(m("--3d-porte"), 0.03, 0.03, 0.34, 0, 0.55, 0.47, 6));
    const cle = new THREE.Group();
    cle.add(new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.035, 8, 16), m("--3d-accent-chaud")));
    const tige = cylindre(m("--3d-accent-chaud"), 0.03, 0.03, 0.4, 0, -0.32, 0, 6);
    cle.add(tige, boite(m("--3d-accent-chaud"), 0.1, 0.05, 0.03, 0.06, -0.44, 0));
    cle.position.set(0, 1.55, 0);
    g.add(flotter(cle, 0.1, 1.2));
    return g;
  },
  idees(m) {
    const g = new THREE.Group();
    const ampoule = new THREE.Group();
    ampoule.add(sphere(m("lumiere"), 0.38, 0, 0.2, 0));
    ampoule.add(cylindre(m("--3d-mobilier-sombre"), 0.16, 0.16, 0.26, 0, -0.27, 0, 12));
    ampoule.position.set(0, 1.6, 0);
    g.add(flotter(ampoule, 0.08, 0.9));
    for (const [x, z] of [[-1, 0.2], [1, -0.1]]) g.add(flotter(etoile(m("--3d-porte"), 0.16), 0.06, 1.3)).children.at(-1).position.set(x, 1.9, z);
    g.add(cylindre(m("--3d-mobilier"), 0.4, 0.45, 0.6, 0, 0.3, 0));
    return g;
  },
  pannes(m) {
    const g = new THREE.Group();
    // Plot de chantier + clé plate.
    for (const [x, z] of [[-0.7, 0.2], [0.5, -0.3]]) {
      g.add(boite(m("--3d-mobilier-sombre"), 0.5, 0.05, 0.5, x, 0.025, z));
      g.add(cylindre(m("--3d-accent-chaud"), 0.04, 0.22, 0.75, x, 0.42, z, 12));
      g.add(cylindre(m("--3d-mobilier"), 0.12, 0.155, 0.12, x, 0.45, z, 12));
    }
    const cle = new THREE.Group();
    cle.add(boite(m("--3d-porte"), 0.9, 0.08, 0.04));
    for (const s of [-1, 1]) cle.add(boite(m("--3d-porte"), 0.12, 0.22, 0.04, s * 0.48, 0, 0));
    cle.position.set(0, 1.5, 0);
    cle.rotation.z = 0.5;
    g.add(cle);
    cle.userData.anim = (t) => (cle.rotation.z = 0.5 + Math.sin(t) * 0.35);
    return g;
  },
  competences(m) {
    const g = new THREE.Group();
    // Étagère : un livre par compétence (6 + 5).
    g.add(boite(m("--3d-mobilier"), 2.4, 0.05, 0.4, 0, 0.9, 0));
    g.add(boite(m("--3d-mobilier"), 2.4, 0.05, 0.4, 0, 1.7, 0));
    for (const x of [-1.2, 1.2]) g.add(boite(m("--3d-mobilier"), 0.05, 1.8, 0.4, x, 0.9, 0));
    for (let i = 0; i < 6; i++) g.add(boite(m(i % 3 === 0 ? "--3d-accent-chaud" : "--3d-porte"), 0.16, 0.5 + (i % 3) * 0.08, 0.3, -1.0 + i * 0.2, 0.93 + 0.25 + (i % 3) * 0.04, 0));
    for (let i = 0; i < 5; i++) g.add(boite(m(i % 2 ? "--3d-mobilier-sombre" : "--3d-porte"), 0.16, 0.5 + (i % 2) * 0.1, 0.3, -1.0 + i * 0.2, 1.73 + 0.25 + (i % 2) * 0.05, 0));
    return g;
  },
  bureau(m) {
    const g = new THREE.Group();
    g.add(table(m("--3d-mobilier"), m("--3d-mobilier-sombre"), 1.8, 0.85));
    const ordi = new THREE.Group();
    ordi.add(boite(m("--3d-mobilier-sombre"), 0.6, 0.02, 0.4));
    const e = boite(m("--3d-mobilier-sombre"), 0.6, 0.4, 0.02, 0, 0.2, -0.2);
    e.rotation.x = -0.2;
    ordi.add(e);
    ordi.position.set(-0.2, 0.79, 0);
    g.add(ordi);
    // Lampe.
    g.add(cylindre(m("--3d-mobilier-sombre"), 0.1, 0.12, 0.03, 0.6, 0.795, -0.1));
    g.add(cylindre(m("--3d-mobilier-sombre"), 0.015, 0.015, 0.5, 0.6, 1.03, -0.1, 6));
    g.add(cylindre(m("lumiere"), 0.06, 0.16, 0.16, 0.6, 1.3, -0.1, 12));
    const c = chaise(m("--3d-mobilier-sombre"));
    c.position.set(0, 0, 0.7);
    c.rotation.y = Math.PI;
    g.add(c);
    return g;
  },
  sortie(m) {
    const g = new THREE.Group();
    g.add(flotter(etoile(m("--3d-porte"), 0.6, 0.15), 0.12, 0.8));
    g.children[0].position.set(0, 1.6, 0);
    for (const [x, y, s] of [[-1.2, 2.2, 0.2], [1.3, 1.1, 0.25], [1.0, 2.5, 0.14]]) g.add(flotter(etoile(m("--3d-accent-chaud"), s), 0.08, 1.4)).children.at(-1).position.set(x, y, -0.3);
    return g;
  },
};

export function creerDetail(id, m) {
  const f = CONSTRUCTEURS[id];
  if (!f) return null;
  const g = f(m);
  // Rassemble les animations éventuelles des sous-objets.
  const anims = [];
  g.traverse((o) => o.userData.anim && anims.push(o.userData.anim));
  g.userData.animer = (t) => anims.forEach((a) => a(t));
  return g;
}
