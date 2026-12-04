import type { TypeCible } from '@/types/database'
import { SEUIL_SCORE_HAUT, SEUIL_SCORE_MOYEN } from './score'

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
  haut: '50 et plus',
  moyen: '30 à 49',
  bas: 'Moins de 30',
}

/** Le score correspond-il au filtre choisi ? */
export function scoreCorrespond(score: number | null, filtre: FiltreScore): boolean {
  if (filtre === 'tous') return true
  if (score === null) return false
  if (filtre === 'haut') return score >= SEUIL_SCORE_HAUT
  if (filtre === 'moyen') return score >= SEUIL_SCORE_MOYEN && score < SEUIL_SCORE_HAUT
  return score < SEUIL_SCORE_MOYEN
}
