import { useCallback, useSyncExternalStore } from 'react'

import type { EtatChargement } from '@/data/tableSupabase'

interface TableObservable {
  sAbonner: (abonne: () => void) => () => void
  etat?: () => EtatChargement
}

/**
 * État global de plusieurs tables : « chargement » tant que l'une n'est pas prête,
 * « erreur » si l'une n'a pas pu être lue. Les tables encore en mémoire sont toujours prêtes.
 */
export function useChargement(...liste: TableObservable[]): EtatChargement {
  const sAbonner = useCallback(
    (abonne: () => void) => {
      const desabonner = liste.map((t) => t.sAbonner(abonne))
      return () => desabonner.forEach((d) => d())
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- la liste des tables est fixe pour un écran
    [],
  )
  const etat = () => {
    const etats = liste.map((t) => t.etat?.() ?? 'pret')
    if (etats.includes('erreur')) return 'erreur'
    if (etats.every((e) => e === 'pret')) return 'pret'
    return 'chargement'
  }
  return useSyncExternalStore(sAbonner, etat)
}
