// Version imprimable : même contenu que le site (content/rapport.js), mis en pages pour le PDF.
// Utilisée par scripts/generer-pdf.mjs (npm run pdf), et lisible dans un navigateur.

import data from "../content/rapport.js";
import { rendreBlocs } from "./render.js";
import { enLigne, echapper } from "./texte.js";

const { meta, salles } = data;
const equipe = await fetch("content/team.json").then((r) => (r.ok ? r.json() : null)).catch(() => null);
const ctx = { ...data, equipe, imprime: true };

// Sections imprimées : toutes les salles sauf celles marquées `imprimer: false` (le hall).
const sections = salles
  .map((s, i) => ({ salle: s, index: i }))
  .filter(({ salle }) => salle.imprimer !== false);
const numero = ({ index }) => (index > 0 && index < salles.length - 1 ? String(index) : "");
const titre = ({ salle }) => salle.titreImprime || salle.titre;

// Textes des en-têtes et pieds de page (lus par css/print.css).
const racine = document.documentElement.style;
const chaine = (t) => JSON.stringify(t);
racine.setProperty("--entete-gauche", chaine(`${meta.titre} · ${meta.auteur.prenom} ${meta.auteur.nom}`));
racine.setProperty("--entete-droite", chaine(`${meta.entreprise} · ${meta.dates.texte}`));
racine.setProperty("--pied-gauche", chaine(`${meta.formation.split(",")[0]} · ${meta.etablissement}`));

const nom = `${meta.auteur.prenom} ${meta.auteur.nom}`;
const marque = meta.logo
  ? `<img class="garde-logo" src="${echapper(meta.logo)}" alt="Codaza">`
  : `<span class="marque-texte garde-marque">codaza</span>`;
const garde = `
  <section class="garde">
    <div class="garde-haut">${marque}<svg class="garde-etoile" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z"/></svg></div>
    <div class="garde-centre">
      <p class="surtitre">${enLigne(meta.titre)} · ${enLigne(meta.dates.texte)}</p>
      <h1>${enLigne(meta.sousTitre)}</h1>
      <p class="accroche">${enLigne(salles[0].accroche)}</p>
    </div>
    <dl class="garde-infos">
      <div><dt>Stagiaire</dt><dd>${enLigne(nom)}</dd></div>
      <div><dt>Formation</dt><dd>${enLigne(meta.formation)}</dd></div>
      <div><dt>Établissement</dt><dd>${enLigne(meta.etablissement)}, ${enLigne(meta.etablissementVille)}</dd></div>
      <div><dt>Session</dt><dd>${enLigne(meta.session)}</dd></div>
      <div><dt>Entreprise</dt><dd>${enLigne(meta.entreprise)}, ${enLigne(meta.entrepriseDescription)}</dd></div>
      <div><dt>Tuteur</dt><dd>${enLigne(meta.tuteur.prenom)}, ${enLigne(meta.tuteur.role)}</dd></div>
    </dl>
  </section>`;

const sommaire = `
  <nav class="sommaire-imprime" aria-labelledby="titre-sommaire">
    <h2 id="titre-sommaire">Sommaire</h2>
    <ol>${sections
      .map(
        (s) => `<li><a href="#partie-${s.salle.id}">
          <span class="som-num">${numero(s)}</span>
          <span class="som-titre">${enLigne(titre(s))}</span>
          <span class="som-points"></span>
          <span class="som-page" data-page="${s.salle.id}">00</span></a></li>`
      )
      .join("")}</ol>
  </nav>`;

const corps = sections
  .map((s) => {
    let blocs = s.salle.blocs;
    // Pas de doublon « Remerciements » sous un titre « Remerciements ».
    if (s.salle.titreImprime) blocs = blocs.filter((b) => !(b.type === "intertitre" && b.texte === s.salle.titreImprime));
    const n = numero(s);
    return `<section class="partie" id="partie-${s.salle.id}" data-partie="${s.salle.id}">
      <header class="partie-entete">
        ${n ? `<p class="surtitre">Partie ${n} · ${enLigne(s.salle.plaque)}</p>` : ""}
        <h2 class="partie-titre">${n ? `<span class="partie-num">${n}.</span> ` : ""}${enLigne(titre(s))}</h2>
        ${s.salle.accroche && !s.salle.titreImprime ? `<p class="accroche">${enLigne(s.salle.accroche)}</p>` : ""}
      </header>
      <div class="salle-corps">${rendreBlocs(blocs, ctx)}</div>
    </section>`;
  })
  .join("");

document.getElementById("document").innerHTML = garde + sommaire + corps;

// API pour le script de génération du PDF.
window.sectionsImprimees = () => sections.map((s) => s.salle.id);
window.tronquerAvant = (id) => {
  let cache = false;
  document.querySelectorAll(".partie").forEach((el) => {
    if (el.dataset.partie === id) cache = true;
    el.hidden = cache;
  });
};
window.remplirSommaire = (pages) => {
  document.querySelectorAll("[data-page]").forEach((el) => (el.textContent = pages[el.dataset.page] ?? ""));
};
await document.fonts.ready;
window.rapportPret = true;
