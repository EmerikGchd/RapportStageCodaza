// Schémas en HTML (pipeline, organigramme, cascade email).
// Ils s'adaptent à la largeur disponible et s'impriment tels quels.

import { enLigne, echapper } from "./texte.js";

// Ordre du pipeline : on suit la chaîne des liens à partir du premier nœud.
function ordrePipeline(p) {
  const suivant = new Map(p.liens);
  const cibles = new Set(p.liens.map(([, b]) => b));
  let id = p.noeuds.find((n) => !cibles.has(n.id))?.id;
  const ordre = [];
  while (id && ordre.length <= p.noeuds.length) {
    ordre.push(p.noeuds.find((n) => n.id === id));
    id = suivant.get(id);
  }
  return ordre.filter(Boolean);
}

export function schemaPipeline(p, ctx) {
  const numero = (salle) => {
    const i = ctx.salles.findIndex((s) => s.id === salle);
    return i > 0 ? String(i).padStart(2, "0") : "";
  };
  const noeuds = ordrePipeline(p)
    .map(
      (n, i) => `<li class="pipeline-noeud${n.enAttente ? " en-attente" : ""}">
        <a href="#${echapper(n.salle)}" data-salle="${echapper(n.salle)}">
          <span class="pipeline-etape">${i + 1}</span>
          <span class="pipeline-label">${enLigne(n.label)}</span>
          <span class="pipeline-outil">${enLigne(n.outil)}</span>
          <code class="pipeline-commande">${enLigne(n.commande)}</code>
          <span class="pipeline-salle">${ctx.imprime ? "Partie " + Number(numero(n.salle)) : "Salle " + numero(n.salle)}</span>
        </a>
      </li>`
    )
    .join("");
  return `<figure class="schema schema-pipeline" aria-label="Schéma du pipeline">
    <ol class="pipeline-chaine">${noeuds}</ol>
    <div class="pipeline-socle"><strong>${enLigne(p.stockage.label)}</strong><span>${enLigne(p.stockage.detail)}</span></div>
    <p class="pipeline-nuit"><strong>Run de nuit</strong> ${enLigne(p.runDeNuit)}</p>
    <figcaption>${enLigne(p.legende)}</figcaption>
  </figure>`;
}

export function schemaOrganigramme(equipe) {
  if (!equipe) return "";
  const carte = (p) => `<li class="orga-carte${p.tuteur ? " est-tuteur" : ""}${p.moi ? " est-moi" : ""}">
      <span class="orga-prenom">${enLigne(p.prenom)}</span>
      <span class="orga-role">${enLigne(p.role)}</span>
      ${p.tuteur ? '<span class="orga-badge">Mon tuteur</span>' : ""}
      ${p.moi ? '<span class="orga-badge">Moi</span>' : ""}
      ${p.dansLeProjet && !p.moi ? `<span class="orga-projet">${enLigne(p.dansLeProjet)}</span>` : ""}
    </li>`;
  const racine = equipe.personnes.find((p) => p.id === equipe.racine);
  const enfants = equipe.personnes.filter((p) => p.responsable === racine.id);
  return `<figure class="schema schema-orga" aria-label="Organigramme de Codaza">
    <ul class="orga-racine">${carte(racine)}</ul>
    <ul class="orga-enfants">${enfants.map(carte).join("")}</ul>
    <figcaption>L'équipe de ${enLigne(equipe.entreprise)}, d'après la page « L'agence » de son site. Tout le monde est rattaché au fondateur.</figcaption>
  </figure>`;
}

export function schemaCascade(niveaux) {
  const items = niveaux
    .map(
      (n, i) => `<li class="cascade-niveau">
        <span class="cascade-num">${i + 1}</span>
        <span class="cascade-nom">${enLigne(n.niveau)}</span>
        <span class="cascade-detail">${enLigne(n.detail)}</span>
        <span class="cascade-cout">${enLigne(n.cout)}</span>
      </li>`
    )
    .join("");
  return `<figure class="schema schema-cascade" aria-label="Cascade email">
    <ol class="cascade-liste">${items}</ol>
    <figcaption>On s'arrête au premier niveau qui trouve un email : chaque étape n'est appelée que si la précédente n'a rien donné.</figcaption>
  </figure>`;
}
