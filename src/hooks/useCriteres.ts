import { tables } from '@/data/memoire'
import type { Critere } from '@/types/database'
import { useTable } from './useTable'

/** Critères du client idéal (phase 1 : données fictives ; étape 3 : table criteres de Supabase) */
export function useCriteres(): Critere[] {
  return useTable(tables.criteres)
}
