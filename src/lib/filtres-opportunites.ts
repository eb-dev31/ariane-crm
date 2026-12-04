import type { TypeCible } from '@/types/database'

export type FiltreScore = 'tous' | 'haut' | 'moyen' | 'bas'

export interface Filtres {
  /** Identifiant d'une offre, « sans » (carte sans offre) ou « tous » */
  offre: string
  typeCible: TypeCible | 'tous'
  score: FiltreScore
}

export const FILTRES_PAR_DEFAUT: Filtres = { offre: 'tous', typeCible: 'tous', score: 'tous' }

export const LIBELLES_SCORE: Record<FiltreScore, string> = {
  tous: 'Tous',
  haut: '70 et plus',
  moyen: '40 à 69',
  bas: 'Moins de 40',
}

/** Le score correspond-il au filtre choisi ? */
export function scoreCorrespond(score: number | null, filtre: FiltreScore): boolean {
  if (filtre === 'tous') return true
  if (score === null) return false
  if (filtre === 'haut') return score >= 70
  if (filtre === 'moyen') return score >= 40 && score < 70
  return score < 40
}
