// L'aménagement de chaque salle, inspiré des photos des locaux de Codaza.
// Repère : la porte est en z = 0, le mur du fond en z = -PROF, +x à droite en entrant ; tout est en mètres.
// `murs(id)` décrit l'enveloppe (fenêtres, fresque, tasseaux) que js/scene.js construit.

const PI = Math.PI;

const ENVELOPPES = {
  accueil: { fond: "fresque", gauche: "fenetre" },
  reunion: { fond: "fenetre", gauche: "uni" },
  machines: { fond: "uni", gauche: "fenetre" },
  collecte: { fond: "uni", gauche: "fenetre" },
  enrichissement: { fond: "fenetre", gauche: "uni" },
  verification: { fond: "tasseaux", gauche: "fenetre" },
  cascade: { fond: "uni", gauche: "fenetre" },
  preaudits: { fond: "uni", gauche: "fenetre" },
  envoi: { fond: "fenetre", gauche: "uni" },
  hubspot: { fond: "tasseaux", gauche: "fenetre" },
  tableau: { fond: "lavande", gauche: "fenetre" },
  passation: { fond: "uni", gauche: "fenetre" },
  idees: { fond: "tasseaux", gauche: "fenetre" },
  pannes: { fond: "fenetre", gauche: "uni" },
  competences: { fond: "uni", gauche: "fenetre" },
  bureau: { fond: "fenetre", gauche: "uni" },
  sortie: { fond: "fresque", gauche: "fenetre", texte: ["MERCI", "DE VOTRE", "VISITE"] },
};
export const murs = (id) => ENVELOPPES[id] ?? { fond: "uni", gauche: "fenetre" };

