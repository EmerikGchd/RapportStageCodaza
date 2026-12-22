// Ce qui s'affiche dans les pièces : écrans, tableaux blancs, affiches, vue par la fenêtre, fresque.
// Tout est dessiné dans des canvas, avec les textes de content/rapport.js et les couleurs de la charte.
// Les courbes sans chiffre sont purement décoratives.

import data from "../content/rapport.js";
import { toile, hasard } from "./matieres.js";

const { salles, pipeline, cascade } = data;
const salle = (id) => salles.find((s) => s.id === id);
const chiffres = (id) => salle(id)?.blocs.find((b) => b.type === "chiffres")?.items ?? [];
const nu = (t) => String(t).replace(/\*\*|`/g, "");

export function creerEcrans({ token, nuance, texture }) {
  const T = (nom) => token(nom);
  const titre = (px, g = 500) => `${g} ${px}px ${token("--cz-police-titre")}`;
  const corps = (px, g = 400) => `${g} ${px}px ${token("--cz-police-texte")}`;
  const mono = (px) => `${px}px ui-monospace, Menlo, Consolas, monospace`;
  const fond = (x, l, h, c) => { x.fillStyle = c; x.fillRect(0, 0, l, h); };
  const rond = (x, a, b, l, h, r, c) => { x.fillStyle = c; x.beginPath(); x.roundRect(a, b, l, h, r); x.fill(); };
  const ecrire = (x, t, a, b, f, c, max) => { x.font = f; x.fillStyle = c; x.fillText(nu(t), a, b, max); };
  const couper = (x, t, f, large) => {
    x.font = f;
    const out = [];
    let l = "";
    for (const mot of nu(t).split(" ")) {
      const e = l ? `${l} ${mot}` : mot;
      if (l && x.measureText(e).width > large) { out.push(l); l = mot; } else l = e;
    }
    return l ? [...out, l] : out;
  };
  const etoile = (x, a, b, r, c) => {
    x.fillStyle = c;
    x.beginPath();
    x.moveTo(a, b - r);
    for (const [k, l] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) x.quadraticCurveTo(a, b, a + k * r, b + l * r);
    x.fill();
  };
  // Dégradé des en-têtes de codaza.fr : blanc, puis halo violet et mauve en bas.
  const halo = (x, l, h) => {
    fond(x, l, h, T("--cz-blanc"));
    for (const [cx, cy, r, c, a] of [[0.5, 1.1, 0.75, "--cz-primary", 0.75], [0.95, 1.1, 0.5, "--cz-lueur-mauve", 0.7], [0.1, 1.15, 0.6, "--cz-primary-light", 0.9]]) {
      const g = x.createRadialGradient(cx * l, cy * h, 0, cx * l, cy * h, r * Math.max(l, h));
      g.addColorStop(0, nuance(c, 0, a));
      g.addColorStop(1, nuance(c, 0, 0));
      x.fillStyle = g;
      x.fillRect(0, 0, l, h);
    }
  };
  const memo = new Map();
  const une = (cle, faire) => {
    if (!memo.has(cle)) memo.set(cle, faire());
    return memo.get(cle);
  };
  const ecran = (cle, dessiner, l = 1024, h = 576) => une(cle, () => texture(toile(l, h, dessiner)));
  const fenetreApp = (x, l, h, nom, sombre = false) => {
    fond(x, l, h, T(sombre ? "--cz-base" : "--cz-blanc"));
    fond2(x, 0, 0, l, 44, sombre ? T("--cz-base-dark") : T("--cz-primary-ultra-light"));
    ["--loc-tuile", "--loc-canard", "--loc-feuille-claire"].forEach((c, i) => { x.fillStyle = T(c); x.beginPath(); x.arc(24 + i * 22, 22, 7, 0, 7); x.fill(); });
    ecrire(x, nom, 104, 29, corps(19, 600), T(sombre ? "--cz-primary-light" : "--cz-base"));
  };
  const fond2 = (x, a, b, l, h, c) => { x.fillStyle = c; x.fillRect(a, b, l, h); };

  const E = {
    // Vue par la fenêtre : toits de tuiles, immeubles clairs, balcons jaunes, collines (Saint-Étienne).
    vue: () => une("vue", () => texture(toile(2048, 1024, (x, l, h) => {
      const r = hasard(17);
      const ciel = x.createLinearGradient(0, 0, 0, h * 0.6);
      ciel.addColorStop(0, nuance("--loc-ciel", -0.06));
      ciel.addColorStop(1, T("--cz-blanc"));
      x.fillStyle = ciel;
      x.fillRect(0, 0, l, h);
      try { x.filter = "blur(2.5px)"; } catch { /* sans flou */ }
      for (let k = 0; k < 3; k++) {
        x.fillStyle = nuance(k === 2 ? "--loc-feuille" : "--loc-ciel", k === 2 ? 0.62 : -0.14 - k * 0.08);
        x.beginPath();
        x.moveTo(0, h);
        for (let u = 0; u <= l; u += 64) x.lineTo(u, h * (0.44 + k * 0.045) - Math.sin(u / 330 + k * 2) * 34 - Math.sin(u / 140 + k) * 10);
        x.lineTo(l, h);
        x.fill();
      }
      const immeuble = (a, haut, large, ton, jaune) => {
        const y = h * haut;
        x.fillStyle = nuance("--loc-mur", ton);
        x.fillRect(a, y, large, h - y);
        x.fillStyle = nuance("--loc-gres", 0.1, 0.35);
        x.fillRect(a + large * 0.86, y, large * 0.14, h - y);
        x.fillStyle = nuance("--loc-gres", 0.3);
        x.fillRect(a - 4, y - 8, large + 8, 9);
        for (let v = y + 34; v < h; v += 74) for (let u = a + 22; u < a + large - 44; u += 66) {
          x.fillStyle = nuance("--loc-ciel", -0.42 + r() * 0.3);
          x.fillRect(u, v, 32, 42);
          x.fillStyle = nuance("--cz-blanc", 0, 0.8);
          x.fillRect(u + 14, v, 3, 42);
          if (jaune && r() < 0.35) { x.fillStyle = T("--loc-canard"); x.fillRect(u - 8, v + 24, 48, 24); }
        }
      };
      for (let u = -40; u < l; u += 150 + r() * 130) immeuble(u, 0.4 + r() * 0.12, 90 + r() * 90, 0.25 + r() * 0.4, false);
      immeuble(1330, 0.2, 330, 0.55, true);
      immeuble(240, 0.3, 270, 0.4, false);
      immeuble(1820, 0.33, 260, 0.35, true);
      // Toits de tuiles au premier plan.
      for (const [a, b, L] of [[-120, 0.72, 620], [560, 0.78, 560], [1060, 0.7, 520], [1560, 0.8, 640]]) {
        const y = h * b;
        x.fillStyle = nuance("--loc-mur", 0.3);
        x.fillRect(a + 40, y + 100, L - 80, h);
        x.fillStyle = nuance("--loc-tuile", 0.12);
        x.beginPath();
        x.moveTo(a, y + 130);
        x.lineTo(a + L * 0.22, y);
        x.lineTo(a + L * 0.78, y);
        x.lineTo(a + L, y + 130);
        x.fill();
        x.strokeStyle = nuance("--loc-tuile", -0.35, 0.4);
        x.lineWidth = 3;
        for (let v = 14; v < 130; v += 15) { x.beginPath(); x.moveTo(a + L * 0.22 * (1 - v / 130), y + v); x.lineTo(a + L - L * 0.22 * (1 - v / 130), y + v); x.stroke(); }
        x.fillStyle = nuance("--loc-tuile", -0.25);
        x.fillRect(a + L * 0.62, y - 44, 34, 60);
      }
      // Branches nues d'hiver.
      const branche = (a, b, L, an, e) => {
        const c = a + Math.cos(an) * L, d = b + Math.sin(an) * L;
        x.strokeStyle = nuance("--loc-noyer", 0.15, 0.75);
        x.lineWidth = e;
        x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke();
        if (e > 1.2) for (let k = 0; k < 3; k++) branche(c, d, L * (0.62 + r() * 0.2), an + (r() - 0.5) * 1.3, e * 0.62);
      };
      branche(960, h, 190, -1.6, 13);
      branche(1760, h, 170, -1.5, 12);
      // Contre-jour : on voile légèrement pour l'effet « exposition intérieure ».
      x.filter = "none";
      x.fillStyle = nuance("--cz-blanc", 0, 0.22);
      x.fillRect(0, 0, l, h);
    }))),

    // La fresque de l'entrée : fond lavande → bleu-violet, grandes courbes, texte blanc.
    fresque: (lignes, cle, { l = 2048, h = 1024, centre = 0.5, part = 0.74 } = {}) => une(`fresque-${cle}`, () => texture(toile(l, h, (x) => {
      const g = x.createLinearGradient(0, 0, l, h);
      g.addColorStop(0, nuance("--3d-fresque-haut", 0.12));
      g.addColorStop(0.55, nuance("--3d-fresque-bas", 0.34));
      g.addColorStop(1, nuance("--3d-fresque-bas", 0.08));
      x.fillStyle = g;
      x.fillRect(0, 0, l, h);
      for (const [cx, cy, r, a] of [[0.12, 0.2, 0.75, 0.16], [0.62, 0.05, 0.62, 0.12], [0.98, 0.9, 0.7, 0.14]]) {
        const d = x.createLinearGradient(cx * l - r * h, 0, cx * l + r * h, h);
        d.addColorStop(0, nuance("--cz-blanc", 0, a * 1.8));
        d.addColorStop(1, nuance("--cz-primary-semi-light", 0, a));
        x.fillStyle = d;
        x.beginPath();
        x.arc(cx * l, cy * h, r * h, 0, 7);
        x.fill();
      }
      x.textAlign = "center";
      x.textBaseline = "middle";
      let px = (h * part) / lignes.length / 1.12;
      x.font = titre(px);
      const large = Math.max(...lignes.map((t) => x.measureText(t).width));
      px = Math.min(px, (px * l * 0.7) / large);
      x.font = titre(px);
      x.fillStyle = T("--cz-blanc");
      lignes.forEach((t, i) => x.fillText(t, l / 2, h * centre + (i - (lignes.length - 1) / 2) * px * 1.12));
    }))),

    code: () => ecran("code", (x, l, h) => {
      fenetreApp(x, l, h, "acquisition_auto — src/sheets.js", true);
      fond2(x, 0, 44, 190, h, nuance("--cz-base-dark", -0.35));
      const r = hasard(8), teintes = ["--cz-primary-light", "--cz-lueur-mauve", "--loc-ciel", "--loc-feuille-claire", "--cz-primary"];
      for (let i = 0; i < 19; i++) rond(x, 18 + (i % 4 ? 16 : 0), 66 + i * 26, 60 + r() * 80, 9, 4, nuance("--cz-primary-light", -0.35));
      for (let i = 0; i < 23; i++) {
        ecrire(x, String(i + 1), 204, 74 + i * 22, mono(13), T("--cz-base-semi-dark"));
        if (i % 7 === 6) continue;
        let a = 240 + [0, 26, 52, 52, 26, 0][i % 6];
        for (let k = 0; k < 2 + r() * 4; k++) { const w = 26 + r() * 100; rond(x, a, 63 + i * 22, w, 10, 5, T(teintes[Math.floor(r() * 5)])); a += w + 10; }
      }
    }),
    terminal: () => ecran("terminal", (x, l, h) => {
      fenetreApp(x, l, h, "Terminal — npm run daily", true);
      const v = T("--loc-feuille-claire"), b = T("--cz-primary-hover");
      ["$ npm run daily", ...pipeline.noeuds.map((n) => `✓ ${n.label.toLowerCase()}`), "", "$ npm test", `✓ ${chiffres("reunion")[2]?.valeur ?? ""} tests`].forEach((t, i) => ecrire(x, t, 34, 92 + i * 38, mono(24), t.startsWith("$") ? b : v));
    }),
    erreur: () => ecran("erreur", (x, l, h) => {
      fenetreApp(x, l, h, "Terminal — npm run sheet:check", true);
      ["$ npm run sheet:check", "✗ lignes désalignées : écriture bloquée", "", "$ npm run sheet:repair", "✓ colonnes remises en accord avec le cache", "", "$ npm run sheet:check", "✓ onglet cohérent", "$ ▌"].forEach((t, i) =>
        ecrire(x, t, 34, 100 + i * 48, mono(27), t[0] === "✗" ? T("--loc-tuile") : t[0] === "✓" ? T("--loc-feuille-claire") : T("--cz-primary-hover")));
    }),
    // Pipeline : les huit étapes autour du Google Sheet.
    pipeline: () => ecran("pipeline", (x, l, h) => {
      halo(x, l, h);
      ecrire(x, "Acquisition_Auto", 44, 66, titre(38), T("--cz-base"));
      pipeline.noeuds.forEach((n, i) => {
        const c = i % 4, a = 44 + c * 238, b = i < 4 ? 108 : 372;
        rond(x, a, b, 216, 122, 18, T("--cz-blanc"));
        x.strokeStyle = T("--cz-primary-light"); x.lineWidth = 2; x.stroke();
        rond(x, a + 16, b + 16, 34, 34, 17, T("--cz-base-semi-dark"));
        x.textAlign = "center"; ecrire(x, i + 1, a + 33, b + 40, titre(20), T("--cz-blanc")); x.textAlign = "left";
        couper(x, n.label, titre(21), 184).slice(0, 2).forEach((t, k) => ecrire(x, t, a + 16, b + 78 + k * 25, titre(21), T("--cz-base")));
      });
      rond(x, 44, 262, 930, 78, 18, T("--cz-base"));
      ecrire(x, pipeline.stockage.label, 72, 311, titre(28), T("--cz-blanc"));
    }),
    fiche: () => ecran("fiche", (x, l, h) => {
      const f = salle("enrichissement").blocs.find((b) => b.type === "exemple");
      fenetreApp(x, l, h, "Fiche enrichie (exemple fictif)");
      f.lignes.slice(0, 5).forEach(([a, b], i) => {
        ecrire(x, a, 40, 100 + i * 50, corps(20), T("--cz-encre-douce"));
        ecrire(x, b.replace(/ \(.*/, ""), 270, 100 + i * 50, corps(22, 600), T("--cz-base"), 700);
        fond2(x, 40, 118 + i * 50, l - 80, 1.5, T("--cz-trait"));
      });
      const s = f.lignes.find(([a]) => a === "Score")[1], parts = [...s.matchAll(/(\d+) \(([^)]+)\)/g)];
      ecrire(x, "Score", 40, 392, titre(26), T("--cz-base"));
      ecrire(x, s.split("= ").pop(), 40, 476, titre(84), T("--cz-primary"));
      parts.forEach(([, v, nom], i) => {
        const y = 366 + i * 40;
        ecrire(x, nom, 210, y + 17, corps(18), T("--cz-encre-douce"));
        rond(x, 370, y, 560, 22, 11, T("--cz-primary-ultra-light"));
        rond(x, 370, y, (560 * v) / 25, 22, 11, T(i % 2 ? "--cz-lueur-mauve" : "--cz-primary"));
      });
    }),
    tableur: () => ecran("tableur", (x, l, h) => {
      fenetreApp(x, l, h, "Google Sheet — prospects");
      const r = hasard(31), col = [40, 250, 430, 590, 720, 860];
      fond2(x, 0, 44, l, 40, T("--cz-base-semi-dark"));
      ["entreprise", "métier", "ville", "note", "score", "statut"].forEach((t, i) => ecrire(x, t, col[i], 71, corps(18, 600), T("--cz-blanc")));
      for (let i = 0; i < 14; i++) {
        const y = 84 + i * 35;
        if (i % 2) fond2(x, 0, y, l, 35, T("--cz-base-ultra-light"));
        for (let k = 0; k < 5; k++) rond(x, col[k], y + 12, (k < 3 ? 80 : 34) + r() * (k < 3 ? 70 : 24), 11, 5, nuance("--cz-encre-douce", 0.55));
        rond(x, col[5], y + 7, 96, 21, 10, T(["--cz-primary-light", "--cz-lavande", "--loc-ciel"][Math.floor(r() * 3)]));
      }
    }),
    // Page de mentions légales : ce que check-sites va lire.
    mentions: () => ecran("mentions", (x, l, h) => {
      fenetreApp(x, l, h, "Mentions légales");
      rond(x, 180, 62, 640, 36, 18, T("--cz-base-ultra-light"));
      ecrire(x, "couvreur-x.fr/mentions-legales", 206, 87, corps(19), T("--cz-encre-douce"));
      ecrire(x, "Mentions légales", 70, 168, titre(42), T("--cz-base"));
      for (let i = 0; i < 7; i++) rond(x, 70, 206 + i * 34 + (i > 2 ? 62 : 0), [760, 820, 540, 800, 700, 780, 420][i], 12, 6, T("--cz-trait"));
      rond(x, 60, 302, 520, 52, 12, T("--cz-primary-ultra-light"));
      x.strokeStyle = T("--cz-primary"); x.lineWidth = 3; x.stroke();
      ecrire(x, "SIREN retrouvé → site confirmé", 82, 336, corps(24, 600), T("--cz-base-semi-dark"));
    }),
    verdicts: () => ecran("verdicts", (x, l, h) => {
      fenetreApp(x, l, h, "Terminal — npm run check-sites", true);
      [["confirmé", "--loc-feuille-claire"], ["probable", "--loc-canard"], ["indéterminé", "--cz-primary-light"], ["injoignable", "--loc-ciel"], ["non lié", "--loc-tuile"]].forEach(([t, c], i) => {
        x.fillStyle = T(c); x.beginPath(); x.arc(58, 112 + i * 86, 13, 0, 7); x.fill();
        ecrire(x, t, 92, 122 + i * 86, mono(32), T("--cz-blanc"));
      });
    }),
    mail: () => ecran("mail", (x, l, h) => {
      fenetreApp(x, l, h, "Nouveau message");
      ecrire(x, "À", 40, 92, corps(20), T("--cz-encre-douce")); ecrire(x, "Paysagiste Y (exemple fictif)", 130, 92, corps(21, 600), T("--cz-base"));
      ecrire(x, "Objet", 40, 134, corps(20), T("--cz-encre-douce")); ecrire(x, "Votre présence en ligne", 130, 134, corps(21, 600), T("--cz-base"));
      fond2(x, 0, 156, l, 2, T("--cz-trait"));
      ecrire(x, "Bonjour,", 40, 206, corps(23), T("--cz-base"));
      for (let i = 0; i < 5; i++) rond(x, 40, 234 + i * 32, [820, 760, 880, 540, 700][i], 12, 6, T("--cz-trait"));
      rond(x, 40, 420, 300, 60, 30, T("--cz-base-semi-dark")); ecrire(x, "Voir mon pré-audit", 74, 458, corps(23, 600), T("--cz-blanc"));
      rond(x, 860, 500, 124, 50, 25, T("--cz-primary")); ecrire(x, "Envoyer", 884, 532, corps(20, 600), T("--cz-blanc"));
    }),
    file: () => ecran("file", (x, l, h) => {
      fenetreApp(x, l, h, "file_envoi — planning aléatoire");
      const r = hasard(12);
      for (let i = 0; i < 10; i++) {
        ecrire(x, `${8 + i} h`, 40, 98 + i * 47, corps(20), T("--cz-encre-douce"));
        fond2(x, 110, 91 + i * 47, l - 150, 1.5, T("--cz-trait"));
        if (i !== 4) for (let k = 0; k < 1 + Math.floor(r() * 3); k++) rond(x, 120 + r() * 740, 78 + i * 47, 92, 26, 13, T(r() < 0.3 ? "--cz-lueur-mauve" : "--cz-primary"));
      }
    }),
    make: () => ecran("make", (x, l, h) => {
      fenetreApp(x, l, h, "Make — scénario « Contact »");
      x.fillStyle = T("--cz-trait");
      for (let a = 20; a < l; a += 32) for (let b = 64; b < h; b += 32) x.fillRect(a, b, 2, 2);
      const noeuds = [["Webhook", "--cz-lueur-mauve"], ["Recherche", "--cz-primary"], ["Entreprise", "--cz-primary"], ["Contact", "--cz-primary"], ["Prospect froid", "--cz-base-semi-dark"]];
      x.setLineDash([3, 14]); x.lineWidth = 7; x.lineCap = "round"; x.strokeStyle = T("--cz-primary-light");
      x.beginPath(); x.moveTo(110, 300); x.lineTo(914, 300); x.stroke(); x.setLineDash([]);
      x.textAlign = "center";
      noeuds.forEach(([t, c], i) => {
        const a = 110 + i * 201;
        x.fillStyle = T("--cz-blanc"); x.beginPath(); x.arc(a, 300, 74, 0, 7); x.fill();
        x.fillStyle = T(c); x.beginPath(); x.arc(a, 300, 62, 0, 7); x.fill();
        etoile(x, a, 300, 26, T("--cz-blanc"));
        ecrire(x, t, a, 412, corps(23, 600), T("--cz-base"));
      });
      x.textAlign = "left";
    }),
    crm: () => ecran("crm", (x, l, h) => {
      fenetreApp(x, l, h, "HubSpot — Contact (exemple fictif)");
      fond2(x, 0, 44, 72, h, T("--cz-base"));
      x.fillStyle = T("--cz-primary-light"); x.beginPath(); x.arc(164, 134, 46, 0, 7); x.fill();
      ecrire(x, "CX", 141, 146, titre(34), T("--cz-base"));
      ecrire(x, "Couvreur X", 236, 128, titre(36), T("--cz-base"));
      ecrire(x, "Saint-Chamond", 236, 164, corps(21), T("--cz-encre-douce"));
      [["Score", "73"], ["Capacité", "B"], ["Pré-audit", "lien publié"], ["Liste", "Prospect froid"]].forEach(([a, b], i) => {
        const X = 118 + (i % 2) * 440, Y = 220 + Math.floor(i / 2) * 156;
        rond(x, X, Y, 412, 132, 16, T("--cz-base-ultra-light"));
        ecrire(x, a, X + 24, Y + 44, corps(20), T("--cz-encre-douce")); ecrire(x, b, X + 24, Y + 96, titre(36), T("--cz-base-semi-dark"));
      });
    }),
    dashboard: () => ecran("dashboard", (x, l, h) => {
      halo(x, l, h);
      ecrire(x, "Tableau de bord", 50, 78, titre(46), T("--cz-base"));
      const c = [chiffres("collecte")[1], chiffres("cascade")[0], chiffres("reunion")[3], chiffres("preaudits")[0]].filter(Boolean);
      c.forEach((k, i) => {
        const a = 50 + i * 312;
        rond(x, a, 116, 290, 156, 22, T("--cz-blanc"));
        x.strokeStyle = T("--cz-primary-light"); x.lineWidth = 2; x.stroke();
        ecrire(x, k.valeur, a + 26, 190, titre(56), T("--cz-base-semi-dark"));
        couper(x, k.libelle.replace(/ \(.*/, ""), corps(19), 244).slice(0, 2).forEach((t, n) => ecrire(x, t, a + 26, 224 + n * 24, corps(19), T("--cz-encre-douce")));
      });
      rond(x, 50, 300, 770, 370, 22, T("--cz-blanc"));
      [0.35, 0.5, 0.42, 0.66, 0.58, 0.8, 0.72, 0.95].forEach((v, i) => rond(x, 96 + i * 88, 630 - v * 280, 52, v * 280, 10, T(i === 7 ? "--cz-lueur-mauve" : "--cz-primary")));
      rond(x, 846, 300, 384, 370, 22, T("--cz-blanc"));
      [["--cz-primary", 0, 3.4], ["--cz-lueur-mauve", 3.4, 4.9], ["--cz-base-semi-dark", 4.9, 6.283]].forEach(([k, a, b]) => { x.strokeStyle = T(k); x.lineWidth = 46; x.beginPath(); x.arc(1038, 485, 110, a - 1.57, b - 1.57); x.stroke(); });
    }, 1280, 720),
    preaudit: () => ecran("preaudit", (x, l, h) => {
      halo(x, l, h);
      ecrire(x, "codaza", 48, 62, titre(34), T("--cz-base"));
      rond(x, 780, 30, 196, 48, 24, T("--cz-base-semi-dark")); ecrire(x, "Prendre rendez-vous", 798, 61, corps(17, 600), T("--cz-blanc"));
      couper(x, "Paysagiste Y, votre présence en ligne", titre(54), 760).forEach((t, i) => ecrire(x, t, 48, 170 + i * 62, titre(54), T(i ? "--cz-primary" : "--cz-base")));
      for (let i = 0; i < 3; i++) {
        rond(x, 48 + i * 316, 300, 296, 210, 22, nuance("--cz-blanc", 0, 0.88));
        ecrire(x, `0${i + 1}`, 74 + i * 316, 360, titre(38), T("--cz-primary"));
        for (let k = 0; k < 4; k++) rond(x, 74 + i * 316, 390 + k * 26, 244 - k * 34, 11, 5, T("--cz-trait"));
      }
    }),
    maquette: () => ecran("maquette", (x, l, h) => {
      fond(x, l, h, nuance("--cz-trait", 0.2));
      fond2(x, 0, 0, 170, h, T("--cz-blanc")); fond2(x, l - 170, 0, 170, h, T("--cz-blanc"));
      for (let i = 0; i < 12; i++) { rond(x, 20, 40 + i * 40, 80 + (i % 3) * 22, 11, 5, T("--cz-trait")); rond(x, l - 150, 40 + i * 40, 110 - (i % 4) * 16, 11, 5, T("--cz-trait")); }
      x.save(); x.translate(210, 50); x.scale(0.59, 0.82); x.beginPath(); x.rect(0, 0, 1024, 576); x.clip(); halo(x, 1024, 576);
      ecrire(x, "codaza", 420, 300, titre(64), T("--cz-base")); etoile(x, 370, 280, 34, T("--cz-primary")); x.restore();
    }),
    accueil: () => ecran("accueil", (x, l, h) => { halo(x, l, h); etoile(x, l / 2 - 170, h / 2 - 8, 44, T("--cz-primary")); ecrire(x, "codaza", l / 2 - 104, h / 2 + 20, titre(84), T("--cz-base")); }),

    // Tableau blanc : écriture au feutre.
    tableau: (cle, tit, lignes) => une(`tb-${cle}`, () => texture(toile(1400, 816, (x, l, h) => {
      fond(x, l, h, T("--cz-blanc"));
      const g = x.createLinearGradient(0, 0, l, h);
      g.addColorStop(0, nuance("--loc-ciel", 0.3, 0.5)); g.addColorStop(1, nuance("--cz-blanc", 0, 0));
      x.fillStyle = g; x.fillRect(0, 0, l, h);
      ecrire(x, tit, 70, 116, titre(62), T("--cz-base"));
      x.strokeStyle = T("--cz-primary"); x.lineWidth = 6; x.lineCap = "round";
      x.beginPath(); x.moveTo(72, 142); x.quadraticCurveTo(300, 128, Math.min(l - 90, 80 + x.measureText(tit).width), 144); x.stroke();
      const pas = Math.min(96, 600 / lignes.length);
      lignes.forEach(([a, b], i) => {
        const y = 222 + i * pas;
        x.strokeStyle = T(i % 2 ? "--cz-lueur-mauve" : "--cz-primary"); x.lineWidth = 5; x.beginPath(); x.arc(102, y - 14, 25, 0.3, 6.4); x.stroke();
        x.textAlign = "center"; ecrire(x, i + 1, 102, y - 3, titre(30), T("--cz-base")); x.textAlign = "left";
        ecrire(x, a, 154, y, titre(38, 400), T("--cz-base"), 820);
        if (b) { x.textAlign = "right"; ecrire(x, b, l - 80, y, titre(30, 400), T("--cz-primary-semi-light"), 420); x.textAlign = "left"; }
      });
    }))),
    planning: () => E.tableau("planning", "Le planning en 7 étapes", salle("reunion").blocs.find((b) => b.type === "etapes").items.map((e) => [e.titre, e.dates])),
    cascadeTableau: () => E.tableau("cascade", "La cascade email", cascade.map((c) => [c.niveau, c.cout])),
    idees: () => E.tableau("idees", "Mes idées", salle("idees").blocs.filter((b) => b.type === "intertitre").slice(0, 6).map((b) => [b.texte ?? b.titre ?? ""])),
    pannes: () => E.tableau("pannes", "Problème → cause → solution", (salle("pannes").blocs.find((b) => b.type === "pannes")?.items ?? []).slice(0, 6).map((p) => [p.titre, p.dates ?? p.date])),

    // Carte murale : les cinq villes de la collecte (positions approximatives).
    carte: () => ecran("carte", (x, l, h) => {
      fond(x, l, h, T("--loc-plafond"));
      const r = hasard(6);
      for (let i = 0; i < 26; i++) { x.fillStyle = nuance("--loc-feuille-claire", 0.6, 0.45); x.beginPath(); x.ellipse(r() * l, r() * h, 40 + r() * 120, 30 + r() * 80, r() * 3, 0, 7); x.fill(); }
      const V = { Roanne: [400, 170], Montbrison: [300, 570], "Saint-Étienne": [560, 800], "Saint-Chamond": [740, 710], Firminy: [430, 890] };
      x.lineCap = "round";
      const route = (pts, e, c) => { x.strokeStyle = c; x.lineWidth = e; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); };
      x.strokeStyle = nuance("--loc-ciel", -0.18); x.lineWidth = 17; x.beginPath(); x.moveTo(430, 0); x.bezierCurveTo(360, 300, 560, 480, 440, 660); x.bezierCurveTo(390, 760, 260, 860, 300, h); x.stroke();
      for (let i = 0; i < 16; i++) route([[r() * l, r() * h], [r() * l, r() * h]], 2, nuance("--loc-gres", 0.55));
      for (const [a, b] of [["Roanne", "Montbrison"], ["Montbrison", "Saint-Étienne"], ["Saint-Étienne", "Saint-Chamond"], ["Saint-Étienne", "Firminy"], ["Roanne", "Saint-Étienne"]]) { route([V[a], V[b]], 11, T("--loc-canard")); route([V[a], V[b]], 5, T("--cz-blanc")); }
      for (const [n, [a, b]] of Object.entries(V)) {
        x.font = titre(34);
        const w = x.measureText(n).width;
        const g = a > 650 ? a - w - 52 : a + 24; // étiquette à gauche près du bord
        rond(x, g, b - 26, w + 28, 50, 12, nuance("--cz-blanc", 0, 0.9));
        ecrire(x, n, g + 14, b + 11, titre(34), T("--cz-base"));
      }
      ecrire(x, "Loire (42)", 60, 90, titre(52), T("--cz-base-semi-dark"));
    }, 900, 1024),
    epingles: [[400, 170], [300, 570], [560, 800], [740, 710], [430, 890]].map(([a, b]) => [a / 900 - 0.5, 0.5 - b / 1024]),

    // Feuille imprimée : page de pré-audit ou document.
    page: (type = "document") => une(`page-${type}`, () => texture(toile(420, 594, (x, l, h) => {
      fond(x, l, h, T("--cz-blanc"));
      let y = 60;
      if (type === "preaudit") {
        const g = x.createLinearGradient(0, 0, 0, 200);
        g.addColorStop(0, T("--cz-base-ultra-light")); g.addColorStop(1, T("--cz-primary-light"));
        x.fillStyle = g; x.fillRect(0, 0, l, 200);
        ecrire(x, "codaza", 34, 48, titre(24), T("--cz-base"));
        ecrire(x, "Votre présence", 34, 112, titre(34), T("--cz-base")); ecrire(x, "en ligne", 34, 152, titre(34), T("--cz-primary-semi-light"));
        y = 236;
      } else { ecrire(x, type === "readme" ? "README" : "Passation", 38, 72, titre(36), T("--cz-base")); y = 112; }
      for (let i = 0; y < h - 40; i++, y += i % 5 === 0 ? 34 : 20) rond(x, 38, y, i % 5 === 0 ? 150 : 344 - ((i * 53) % 110), i % 5 === 0 ? 13 : 8, 4, T(i % 5 === 0 ? "--cz-primary" : "--cz-trait"));
    }))),
    // Étiquette de classeur ou de bac.
    etiquette: (texte, l = 512, h = 128, vertical = false) => une(`et-${texte}${vertical}`, () => texture(toile(vertical ? h : l, vertical ? l : h, (x, L, H) => {
      fond(x, L, H, T("--cz-blanc"));
      if (vertical) { x.translate(L / 2, H / 2); x.rotate(-Math.PI / 2); x.translate(-H / 2, -L / 2); }
      x.textAlign = "center"; x.textBaseline = "middle";
      ecrire(x, texte, l / 2, h / 2 + 3, titre(h * 0.46), T("--cz-base"), l - 30);
    }))),

    // Plaque de porte.
    plaque: (numero, texte) => texture(toile(1024, 256, (x, l, h) => {
      const g = x.createLinearGradient(0, 0, l, h);
      g.addColorStop(0, T("--cz-base-semi-dark")); g.addColorStop(1, T("--cz-base"));
      x.fillStyle = g; x.fillRect(0, 0, l, h);
      x.textBaseline = "middle";
      let a = 64;
      if (numero) { ecrire(x, numero, a, h / 2 + 5, titre(104), T("--cz-primary-light")); a += x.measureText(numero).width + 40; }
      let px = 88;
      x.font = titre(px);
      while (x.measureText(texte).width > l - a - 56 && px > 30) x.font = titre((px -= 4));
      if (!numero) { x.textAlign = "center"; a = l / 2; }
      x.fillStyle = T("--cz-blanc"); x.fillText(texte, a, h / 2 + 5);
    })),
    // Affiche encadrée à côté de la porte : le chiffre clé de la salle, ou son titre.
    affiche: (i) => texture(toile(640, 860, (x, l, h) => {
      const s = salles[i], c = s.blocs.find((b) => b.type === "chiffres")?.items[0];
      halo(x, l, h);
      etoile(x, l - 92, 100, 44, T("--cz-primary"));
      x.letterSpacing = "4px"; ecrire(x, `SALLE ${String(i).padStart(2, "0")}`, 56, 112, titre(28, 400), T("--cz-base-semi-dark")); x.letterSpacing = "0px";
      let y = 220;
      if (c) {
        let px = 180;
        x.font = titre(px);
        while (x.measureText(c.valeur).width > l - 112 && px > 60) x.font = titre((px -= 6));
        x.fillStyle = T("--cz-base"); x.fillText(c.valeur, 50, y + px * 0.8);
        y += px + 40;
        for (const t of couper(x, c.libelle, corps(36), l - 112).slice(0, 4)) { ecrire(x, t, 56, y, corps(36), T("--cz-encre-douce")); y += 48; }
      } else for (const t of couper(x, s.titre, titre(62), l - 112).slice(0, 5)) { ecrire(x, t, 56, y + 40, titre(62), T("--cz-base")); y += 74; }
      ecrire(x, s.plaque, 56, h - 64, titre(38), T("--cz-base"), l - 112);
    })),
  };
  return E;
}
