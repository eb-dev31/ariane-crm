import { useMemo } from 'react'

import { tables } from '@/data/memoire'
import { jourISO } from '@/lib/dates'
import type { Action, Contact, Entreprise, Etape, Opportunite } from '@/types/database'
import type { OpportuniteDetaillee } from '@/types/vues'
import { useTable } from './useTable'

/** Informations demandées quand on passe en « Pas pour cette fois » */
export interface InfosPasPourCetteFois {
  motif_perte: string | null
  date_recontact: string | null
}

/** Change l'étape d'une opportunité (seul l'utilisateur le fait, jamais automatiquement) */
export function changerEtape(id: string, etape: Etape, infos?: InfosPasPourCetteFois) {
  const maintenant = new Date()
  tables.opportunites.modifier(id, {
    etape,
    date_changement_etape: maintenant.toISOString(),
    // Signé : date de signature du jour ; retour en arrière : on l'efface
    date_signature: etape === 'signe' ? jourISO(maintenant) : null,
    // Pas pour cette fois : motif et date de recontact ; retour en arrière : on les efface
    motif_perte: etape === 'pas_pour_cette_fois' ? (infos?.motif_perte ?? null) : null,
    date_recontact: etape === 'pas_pour_cette_fois' ? (infos?.date_recontact ?? null) : null,
  })
}

/** Ajoute à une opportunité son entreprise, son contact principal et sa prochaine action à faire */
export function detailler(
  o: Opportunite,
  entreprises: Entreprise[],
  contacts: Contact[],
  actions: Action[],
): OpportuniteDetaillee | null {
  const entreprise = entreprises.find((e) => e.id === o.entreprise_id)
  if (!entreprise) return null
  const sesContacts = contacts.filter((c) => c.entreprise_id === o.entreprise_id)
  const prochaineAction =
    actions
      .filter((a) => a.opportunite_id === o.id && a.statut === 'a_faire')
      .sort((a, b) => a.date_prevue.localeCompare(b.date_prevue))[0] ?? null
  return {
    ...o,
    entreprise,
    contactPrincipal: sesContacts.find((c) => c.est_principal) ?? sesContacts[0] ?? null,
    prochaineAction,
  }
}

export function useOpportunites() {
  const lignes = useTable(tables.opportunites)
  const entreprises = useTable(tables.entreprises)
  const contacts = useTable(tables.contacts)
  const actions = useTable(tables.actions)

  const detaillees = useMemo(
    () =>
      lignes
        .map((o) => detailler(o, entreprises, contacts, actions))
        .filter((o): o is OpportuniteDetaillee => o !== null),
    [lignes, entreprises, contacts, actions],
  )

  return { opportunites: detaillees, changerEtape }
}
