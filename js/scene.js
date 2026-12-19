// La scène 3D : un couloir aux couleurs de Codaza, une porte par salle.
// Toutes les couleurs sont lues dans assets/design-tokens.css (variables --3d-*).
// Aucune ombre calculée en temps réel ; deux lumières seulement.

import * as THREE from "../vendor/three/three.module.js";
import { creerDetail, etoile } from "./details.js";

const LARGEUR = 2.2;     // demi-largeur du couloir
const HAUTEUR = 3.2;
const PAS = 4.2;         // distance entre deux portes
const PORTE_L = 1.15, PORTE_H = 2.3;
const SALLE_PROF = 6, SALLE_L = 6;
const OEIL = 1.6;

const lisserVers = (a, b, vitesse, dt) => a + (b - a) * (1 - Math.exp(-vitesse * dt));
const entre = (x, a, b) => Math.min(b, Math.max(a, x));
const adoucir = (x) => x * x * (3 - 2 * x);

export async function creerScene({ canvas, salles, mobile = false, onProgression = () => {} }) {
  const css = getComputedStyle(document.documentElement);
  const couleur = (nom) => new THREE.Color().setStyle(css.getPropertyValue(nom).trim() || css.getPropertyValue("--cz-base").trim());
  const police = (poids) => `${poids} ${css.getPropertyValue("--cz-police-titre").trim()}`;
  await Promise.all([document.fonts.load(police("500 64px")), document.fonts.load(police("400 64px"))]).catch(() => {});

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2));
  renderer.toneMapping = THREE.NoToneMapping;

  const scene = new THREE.Scene();
  const fond = couleur("--3d-brouillard");
  scene.background = fond;
  scene.fog = new THREE.Fog(fond, 7, mobile ? 26 : 34);

  const camera = new THREE.PerspectiveCamera(mobile ? 70 : 62, 1, 0.05, 80);

  // Matières (une par token, partagées).
  const cache = new Map();
  const m = (nom) => {
    if (!cache.has(nom)) {
      let mat;
      if (nom === "lumiere") mat = new THREE.MeshBasicMaterial({ color: couleur("--3d-lumiere") });
      else {
        // Un peu d'émission : les teintes restent proches des tokens malgré l'éclairage.
        const c = couleur(nom);
        const clair = nom === "--3d-plafond" ? 0.85 : nom.includes("mur") || nom === "--3d-mobilier" ? 0.38 : 0.18;
        mat = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: clair, roughness: 0.75, metalness: 0 });
      }
      cache.set(nom, mat);
    }
    return cache.get(nom);
  };
  const matSol = new THREE.MeshStandardMaterial({ color: couleur("--3d-sol"), roughness: 0.45, metalness: 0.15 });

  // Lumières : ciel/sol doux + une lumière qui suit la caméra.
  scene.add(new THREE.HemisphereLight(couleur("--3d-lumiere-ambiante"), couleur("--3d-sol-reflet"), 2.2));
  const lampe = new THREE.PointLight(couleur("--3d-lumiere"), 9, 14, 1.6);
  scene.add(lampe);

  // ---------------------------------------------------------------- géométrie
  const n = salles.length;
  const dernier = n - 1;
  const coteDe = (i) => (i % 2 ? -1 : 1); // salles impaires à gauche
  const zPorte = (i) => -i * PAS;
  const zDebut = 6;
  const zFond = zPorte(dernier - 1) - PAS - 2.4;

  const mur = (x, y, z, l, h, p, nom) => {
    const o = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), m(nom));
    o.position.set(x, y, z);
    scene.add(o);
    return o;
  };
  const BAS = 1.0; // hauteur du soubassement

  // Murs latéraux avec ouvertures.
  for (const cote of [-1, 1]) {
    const x = cote * (LARGEUR + 0.05);
    const ouvertures = [];
    for (let i = 1; i < dernier; i++) if (coteDe(i) === cote) ouvertures.push(zPorte(i));
    let z0 = zDebut;
    const segment = (za, zb) => {
      const l = za - zb;
      if (l <= 0.01) return;
      mur(x, BAS / 2, (za + zb) / 2, 0.1, BAS, l, "--3d-mur-bas");
      mur(x, BAS + (HAUTEUR - BAS) / 2, (za + zb) / 2, 0.1, HAUTEUR - BAS, l, "--3d-mur");
    };
    for (const z of ouvertures) {
      segment(z0, z + PORTE_L / 2 + 0.1);
      mur(x, PORTE_H + 0.1 + (HAUTEUR - PORTE_H - 0.1) / 2, z, 0.1, HAUTEUR - PORTE_H - 0.1, PORTE_L + 0.2, "--3d-mur");
      z0 = z - PORTE_L / 2 - 0.1;
    }
    segment(z0, zFond);
  }
  // Sol, plafond, mur du début, bandes lumineuses.
  const longueur = zDebut - zFond;
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(LARGEUR * 2, longueur), matSol);
  sol.rotation.x = -Math.PI / 2;
  sol.position.set(0, 0, (zDebut + zFond) / 2);
  scene.add(sol);
  const plafond = new THREE.Mesh(new THREE.PlaneGeometry(LARGEUR * 2, longueur), m("--3d-plafond"));
  plafond.rotation.x = Math.PI / 2;
  plafond.position.set(0, HAUTEUR, (zDebut + zFond) / 2);
  scene.add(plafond);
  mur(0, HAUTEUR / 2, zDebut, LARGEUR * 2, HAUTEUR, 0.1, "--3d-mur");
  // Mur du fond, percé de la porte de sortie.
  {
    const lc = LARGEUR - PORTE_L / 2 - 0.1, xc = PORTE_L / 2 + 0.1 + lc / 2;
    for (const c of [-1, 1]) {
      mur(c * xc, BAS / 2, zFond, lc, BAS, 0.1, "--3d-mur-bas");
      mur(c * xc, BAS + (HAUTEUR - BAS) / 2, zFond, lc, HAUTEUR - BAS, 0.1, "--3d-mur");
    }
    mur(0, PORTE_H + 0.1 + (HAUTEUR - PORTE_H - 0.1) / 2, zFond, PORTE_L + 0.2, HAUTEUR - PORTE_H - 0.1, 0.1, "--3d-mur");
  }
  for (let z = zDebut - 2; z > zFond + 1; z -= PAS / 2) {
    const b = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 1.4), m("lumiere"));
    b.rotation.x = Math.PI / 2;
    b.position.set(0, HAUTEUR - 0.01, z);
    scene.add(b);
  }
  // Fines lignes au sol, le long des murs (rappel des contours de codaza.fr).
  for (const cote of [-1, 1]) {
    const l = new THREE.Mesh(new THREE.PlaneGeometry(0.04, longueur), m("--3d-porte"));
    l.rotation.x = -Math.PI / 2;
    l.position.set(cote * (LARGEUR - 0.35), 0.005, (zDebut + zFond) / 2);
    scene.add(l);
  }

  // Plaque : texture dessinée dans un canvas, couleurs et police de la charte.
  function texturePlaque(numero, texte, large = 1024, haut = 256) {
    const c = document.createElement("canvas");
    c.width = large;
    c.height = haut;
    const x = c.getContext("2d");
    x.fillStyle = css.getPropertyValue("--3d-plaque").trim();
    x.beginPath();
    x.roundRect(0, 0, large, haut, 40);
    x.fill();
    x.textBaseline = "middle";
    let gauche = 70;
    if (numero) {
      x.font = police(`500 ${haut * 0.42}px`);
      x.fillStyle = css.getPropertyValue("--cz-primary").trim();
      x.fillText(numero, gauche, haut / 2 + 4);
      gauche += x.measureText(numero).width + 40;
    }
    x.fillStyle = css.getPropertyValue("--3d-plaque-texte").trim();
    let taille = haut * 0.36;
    x.font = police(`500 ${taille}px`);
    while (x.measureText(texte).width > large - gauche - 60 && taille > 20) x.font = police(`500 ${(taille -= 4)}px`);
    if (!numero) {
      x.textAlign = "center";
      x.fillText(texte, large / 2, haut / 2 + 4);
    } else x.fillText(texte, gauche, haut / 2 + 4);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }

  // Grand mot « codaza » en contour, au fond du couloir (décor de codaza.fr).
  function textureContour(texte) {
    const c = document.createElement("canvas");
    c.width = 2048;
    c.height = 512;
    const x = c.getContext("2d");
    x.font = police("500 380px");
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.lineWidth = 5;
    x.strokeStyle = css.getPropertyValue("--cz-primary").trim();
    x.strokeText(texte, 1024, 270);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  // Portes et salles.
  const portes = [];   // { pivot, ouverture, cible }
  const pieces = [];   // groupes des salles (visibles seulement à proximité)
  const details = [];

  function construirePorte(i, numero) {
    const fondCouloir = i === dernier;
    const groupe = new THREE.Group();
    const cadre = m("--3d-porte-cadre");
    const montant = (l, h, x, y) => {
      const o = new THREE.Mesh(new THREE.BoxGeometry(l, h, 0.14), cadre);
      o.position.set(x, y, 0);
      groupe.add(o);
    };
    montant(0.1, PORTE_H + 0.1, -PORTE_L / 2 - 0.05, PORTE_H / 2);
    montant(0.1, PORTE_H + 0.1, PORTE_L / 2 + 0.05, PORTE_H / 2);
    montant(PORTE_L + 0.2, 0.1, 0, PORTE_H + 0.05);
    const pivot = new THREE.Group();
    pivot.position.set(-PORTE_L / 2, 0, 0);
    const vantail = new THREE.Mesh(new THREE.BoxGeometry(PORTE_L, PORTE_H, 0.06), m("--3d-porte"));
    vantail.position.set(PORTE_L / 2, PORTE_H / 2, 0);
    const poignee = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), m("--3d-mobilier"));
    poignee.position.set(PORTE_L - 0.14, 1.05, 0.07);
    const hublot = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.9), m("--3d-mur-bas"));
    hublot.position.set(PORTE_L / 2, 1.45, 0.031);
    pivot.add(vantail, poignee, hublot);
    groupe.add(pivot);
    // Plaque au-dessus de la porte.
    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(1.6, 0.4),
      new THREE.MeshBasicMaterial({ map: texturePlaque(numero, salles[i].plaque), transparent: true, fog: true })
    );
    plaque.position.set(0, PORTE_H + 0.42, 0.08);
    groupe.add(plaque);

    // Placement : la face avant (+z locale) regarde le couloir.
    if (fondCouloir) {
      groupe.position.set(0, 0, zFond + 0.06);
    } else {
      const cote = coteDe(i);
      groupe.position.set(cote * LARGEUR, 0, zPorte(i));
      groupe.rotation.y = -cote * Math.PI / 2;
    }
    scene.add(groupe);
    return { pivot, ouverture: 0, groupe };
  }

  function construireSalle(i) {
    const g = new THREE.Group();
    const fondCouloir = i === dernier;
    // Boîte vue de l'intérieur : invisible depuis le couloir, sauf par la porte.
    const boite = new THREE.Mesh(
      new THREE.BoxGeometry(SALLE_L, HAUTEUR, SALLE_PROF),
      [m("--3d-mur"), m("--3d-mur"), m("--3d-plafond"), matSol, m("--3d-mur"), m("--3d-mur")].map((x) => {
        const c = x.clone();
        c.side = THREE.BackSide;
        return c;
      })
    );
    boite.position.set(0, HAUTEUR / 2, -SALLE_PROF / 2);
    g.add(boite);
    const plinthe = new THREE.Mesh(new THREE.BoxGeometry(SALLE_L - 0.02, BAS, 0.02), m("--3d-mur-bas"));
    plinthe.position.set(0, BAS / 2, -SALLE_PROF + 0.02);
    g.add(plinthe);
    const lumiere = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), m("lumiere"));
    lumiere.rotation.x = Math.PI / 2;
    lumiere.position.set(0, HAUTEUR - 0.01, -SALLE_PROF / 2);
    g.add(lumiere);
    const d = creerDetail(salles[i].id, m);
    if (d) {
      // Mise à l'échelle : l'objet doit tenir dans le champ, à gauche du panneau.
      const taille = new THREE.Box3().setFromObject(d).getSize(new THREE.Vector3());
      d.scale.setScalar(Math.min(1, 2.3 / taille.x, 2.1 / taille.y));
      d.position.set(0, 0, -SALLE_PROF * 0.62);
      g.add(d);
      details[i] = d;
    }
    if (fondCouloir) {
      g.position.set(0, 0, zFond);
    } else {
      const cote = coteDe(i);
      g.position.set(cote * LARGEUR, 0, zPorte(i));
      g.rotation.y = -cote * Math.PI / 2;
    }
    g.visible = false;
    scene.add(g);
    return g;
  }

  for (let i = 1; i < n; i++) {
    const num = i < dernier ? String(i).padStart(2, "0") : "";
    portes[i] = construirePorte(i, num);
    pieces[i] = construireSalle(i);
  }

  // Décor du hall : grand « codaza » en contour sur le mur gauche, étoiles flottantes.
  {
    const mot = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.3), new THREE.MeshBasicMaterial({ map: textureContour("codaza"), transparent: true, depthWrite: false }));
    mot.position.set(LARGEUR - 0.01, 1.85, -0.6);
    mot.rotation.y = -Math.PI / 2;
    scene.add(mot);
  }
  const etoilesHall = [];
  for (const [x, y, z, s, nom] of [[-1.1, 2.3, -1.5, 0.32, "--3d-porte"], [1.3, 1.3, -3, 0.18, "--3d-accent-chaud"], [0.9, 2.6, -6, 0.14, "--3d-porte"]]) {
    const e = etoile(m(nom), s);
    e.position.set(x, y, z);
    e.userData.y0 = y;
    scene.add(e);
    etoilesHall.push(e);
  }

  // ---------------------------------------------------------------- caméra
  // Un arrêt par salle ; la caméra se décale légèrement du côté opposé à la porte.
  const arrets = salles.map((s, i) => {
    if (i === 0) return new THREE.Vector3(0, OEIL + 0.1, 3.4);
    if (i === dernier) return new THREE.Vector3(0, OEIL, zFond + 3.8);
    return new THREE.Vector3(-coteDe(i) * 0.55, OEIL, zPorte(i));
  });
  const courbe = new THREE.CatmullRomCurve3(arrets, false, "centripetal");
  const viseePorte = salles.map((s, i) => {
    if (i === 0) return null;
    if (i === dernier) return new THREE.Vector3(0, 1.5, zFond);
    return new THREE.Vector3(coteDe(i) * LARGEUR, 1.55, zPorte(i));
  });

  // Point « dans la salle » pour l'entrée (repère local de la salle → monde).
  const versMonde = (i, x, y, z) => pieces[i].localToWorld(new THREE.Vector3(x, y, z));

  let s = 0, cible = 0;         // position le long du couloir (0 … n-1)
  let entree = null;            // animation d'entrée/sortie en cours
  let dansSalle = -1;
  let decalage = 0, decalageCible = 0;
  let actif = true, temps = 0;
  const horloge = new THREE.Timer();
  let aRedessiner = true;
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
    for (let i = 1; i < n; i++) pieces[i].visible = Math.abs(s - i) < 1.6 || dansSalle === i || entree?.i === i;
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

  function boucle() {
    if (!actif) return;
    requestAnimationFrame(boucle);
    horloge.update();
    const dt = Math.min(horloge.getDelta(), 0.1);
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
        p.pivot.rotation.y = p.ouverture * 1.75;
        bouge = true;
      }
    }

    if (entree) {
      entree.t = Math.min(1, entree.t + dt / entree.duree);
      const k = adoucir(entree.t);
      const a = entree.sens > 0 ? k : 1 - k;
      // Trajet : arrêt du couloir → seuil → intérieur de la salle.
      const seuil = versMonde(entree.i, 0, OEIL, 0.6);
      const dedans = versMonde(entree.i, 0, OEIL + 0.15, -0.55);
      const visee = versMonde(entree.i, 0, 1.05, -SALLE_PROF * 0.62);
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
      pos.copy(versMonde(dansSalle, 0, OEIL + 0.15, -0.55));
      vise.copy(versMonde(dansSalle, 0, 1.05, -SALLE_PROF * 0.62));
    }

    // Petites animations : seulement ce qui est visible.
    if (dansSalle > 0 || entree) {
      const i = dansSalle > 0 ? dansSalle : entree.i;
      details[i]?.userData.animer(temps);
      bouge = true;
    } else if (s < 1.5) {
      for (const e of etoilesHall) {
        e.rotation.y = temps * 0.5;
        e.position.y = e.userData.y0 + Math.sin(temps + e.userData.y0) * 0.06;
      }
      bouge = true;
    }

    if (bouge || aRedessiner) {
      camera.position.copy(pos);
      camera.lookAt(vise);
      lampe.position.copy(pos).add(tmp.set(0, 0.6, 0));
      majVisibilite();
      renderer.render(scene, camera);
      aRedessiner = false;
      onProgression(s, dansSalle);
    }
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
    sauter(v) { s = cible = entre(v, 0, dernier); aRedessiner = true; },
    entrer(i, rapide = false) {
      if (i <= 0) return Promise.resolve();
      return new Promise((resoudre) => {
        s = cible = i;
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
