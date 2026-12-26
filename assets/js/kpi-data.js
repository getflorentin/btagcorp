/* ============================================================
   RAPPORT DE PERFORMANCE — le seul fichier à modifier chaque trimestre.
   1. Mettre à jour "periode" et "maj".
   2. Remplir les cumuls de chaque associé (null = pas encore publié).
   3. Ajouter le volume moyen de l'équipe pour chaque semaine courue
      dans "semaines" : { numéroDeSemaine: km }. Semaine 1 = 30 nov. 2026.
   ============================================================ */
window.BTAG_KPI = {
  periode: "1er trimestre 2027",
  maj: null,                 // ex. "2027-01-03" : date de publication du rapport
  premierRapport: "fin mars 2027",
  associes: {
    "baptiste-gosset":           { km: null, dplus: null, longue: null, nuit: null, renfo: null, douleur: null },
    "thibault-fouquet":          { km: null, dplus: null, longue: null, nuit: null, renfo: null, douleur: null },
    "arthur-plauche":            { km: null, dplus: null, longue: null, nuit: null, renfo: null, douleur: null },
    "georges-etienne-florentin": { km: null, dplus: null, longue: null, nuit: null, renfo: null, douleur: null }
  },
  semaines: {
    // 1: 24, 2: 26,
  }
};