export function amenager(id, K, E, { PROF, LARG, HAUT }) {
  const g = K.groupe(), F = -PROF; // F : mur du fond
  const { en } = K;
  const mettre = (o, x = 0, y = 0, z = 0, ry = 0) => (g.add(en(o, x, y, z, ry)), o);

  // Poste de travail complet : écrans tournés vers l'entrée, clavier, souris.
  const poste = (b, { ecrans = [], l = 0.6, bras = false, clavier = true, z = -0.17 } = {}) => {
    const h = b.userData.h, n = ecrans.length;
    ecrans.forEach((t, i) => {
      const k = i - (n - 1) / 2;
      b.add(en(K.moniteur(t, l, { bras }), k * (l + 0.045), h, z + Math.abs(k) * 0.07, -k * 0.36));
    });
    if (clavier) b.add(en(K.sousMain(), 0, h, 0.2), en(K.clavier(), -0.04, h + 0.003, 0.18), en(K.souris(), 0.23, h + 0.003, 0.19));
    return b;
  };

  const SALLES = {
    // Comptoir devant la fresque « Ensemble pour atteindre les sommets du digital ».
    accueil() {
      const c = K.groupe(en(K.tasseaux(2.0, 1.02), 0, 0.03, 0.27), K.pave("blanc", 2.0, 1.04, 0.5, 0, 0.52, 0), K.pave("chene", 2.1, 0.04, 0.64, 0, 1.06, 0.02), K.ombre(2.6, 1.2, 0, 0.05, 0.6));
      mettre(c, 0.1, 0, -3.95);
      c.add(en(K.portable(E.accueil()), 0.45, 1.08, 0, PI - 0.3), en(K.sansevieria(0.8), -0.75, 1.08, 0.05), en(K.bouteille(), 0.02, 1.08, -0.05));
      for (let i = 0; i < 4; i++) c.add(en(K.enveloppe(i * 0.07), -0.3, 1.08 + i * 0.004, 0.12));
      mettre(K.plante(1.7, 5), -1.75, 0, -5.1);
      mettre(K.groupe(K.modele("modern_arm_chair_01", { hauteur: 0.9 }), K.ombre(1.1, 1.1)), -1.7, 0, -3.3, 1.1);
      mettre(K.plante(1.25, 8), 1.85, 0, -5.2);
    },
    // Photo de la salle de réunion : grande table laquée, chaises beiges, fenêtres et radiateur.
    reunion() {
      const t = mettre(K.tableReunion(1.2, 2.3), 0.1, 0, -3.65);
      for (const [x, z, r] of [[-0.85, -3.1, PI / 2], [-0.88, -3.75, PI / 2 + 0.1], [-0.85, -4.4, PI / 2], [1.05, -3.1, -PI / 2 - 0.1], [1.08, -3.75, -PI / 2], [1.05, -4.4, -PI / 2], [0.1, -5.05, 0]]) mettre(K.chaiseVelours(), x, 0, z, r);
      t.add(en(K.portable(E.pipeline()), 0.2, 0.75, 0.1, -0.35), en(K.sansevieria(1.1), -0.16, 0.75, -0.25), en(K.bouteille(), -0.3, 0.75, 0.12), en(K.gobelet(), 0.42, 0.75, -0.55), en(K.feuille(E.page(), 0, 0, 0, 0.2), -0.25, 0.753, 0.7));
      t.add(en(K.modele("clipboard"), 0.3, 0.75, 0.75, -0.2));
      mettre(K.tableauBlanc(E.planning(), 1.9, 1.1), -LARG / 2 + 0.02, 1.5, -3.9, PI / 2);
    },
    // Baies de serveurs et grand écran du pipeline.
    machines() {
      mettre(K.baie(), -1.0, 0, F + 1.0, 0.2);
      mettre(K.baie({ variante: 1 }), -1.64, 0, F + 1.13, 0.2);
      mettre(K.modele("power_box_01", { hauteur: 0.55, mur: true }), 1.75, 1.6, F);
      mettre(K.modele("security_camera_02", { largeur: 0.13, mur: true }), 1.7, 2.45, F, -0.35);
      mettre(K.modele("cardboard_box_01"), 1.85, 0, F + 0.5, 0.3);
      mettre(K.televiseur(E.pipeline(), 1.6), 0.45, 1.72, F + 0.01);
      const b = poste(mettre(K.bureau(1.7, 0.75), 0.4, 0, -4.35), { ecrans: [E.terminal(), E.code()], l: 0.58 });
      b.add(en(K.tasse("violet"), 0.72, 0.75, 0.15), en(K.casque(), -0.72, 0.75, 0.1, 0.5));
      mettre(K.fauteuil(0.5), 1.02, 0, -3.2, PI - 0.95);
      mettre(K.caisson(), 1.05, 0, -4.35);
    },
    // Carte murale de la Loire et ses cinq villes épinglées.
    collecte() {
      const carte = K.cadre(E.carte(), 1.45, 1.65, "chene");
      E.epingles.forEach(([x, y], i) => carte.add(K.boule(i % 2 ? "mauve" : "violet", 0.022, x * 1.45, y * 1.65 + 0.035, 0.045), en(K.cyl("acier", 0.003, 0.003, 0.045, 0, 0, 0, 8), x * 1.45, y * 1.65 + 0.015, 0.028, 0, 1)));
      mettre(carte, -0.1, 1.68, F + 0.01);
      const b = poste(mettre(K.bureau(1.7, 0.75), 0.1, 0, -4.1), { ecrans: [], clavier: false });
      b.add(en(K.portable(E.tableur(), 0.36), 0.25, 0.75, 0.02, -0.2), en(K.sansevieria(0.9), -0.68, 0.75, -0.15), en(K.bouteille(), -0.45, 0.75, 0.05), en(K.gobelet(), 0.62, 0.75, 0.12));
      for (let i = 0; i < 3; i++) b.add(en(K.feuille(E.page(), 0, 0, 0, 0.3 - i * 0.25), -0.22 + i * 0.05, 0.752 + i * 0.001, 0.14));
      mettre(K.fauteuil(-0.3), -1.02, 0, -3.2, PI + 0.95);
      mettre(K.plante(1.55, 11), 1.7, 0, -5.2);
      mettre(K.corbeille(), -1.25, 0, -4.3);
    },
    // Poste de développeur : la fiche enrichie et son score.
    enrichissement() {
      const b = poste(mettre(K.bureau(1.9, 0.82), 0, 0, -3.95), { ecrans: [E.fiche(), E.code()], l: 0.72 });
      b.add(en(K.cactus(), -0.86, 0.75, 0.12), en(K.tasse("lavande"), 0.8, 0.75, 0.2, 0.7), en(K.canard(), 0.62, 0.75, 0.26, -1.2));
      mettre(K.fauteuil(-0.35), 1.02, 0, -3.2, PI - 0.95);
      b.add(en(K.modele("stationery_supplies", { largeur: 0.26 }), 0.74, 0.75, -0.12, 0.4));
      mettre(K.caisson(), -0.6, 0, -4.0);
      mettre(K.plante(1.6, 4), -1.85, 0, -5.1);
    },
    // Lecture des mentions légales, loupe à la main.
    verification() {
      const b = poste(mettre(K.bureau(1.8, 0.8), 0, 0, -4.0), { ecrans: [E.mentions(), E.verdicts()], l: 0.68 });
      const loupe = K.groupe(en(K.tour("noir", [[0.055, -0.006], [0.062, -0.006], [0.062, 0.006], [0.055, 0.006], [0.055, -0.006]]), 0, 0, 0), K.cyl("verre", 0.055, 0.055, 0.004), K.barre("noyer", [0.06, 0, 0], [0.17, 0, 0], 0.009));
      b.add(en(K.feuille(E.page("readme"), 0, 0, 0, 0.12), -0.62, 0.752, 0.2), en(loupe, -0.62, 0.766, 0.17, 0.7), en(K.bouteille(), 0.72, 0.75, 0.05), en(K.gobelet(), 0.6, 0.75, 0.2));
      mettre(K.fauteuil(0.25), -1.02, 0, -3.2, PI + 0.95);
      for (const [y, x] of [[1.75, -1.15], [2.15, 0.9]]) mettre(K.etagere(1.1, 0.22), x, y, F + 0.036);
      mettre(K.livres(8, 0.23, 3), -1.55, 1.766, F + 0.15);
      mettre(K.sansevieria(0.75), 1.15, 2.166, F + 0.16);
      mettre(K.livres(5, 0.21, 9), 0.5, 2.166, F + 0.15);
    },
    // Quatre bacs à courrier : on descend d'un niveau quand le précédent n'a rien donné.
    cascade() {
      mettre(K.tableauBlanc(E.cascadeTableau(), 1.75, 1.02), -0.05, 1.68, F + 0.01);
      const b = mettre(K.buffet(2.1, 0.78, 0.5), 0, 0, -4.7);
      ["Site", "Hunter", "Dropcontact", "Claude"].forEach((nom, i) => {
        const x = -0.78 + i * 0.52, h = 0.3 - i * 0.085, k = K.groupe(K.pave("chene", 0.42, 0.018, 0.33, 0, h, 0), K.pave("chene", 0.42, 0.07, 0.014, 0, h + 0.035, 0.16));
        for (const c of [-1, 1]) k.add(K.pave("chene", 0.014, h + 0.09, 0.33, c * 0.21, (h + 0.09) / 2, 0));
        for (let n = 0; n < 5 - i; n++) k.add(en(K.enveloppe((n % 3) * 0.06 - 0.05), 0, h + 0.01 + n * 0.005, 0));
        k.add(en(K.image(E.etiquette(nom), 0.26, 0.055), 0, h + 0.035, 0.1685));
        b.add(en(k, x, 0.78, 0));
      });
      mettre(K.plante(1.5, 14), -1.75, 0, -5.0);
      mettre(K.fauteuil(0.6), 1.02, 0, -3.2, PI - 0.95);
      mettre(K.corbeille(), 1.45, 0, -4.6);
      mettre(K.modele("wall_clock", { mur: true }), 1.35, 2.05, F);
    },
    // Imprimante, pré-audits épinglés au mur, relecture sur la table.
    preaudits() {
      for (let i = 0; i < 4; i++) {
        const f = K.image(E.page("preaudit"), 0.34, 0.48);
        mettre(f, -0.95 + i * 0.44, 1.75, F + 0.018).rotation.z = [0.02, -0.015, 0.01, -0.025][i];
        g.add(K.boule(i % 2 ? "mauve" : "violet", 0.012, -0.95 + i * 0.44, 1.96, F + 0.028));
      }
      const b = mettre(K.buffet(1.3, 0.72, 0.5), -0.75, 0, F + 0.32);
      b.add(en(K.imprimante(E.page("preaudit")), -0.2, 0.72, 0), en(K.livres(5, 0.22, 7), 0.25, 0.72, -0.05));
      const t = mettre(K.bureau(1.6, 0.8), 0.25, 0, -3.85);
      t.add(en(K.moniteur(E.preaudit(), 0.72), 0.12, 0.75, -0.2, -0.08), en(K.clavier(), 0.1, 0.75, 0.17), en(K.souris(), 0.35, 0.75, 0.18), en(K.lampe(), -0.66, 0.75, -0.2, 0.3));
      for (let i = 0; i < 3; i++) t.add(en(K.feuille(E.page("preaudit"), 0, 0, 0, 0.35 - i * 0.3), -0.45 + i * 0.07, 0.752 + i * 0.001, 0.16));
      mettre(K.fauteuil(0.2), 1.02, 0, -3.2, PI - 0.95);
      mettre(K.plante(1.45, 6), 1.75, 0, -5.15);
    },
    // Le poste d'envoi, un avion en papier sur le bureau.
    envoi() {
      const b = poste(mettre(K.bureau(1.9, 0.82), 0, 0, -3.95), { ecrans: [E.mail(), E.file()], l: 0.72 });
      const plis = [[0, 0, 0.13, -0.065, 0.028, -0.11, -0.004, 0.022, -0.11], [0, 0, 0.13, 0.065, 0.028, -0.11, 0.004, 0.022, -0.11], [0, 0, 0.13, -0.004, 0.022, -0.11, 0, -0.012, -0.1], [0, 0, 0.13, 0.004, 0.022, -0.11, 0, -0.012, -0.1]];
      const avion = K.facettes(plis, "papier");
      b.add(en(avion, 0.68, 0.763, 0.24, -0.9), en(K.sansevieria(0.9), -0.84, 0.75, -0.05), en(K.tasse("violet"), -0.62, 0.75, 0.22, 2.4));
      for (let i = 0; i < 6; i++) b.add(en(K.enveloppe(0.2 + (i % 3) * 0.08), 0.6, 0.752 + i * 0.004, 0.02));
      mettre(K.fauteuil(0.3), -1.02, 0, -3.2, PI + 0.95);
      mettre(K.caisson(), 0.62, 0, -4.0);
      mettre(K.plante(1.55, 9), 1.9, 0, -5.1);
    },
    // Deux écrans reliés : le scénario Make à gauche, la fiche HubSpot à droite.
    hubspot() {
      const b = poste(mettre(K.bureauNoyer(2.0, 0.85), 0, 0, -3.95), { ecrans: [E.make(), E.crm()], l: 0.74, bras: true });
      b.add(en(K.bouteille(), -0.86, 0.758, 0.12), en(K.gobelet(), 0.82, 0.758, 0.2), en(K.sansevieria(0.7), 0.88, 0.758, -0.15));
      mettre(K.fauteuil(-0.3), 1.02, 0, -3.2, PI - 0.95);
      mettre(K.etagere(1.7, 0.24), 0, 2.12, F + 0.036);
      mettre(K.livres(7, 0.22, 5), -0.75, 2.136, F + 0.16);
      mettre(K.etoile(0.12), 0.05, 2.26, F + 0.14);
      mettre(K.cactus(), 0.55, 2.136, F + 0.16);
      mettre(K.plante(1.5, 13), -1.8, 0, -5.15);
    },
    // Le tableau de bord sur grand écran, côté salon.
    tableau() {
      mettre(K.televiseur(E.dashboard(), 2.0), 0, 1.72, F + 0.01);
      const b = mettre(K.groupe(K.modele("modern_wooden_cabinet", { largeur: 2.2 }), K.ombre(2.5, 0.8)), 0, 0, F + 0.26);
      b.add(en(K.sansevieria(0.9), -0.92, 0.61, 0), en(K.livres(6, 0.2, 12), 0.7, 0.61, 0));
      mettre(K.tapis(2.5, 1.7), 0, 0, -3.9);
      const t = mettre(K.tableBasse(0.4, 0.36), 0.05, 0, -4.0);
      t.add(en(K.tasse("violet"), 0.15, 0.375, 0.12), en(K.portable(E.tableur(), 0.32), -0.08, 0.375, -0.04, 0.4));
      mettre(K.chaiseVelours(), -1.15, 0, -3.65, 2.3);
      mettre(K.chaiseVelours(), 1.2, 0, -3.55, -2.3);
      mettre(K.plante(1.65, 2), 1.85, 0, -5.2);
    },
    // Coffre, classeurs et clés : la remise du projet à Codaza.
    passation() {
      const bi = mettre(K.bibliotheque(1.9, 2.1, 5), -0.55, 0, F + 0.2);
      ["README", "Schéma", "Cadrage", "TODO"].forEach((t, i) => bi.add(en(K.classeur(["navy", "violet", "lavande", "navy"][i], E.etiquette(t, 512, 160, true)), -0.8 + i * 0.085, bi.userData.y(2), 0.01)));
      bi.add(en(K.livres(9, 0.27, 6), 0.1, bi.userData.y(2), 0), en(K.livres(10, 0.26, 15), -0.86, bi.userData.y(3), 0), en(K.sansevieria(0.75), 0.5, bi.userData.y(3), 0), en(K.cactus(), -0.5, bi.userData.y(4), 0), en(K.livres(8, 0.25, 18), 0.15, bi.userData.y(4), 0), en(K.livres(7, 0.27, 22), -0.85, bi.userData.y(1), 0), en(K.livres(9, 0.27, 27), 0.1, bi.userData.y(1), 0));
      mettre(K.coffre(), 1.0, 0, F + 0.5, -0.25);
      mettre(K.modele("cardboard_box_01"), 1.75, 0, F + 0.6, 0.5);
      mettre(K.modele("wall_clock", { mur: true }), 1.05, 2.0, F);
      const t = mettre(K.bureau(1.5, 0.75), 0.1, 0, -3.8);
      t.add(en(K.portable(E.terminal(), 0.36), 0.3, 0.75, -0.05, -0.25), en(K.classeur("violet", E.etiquette("Passation", 512, 160, true)), -0.6, 0.75, -0.12, 0.35), en(K.feuille(E.page("passation"), 0, 0, 0, 0.1), -0.22, 0.752, 0.1));
      // Trousseau.
      const cle = K.groupe(en(K.tour("acier", [[0.014, -0.001], [0.018, -0.001], [0.018, 0.001], [0.014, 0.001], [0.014, -0.001]]), 0, 0.001, 0));
      for (const a of [0.2, 0.9]) { const c = K.groupe(K.cyl("acier", 0.011, 0.011, 0.002, 0.028, 0.002, 0, 16), K.pave("acier", 0.036, 0.002, 0.006, 0.055, 0.002, 0, 0)); c.rotation.y = a; cle.add(c); }
      t.add(en(cle, 0.02, 0.752, 0.2));
      mettre(K.fauteuil(0.2), 1.02, 0, -3.2, PI - 0.95);
    },
    // Le coin café : tasseaux, étagères, tableau à idées (photo de la cuisine).
    idees() {
      const b = mettre(K.buffet(1.7, 0.9, 0.5), -0.75, 0, F + 0.31);
      b.add(en(K.machineCafe(), -0.5, 0.9, 0), en(K.sansevieria(0.9), 0.65, 0.9, 0));
      for (let i = 0; i < 3; i++) b.add(en(K.tasse(["blanc", "violet", "lavande"][i]), -0.12 + i * 0.14, 0.9, 0.05 - (i % 2) * 0.1, i * 1.3));
      for (const y of [1.6, 2.0]) mettre(K.etagere(1.5, 0.22), -0.75, y, F + 0.036);
      for (let i = 0; i < 4; i++) mettre(K.tasse(["navy", "blanc", "mauve", "blanc"][i]), -1.3 + i * 0.13, 1.616, F + 0.15, 0.8);
      mettre(K.livres(6, 0.2, 19), -0.5, 1.616, F + 0.14);
      mettre(K.cactus(), -1.2, 2.016, F + 0.15);
      mettre(K.etoile(0.1), -0.75, 2.12, F + 0.14);
      mettre(K.tableauBlanc(E.idees(), 1.25, 0.9), 0.95, 1.62, F + 0.045);
      const t = mettre(K.tableBasse(0.42, 0.74), 0.15, 0, -3.75);
      t.add(en(K.gobelet(), 0.12, 0.755, 0.1), en(K.portable(E.maquette(), 0.34), -0.05, 0.755, -0.05, 0.15));
      mettre(K.chaiseVelours(), -0.72, 0, -3.7, 1.7);
      mettre(K.chaiseVelours(), 1.0, 0, -3.7, -1.7);
      mettre(K.modele("modern_ceiling_lamp_01"), 0.15, HAUT - 0.95, -3.75);
    },
    // Une panne en cours de résolution, avec le canard en plastique des développeurs.
    pannes() {
      const b = poste(mettre(K.bureau(1.9, 0.82), 0, 0, -3.95), { ecrans: [E.erreur(), E.code()], l: 0.72 });
      const c = en(K.canard(), -0.66, 0.75, 0.2, -0.9);
      c.scale.setScalar(1.5);
      b.add(en(K.modele("circuit_board", { largeur: 0.3 }), -0.86, 0.75, -0.12, 0.5));
      b.add(c, en(K.tasse("blanc"), 0.75, 0.75, 0.1), en(K.tasse("violet"), 0.84, 0.75, 0.22, 2), en(K.gobelet(), 0.63, 0.75, 0.27));
      // Tour ouverte et tournevis.
      const tour = K.groupe(K.pave("noir", 0.02, 0.44, 0.42, -0.1, 0.23, 0), K.pave("noir", 0.22, 0.02, 0.42, 0, 0.01, 0), K.pave("noir", 0.22, 0.02, 0.42, 0, 0.45, 0), K.pave("noirMat", 0.22, 0.44, 0.02, 0, 0.23, -0.2), K.pave("navy", 0.01, 0.3, 0.3, -0.08, 0.27, -0.02), K.pave("acier", 0.14, 0.09, 0.16, 0, 0.07, -0.1), K.pave("noirMat", 0.05, 0.04, 0.26, -0.04, 0.2, 0), en(K.cyl("noirMat", 0.055, 0.055, 0.03), -0.05, 0.33, 0, 0, 0, PI / 2), K.ombre(0.5, 0.7));
      tour.add(K.tube("violet", [[0, 0.1, -0.08], [0.05, 0.2, 0.05], [-0.04, 0.28, 0.08]], 0.006), K.tube("mauve", [[0.02, 0.1, -0.05], [0.07, 0.24, 0], [-0.05, 0.36, 0.06]], 0.006));
      mettre(tour, -1.2, 0, -3.5, 0.45 - PI / 2);
      mettre(K.fauteuil(-0.6), 1.02, 0, -3.2, PI - 0.95);
      mettre(K.caisson(), 0.62, 0, -4.0);
      mettre(K.plante(1.5, 10), -1.85, 0, -5.1);
    },
    // La bibliothèque : un classeur par compétence du référentiel.
    competences() {
      const bi = mettre(K.bibliotheque(2.5, 2.2, 5), 0, 0, F + 0.2);
      const y = bi.userData.y;
      for (let i = 0; i < 6; i++) bi.add(en(K.classeur(["navy", "violet", "lavande"][i % 3], E.etiquette(`B1.${i + 1}`, 512, 160, true)), -1.12 + i * 0.09, y(3), 0.01));
      for (let i = 0; i < 3; i++) bi.add(en(K.classeur(["violet", "navy", "lavande"][i], E.etiquette(`B2.${i + 1}`, 512, 160, true)), 0.12 + i * 0.09, y(3), 0.01));
      [[-1.15, 4, 12, 31], [0.1, 4, 6, 32], [-1.15, 2, 9, 33], [0.35, 2, 11, 34], [-0.75, 1, 8, 35], [0.1, 1, 10, 36], [-1.15, 0, 12, 37], [0.1, 0, 9, 38]].forEach(([x, k, n, s]) => bi.add(en(K.livres(n, 0.28, s), x, y(k), 0)));
      bi.add(en(K.sansevieria(0.7), 0.85, y(4), 0), en(K.etoile(0.12), 0.75, y(3) + 0.13, 0), en(K.cactus(), -0.35, y(2), 0.02), en(K.tasse("violet"), -1.0, y(1), 0.05));
      mettre(K.tapis(2.2, 1.6), 0, 0, -3.8);
      mettre(K.canape(1.5), -0.55, 0, -3.95, PI / 2 + 0.35);
      mettre(K.groupe(K.modele("modern_arm_chair_01", { hauteur: 0.9 }), K.ombre(1.1, 1.1)), 1.35, 0, -4.3, -0.9);
      const t = mettre(K.tableBasse(0.34, 0.4), 0.55, 0, -3.35);
      t.add(en(K.gobelet(), 0.1, 0.415, -0.1), en(K.feuille(E.page("readme"), 0, 0, 0, 0.3), -0.05, 0.417, 0.06));
    },
    // Le bureau de direction de la photo : noyer, fauteuil résille, bras articulé, fenêtre.
    bureau() {
      const b = mettre(K.bureauNoyer(1.95, 0.88), 0, 0, -3.8);
      b.add(en(K.moniteur(E.dashboard(), 0.62, { bras: true }), 0.6, 0.758, -0.05, -0.5), en(K.portable(E.accueil(), 0.36), 0.0, 0.758, 0.0, -0.1), en(K.bouteille(), -0.38, 0.758, 0.08), en(K.gobelet(), -0.55, 0.758, 0.15), en(K.sousMain(0.6, 0.3), -0.02, 0.758, 0.24), en(K.cactus(), -0.82, 0.758, -0.1), en(K.souris(), 0.3, 0.76, 0.2));
      mettre(K.fauteuil(0), -0.1, 0, -4.7, 0.25);
      mettre(K.plante(1.75, 7), -1.8, 0, -5.0);
      mettre(K.corbeille(), 0.55, 0, -4.6);
    },
    // Dernière salle : la fresque « merci », un canapé, des plantes.
    sortie() {
      mettre(K.tapis(2.4, 1.6), 0, 0, -4.2);
      const c = mettre(K.canape(1.8), 0, 0, -4.75);
      c.add(en(K.coussin("violet"), -0.55, 0.68, 0.02, 0.35, -0.25), en(K.coussin("mauve"), 0.6, 0.68, 0.02, -0.3, -0.25));
      const t = mettre(K.tableBasse(0.4, 0.36), 0.1, 0, -3.65);
      t.add(en(K.feuille(E.page("preaudit"), 0, 0, 0, 0.2), -0.1, 0.377, 0.05), en(K.tasse("violet"), 0.2, 0.375, -0.05));
      mettre(K.plante(1.7, 16), -1.65, 0, -5.1);
      mettre(K.plante(1.4, 19), 1.7, 0, -5.15);
    },
  };
  SALLES[id]?.();

  const anims = [];
  g.traverse((o) => o.userData.anim && anims.push(o.userData.anim));
  g.userData.anime = anims.length > 0;
  g.userData.animer = (t) => anims.forEach((a) => a(t));
  return g;
}
