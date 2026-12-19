// Rendu HTML des blocs de content/rapport.js.
// Utilisé par le site 3D (panneaux), la version simple et la version imprimable.

import { echapper, enLigne } from "./texte.js";
import { schemaPipeline, schemaOrganigramme, schemaCascade } from "./schemas.js";

export { echapper, enLigne };

// Numéro affiché d'une salle : le hall et la sortie n'en ont pas.
export function numeroSalle(salles, index) {
  if (index <= 0 || index >= salles.length - 1) return "";
  return String(index).padStart(2, "0");
}

export const lienSalle = (id, contenu) =>
  `<a href="#${echapper(id)}" data-salle="${echapper(id)}">${contenu}</a>`;

function bloc(b, ctx) {
  switch (b.type) {
    case "texte":
      return `<p>${enLigne(b.contenu)}</p>`;
    case "intertitre":
      return `<h3>${enLigne(b.texte)}</h3>`;
    case "liste":
      return (
        (b.titre ? `<p class="liste-titre">${enLigne(b.titre)}</p>` : "") +
        `<ul class="liste">${b.items.map((i) => `<li>${enLigne(i)}</li>`).join("")}</ul>`
      );
    case "chiffres":
      return `<div class="chiffres">${b.items
        .map((i) => `<div class="chiffre"><span class="chiffre-valeur">${enLigne(i.valeur)}</span><span class="chiffre-libelle">${enLigne(i.libelle)}</span></div>`)
        .join("")}</div>`;
    case "etapes":
      return `<ol class="etapes">${b.items
        .map(
          (i, n) => `<li class="etape"><span class="etape-num">${n + 1}</span><div><p class="etape-titre"><strong>${enLigne(i.titre)}</strong> <span class="etape-dates">${enLigne(i.dates)}</span></p><p>${enLigne(i.texte)}</p></div></li>`
        )
        .join("")}</ol>`;
    case "schema":
      if (b.ref === "pipeline") return schemaPipeline(ctx.pipeline, ctx);
      if (b.ref === "organigramme") return schemaOrganigramme(ctx.equipe);
      if (b.ref === "cascade") return schemaCascade(ctx.cascade);
      return "";
    case "exemple":
      return `<figure class="exemple"><figcaption>${enLigne(b.titre)}</figcaption><dl>${b.lignes
        .map(([c, v]) => `<div><dt>${enLigne(c)}</dt><dd>${enLigne(v)}</dd></div>`)
        .join("")}</dl>${b.note ? `<p class="exemple-note">${enLigne(b.note)}</p>` : ""}</figure>`;
    case "encadre":
      return `<aside class="encadre">${b.titre ? `<p class="encadre-titre">${enLigne(b.titre)}</p>` : ""}<p>${enLigne(b.contenu)}</p></aside>`;
    case "pannes":
      return `<div class="pannes">${b.items
        .map(
          (p) => `<article class="panne"><h4>${enLigne(p.titre)} <span class="panne-date">${enLigne(p.date)}</span></h4><dl>
            <div class="panne-probleme"><dt>Problème</dt><dd>${enLigne(p.probleme)}</dd></div>
            <div class="panne-cause"><dt>Cause</dt><dd>${enLigne(p.cause)}</dd></div>
            <div class="panne-solution"><dt>Solution</dt><dd>${enLigne(p.solution)}</dd></div>
            <div class="panne-lecon"><dt>Leçon</dt><dd>${enLigne(p.lecon)}</dd></div></dl></article>`
        )
        .join("")}</div>`;
    case "competences":
      return b.blocs
        .map((bl) => {
          const lignes = bl.items
            .map((i) => {
              const s = ctx.salles.find((x) => x.id === i.salle);
              const n = ctx.salles.indexOf(s);
              const ou = !s ? "" : ctx.imprime
                ? `<span class="competence-salle">→ partie ${n}</span>`
                : `<span class="competence-salle">→ ${lienSalle(s.id, enLigne(s.plaque))}</span>`;
              return `<tr><th scope="row">${enLigne(i.competence)}</th><td>${enLigne(i.realisation)} ${ou}</td></tr>`;
            })
            .join("");
          return `<section class="competences"><h4>${enLigne(bl.bloc)} : ${enLigne(bl.intitule)}</h4><table><thead><tr><th scope="col">Compétence</th><th scope="col">Réalisation pendant le stage</th></tr></thead><tbody>${lignes}</tbody></table></section>`;
        })
        .join("");
    case "telechargement":
      if (ctx.imprime) return "";
      return `<p class="telechargement"><a class="bouton bouton-principal" href="${echapper(ctx.meta.pdf)}" download>Télécharger le rapport (PDF)</a></p>`;
    default:
      return "";
  }
}

export function rendreBlocs(blocs, ctx) {
  return blocs.map((b) => bloc(b, ctx)).join("\n");
}

// Une salle complète : en-tête + blocs. `niveau` = balise du titre (h2 sur le site).
export function rendreSalle(salle, ctx, { niveau = "h2", idTitre } = {}) {
  const i = ctx.salles.indexOf(salle);
  const num = numeroSalle(ctx.salles, i);
  const id = idTitre ? ` id="${echapper(idTitre)}"` : "";
  return `<header class="salle-entete">
    <p class="surtitre">${num ? `Salle ${num} · ` : ""}${enLigne(salle.plaque)}</p>
    <${niveau} class="salle-titre"${id}>${enLigne(salle.titre)}</${niveau}>
    ${salle.accroche ? `<p class="accroche">${enLigne(salle.accroche)}</p>` : ""}
  </header>
  <div class="salle-corps">${rendreBlocs(salle.blocs, ctx)}</div>`;
}
