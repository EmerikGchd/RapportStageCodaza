// La scène 3D : les locaux de Codaza, d'après les photos publiées sur codaza.fr.
// Un couloir clair (murs crème, parquet, fenêtres), une porte par salle, des pièces meublées.
// Lumière du jour : une carte d'environnement, un soleil avec ombres dans la salle visitée.
// Les ombres et le mobilier ne sont calculés qu'à l'ouverture d'une porte : le couloir reste léger.

import * as THREE from "../vendor/three/three.module.js";
import { chargerPhotos, creerMatieres, projeter, toile } from "./matieres.js";
import { creerMobilier } from "./mobilier.js";
import { creerModeles } from "./modeles.js";
import { creerEcrans } from "./ecrans.js";
import { amenager, murs } from "./details.js";
import { fusionner } from "./fusion.js";

const LARGEUR = 1.9;     // demi-largeur du couloir
const HAUTEUR = 2.85;
const PAS = 4.2;         // distance entre deux portes
const PORTE_L = 1.0, PORTE_H = 2.12;
const SALLE_PROF = 5.8, SALLE_L = 4.8;
const OEIL = 1.6;
const FRESQUE = ["ENSEMBLE", "POUR ATTEINDRE", "LES SOMMETS", "DU DIGITAL"];
const PI = Math.PI;

const lisserVers = (a, b, vitesse, dt) => a + (b - a) * (1 - Math.exp(-vitesse * dt));
const entre = (x, a, b) => Math.min(b, Math.max(a, x));
const adoucir = (x) => x * x * (3 - 2 * x);

