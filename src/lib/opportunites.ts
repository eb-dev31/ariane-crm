import type { Etape } from '@/types/database'
import type { OpportuniteDetaillee } from '@/types/vues'

/** Les 4 premières colonnes : ce qui compte dans le « Montant en jeu » (Signé et Pas pour cette fois exclus) */
export const ETAPES_EN_JEU: Etape[] = ['a_contacter', 'contacte', 'en_discussion', 'proposition_envoyee']

/** Étapes qui demandent une confirmation avant d'y passer */
export function demandeConfirmation(etape: Etape): etape is 'signe' | 'pas_pour_cette_fois' {
  return etape === 'signe' || etape === 'pas_pour_cette_fois'
}

/** Score décroissant ; les opportunités sans score à la fin */
export function trierParScore(liste: OpportuniteDetaillee[]): OpportuniteDetaillee[] {
  return [...liste].sort((a, b) => (b.score ?? -1) - (a.score ?? -1))
}

/** Somme des montants renseignés */
export function totalMontant(liste: OpportuniteDetaillee[]): number {
  return liste.reduce((total, o) => total + (o.montant ?? 0), 0)
}

/** Regroupe par étape, chaque groupe trié par score */
export function grouperParEtape(liste: OpportuniteDetaillee[]): Record<Etape, OpportuniteDetaillee[]> {
  const groupes: Record<Etape, OpportuniteDetaillee[]> = {
    a_contacter: [],
    contacte: [],
    en_discussion: [],
    proposition_envoyee: [],
    signe: [],
    pas_pour_cette_fois: [],
  }
  for (const o of liste) groupes[o.etape].push(o)
  for (const etape of Object.keys(groupes) as Etape[]) groupes[etape] = trierParScore(groupes[etape])
  return groupes
}
