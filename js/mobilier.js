// Le mobilier des locaux, modélisé d'après les photos de codaza.fr, à l'échelle réelle (mètres).
// Chaque meuble est posé sur y = 0 et regarde vers +z.

import * as THREE from "../vendor/three/three.module.js";
import { RoundedBoxGeometry } from "../vendor/three/addons/geometries/RoundedBoxGeometry.js";
import { projeter, hasard } from "./matieres.js";

const PI = Math.PI;

export function creerMobilier(m) {
  let graine = 0;
  const ombres = (o) => ((o.castShadow = o.receiveShadow = true), o);
  const maille = (geo, nom) => ombres(new THREE.Mesh(geo, typeof nom === "string" ? m(nom) : nom));
  const groupe = (...enfants) => {
    const g = new THREE.Group();
    if (enfants.length) g.add(...enfants);
    return g;
  };
  const en = (o, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) => {
    o.position.set(x, y, z);
    o.rotation.set(rx, ry, rz);
    return o;
  };
  // Pavé aux arêtes adoucies (r = 0 : arêtes vives, pour les petites pièces).
  const pave = (nom, l, h, p, x = 0, y = 0, z = 0, r = 0.006) => {
    const geo = r ? new RoundedBoxGeometry(l, h, p, r > 0.02 ? 4 : 2, Math.min(r, l / 2.01, h / 2.01, p / 2.01)) : new THREE.BoxGeometry(l, h, p);
    return en(maille(projeter(geo, nom, (graine += 0.37)), nom), x, y, z);
  };
  const cyl = (nom, rh, rb, h, x = 0, y = 0, z = 0, seg = 24) => en(maille(new THREE.CylinderGeometry(rh, rb, h, seg), nom), x, y, z);
  const boule = (nom, r, x = 0, y = 0, z = 0, seg = 24) => en(maille(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)), nom), x, y, z);
  const tour = (nom, profil, seg = 32) => maille(new THREE.LatheGeometry(profil.map(([x, y]) => new THREE.Vector2(x, y)), seg), nom);
  const tube = (nom, points, r, seg = 24) => maille(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), seg, r, 8), nom);
  // Barre droite entre deux points.
  const barre = (nom, a, b, r) => {
    const va = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(va), o = cyl(nom, r, r, d.length(), 0, 0, 0, 12);
    o.position.copy(va).addScaledVector(d, 0.5);
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    return o;
  };
  const serie = (geo, nom, places) => {
    const o = ombres(new THREE.InstancedMesh(geo, m(nom), places.length)), k = new THREE.Object3D();
    places.forEach(([x, y, z, ry = 0, rx = 0, rz = 0, e = 1], i) => {
      en(k, x, y, z, ry, rx, rz).scale.setScalar(e);
      k.updateMatrix();
      o.setMatrixAt(i, k.matrix);
    });
    return o;
  };
  // Papier plié : une liste de triangles.
  const facettes = (tris, nom) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(tris.flat(), 3));
    geo.computeVertexNormals();
    const mat = m(nom).clone();
    mat.side = THREE.DoubleSide;
    return maille(geo, mat);
  };
  // Image affichée telle quelle (écran allumé) ou éclairée par la pièce (papier, affiche).
  const image = (t, l, h, { allume = false, rugosite = 0.8 } = {}) => {
    const mat = allume ? new THREE.MeshBasicMaterial({ map: t, toneMapped: false }) : new THREE.MeshStandardMaterial({ map: t, roughness: rugosite });
    const o = new THREE.Mesh(new THREE.PlaneGeometry(l, h), mat);
    o.receiveShadow = !allume;
    return o;
  };

  // Ombre de contact, sous les meubles.
  let texOmbre = null;
  const ombre = (l, p, x = 0, z = 0, force = 0.5, y = 0.004) => {
    if (!texOmbre) {
      const c = document.createElement("canvas");
      c.width = c.height = 128;
      const k = c.getContext("2d"), d = k.createRadialGradient(64, 64, 4, 64, 64, 64);
      d.addColorStop(0, "rgb(0 0 0 / 1)");
      d.addColorStop(0.45, "rgb(0 0 0 / .55)");
      d.addColorStop(1, "rgb(0 0 0 / 0)");
      k.fillStyle = d;
      k.fillRect(0, 0, 128, 128);
      texOmbre = new THREE.CanvasTexture(c);
    }
    const o = new THREE.Mesh(new THREE.PlaneGeometry(l, p), new THREE.MeshBasicMaterial({ map: texOmbre, transparent: true, opacity: force, depthWrite: false }));
    o.renderOrder = 1;
    return en(o, x, y, z, 0, -PI / 2);
  };

  // L'étoile à quatre branches de Codaza, en relief.
  const formeEtoile = (t) => {
    const f = new THREE.Shape(), k = 0.2 * t;
    f.moveTo(0, t);
    for (const [cx, cy, x, y] of [[k, k, t, 0], [k, -k, 0, -t], [-k, -k, -t, 0], [-k, k, 0, t]]) f.quadraticCurveTo(cx, cy, x, y);
    return f;
  };
  const relief = (forme, nom, ep) => maille(new THREE.ExtrudeGeometry(forme, { depth: ep, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2, curveSegments: 16 }), nom);
  const etoile = (t, coeur = "coeur") => groupe(relief(formeEtoile(t), "blanc", 0.03), en(relief(formeEtoile(t * 0.68), coeur, 0.006), 0, 0, 0.035));

  /* ---------- Bureaux et tables ---------- */
  // Bureau de direction : noyer, deux pieds pleins inclinés, traverse métal.
  function bureauNoyer(l = 1.9, p = 0.85) {
    const g = groupe(pave("noyer", l, 0.045, p, 0, 0.735, 0), pave("noir", l * 0.62, 0.05, 0.05, 0, 0.68, 0));
    for (const c of [-1, 1]) {
      const f = new THREE.Shape(), h = 0.71, bas = l / 2 - 0.02, haut = l / 2 - 0.2;
      f.moveTo(bas, 0).lineTo(bas - 0.26, 0).lineTo(haut - 0.18, h).lineTo(haut + 0.12, h).closePath();
      const geo = projeter(new THREE.ExtrudeGeometry(f, { depth: p * 0.72, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 1 }), "noyer", c);
      const pied = maille(geo, "noyer");
      pied.position.z = c > 0 ? -p * 0.36 : p * 0.36;
      if (c < 0) pied.rotation.y = PI;
      g.add(pied);
    }
    g.add(ombre(l * 1.25, p * 1.6));
    g.userData.h = 0.758;
    return g;
  }
  // Bureau des développeurs : plateau chêne, piètement noir.
  function bureau(l = 1.6, p = 0.8, plateau = "chene") {
    const g = groupe(pave(plateau, l, 0.028, p, 0, 0.736, 0));
    for (const c of [-1, 1]) {
      const x = c * (l / 2 - 0.09);
      g.add(pave("noir", 0.05, 0.04, p * 0.86, x, 0.7, 0), pave("noir", 0.06, 0.025, p * 0.86, x, 0.0125, 0));
      for (const d of [-1, 1]) g.add(pave("noir", 0.05, 0.7, 0.05, x, 0.36, d * p * 0.38));
    }
    g.add(pave("noir", l - 0.2, 0.04, 0.04, 0, 0.69, -p * 0.3), ombre(l * 1.35, p * 1.8, 0, 0, 0.26));
    g.userData.h = 0.75;
    return g;
  }
  // Grande table de réunion laquée, plateau en tonneau.
  function tableReunion(l = 1.25, p = 2.6) {
    const f = new THREE.Shape(), a = l / 2 - 0.12, b = p / 2;
    f.moveTo(-a, -b).lineTo(a, -b).quadraticCurveTo(a + 0.2, 0, a, b).lineTo(-a, b).quadraticCurveTo(-a - 0.2, 0, -a, -b);
    const haut = maille(new THREE.ExtrudeGeometry(f, { depth: 0.03, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.008, bevelSegments: 3, curveSegments: 24 }), "laque");
    haut.rotation.x = -PI / 2;
    haut.position.y = 0.71;
    const g = groupe(haut);
    for (const c of [-1, 1]) g.add(pave("laque", l * 0.55, 0.7, 0.07, 0, 0.35, c * p * 0.32, 0.015));
    g.add(ombre(l * 1.9, p * 1.25, 0, 0, 0.6));
    g.userData.h = 0.75;
    return g;
  }

  /* ---------- Assises ---------- */
  // Fauteuil ergonomique noir en résille, avec appui-tête.
  function fauteuil(rot = 0) {
    const g = groupe();
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * PI * 2 + 0.3, x = Math.cos(a) * 0.3, z = Math.sin(a) * 0.3;
      g.add(barre("acier", [0, 0.1, 0], [x, 0.065, z], 0.017), boule("noir", 0.03, x, 0.03, z, 12));
    }
    g.add(cyl("acier", 0.022, 0.03, 0.34, 0, 0.26, 0), pave("noir", 0.24, 0.05, 0.26, 0, 0.42, 0, 0.02));
    const haut = groupe(pave("noirMat", 0.5, 0.075, 0.48, 0, 0.48, 0.02, 0.035));
    // Dossier : résille courbe tendue dans un cadre.
    const courbe = (l, h, prof) => {
      const geo = new THREE.PlaneGeometry(l, h, 12, 12), p = geo.attributes.position, uv = geo.attributes.uv;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i) / (l / 2), y = p.getY(i) / (h / 2);
        p.setZ(i, x * x * prof - (1 - y * y) * 0.035);
        p.setX(i, p.getX(i) * (1 - 0.14 * y * y - 0.06 * y));
        uv.setXY(i, uv.getX(i) * l * 14, uv.getY(i) * h * 14);
      }
      geo.computeVertexNormals();
      return geo;
    };
    const contour = (geo, n, r) => {
      const p = geo.attributes.position, idx = [];
      for (let i = 0; i <= n; i++) idx.push(i);
      for (let i = 1; i <= n; i++) idx.push(i * (n + 1) + n);
      for (let i = n - 1; i >= 0; i--) idx.push(n * (n + 1) + i);
      for (let i = n - 1; i > 0; i--) idx.push(i * (n + 1));
      return maille(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(idx.map((i) => new THREE.Vector3().fromBufferAttribute(p, i)), true), 64, r, 6), "noir");
    };
    const gd = courbe(0.5, 0.56, 0.07), gt = courbe(0.3, 0.15, 0.04);
    haut.add(en(groupe(maille(gd, "resille"), contour(gd, 12, 0.014)), 0, 0.82, -0.24, 0, -0.1));
    haut.add(en(groupe(maille(gt, "resille"), contour(gt, 12, 0.011)), 0, 1.23, -0.27, 0, 0.12));
    haut.add(tube("noir", [[0, 0.44, -0.12], [0, 0.55, -0.3], [0, 0.8, -0.31], [0, 1.2, -0.31]], 0.018));
    for (const c of [-1, 1]) haut.add(tube("noir", [[c * 0.2, 0.45, 0], [c * 0.31, 0.5, 0], [c * 0.31, 0.66, 0]], 0.014), pave("noirMat", 0.08, 0.03, 0.26, c * 0.31, 0.68, 0.03, 0.013));
    haut.rotation.y = rot;
    g.add(haut, ombre(0.95, 0.95, 0, 0, 0.45));
    return g;
  }
  // Coque galbée d'un seul tenant : superellipsoïde cintré, creusé de cannelures verticales.
  let coque = null;
  function dossierVelours() {
    if (coque) return coque;
    const geo = new THREE.SphereGeometry(1, 112, 40), p = geo.attributes.position, L = 0.27, H = 0.25, puissance = (v, e) => Math.sign(v) * Math.abs(v) ** e;
    for (let i = 0; i < p.count; i++) {
      const k = 0.42, y = puissance(p.getY(i), 0.55), rayon = Math.hypot(p.getX(i), p.getZ(i)) || 1e-6;
      const c = puissance(p.getX(i) / rayon, k) * Math.pow(rayon, 0.42), z = puissance(p.getZ(i) / rayon, 0.8) * Math.pow(rayon, 0.42);
      const x = c * L * (1 - 0.1 * (1 - y) * 0.5), sillon = Math.abs(Math.cos((c * 7 * PI) / 2)) ** 0.5;
      const ep = z * 0.042 * (0.55 + 0.45 * sillon), a = x / 0.33, R = 0.33 - ep;
      p.setXYZ(i, Math.sin(a) * R, 0.74 + y * H * (1 - 0.1 * c * c), 0.12 - Math.cos(a) * R - (y + 1) * 0.045);
    }
    geo.computeVertexNormals();
    return (coque = geo);
  }
  // Chaise matelassée en velours beige, cannelures verticales.
  function chaiseVelours() {
    const g = groupe(pave("velours", 0.47, 0.1, 0.46, 0, 0.45, 0.02, 0.045));
    g.add(maille(dossierVelours(), "velours"));
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(barre("noir", [x * 0.17, 0.42, z * 0.15], [x * 0.23, 0, z * 0.22], 0.011));
    g.add(ombre(0.75, 0.75, 0, 0, 0.45));
    return g;
  }
  // Canapé deux places.
  function canape(l = 1.7, nom = "velours") {
    const g = groupe(pave(nom, l, 0.24, 0.8, 0, 0.26, 0, 0.05), pave(nom, l, 0.5, 0.2, 0, 0.58, -0.32, 0.08));
    for (const c of [-1, 1]) {
      g.add(pave(nom, 0.17, 0.42, 0.8, c * (l / 2 - 0.02), 0.37, 0, 0.07));
      g.add(pave(nom, l / 2 - 0.13, 0.15, 0.6, c * (l / 4 - 0.035), 0.43, 0.06, 0.055));
      g.add(en(pave(nom, l / 2 - 0.15, 0.36, 0.15, 0, 0, 0, 0.065), c * (l / 4 - 0.035), 0.66, -0.19, 0, -0.18));
      for (const d of [-1, 1]) g.add(barre("noyer", [c * (l / 2 - 0.12), 0.15, d * 0.3], [c * (l / 2 - 0.09), 0, d * 0.33], 0.016));
    }
    g.add(ombre(l * 1.25, 1.3));
    return g;
  }
  const coussin = (nom) => pave(nom, 0.4, 0.38, 0.13, 0, 0, 0, 0.06);
  function tableBasse(r = 0.38, h = 0.38, nom = "chene") {
    const g = groupe(cyl(nom, r, r, 0.03, 0, h, 0, 48));
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * PI * 2 + 0.5;
      g.add(barre("noir", [Math.cos(a) * r * 0.5, h, Math.sin(a) * r * 0.5], [Math.cos(a) * r * 0.85, 0, Math.sin(a) * r * 0.85], 0.011));
    }
    g.add(ombre(r * 2.6, r * 2.6));
    g.userData.h = h + 0.015;
    return g;
  }

  /* ---------- Informatique ---------- */
  function moniteur(t, l = 0.6, { bras = false } = {}) {
    const h = (l * 9) / 16, y = bras ? 0.42 : 0.14 + h / 2;
    const g = groupe(pave("noir", l + 0.016, h + 0.02, 0.022, 0, y, 0, 0.006), pave("noir", l * 0.5, h * 0.5, 0.03, 0, y, -0.02, 0.012), en(image(t, l, h, { allume: true }), 0, y + 0.002, 0.0118));
    if (bras) {
      g.add(barre("noir", [0, y, -0.04], [0.2, 0.42, -0.16], 0.018), barre("noir", [0.2, 0.42, -0.16], [0.08, 0.12, -0.2], 0.02), cyl("noir", 0.025, 0.03, 0.14, 0.08, 0.07, -0.2), pave("noir", 0.1, 0.02, 0.1, 0.08, 0.01, -0.2));
    } else g.add(pave("noir", 0.05, y, 0.02, 0, y / 2, -0.045), pave("noir", 0.24, 0.012, 0.19, 0, 0.006, -0.03, 0.005));
    return g;
  }
  function portable(t, l = 0.34) {
    const p = l * 0.68, h = l * 0.64;
    const ecran = groupe(pave("acier", l, h, 0.007, 0, h / 2, 0, 0.003), en(image(t, l * 0.95, h * 0.92, { allume: true }), 0, h / 2, 0.0042));
    en(ecran, 0, 0.012, -p / 2, 0, -0.3);
    return groupe(pave("acier", l, 0.014, p, 0, 0.007, 0, 0.005), pave("noir", l * 0.86, 0.002, p * 0.42, 0, 0.0145, -p * 0.12, 0), pave("gres", l * 0.36, 0.001, p * 0.26, 0, 0.0146, p * 0.28, 0), ecran);
  }
  let geoTouche = null;
  function clavier() {
    geoTouche ??= new THREE.BoxGeometry(0.0155, 0.004, 0.0145);
    const touches = [];
    for (let r = 0; r < 5; r++) for (let c = 0; c < 15; c++) if (!(r === 4 && c > 3 && c < 9)) touches.push([-0.133 + c * 0.019, 0.013, -0.038 + r * 0.019]);
    return groupe(pave("acier", 0.3, 0.01, 0.115, 0, 0.006, 0, 0.004), serie(geoTouche, "blanc", touches), pave("blanc", 0.09, 0.004, 0.0145, -0.01, 0.013, 0.038, 0));
  }
  const souris = () => {
    const o = boule("blanc", 0.032, 0, 0.004, 0, 16);
    o.scale.set(0.95, 0.75, 1.7);
    return o;
  };
  const sousMain = (l = 0.75, p = 0.32) => pave("feutre", l, 0.003, p, 0, 0.0015, 0, 0);
  function casque() {
    const g = groupe(tube("noir", Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * PI; return [Math.cos(a) * 0.085, 0.1 + Math.sin(a) * 0.09, 0]; }), 0.009));
    for (const c of [-1, 1]) g.add(en(cyl("noirMat", 0.038, 0.038, 0.035), c * 0.085, 0.085, 0, 0, 0, PI / 2));
    return g;
  }
  function caisson() {
    const g = groupe(pave("noir", 0.42, 0.56, 0.55, 0, 0.32, 0));
    for (let i = 0; i < 3; i++) g.add(pave("noirMat", 0.4, 0.165, 0.012, 0, 0.14 + i * 0.18, 0.278, 0.003), pave("acier", 0.12, 0.012, 0.018, 0, 0.17 + i * 0.18, 0.292, 0.004));
    g.add(ombre(0.7, 0.85));
    return g;
  }
  // Baie informatique : serveurs, voyants et câbles.
  function baie(h = 1.9) {
    const l = 0.62, p = 0.7, g = groupe(pave("noir", l, 0.05, p, 0, 0.025, 0), pave("noir", l, 0.05, p, 0, h - 0.025, 0), pave("noirMat", l, h, 0.02, 0, h / 2, -p / 2));
    for (const c of [-1, 1]) g.add(pave("noirMat", 0.02, h, p, c * l / 2, h / 2, 0), pave("noir", 0.04, h, 0.04, c * (l / 2 - 0.03), h / 2, p / 2 - 0.02));
    const r = hasard(4), vertes = [], violettes = [], fentes = [];
    for (let i = 0, y = 0.14; y < h - 0.2; i++) {
      const u = i % 4 === 1 ? 0.13 : i % 5 === 3 ? 0.17 : 0.075;
      g.add(pave(i % 4 === 1 ? "acier" : "noir", 0.5, u - 0.012, p * 0.8, 0, y + u / 2, 0.02, 0.004));
      for (let k = 0; k < (u > 0.1 ? 8 : 12); k++) fentes.push([-0.19 + k * 0.026, y + u / 2, p * 0.42 + 0.001]);
      for (let k = 0; k < 4; k++) (r() < 0.7 ? vertes : violettes).push([0.15 + k * 0.02, y + u / 2 + 0.01, p * 0.42 + 0.003]);
      y += u + (i % 6 === 5 ? 0.1 : 0.006);
    }
    g.add(serie(new THREE.BoxGeometry(0.014, 0.03, 0.002), "noirMat", fentes));
    const led = new THREE.SphereGeometry(0.0042, 8, 6);
    const a = serie(led, "ledVerte", vertes), b = serie(led, "ledViolette", violettes);
    a.castShadow = b.castShadow = false;
    g.add(a, b);
    for (let i = 0; i < 5; i++) g.add(tube(i % 2 ? "violet" : "lavande", [[-0.2 + i * 0.03, 0.3 + i * 0.12, 0.32], [-0.26, 0.45 + i * 0.13, 0.37], [-0.24, 0.8 + i * 0.12, 0.36], [-0.16 + i * 0.05, 0.95 + i * 0.14, 0.32]], 0.0045));
    g.add(ombre(1.05, 1.1, 0, 0, 0.6));
    g.userData.anim = (t) => (b.visible = Math.sin(t * 7) + Math.sin(t * 11.3) > -0.6);
    return g;
  }
  function televiseur(t, l = 1.7) {
    const h = (l * 9) / 16;
    return groupe(pave("noir", l + 0.03, h + 0.03, 0.045, 0, 0, 0.03, 0.006), en(image(t, l, h, { allume: true }), 0, 0, 0.0535));
  }
  function imprimante(feuille) {
    const g = groupe(pave("blanc", 0.5, 0.3, 0.44, 0, 0.15, 0, 0.025), pave("noir", 0.46, 0.05, 0.36, 0, 0.32, -0.03, 0.02), pave("noirMat", 0.36, 0.07, 0.02, 0, 0.2, 0.215), pave("blanc", 0.34, 0.012, 0.24, 0, 0.165, 0.3));
    if (feuille) g.add(en(image(feuille, 0.21, 0.297), 0, 0.174, 0.3, 0, -PI / 2 + 0.04));
    g.add(pave("ledViolette", 0.06, 0.03, 0.002, 0.16, 0.265, 0.221, 0));
    return g;
  }

  /* ---------- Plantes ---------- */
  const lame = (l, h, pli, vrille, seg = 8) => {
    const geo = new THREE.PlaneGeometry(l, h, 2, seg), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const k = p.getY(i) / h + 0.5, x = p.getX(i) * (k < 0.55 ? 0.7 + k * 0.55 : Math.max(0, 1 - ((k - 0.55) / 0.45) ** 2)), a = vrille * k;
      const z = Math.abs(x) * 0.35 + pli * k * k;
      p.setXYZ(i, x * Math.cos(a) - z * Math.sin(a) * 0.3, k * h, z + x * Math.sin(a));
    }
    geo.computeVertexNormals();
    return geo;
  };
  const pot = (nom, r, h) => {
    const g = groupe(tour(nom, [[0, 0], [r * 0.8, 0], [r, h * 0.12], [r, h], [r * 0.9, h], [r * 0.88, h * 0.85], [0, h * 0.85]]));
    g.add(en(maille(new THREE.CircleGeometry(r * 0.89, 24), "terreau"), 0, h * 0.86, 0, 0, -PI / 2));
    return g;
  };
  function sansevieria(e = 1, nomPot = "gres") {
    const r = hasard(21), g = pot(nomPot, 0.075, 0.15);
    for (let i = 0; i < 15; i++) {
      const a = r() * 6.28, d = r() * 0.045, h = 0.24 + r() * 0.2, inc = 0.06 + d * 5 * r();
      const l = groupe(maille(lame(0.034, h, 0.03, 0.5 + r()), "feuille"), en(maille(lame(0.042, h * 1.005, 0.03, 0.5), "feuilleClaire"), 0, 0, -0.003));
      l.children[1].rotation.y = 0.02;
      en(l, Math.cos(a) * d, 0.12, Math.sin(a) * d, 0, Math.sin(a) * inc, -Math.cos(a) * inc).rotateY(r() * 6);
      g.add(l);
    }
    g.scale.setScalar(e);
    return g;
  }
  // Grande plante d'intérieur, feuilles larges.
  function plante(h = 1.5, graineP = 3) {
    const r = hasard(graineP), g = pot("gres", 0.19, 0.36), n = 17;
    const geo = lame(0.2, 0.36, 0.13, 0.15, 10);
    for (let i = 0; i < n; i++) {
      const a = i * 2.4 + r() * 0.4, k = 0.35 + (i / n) * 0.65, H = 0.3 + (h - 0.45) * k, R = 0.12 + (1 - k) * 0.3 + r() * 0.1;
      const x = Math.cos(a) * R, z = Math.sin(a) * R;
      g.add(tube("feuilleClaire", [[Math.cos(a) * 0.03, 0.3, Math.sin(a) * 0.03], [x * 0.35, H * 0.75, z * 0.35], [x, H, z]], 0.006, 10));
      const f = maille(geo, "feuille");
      f.rotation.order = "YXZ";
      en(f, x, H, z, PI / 2 - a, 0.75 + r() * 0.5, (r() - 0.5) * 0.5).scale.setScalar(0.75 + r() * 0.5);
      g.add(f);
    }
    g.add(ombre(0.8, 0.8, 0, 0, 0.6));
    return g;
  }
  function cactus() {
    const g = groupe(tour("terre", [[0, 0], [0.055, 0], [0.075, 0.09], [0.085, 0.09], [0.085, 0.12], [0.072, 0.12], [0.07, 0.1], [0, 0.1]]));
    const geo = new THREE.SphereGeometry(0.075, 48, 24), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const k = 1 + 0.07 * Math.cos(Math.atan2(p.getZ(i), p.getX(i)) * 14);
      p.setXYZ(i, p.getX(i) * k, p.getY(i) * 0.95, p.getZ(i) * k);
    }
    geo.computeVertexNormals();
    g.add(en(maille(geo, "feuilleClaire"), 0, 0.155, 0));
    const pics = [];
    for (let i = 0; i < 14; i++) for (let k = 1; k < 8; k++) {
      const a = (i / 14) * PI * 2, b = (k / 8) * PI, s = Math.sin(b) * 0.083;
      pics.push([Math.cos(a) * s, 0.155 + Math.cos(b) * 0.078, Math.sin(a) * s, -a, 0, -b]);
    }
    g.add(serie(new THREE.ConeGeometry(0.0012, 0.022, 4), "canard", pics));
    return g;
  }

  /* ---------- Petits objets ---------- */
  function bouteille() {
    const g = groupe(tour("noir", [[0, 0], [0.034, 0], [0.036, 0.006], [0.036, 0.16], [0.03, 0.19], [0.02, 0.21], [0.02, 0.225], [0, 0.225]]), cyl("acier", 0.021, 0.021, 0.03, 0, 0.24, 0));
    return g;
  }
  const gobelet = () => groupe(tour("velours", [[0, 0], [0.026, 0], [0.035, 0.09], [0.033, 0.09], [0.026, 0.01], [0, 0.01]]), en(cyl("noyer", 0.031, 0.031, 0.002), 0, 0.072, 0));
  const tasse = (nom = "blanc") => groupe(tour(nom, [[0, 0], [0.03, 0], [0.038, 0.02], [0.038, 0.085], [0.035, 0.085], [0.034, 0.015], [0, 0.012]]), en(maille(new THREE.TorusGeometry(0.022, 0.005, 8, 20), nom), 0.043, 0.045, 0), en(cyl("noyer", 0.034, 0.034, 0.002), 0, 0.068, 0));
  function canard() {
    const corps = boule("canard", 0.032, 0, 0.026, 0);
    corps.scale.set(1.15, 0.82, 0.95);
    const bec = boule("bec", 0.009, 0.041, 0.063, 0, 12);
    bec.scale.set(1.3, 0.5, 1);
    const queue = en(maille(new THREE.ConeGeometry(0.013, 0.03, 12), "canard"), -0.038, 0.037, 0, 0, 0, 0.9);
    const g = groupe(corps, boule("canard", 0.021, 0.018, 0.062, 0), bec, queue);
    for (const c of [-1, 1]) g.add(boule("noir", 0.003, 0.034, 0.068, c * 0.011, 8));
    return g;
  }
  const feuille = (t, x, y, z, rot = 0) => {
    const o = image(t, 0.21, 0.297);
    o.castShadow = false;
    en(o, x, y, z).rotateX(-PI / 2).rotateZ(rot);
    return groupe(o);
  };
  const enveloppe = (rot = 0) => groupe(en(pave("papier", 0.22, 0.004, 0.11, 0, 0, 0, 0), 0, 0.002, 0, rot));
  function livres(n, h = 0.24, graineL = 2, noms = ["navy", "violet", "lavande", "blanc", "gres", "mauve"]) {
    const r = hasard(graineL), g = groupe();
    let x = 0;
    for (let i = 0; i < n; i++) {
      const e = 0.022 + r() * 0.028, hh = h * (0.78 + r() * 0.22);
      g.add(pave(noms[Math.floor(r() * noms.length)], e, hh, 0.17, x + e / 2, hh / 2, 0, 0.003));
      x += e + 0.002;
    }
    g.userData.l = x;
    return g;
  }
  function classeur(nom, etiquette) {
    const g = groupe(pave(nom, 0.075, 0.32, 0.27, 0, 0.16, 0, 0.004));
    if (etiquette) g.add(en(image(etiquette, 0.055, 0.17), 0, 0.19, 0.1365));
    return g;
  }
  function lampe() {
    return groupe(cyl("noir", 0.085, 0.09, 0.02, 0, 0.01, 0), barre("noir", [0, 0.02, 0], [-0.1, 0.32, 0], 0.008), barre("noir", [-0.1, 0.32, 0], [0.12, 0.48, 0], 0.008), en(tour("noir", [[0.02, 0.06], [0.03, 0.05], [0.07, 0], [0.066, 0], [0.026, 0.05]]), 0.13, 0.42, 0, 0, 0, 0.25), en(boule("dalle", 0.026), 0.14, 0.435, 0));
  }
  const corbeille = () => groupe(tour("gres", [[0, 0], [0.12, 0], [0.15, 0.3], [0.145, 0.3], [0.116, 0.01], [0, 0.01]]), ombre(0.42, 0.42));
  function suspension(yPlafond, h = 0.9) {
    return groupe(barre("noir", [0, yPlafond, 0], [0, yPlafond - h, 0], 0.004), en(tour("blanc", [[0.02, 0.2], [0.05, 0.19], [0.17, 0.02], [0.19, 0], [0.185, 0], [0.045, 0.18]]), 0, yPlafond - h - 0.18, 0), boule("dalle", 0.045, 0, yPlafond - h - 0.11, 0));
  }
  function machineCafe() {
    return groupe(pave("noir", 0.2, 0.3, 0.3, 0, 0.15, -0.04, 0.03), pave("noir", 0.18, 0.09, 0.14, 0, 0.27, 0.15, 0.025), pave("acier", 0.17, 0.015, 0.14, 0, 0.012, 0.15), cyl("acier", 0.012, 0.012, 0.03, 0, 0.215, 0.16), en(tasse("lavande"), 0, 0.02, 0.16, 0.6), pave("ledViolette", 0.02, 0.006, 0.002, 0, 0.3, 0.2205, 0));
  }

  /* ---------- Murs et rangements ---------- */
  function tasseaux(l, h) {
    const n = Math.floor(l / 0.045), geo = projeter(new THREE.BoxGeometry(0.026, h, 0.024), "tasseau");
    return groupe(pave("fondTasseau", l, h, 0.012, 0, h / 2, 0.006, 0), serie(geo, "tasseau", Array.from({ length: n }, (_, i) => [-l / 2 + (i + 0.5) * (l / n), h / 2, 0.024])));
  }
  const etagere = (l, p = 0.24, nom = "chene") => pave(nom, l, 0.032, p, 0, 0, p / 2, 0.004);
  function bibliotheque(l, h, niveaux, nom = "chene", p = 0.32) {
    const g = groupe(pave("blanc", l, h, 0.01, 0, h / 2, -p / 2 + 0.005, 0));
    for (const c of [-1, 0, 1]) g.add(pave(nom, 0.024, h, p, c * (l / 2 - 0.012), h / 2, 0, 0.003));
    for (let i = 0; i <= niveaux; i++) g.add(pave(nom, l - 0.03, 0.024, p - 0.01, 0, 0.05 + (i * (h - 0.062)) / niveaux, 0, 0.003));
    g.add(ombre(l * 1.15, p * 2.4));
    g.userData.y = (i) => 0.062 + (i * (h - 0.062)) / niveaux;
    return g;
  }
  function buffet(l = 1.6, h = 0.7, p = 0.42, nom = "chene") {
    const n = Math.round(l / 0.5), g = groupe(pave(nom, l, 0.028, p, 0, h - 0.014, 0), pave("blanc", l - 0.02, h - 0.13, p - 0.03, 0, h / 2 + 0.035, -0.01));
    for (let i = 0; i < n; i++) g.add(pave("blanc", l / n - 0.012, h - 0.15, 0.018, -l / 2 + (i + 0.5) * (l / n), h / 2 + 0.035, p / 2 - 0.018), pave("noir", 0.1, 0.01, 0.014, -l / 2 + (i + 0.5) * (l / n), h - 0.09, p / 2 - 0.004, 0));
    for (const c of [-1, 1]) for (const d of [-1, 1]) g.add(cyl("noir", 0.014, 0.011, 0.1, c * (l / 2 - 0.08), 0.05, d * (p / 2 - 0.07), 12));
    g.add(ombre(l * 1.15, p * 2));
    g.userData.h = h;
    return g;
  }
  function radiateur(l = 1.2, h = 0.55) {
    const n = Math.floor(l / 0.05), g = groupe(pave("blanc", l, h, 0.03, 0, h / 2 + 0.12, 0.05), pave("blanc", l, 0.012, 0.11, 0, h + 0.125, 0.06));
    g.add(serie(new RoundedBoxGeometry(0.034, h * 0.92, 0.02, 2, 0.009), "blanc", Array.from({ length: n }, (_, i) => [-l / 2 + (i + 0.5) * (l / n), h / 2 + 0.12, 0.072])));
    g.add(en(cyl("blanc", 0.02, 0.024, 0.08), l / 2 + 0.05, h + 0.06, 0.06, 0, 0, PI / 2), barre("blanc", [l / 2 + 0.03, 0, 0.05], [l / 2 + 0.03, h + 0.05, 0.05], 0.008));
    return g;
  }
  // Fenêtre PVC blanche : deux battants, imposte basse fixe, poignée (comme dans la salle de réunion).
  function fenetre(l, h) {
    const e = 0.055, p = 0.07, bas = h * 0.26, g = groupe();
    const cadre = (L, H, x, y, ep, prof, z = 0) => {
      g.add(pave("blanc", L, ep, prof, x, y + H / 2 - ep / 2, z), pave("blanc", L, ep, prof, x, y - H / 2 + ep / 2, z));
      g.add(pave("blanc", ep, H, prof, x - L / 2 + ep / 2, y, z), pave("blanc", ep, H, prof, x + L / 2 - ep / 2, y, z));
    };
    cadre(l, h, 0, h / 2, e, p);
    g.add(pave("blanc", l - 0.02, e, p, 0, bas, 0));
    const n = Math.max(2, Math.round(l / 0.95)), lb = (l - e) / n;
    for (let i = 0; i < n; i++) cadre(lb, h - bas - e * 0.6, -l / 2 + e / 2 + (i + 0.5) * lb, (h + bas) / 2, 0.05, 0.06, 0.018);
    g.add(pave("acier", 0.022, 0.13, 0.03, -l / 2 + e / 2 + lb - 0.02, (h + bas) / 2 - 0.02, 0.062, 0.008));
    const v = en(new THREE.Mesh(new THREE.PlaneGeometry(l - 0.04, h - 0.04), m("verre")), 0, h / 2, 0);
    g.add(v);
    // Tablette et tableau.
    g.add(pave("blanc", l + 0.1, 0.03, 0.2, 0, -0.012, 0.06));
    return g;
  }
  function tableauBlanc(t, l = 1.8, h = 1.05) {
    const g = groupe(en(image(t, l, h, { rugosite: 0.25 }), 0, 0, 0.021), pave("acier", l + 0.03, 0.02, 0.03, 0, h / 2, 0.012), pave("acier", l + 0.03, 0.02, 0.03, 0, -h / 2, 0.012), pave("blanc", l, h, 0.015, 0, 0, 0.008, 0), pave("acier", l * 0.35, 0.012, 0.07, 0, -h / 2 - 0.012, 0.05));
    for (const c of [-1, 1]) g.add(pave("acier", 0.02, h, 0.03, c * (l / 2), 0, 0.012));
    ["navy", "violet", "mauve"].forEach((nom, i) => g.add(en(cyl(nom, 0.008, 0.008, 0.12, 0, 0, 0, 10), -0.15 + i * 0.14, -h / 2 + 0.003, 0.05, 0, 0, PI / 2)));
    return g;
  }
  function cadre(t, l, h, nom = "chene") {
    const e = 0.022, g = groupe(en(image(t, l, h, { rugosite: 0.35 }), 0, 0, 0.012), pave("noir", l, h, 0.008, 0, 0, 0.004, 0));
    for (const c of [-1, 1]) g.add(pave(nom, l + e * 2, e, 0.03, 0, c * (h / 2 + e / 2), 0.015, 0.002), pave(nom, e, h, 0.03, c * (l / 2 + e / 2), 0, 0.015, 0.002));
    return g;
  }
  const tapis = (l, p, nom = "tissu") => {
    const o = pave(nom, l, 0.012, p, 0, 0.007, 0, 0.005);
    o.castShadow = false;
    return o;
  };
  function coffre() {
    const g = groupe(pave("noir", 0.56, 0.6, 0.5, 0, 0.3, 0, 0.015), pave("noirMat", 0.48, 0.52, 0.02, 0, 0.3, 0.253, 0.008), en(cyl("acier", 0.05, 0.05, 0.03), -0.06, 0.32, 0.275, 0, PI / 2));
    for (let i = 0; i < 3; i++) g.add(en(barre("acier", [-0.075, 0, 0], [0.075, 0, 0], 0.008), -0.06, 0.32, 0.3, 0, 0, (i * PI) / 3));
    g.add(pave("noir", 0.09, 0.13, 0.012, 0.13, 0.34, 0.266, 0.004), pave("ledVerte", 0.06, 0.02, 0.002, 0.13, 0.385, 0.273, 0));
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) g.add(pave("acier", 0.018, 0.014, 0.006, 0.107 + c * 0.023, 0.355 - r * 0.022, 0.273, 0));
    g.add(ombre(0.9, 0.9));
    return g;
  }

  return {
    groupe, en, pave, cyl, boule, tour, tube, barre, serie, facettes, image, ombre, etoile, relief,
    bureauNoyer, bureau, tableReunion, fauteuil, chaiseVelours, canape, coussin, tableBasse,
    moniteur, portable, clavier, souris, sousMain, casque, caisson, baie, televiseur, imprimante,
    sansevieria, plante, cactus, bouteille, gobelet, tasse, canard, feuille, enveloppe, livres, classeur, lampe, corbeille,
    suspension, machineCafe, tasseaux, etagere, bibliotheque, buffet, radiateur, fenetre, tableauBlanc, cadre, tapis, coffre,
  };
}
