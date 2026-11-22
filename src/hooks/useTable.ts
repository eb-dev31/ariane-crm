import { useSyncExternalStore } from 'react'

import type { TableEnMemoire } from '@/data/memoire'
import type { LigneBase } from '@/types/database'

/** Lignes d'une table en mémoire, mises à jour à chaque changement (phase 1 uniquement) */
export function useTable<T extends LigneBase>(table: TableEnMemoire<T>): T[] {
  return useSyncExternalStore(table.sAbonner, table.lire)
}
