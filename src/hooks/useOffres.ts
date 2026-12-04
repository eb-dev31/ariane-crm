import { tables } from '@/data/memoire'
import type { Offre } from '@/types/database'
import { useTable } from './useTable'

/** Offres actives de l'utilisateur, dans l'ordre choisi (les offres archivées restent liées à leurs cartes) */
export function useOffres(): Offre[] {
  return useTable(tables.offres)
    .filter((o) => !o.archivee_le)
    .sort((a, b) => a.ordre - b.ordre)
}

/** Toutes les offres, archivées comprises (pour afficher le nom de l'offre d'une ancienne carte) */
export function useToutesLesOffres(): Offre[] {
  return useTable(tables.offres)
}
