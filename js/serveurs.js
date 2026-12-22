// Baie informatique 19 pouces, à l'échelle réelle : châssis, rails, serveurs, stockage, réseau et câbles.
// Les façades sont dessinées au millimètre (482 mm de large, 44,45 mm par unité) ; aucune marque réelle.

import * as THREE from "../vendor/three/three.module.js";
import { toile, hasard } from "./matieres.js";

const U = 0.04445, L = 0.482, PI = Math.PI;

export function creerBaie(K, { nuance, texture, m, mobile = false }) {
  const noir = (k = 0, a = 1) => nuance("--loc-noir", k, a), acier = (k = 0, a = 1) => nuance("--loc-acier", k, a);
  const px = mobile ? 2 : 4; // pixels par millimètre
  const facades = new Map();

  // Outils de dessin, en millimètres.
  const outils = (x) => ({
    r(c, a, b, l, h, ray = 0) { x.fillStyle = c; x.beginPath(); x.roundRect(a, b, l, h, ray); x.fill(); },
    trait(c, a, b, l, h, e = 0.4, ray = 0) { x.strokeStyle = c; x.lineWidth = e; x.beginPath(); x.roundRect(a, b, l, h, ray); x.stroke(); },
    rond(c, a, b, ray) { x.fillStyle = c; x.beginPath(); x.arc(a, b, ray, 0, 7); x.fill(); },
    nid(a, b, l, h, pas = 3.1) { // tôle perforée en nid-d'abeilles
      for (let j = 0, y = b + pas / 2; y < b + h - pas / 3; j++, y += pas * 0.87) for (let u = a + pas / 2 + (j % 2) * pas / 2; u < a + l - pas / 3; u += pas) this.rond(noir(-0.9), u, y, pas * 0.38);
    },
    // Tiroir de disque : grille, loquet, étiquette, deux voyants.
    disque(a, b, l, h) {
      const debout = h > l;
      this.r(noir(0.03), a, b, l, h, 0.8);
      this.r(noir(0.2), a + 0.6, b + 0.6, l - 1.2, h - 1.2, 0.7);
      if (debout) {
        this.nid(a + 1.4, b + 14, l - 2.8, h - 22, 2.5);
        this.r(acier(-0.1), a + 1.6, b + 2, l - 3.2, 9, 0.6);
        this.r(nuance("--cz-primary", 0), a + 1.6, b + 9.3, l - 3.2, 1.6);
        this.rond(nuance("--loc-feuille-claire", 0.35), a + l * 0.35, b + h - 3.6, 0.8);
        this.rond(nuance("--cz-primary", 0.3), a + l * 0.68, b + h - 3.6, 0.8);
      } else {
        this.nid(a + 16, b + 1.6, l - 24, h - 3.2, 2.7);
        this.r(acier(-0.1), a + 2, b + 1.8, 11, h - 3.6, 0.6);
        this.r(nuance("--cz-primary", 0), a + 11.6, b + 1.8, 1.8, h - 3.6);
        this.rond(nuance("--loc-feuille-claire", 0.35), a + l - 4, b + h * 0.32, 0.9);
        this.rond(nuance("--cz-primary", 0.3), a + l - 4, b + h * 0.68, 0.9);
      }
    },
    prise(a, b, actif) { // RJ45
      this.r(acier(-0.25), a, b, 13.4, 12.4, 0.6);
      this.r(noir(-0.9), a + 1.4, b + 2.6, 10.6, 7.6);
      this.r(noir(-0.9), a + 4, b + 1.2, 5.4, 2);
      for (let i = 0; i < 8; i++) this.r(nuance("--loc-canard", -0.1), a + 2.5 + i * 1.1, b + 7.8, 0.5, 2);
      this.r(actif ? nuance("--loc-feuille-claire", 0.35) : noir(0.1), a + 1, b + 10.9, 2.4, 1);
      this.r(actif ? nuance("--loc-canard", 0.1) : noir(0.1), a + 10, b + 10.9, 2.4, 1);
    },
  });

  const DESSINS = {
    serveur1(d) {
      for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) d.disque(26 + i * 73, 4 + j * 18.4, 71.5, 17.2);
      d.nid(322, 4, 92, 36);
      d.r(noir(-0.5), 420, 6, 34, 32, 1.5);
      d.rond(acier(-0.1), 430, 15, 4); d.rond(nuance("--loc-feuille-claire", 0.4), 430, 15, 1.7);
      d.r(noir(-0.9), 440, 10, 9, 4.4, 0.5); d.r(noir(-0.9), 440, 17, 9, 4.4, 0.5);
      d.r(nuance("--cz-primary", 0), 425, 27, 25, 6, 1);
    },
    serveur2(d) {
      for (let i = 0; i < 24; i++) d.disque(25 + i * 16.4, 5, 15.4, 78);
      d.r(noir(-0.5), 424, 6, 31, 76, 1.5);
      d.rond(acier(-0.1), 439, 18, 5); d.rond(nuance("--loc-feuille-claire", 0.4), 439, 18, 2.2);
      for (let i = 0; i < 3; i++) d.r(noir(-0.9), 434, 30 + i * 8, 10, 4.6, 0.5);
      d.r(nuance("--cz-primary", 0), 428, 60, 23, 14, 1);
    },
    stockage4(d) {
      for (let j = 0; j < 6; j++) for (let i = 0; i < 4; i++) d.disque(25 + i * 107.6, 5 + j * 28.2, 106, 27);
    },
    commutateur1(d) {
      d.r(noir(-0.3), 24, 4, 434, 36.5, 1);
      const r = hasard(8);
      for (let g = 0; g < 4; g++) for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) d.prise(48 + g * 88 + i * 14, 8 + j * 14.4, r() < 0.8);
      for (let i = 0; i < 4; i++) { d.r(acier(-0.1), 404 + (i % 2) * 17, 8 + (i >> 1) * 14.4, 15.4, 12.4, 0.5); d.r(noir(-0.9), 405.4 + (i % 2) * 17, 9.6 + (i >> 1) * 14.4, 12.6, 9.4); }
      for (let i = 0; i < 4; i++) d.rond(nuance("--loc-feuille-claire", 0.35), 34, 11 + i * 7, 1.3);
    },
    brassage1(d, x) {
      d.r(noir(0.12), 20, 1, 442, 42.4, 1);
      for (let i = 0; i < 24; i++) d.prise(33 + i * 17.4 + (i >= 12 ? 4 : 0), 17, false);
      x.fillStyle = nuance("--cz-blanc", 0); x.font = "5.5px sans-serif"; x.textAlign = "center";
      for (let i = 0; i < 24; i++) { d.r(nuance("--cz-blanc", 0), 33.5 + i * 17.4 + (i >= 12 ? 4 : 0), 6, 12.4, 7.4, 0.5); x.fillStyle = noir(); x.fillText(i + 1, 39.7 + i * 17.4 + (i >= 12 ? 4 : 0), 11.7); }
    },
    passecable1(d) {
      d.r(noir(-0.2), 22, 6, 438, 32, 2);
      const r = hasard(5);
      for (let i = 0; i < 700; i++) d.r(noir(r() * 0.25), 23 + r() * 435, 7 + r() * 3, 0.5, 26);
    },
    obturateur1(d) { d.nid(40, 9, 402, 26, 4.2); },
    obturateur2(d) { d.nid(40, 10, 402, 70, 4.2); },
    onduleur3(d, x) {
      d.nid(30, 10, 270, 114, 4.6);
      d.r(noir(-0.6), 316, 14, 136, 106, 4);
      d.r(nuance("--cz-primary", -0.1), 328, 26, 74, 44, 2);
      x.fillStyle = nuance("--cz-blanc", 0); x.font = "600 13px sans-serif"; x.fillText("230 V", 336, 46); x.font = "9px sans-serif"; x.fillText("100 %", 336, 60);
      d.rond(acier(-0.1), 428, 38, 9); d.rond(noir(-0.3), 428, 38, 6.6);
      for (let i = 0; i < 4; i++) d.r(acier(-0.35), 328 + i * 19, 80, 15, 9, 1.5);
      d.rond(nuance("--loc-feuille-claire", 0.4), 428, 62, 2);
    },
  };

  const facade = (nom) => {
    if (!facades.has(nom)) {
      const n = Number(nom.at(-1)), l = 482, h = n * 44.45;
      const t = texture(toile(Math.round(l * px), Math.round(h * px), (x) => {
        x.scale(px, px);
        const d = outils(x), f = x.createLinearGradient(0, 0, 0, h);
        f.addColorStop(0, noir(0.2)); f.addColorStop(0.12, noir(0.1)); f.addColorStop(1, noir(0.05));
        x.fillStyle = f; x.fillRect(0, 0, l, h);
        DESSINS[nom](d, x);
        // Oreilles de fixation et vis.
        for (const a of [0, l - 18]) {
          d.r(acier(-0.45), a, 0.6, 18, h - 1.2, 1);
          for (let i = 0; i < n; i++) for (const y of n > 1 ? [22] : [12, 32]) { d.rond(acier(0.25), a + 9, i * 44.45 + y, 3.2); d.r(noir(-0.5), a + 6.8, i * 44.45 + y - 0.5, 4.4, 1); d.r(noir(-0.5), a + 8.5, i * 44.45 + y - 2.2, 1, 4.4); }
        }
        d.trait(noir(-0.9), 0.3, 0.3, l - 0.6, h - 0.6, 0.7);
      }));
      const mat = new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 1.4, roughness: 0.42, metalness: 0.35 });
      facades.set(nom, { n, mat });
    }
    return facades.get(nom);
  };

  // De bas en haut.
  const PLAN = ["onduleur3", "obturateur1", "stockage4", "stockage4", "obturateur1", "serveur2", "serveur2", "serveur2", "obturateur2", "serveur1", "serveur1", "serveur1", "serveur1", "serveur1", "obturateur1", "commutateur1", "passecable1", "brassage1", "passecable1", "commutateur1", "brassage1", "obturateur2"];

  return function baie({ variante = 0 } = {}) {
    const l = 0.6, p = 0.9, plan = variante ? [...PLAN.slice(0, 1), ...PLAN.slice(5, 8), ...PLAN.slice(4, 5), ...PLAN.slice(2, 4), ...PLAN.slice(8)] : PLAN;
    const total = plan.reduce((s, n) => s + Number(n.at(-1)), 0), y0 = 0.1, h = y0 + total * U + 0.07, av = p / 2;
    const g = K.groupe(K.ombre(1.0, 1.35, 0, 0, 0.65));
    // Châssis : montants, toit ventilé, panneaux latéraux, plinthe.
    for (const c of [-1, 1]) {
      g.add(K.pave("tole", 0.018, h - 0.05, p - 0.06, c * (l / 2 - 0.009), h / 2 + 0.02, 0, 0.003));
      for (const z of [-1, 1]) g.add(K.pave("tole", 0.045, h - 0.03, 0.045, c * (l / 2 - 0.0225), h / 2 + 0.015, z * (av - 0.0225), 0.004), K.cyl("noirMat", 0.022, 0.026, 0.04, c * (l / 2 - 0.06), 0.02, z * (av - 0.08), 16));
      const rail = K.pave("acier", 0.022, total * U, 0.014, c * (L / 2 - 0.006), y0 + total * U / 2, av - 0.072, 0.001);
      g.add(rail);
    }
    g.add(K.pave("tole", l, 0.03, p, 0, h - 0.005, 0, 0.004), K.pave("tole", l, 0.055, p, 0, 0.065, 0, 0.004), K.pave("noirMat", l - 0.04, h - 0.1, 0.012, 0, h / 2, -av + 0.01, 0));
    // Équipements.
    const z = av - 0.062, prises = { commutateur1: [], brassage1: [] }, poignees = [], voyants = [], r = hasard(21 + variante);
    let y = y0;
    plan.forEach((nom) => {
      const { n, mat } = facade(nom), hu = n * U - 0.0012;
      if (!nom.startsWith("obturateur")) g.add(K.pave("tole", 0.44, hu - 0.002, p * 0.78, 0, y + hu / 2, z - p * 0.39 - 0.004, 0.001));
      const f = new THREE.Mesh(new THREE.PlaneGeometry(L, hu), mat), sortie = /serveur|stockage/.test(nom) ? 0.012 : 0.004;
      f.receiveShadow = true;
      f.position.set(0, y + hu / 2, z + sortie + 0.0006);
      g.add(K.pave("noir", L - 0.036, hu, sortie + 0.01, 0, y + hu / 2, z + sortie / 2 - 0.005, 0.0015), f);
      if (/serveur|stockage/.test(nom)) for (const c of [-1, 1]) poignees.push([c * 0.231, y + hu / 2, z + sortie + 0.012, n]);
      if (/serveur/.test(nom)) for (let k = 0; k < (n === 1 ? 8 : 12); k++) if (r() < 0.75) voyants.push([-L / 2 + (n === 1 ? 0.0935 + (k % 4) * 0.073 : 0.036 + k * 0.0328), y + hu - (n === 1 ? 0.0098 + Math.floor(k / 4) * 0.0184 : 0.0794), z + sortie + 0.0014]);
      if (prises[nom]) prises[nom].push(y);
      y += n * U;
    });
    for (const n of [1, 2, 4]) {
      const lot = poignees.filter((q) => q[3] === n);
      if (lot.length) g.add(K.serie(new THREE.CapsuleGeometry(0.0042, n * U * 0.55, 4, 10), "acier", lot));
    }
    const leds = K.serie(new THREE.SphereGeometry(0.0013, 8, 6), "ledVerte", voyants.filter((_, i) => i % 3)), activite = K.serie(new THREE.SphereGeometry(0.0013, 8, 6), "ledViolette", voyants.filter((_, i) => i % 3 === 0));
    leds.castShadow = activite.castShadow = false;
    g.add(leds, activite);
    // Cordons de brassage : du panneau au commutateur, en boucle devant les passe-câbles.
    const teintes = ["violet", "lavande", "navy", "blanc"];
    for (let k = 0; k < 2; k++) {
      const yc = prises.commutateur1[k], yb = prises.brassage1[k];
      for (let i = 0; i < 24; i += 1 + Math.floor(r() * 2)) {
        const xb = -L / 2 + 0.0397 + i * 0.0174 + (i >= 12 ? 0.004 : 0), gr = Math.floor(i / 6), xc = -L / 2 + 0.0547 + gr * 0.088 + (i % 6) * 0.014;
        const a = [xb, yb + U - 0.024, z + 0.004], b = [xc, yc + U - (i % 2 ? 0.0145 : 0.0289), z + 0.004], bas = Math.min(a[1], b[1]) - 0.012 - r() * 0.03, av2 = z + 0.05 + r() * 0.025;
        const nom = teintes[(gr + k) % 4];
        g.add(K.pave(nom, 0.0105, 0.009, 0.022, a[0], a[1], a[2] + 0.009, 0.001), K.pave(nom, 0.0105, 0.009, 0.022, b[0], b[1], b[2] + 0.009, 0.001));
        g.add(K.tube(nom, [[a[0], a[1], a[2] + 0.02], [a[0], a[1] - 0.006, av2 - 0.012], [(a[0] + b[0]) / 2, bas, av2], [b[0], b[1] - 0.006, av2 - 0.012], [b[0], b[1], b[2] + 0.02]], 0.0026, 18));
      }
    }
    // Faisceau vertical le long du montant.
    for (let i = 0; i < 7; i++) {
      const xf = l / 2 - 0.05 - (i % 3) * 0.007, zf = z + 0.022 + Math.floor(i / 3) * 0.007;
      g.add(K.tube(teintes[i % 3], [[xf - 0.03, y0 + 0.2 + i * 0.13, z + 0.012], [xf, y0 + 0.27 + i * 0.13, zf], [xf, 1.2 + i * 0.03, zf], [xf - 0.02, h - 0.33, zf], [xf - 0.05, h - 0.3, z + 0.012]], 0.003, 30));
    }
    g.userData.anim = (t) => (activite.visible = Math.sin(t * 7 + variante) + Math.sin(t * 11.3) > -0.6);
    return g;
  };
}
