import { tables } from '@/data/memoire'
import { useOpportunites } from './useOpportunites'
import { useTable } from './useTable'

/**
 * Données du tableau de bord (phase 1 : tables en mémoire ; étape 3 : Supabase).
 * Les chiffres sont calculés dans lib/tableau-de-bord.ts, rien n'est stocké en double.
 */
export function useTableauDeBord() {
  const { opportunites } = useOpportunites()
  const echanges = useTable(tables.echanges)
  const actions = useTable(tables.actions)
  const messages = useTable(tables.messages)
  const contacts = useTable(tables.contacts)
  return { opportunites, echanges, actions, messages, contacts }
}
