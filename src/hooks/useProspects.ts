import { useMemo } from 'react'

import { tables } from '@/data/memoire'
import { lignesProspects } from '@/lib/prospects'
import { useOpportunites } from './useOpportunites'
import { useTable } from './useTable'

/** Prospects (entreprises non archivées et porteurs de projet), calculés depuis les tables : page Prospects, planification d'un rendez-vous */
export function useLignesProspects() {
  const { opportunites } = useOpportunites()
  const entreprises = useTable(tables.entreprises)
  const contacts = useTable(tables.contacts)
  const postes = useTable(tables.postes)
  const echanges = useTable(tables.echanges)
  return useMemo(
    () => lignesProspects(entreprises, contacts, postes, opportunites, echanges),
    [entreprises, contacts, postes, opportunites, echanges],
  )
}
