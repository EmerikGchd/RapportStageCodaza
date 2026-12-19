// Échappement HTML et mise en forme en ligne, partagés par tous les rendus.

const ECHAP = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const echapper = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ECHAP[c]);

// Mise en forme légère : **gras**, `code`, et repérage des [À COMPLÉTER : …] / [À VÉRIFIER : …].
export function enLigne(texte) {
  return echapper(texte)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/`(.+?)`/g, "<code>$1</code>")
    .replace(/\[(À COMPLÉTER|À VÉRIFIER)([^\]]*)\]/g, '<mark class="a-completer">[$1$2]</mark>')
    // Typographie française : espace insécable avant : ; ! ? » et après «.
    .replace(/ ([:;!?»])/g, "\u00A0$1")
    .replace(/« /g, "«\u00A0");
}