export async function creerScene({ canvas, salles, mobile = false, qualiteFixe = false, onProgression = () => {} }) {
  const css = getComputedStyle(document.documentElement);
  const police = (nom, poids) => `${poids} 64px ${css.getPropertyValue(nom).trim()}`;
  await Promise.all([["--cz-police-titre", 500], ["--cz-police-titre", 400], ["--cz-police-texte", 400], ["--cz-police-texte", 600]].map(([n, p]) => document.fonts.load(police(n, p)))).catch(() => {});

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false; // les meubles ne bougent pas : une seule passe par salle

  const photos = await chargerPhotos();
  const outils = creerMatieres({ photos, css, mobile, anisotropie: Math.min(8, renderer.capabilities.getMaxAnisotropy()) });
  const { m, couleur, nuance } = outils;
  let aRedessiner = true;
  const { modele, enAttente } = creerModeles({
    anisotropie: 4,
    onCharge() { // un modèle vient d'arriver : nouvelle image, nouvelles ombres
      renderer.shadowMap.needsUpdate = true;
      aRedessiner = true;
    },
  });
  const K = creerMobilier(m, modele, { ...outils, mobile });
  const E = creerEcrans(outils);

  const scene = new THREE.Scene();
  scene.background = couleur("--3d-brouillard");
  scene.fog = new THREE.Fog(couleur("--3d-brouillard"), 14, 60);
  const camera = new THREE.PerspectiveCamera(mobile ? 68 : 60, 1, 0.05, 90);

  // Environnement : une petite pièce claire avec une baie vitrée, pour les reflets et la lumière diffuse.
  {
    const s = new THREE.Scene(), plan = (nom, force, l, h, x, y, z, rx, ry) => {
      const o = new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ color: couleur(nom).multiplyScalar(force), side: THREE.DoubleSide }));
      o.position.set(x, y, z);
      o.rotation.set(rx, ry, 0);
      s.add(o);
    };
    plan("--loc-plafond", 1.05, 8, 8, 0, 3, 0, PI / 2, 0);
    plan("--loc-parquet", 0.8, 8, 8, 0, -2, 0, PI / 2, 0);
    for (const [x, z, ry] of [[4, 0, PI / 2], [0, 4, 0], [-4, 0, PI / 2], [0, -4, 0]]) plan("--loc-mur", 0.72, 8, 5, x, 0.5, z, 0, ry);
    plan("--loc-ciel", 6, 2.2, 2, -3.9, 0.9, 0, 0, PI / 2);
    plan("--loc-ciel", 5, 2.4, 1.8, 0.5, 0.9, -3.9, 0, 0);
    plan("--loc-soleil", 4, 1.4, 1.4, 0, 2.9, 0.5, PI / 2, 0);
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(s, 0.03).texture;
    scene.environmentIntensity = 0.76;
    pmrem.dispose();
  }
  scene.add(new THREE.HemisphereLight(couleur("--cz-blanc"), couleur("--loc-parquet"), 0.95));
  // Éclairage général doux, sans ombre : modèle les volumes du couloir.
  const plafonnier = new THREE.DirectionalLight(couleur("--loc-soleil"), 0.7);
  plafonnier.position.set(0.5, 3, 1.2);
  scene.add(plafonnier);
  // Le soleil : il n'éclaire que la salle visitée.
  const soleil = new THREE.DirectionalLight(couleur("--loc-soleil"), 0);
  soleil.castShadow = true;
  soleil.shadow.mapSize.setScalar(mobile ? 1024 : 2048);
  Object.assign(soleil.shadow.camera, { left: -4.6, right: 4.6, top: 4.2, bottom: -4.2, near: 0.5, far: 18 });
  soleil.shadow.radius = 3;
  soleil.shadow.bias = -0.0004;
  soleil.shadow.normalBias = 0.018;
  scene.add(soleil, soleil.target);

  // ---------------------------------------------------------------- géométrie
  const n = salles.length;
  const dernier = n - 1;
  const coteDe = (i) => (i % 2 ? -1 : 1); // salles impaires à gauche
  const zPorte = (i) => -i * PAS;
  const zDebut = 6;
  const zFond = zPorte(dernier - 1) - PAS - 2.4;
  const longueur = zDebut - zFond, zMilieu = (zDebut + zFond) / 2;

  const bloc = (parent, nom, l, h, p, x, y, z) => {
    const o = new THREE.Mesh(projeter(new THREE.BoxGeometry(l, h, p), nom), m(nom));
    o.position.set(x, y, z);
    o.castShadow = o.receiveShadow = true;
    parent.add(o);
    return o;
  };
  // Assombrissement des angles (occlusion ambiante peinte).
  const texAngle = new THREE.CanvasTexture(toile(4, 128, (x) => {
    const g = x.createLinearGradient(0, 128, 0, 0);
    g.addColorStop(0, "rgb(0 0 0 / .27)");
    g.addColorStop(0.25, "rgb(0 0 0 / .1)");
    g.addColorStop(1, "rgb(0 0 0 / 0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 4, 128);
  }));
  const matAngle = new THREE.MeshBasicMaterial({ map: texAngle, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 });
  // Bande de longueur `l`, sombre le long de son bord bas (rz oriente ce bord).
  const angle = (parent, l, h, pos, ordre, rot) => {
    const geo = new THREE.PlaneGeometry(l, h).translate(0, h / 2, 0), o = new THREE.Mesh(geo, matAngle);
    o.rotation.order = ordre;
    o.rotation.set(...rot);
    o.position.set(...pos);
    o.renderOrder = 1;
    parent.add(o);
  };
  const vueExterieure = (parent, l, h, x, y, z, ry, u = 0, part = 1) => {
    const geo = new THREE.PlaneGeometry(l, h), uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, u + uv.getX(i) * part);
    const o = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: E.vue(), toneMapped: false, fog: false }));
    o.position.set(x, y, z);
    o.rotation.y = ry;
    o.userData.mobile = true;
    parent.add(o);
    return o;
  };
  const vuesCouloir = []; // masquées pendant la visite d'une salle (elles passeraient derrière ses murs)
  // Mur d'un seul tenant (de -l/2 à l/2, face visible en +z), percé de portes et de fenêtres.
  const EP = 0.22;
  function murPerce(parent, nom, l, h, trous = [], epaisseur = EP) {
    const f = new THREE.Shape();
    f.moveTo(-l / 2, 0);
    for (const t of trous.filter((t) => t.y === 0).sort((a, b) => a.x - b.x)) f.lineTo(t.x - t.l / 2, 0).lineTo(t.x - t.l / 2, t.h).lineTo(t.x + t.l / 2, t.h).lineTo(t.x + t.l / 2, 0);
    f.lineTo(l / 2, 0).lineTo(l / 2, h).lineTo(-l / 2, h).closePath();
    for (const { x, y, l: tl, h: th } of trous.filter((t) => t.y > 0)) f.holes.push(new THREE.Path().moveTo(x - tl / 2, y).lineTo(x - tl / 2, y + th).lineTo(x + tl / 2, y + th).lineTo(x + tl / 2, y).closePath());
    const o = new THREE.Mesh(projeter(new THREE.ExtrudeGeometry(f, { depth: epaisseur, bevelEnabled: false }).translate(0, 0, -epaisseur), nom), m(nom));
    o.castShadow = o.receiveShadow = true;
    const g = new THREE.Group();
    g.add(o);
    parent.add(g);
    return g;
  }

  // ---------------------------------------------------------------- couloir
  const decor = new THREE.Group();
  scene.add(decor);
  // Ce qu'il y a sur le mur en face de la porte i : une fenêtre, une assise ou un décor.
  const enFace = (i) => ["fenetre", "banc", "tasseaux", "fenetre", "plante", "fresque"][(i - 1) % 6];
  const FEN = { l: 1.7, h: 1.45, y: 0.95 };
  for (const cote of [-1, 1]) {
    const mur = new THREE.Group();
    mur.position.set(cote * LARGEUR, 0, 0);
    mur.rotation.y = -cote * PI / 2;           // +x local : vers le fond à droite, vers l'entrée à gauche
    const xl = (z) => cote * z;                  // z monde → x local
    decor.add(mur);
    const trous = [];
    const plinthe = (za, zb) => za - zb > 0.02 && bloc(mur, "blanc", za - zb, 0.09, 0.014, xl((za + zb) / 2), 0.045, 0.007);
    plinthe(zDebut, zPorte(1) + PAS / 2);
    for (let i = 1; i < dernier; i++) {
      const z = zPorte(i), za = z + PAS / 2, zb = z - PAS / 2;
      if (coteDe(i) === cote) {
        trous.push({ x: xl(z), y: 0, l: PORTE_L + 0.1, h: PORTE_H + 0.05 });
        plinthe(za, z + PORTE_L / 2 + 0.12);
        plinthe(z - PORTE_L / 2 - 0.12, zb);
      } else {
        const sorte = enFace(i);
        plinthe(za, zb);
        const x = xl(z), poser = (o, dx, y, dz, ry = 0) => mur.add(K.en(o, x + dx, y, dz, ry));
        if (sorte === "fenetre") {
          trous.push({ x, y: FEN.y, l: FEN.l, h: FEN.h });
          poser(K.fenetre(FEN.l, FEN.h), 0, FEN.y, -0.05);
          poser(K.radiateur(1.3, 0.5), 0, 0.06, 0);
          vuesCouloir.push(vueExterieure(mur, 7, 3.5, x, 1.6, -2.6, 0, (i * 0.17) % 0.4, 0.6));
        } else if (sorte === "banc") {
          poser(K.tasseaux(2.6, HAUTEUR), 0, 0, 0);
          poser(K.groupe(K.pave("chene", 1.5, 0.05, 0.36, 0, 0.44, 0), K.pave("noir", 0.04, 0.42, 0.3, -0.62, 0.21, 0), K.pave("noir", 0.04, 0.42, 0.3, 0.62, 0.21, 0), K.ombre(1.9, 0.8)), 0, 0, 0.26);
          poser(K.coussin("lavande"), -0.45, 0.64, 0.17);
          poser(K.plante(1.35, i), 1.05, 0, 0.3);
        } else if (sorte === "tasseaux") {
          poser(K.tasseaux(2.2, HAUTEUR), 0, 0, 0);
          for (const [y, dx] of [[1.15, -0.2], [1.6, 0.2]]) poser(K.etagere(1.2, 0.2), dx, y, 0.036);
          poser(K.livres(7, 0.22, i), -0.7, 1.166, 0.14);
          poser(K.sansevieria(0.85), 0.2, 1.166, 0.14);
          poser(K.etoile(0.11), 0.4, 1.735, 0.12);
        } else if (sorte === "plante") {
          poser(K.plante(1.6, i), -0.9, 0, 0.32);
          poser(K.buffet(1.3, 0.8, 0.34), 0.25, 0, 0.19);
          poser(K.lampe(), 0.65, 0.8, 0.18);
          poser(K.livres(5, 0.22, i), -0.2, 0.8, 0.18);
        } else {
          const f = K.image(E.fresque(FRESQUE, "entree"), 3.4, 1.7);
          poser(f, 0, 1.55, 0.012);
          for (const [dx, y, t] of [[-1.35, 2.1, 0.22], [1.3, 1.0, 0.16]]) poser(K.etoile(t), dx, y, 0.02);
        }
      }
    }
    // Le mur est centré sur zMilieu : on y rapporte les ouvertures.
    murPerce(mur, "mur", longueur, HAUTEUR, trous.map((t) => ({ ...t, x: t.x - xl(zMilieu) })), 0.12).position.x = xl(zMilieu);
    plinthe(zPorte(dernier - 1) - PAS / 2, zFond);
    // Angles mur / sol et mur / plafond.
    angle(mur, longueur, 0.55, [xl(zMilieu), 0, 0.004], "XYZ", [0, 0, 0]);
    angle(mur, longueur, 0.45, [xl(zMilieu), HAUTEUR, 0.004], "XYZ", [0, 0, PI]);
    angle(mur, longueur, 0.7, [xl(zMilieu), 0.003, 0], "XYZ", [PI / 2, 0, 0]);
    mur.children.at(-1).material = matAngle.clone();
    mur.children.at(-1).material.side = THREE.DoubleSide;
  }
  // Sol, plafond, pignons.
  bloc(decor, "parquet", LARGEUR * 2 + 0.3, 0.1, longueur, 0, -0.05, zMilieu);
  bloc(decor, "plafond", LARGEUR * 2 + 0.3, 0.1, longueur, 0, HAUTEUR + 0.05, zMilieu);
  bloc(decor, "mur", LARGEUR * 2, HAUTEUR, 0.1, 0, HAUTEUR / 2, zDebut + 0.05);
  {
    const fond = murPerce(decor, "mur", LARGEUR * 2, HAUTEUR, [{ x: 0, y: 0, l: PORTE_L + 0.1, h: PORTE_H + 0.05 }], 0.12);
    fond.position.z = zFond;
    for (const c of [-1, 1]) {
      const p = K.plante(1.6, 40 + c);
      p.position.set(c * 1.35, 0, zFond + 0.4);
      decor.add(p);
    }
  }
  // Dalles lumineuses encastrées, et leur halo sur le plafond.
  for (let z = zDebut - 2.4; z > zFond + 0.8; z -= PAS / 2) {
    bloc(decor, "blanc", 0.66, 0.012, 0.66, 0, HAUTEUR - 0.002, z);
    const d = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.6), m("dalle"));
    d.rotation.x = PI / 2;
    d.position.set(0, HAUTEUR - 0.0095, z);
    decor.add(d);
  }
  // Taches de soleil sur le parquet, devant les fenêtres du couloir.
  {
    const t = outils.texture(toile(256, 256, (x) => {
      try { x.filter = "blur(5px)"; } catch { /* sans flou */ }
      x.fillStyle = nuance("--loc-soleil", 0, 0.95);
      for (const [a, b] of [[20, 20], [136, 20]]) { x.fillRect(a, b, 100, 150); x.fillRect(a, b + 164, 100, 50); }
    }));
    const mat = new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.34, depthWrite: false, blending: THREE.AdditiveBlending });
    for (let i = 1; i < dernier; i++) if (enFace(i) === "fenetre") {
      const geo = new THREE.PlaneGeometry(1.7, 1.9), p = geo.attributes.position;
      for (let k = 0; k < 4; k++) p.setX(k, p.getX(k) + p.getY(k) * 0.35);
      const o = new THREE.Mesh(geo, mat);
      o.rotation.set(-PI / 2, 0, coteDe(i) * PI / 2);
      o.position.set(-coteDe(i) * (LARGEUR - 1.35), 0.005, zPorte(i));
      decor.add(o);
    }
  }
  // Hall : la fresque de l'entrée en grand, une assise, des plantes.
  {
    const mur = new THREE.Group();
    mur.position.set(LARGEUR, 0, -0.55);
    mur.rotation.y = -PI / 2;
    const f = K.image(E.fresque(FRESQUE, "entree"), 5.4, HAUTEUR);
    mur.add(K.en(f, 0, HAUTEUR / 2, 0.012));
    for (const [x, y, t] of [[-2.15, 2.15, 0.36], [2.0, 2.35, 0.2], [2.35, 0.75, 0.3], [-1.75, 0.6, 0.15]]) mur.add(K.en(K.etoile(t), x, y, 0.02));
    mur.add(K.en(K.plante(1.5, 23), 3.3, 0, 0.42));
    decor.add(mur);
    const g = K.plante(1.7, 29);
    g.position.set(-1.4, 0, -1.6);
    decor.add(g);
  }

  fusionner(decor, PAS * 4);

  // ---------------------------------------------------------------- portes et salles
  const portes = [];   // { pivot, ouverture, cadre }
  const pieces = [];   // groupes des salles, meublés à la demande
  const details = [];
  const placer = (g, i, dz = 0) => {
    if (i === dernier) g.position.set(0, 0, zFond + dz);
    else {
      const cote = coteDe(i);
      g.position.set(cote * (LARGEUR - dz), 0, zPorte(i));
      g.rotation.y = -cote * PI / 2;
    }
    scene.add(g);
  };

  function construirePorte(i, numero) {
    const groupe = new THREE.Group();
    // Huisserie blanche : elle se teinte de violet quand on s'approche.
    const cadre = m("blanc").clone();
    const e = 0.075;
    for (const [l, h, x, y] of [[e, PORTE_H + e, -PORTE_L / 2 - e / 2, (PORTE_H + e) / 2], [e, PORTE_H + e, PORTE_L / 2 + e / 2, (PORTE_H + e) / 2], [PORTE_L, e, 0, PORTE_H + e / 2]]) {
      const o = K.pave("blanc", l, h, 0.17, x, y, -0.045, 0.006);
      o.material = cadre;
      groupe.add(o);
    }
    // Vantail en chêne, vitrage dépoli, béquille et plaque de propreté.
    const pivot = new THREE.Group();
    pivot.position.set(-PORTE_L / 2, 0, 0);
    const vl = 0.2, vx = PORTE_L - 0.3, ep = 0.045;
    pivot.add(
      K.pave("chene", vx - vl / 2, PORTE_H - 0.01, ep, (vx - vl / 2) / 2, PORTE_H / 2, 0, 0.003),
      K.pave("chene", PORTE_L - vx - vl / 2, PORTE_H - 0.01, ep, (PORTE_L + vx + vl / 2) / 2, PORTE_H / 2, 0, 0.003),
      K.pave("chene", vl, 0.36, ep, vx, 0.185, 0, 0.003),
      K.pave("chene", vl, 0.26, ep, vx, PORTE_H - 0.135, 0, 0.003),
      K.pave("depoli", vl, PORTE_H - 0.6, 0.012, vx, PORTE_H / 2 + 0.05, 0, 0)
    );
    for (const c of [-1, 1]) pivot.add(K.pave("noir", 0.03, 0.2, 0.006, PORTE_L - 0.07, 1.02, c * 0.026, 0.002), K.barre("noir", [PORTE_L - 0.07, 1.05, c * 0.026], [PORTE_L - 0.07, 1.05, c * 0.07], 0.009), K.barre("noir", [PORTE_L - 0.065, 1.05, c * 0.07], [PORTE_L - 0.19, 1.05, c * 0.07], 0.01));
    groupe.add(pivot);
    // Plaque au-dessus de la porte, affiche encadrée sur le côté.
    const plaque = K.groupe(K.pave("navy", 1.24, 0.31, 0.02, 0, 0, 0, 0.004), K.en(K.image(E.plaque(numero, salles[i].plaque), 1.22, 0.29, { rugosite: 0.35 }), 0, 0, 0.0105));
    groupe.add(K.en(plaque, 0, PORTE_H + 0.35, 0.012));
    if (i !== dernier) groupe.add(K.en(K.cadre(E.affiche(i), 0.68, 0.914, "chene"), PORTE_L / 2 + 0.75, 1.5, 0));
    pivot.userData.mobile = true;
    fusionner(pivot);
    fusionner(groupe);
    placer(groupe, i);
    return { pivot, ouverture: 0, cadre };
  }

  // Enveloppe + mobilier, construits la première fois qu'on approche de la salle.
  function meubler(i) {
    const g = pieces[i];
    if (g.userData.pret) return;
    g.userData.pret = true;
    const id = salles[i].id, plan = murs(id), Z0 = -0.12, prof = SALLE_PROF + Z0, zc = (Z0 - SALLE_PROF) / 2;
    bloc(g, "parquet", SALLE_L + 0.4, 0.1, prof + 0.3, 0, -0.05, zc);
    bloc(g, "plafond", SALLE_L + 0.4, 0.1, prof + 0.3, 0, HAUTEUR + 0.05, zc);
    // Mur du fond.
    const trouFond = plan.fond === "fenetre" && { x: 0.05, y: 0.92, l: 2.7, h: 1.55 };
    const fond = murPerce(g, plan.fond === "lavande" ? "lavande" : "mur", SALLE_L, HAUTEUR, trouFond ? [trouFond] : []);
    fond.position.z = -SALLE_PROF;
    if (trouFond) {
      fond.add(K.en(K.fenetre(trouFond.l, trouFond.h), trouFond.x, trouFond.y, -0.11), K.en(K.radiateur(1.7, 0.5), 0, 0.02, 0));
      vueExterieure(fond, 11, 5.5, 0.4, 1.7, -3.2, 0, (i * 0.13) % 0.3, 0.7);
    }
    if (plan.fond === "tasseaux") fond.add(K.tasseaux(SALLE_L, HAUTEUR));
    if (plan.fond === "fresque") {
      fond.add(K.en(K.image(E.fresque(plan.texte ?? FRESQUE, id, { centre: 0.36, part: 0.48 }), SALLE_L, HAUTEUR), 0, HAUTEUR / 2, 0.006));
      for (const [x, y, t] of [[-1.75, 2.2, 0.33], [1.6, 2.4, 0.18], [1.85, 1.15, 0.24]]) fond.add(K.en(K.etoile(t), x, y, 0.01));
    }
    // Murs latéraux.
    const trouG = plan.gauche === "fenetre" && { x: 0.25, y: 0.85, l: 2.6, h: 1.6 };
    const gauche = murPerce(g, "mur", prof, HAUTEUR, trouG ? [trouG] : []);
    K.en(gauche, -SALLE_L / 2, 0, zc, PI / 2);
    if (trouG) {
      gauche.add(K.en(K.fenetre(trouG.l, trouG.h), trouG.x, trouG.y, -0.11), K.en(K.radiateur(1.5, 0.5), trouG.x, 0, 0));
      vueExterieure(gauche, 9, 4.5, 0, 1.6, -2.4, 0, (i * 0.11) % 0.35, 0.6);
    }
    K.en(murPerce(g, "mur", prof, HAUTEUR), SALLE_L / 2, 0, zc, -PI / 2);
    for (const c of [-1, 1]) {
      bloc(g, "blanc", 0.014, 0.09, prof, c * (SALLE_L / 2 - 0.007), 0.045, zc);
      angle(g, prof, 0.5, [c * (SALLE_L / 2 - 0.004), 0, zc], "YXZ", [0, -c * PI / 2, 0]);
      angle(g, prof, 0.4, [c * (SALLE_L / 2 - 0.004), HAUTEUR, zc], "YXZ", [0, -c * PI / 2, PI]);
      if (plan.fond !== "tasseaux") angle(g, HAUTEUR, 0.45, [c * (SALLE_L / 2), HAUTEUR / 2, -SALLE_PROF + 0.008], "XYZ", [0, 0, c * PI / 2]);
      angle(g, HAUTEUR, 0.45, [c * (SALLE_L / 2 - 0.004), HAUTEUR / 2, -SALLE_PROF], "YXZ", [0, -c * PI / 2, -c * PI / 2]);
    }
    bloc(g, "blanc", SALLE_L, 0.09, 0.014, 0, 0.045, -SALLE_PROF + 0.007);
    angle(g, SALLE_L, 0.5, [0, 0, -SALLE_PROF + 0.03], "XYZ", [0, 0, 0]);
    angle(g, SALLE_L, 0.4, [0, HAUTEUR, -SALLE_PROF + 0.03], "XYZ", [0, 0, PI]);
    // Dalles lumineuses.
    for (const z of [-1.9, -3.9]) for (const x of [-1.1, 1.1]) {
      const d = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.6), m("dalle"));
      d.rotation.x = PI / 2;
      d.position.set(x, HAUTEUR - 0.003, z);
      g.add(d);
    }
    details[i] = amenager(id, K, E, { PROF: SALLE_PROF, LARG: SALLE_L, HAUT: HAUTEUR });
    g.add(details[i]);
    fusionner(g);
  }

  for (let i = 1; i < n; i++) {
    portes[i] = construirePorte(i, i < dernier ? String(i).padStart(2, "0") : "");
    pieces[i] = new THREE.Group();
    placer(pieces[i], i);
    pieces[i].visible = false;
    pieces[i].updateMatrixWorld(true);
  }
  // Oriente le soleil vers la fenêtre de la salle i et recalcule les ombres.
  let ensoleillee = -1;
  function ensoleiller(i) {
    if (ensoleillee === i) return;
    ensoleillee = i;
    const parFond = murs(salles[i].id).fond === "fenetre";
    const dir = parFond ? new THREE.Vector3(-0.42, 0.66, -1) : new THREE.Vector3(-1, 0.62, 0.42);
    const centre = new THREE.Vector3(0, 0.9, -SALLE_PROF / 2);
    soleil.target.position.copy(pieces[i].localToWorld(centre.clone()));
    soleil.position.copy(pieces[i].localToWorld(centre.addScaledVector(dir.normalize(), 9)));
    soleil.target.updateMatrixWorld();
    pieces[i].visible = true;
    renderer.shadowMap.needsUpdate = true;
  }
  const couleurCadre = couleur("--loc-plafond"), couleurActive = couleur("--cz-primary");

  // ---------------------------------------------------------------- caméra
  // Un arrêt par salle ; la caméra se décale légèrement du côté opposé à la porte.
  const arrets = salles.map((s, i) => {
    if (i === 0) return new THREE.Vector3(-0.35, OEIL, 4.6);
    if (i === dernier) return new THREE.Vector3(0, OEIL, zFond + 3.8);
    return new THREE.Vector3(-coteDe(i) * 0.95, OEIL, zPorte(i) + 0.35);
  });
  const courbe = new THREE.CatmullRomCurve3(arrets, false, "centripetal");
  const viseePorte = salles.map((s, i) => {
    if (i === 0) return null;
    if (i === dernier) return new THREE.Vector3(0, 1.5, zFond);
    return new THREE.Vector3(coteDe(i) * LARGEUR, 1.42, zPorte(i) - 0.12);
  });

  // Point « dans la salle » pour l'entrée (repère local de la salle → monde).
  const versMonde = (i, x, y, z) => pieces[i].localToWorld(new THREE.Vector3(x, y, z));

  let s = 0, cible = 0;         // position le long du couloir (0 … n-1)
  let entree = null;            // animation d'entrée/sortie en cours
  let dansSalle = -1;
  let decalage = 0, decalageCible = 0;
  let actif = true, temps = 0;
  const horloge = new THREE.Timer();
  const pos = new THREE.Vector3(), vise = new THREE.Vector3(), tmp = new THREE.Vector3();

  function poseCouloir(sv, outPos, outVise) {
    const t = entre(sv / dernier, 0, 1);
    courbe.getPoint(t, outPos);
    // Regard : vers l'avant, puis vers la porte quand on s'en approche.
    courbe.getTangent(t, tmp);
    tmp.y = 0;
    tmp.x *= 0.3;
    tmp.normalize();
    outVise.copy(outPos).addScaledVector(tmp, 5).setY(OEIL - 0.05);
    const k = Math.round(sv);
    const v = viseePorte[k];
    if (v) {
      const w = 1 - adoucir(entre(Math.abs(sv - k) / 0.5, 0, 1));
      outVise.lerp(v, w * (k === dernier ? 1 : 0.92));
    }
  }

  function majVisibilite() {
    let visite = false;
    for (let i = 1; i < n; i++) if (pieces[i].visible = dansSalle === i || entree?.i === i || portes[i].ouverture > 0.004) visite = true;
    for (const v of vuesCouloir) v.visible = !visite;
  }

  function redimensionner() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    appliquerDecalage();
    aRedessiner = true;
  }
  function appliquerDecalage() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (Math.abs(decalage) > 0.5) camera.setViewOffset(w, h, decalage, 0, w, h);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }

  // Qualité adaptative : si la machine peine (moins de 35 images/s), on baisse la définition par paliers.
  const mesure = { images: 0, duree: 0, paliers: 0 };
  function adapterQualite(dtBrut) {
    if (qualiteFixe || mesure.paliers >= 2) return;
    mesure.images++;
    mesure.duree += dtBrut;
    if (mesure.duree < 2) return;
    const ips = mesure.images / mesure.duree;
    mesure.images = mesure.duree = 0;
    if (ips >= 35) return void (mesure.paliers = 2);
    mesure.paliers++;
    renderer.setPixelRatio(mesure.paliers === 1 ? Math.min(renderer.getPixelRatio(), 1.25) : 1);
    redimensionner();
  }

  function boucle() {
    if (!actif) return;
    requestAnimationFrame(boucle);
    horloge.update();
    const dtBrut = horloge.getDelta();
    if (!document.hidden) adapterQualite(dtBrut);
    const dt = Math.min(dtBrut, 0.1);
    temps += dt;
    let bouge = false;

    if (Math.abs(cible - s) > 0.0005) {
      // Vitesse plafonnée pour les longs trajets (clic sur le plan).
      const ns = lisserVers(s, cible, 3.2, dt);
      const pas = entre(ns - s, -dt * 9, dt * 9);
      s += pas;
      bouge = true;
    } else if (s !== cible) {
      s = cible;
      bouge = true;
    }
    if (Math.abs(decalageCible - decalage) > 0.5) {
      decalage = lisserVers(decalage, decalageCible, 6, dt);
      appliquerDecalage();
      bouge = true;
    } else if (decalage !== decalageCible) {
      decalage = decalageCible;
      appliquerDecalage();
      bouge = true;
    }

    poseCouloir(s, pos, vise);

    // Portes : ouverture animée.
    for (let i = 1; i < n; i++) {
      const p = portes[i];
      const voulu = (entree?.i === i || dansSalle === i) ? 1 : 0;
      if (Math.abs(p.ouverture - voulu) > 0.001) {
        p.ouverture = lisserVers(p.ouverture, voulu, 5, dt);
        p.pivot.rotation.y = p.ouverture * 1.65;
        bouge = true;
      }
    }

    if (entree) {
      entree.t = Math.min(1, entree.t + dt / entree.duree);
      const k = adoucir(entree.t);
      const a = entree.sens > 0 ? k : 1 - k;
      // Trajet : arrêt du couloir → seuil → intérieur de la salle.
      const seuil = versMonde(entree.i, 0, OEIL, 0.6);
      const dedans = versMonde(entree.i, 0, OEIL + 0.05, -0.3);
      const visee = versMonde(entree.i, 0, 1.12, -SALLE_PROF * 0.68);
      if (a < 0.45) {
        const u = a / 0.45;
        pos.lerp(seuil, u);
        vise.lerp(visee, u);
      } else {
        const u = (a - 0.45) / 0.55;
        pos.copy(seuil).lerp(dedans, u);
        vise.copy(visee);
      }
      bouge = true;
      if (entree.t >= 1) {
        const fin = entree;
        entree = null;
        dansSalle = fin.sens > 0 ? fin.i : -1;
        fin.resoudre();
      }
    } else if (dansSalle > 0) {
      pos.copy(versMonde(dansSalle, 0, OEIL + 0.05, -0.3));
      vise.copy(versMonde(dansSalle, 0, 1.12, -SALLE_PROF * 0.68));
    }

    // Petites animations : seulement ce qui est visible.
    if (dansSalle > 0 || entree) {
      const i = dansSalle > 0 ? dansSalle : entree.i;
      if (details[i]?.userData.anime) {
        details[i].userData.animer(temps);
        bouge = true;
      }
    }
    // L'huisserie de la porte la plus proche prend la couleur de la charte.
    for (let i = 1; i < n; i++) {
      const w = 1 - adoucir(entre(Math.abs(s - i) / 0.7, 0, 1));
      portes[i].cadre.color.copy(couleurCadre).lerp(couleurActive, w * 0.85);
    }
    // Soleil : il se lève dans la salle à mesure qu'on y entre.
    const iSalle = entree?.i ?? dansSalle;
    const jour = entree ? (entree.sens > 0 ? adoucir(entree.t) : 1 - adoucir(entree.t)) : dansSalle > 0 ? 1 : 0;
    soleil.intensity = jour * 4.6;
    if (iSalle > 0) ensoleiller(iSalle);
    // À l'arrêt devant une porte, on prépare la pièce avant qu'elle ne s'ouvre.
    const proche = Math.round(s);
    if (proche > 0 && Math.abs(cible - proche) < 0.01 && Math.abs(s - proche) < 0.02) meubler(proche);

    if (bouge || aRedessiner) {
      camera.position.copy(pos);
      camera.lookAt(vise);
      majVisibilite();
      renderer.render(scene, camera);
      aRedessiner = false;
    }
    onProgression(s, dansSalle); // à chaque image : l'interface suit même quand la vue est immobile
  }

  redimensionner();
  window.addEventListener("resize", redimensionner);
  poseCouloir(0, pos, vise);
  requestAnimationFrame(boucle);

  return {
    nombre: n,
    get position() { return s; },
    get dansSalle() { return dansSalle; },
    set cible(v) { cible = entre(v, 0, dernier); },
    enAttente,
    sauter(v) { s = cible = entre(v, 0, dernier); aRedessiner = true; },
    entrer(i, rapide = false) {
      if (i <= 0) return Promise.resolve();
      return new Promise((resoudre) => {
        s = cible = i;
        meubler(i);
        entree = { i, t: 0, sens: 1, duree: rapide ? 0.01 : 1.3, resoudre };
      });
    },
    sortir(rapide = false) {
      if (dansSalle <= 0) return Promise.resolve();
      const i = dansSalle;
      dansSalle = -1;
      return new Promise((resoudre) => {
        entree = { i, t: 0, sens: -1, duree: rapide ? 0.35 : 0.9, resoudre };
      });
    },
    // Décale le point de fuite quand un panneau couvre une partie de l'écran.
    set decalage(px) { decalageCible = px; },
    set actif(v) {
      if (v === actif) return;
      actif = v;
      if (v) {
        horloge.reset?.();
        horloge.update();
        aRedessiner = true;
        requestAnimationFrame(boucle);
      }
    },
    redimensionner,
    premierRendu: new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
  };
}
