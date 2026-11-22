import { useMemo, useSyncExternalStore } from 'react'

import * as demo from '@/data/demo'
import { jourISO } from '@/lib/dates'
import type { Etape, Opportunite } from '@/types/database'
import type { OpportuniteDetaillee } from '@/types/vues'

/*
 * Phase 1 : les opportunités vivent en mémoire (copie des données fictives).
 * Les changements tiennent tant que la page n'est pas rechargée.
 * Étape 3 : ce hook lira et écrira dans Supabase, avec la même interface, sans toucher aux écrans.
 */

let opportunites: Opportunite[] = structuredClone(demo.opportunites)
const abonnes = new Set<() => void>()

function sAbonner(abonne: () => void) {
  abonnes.add(abonne)
  return () => abonnes.delete(abonne)
}

function modifier(id: string, changements: Partial<Opportunite>) {
  const maintenant = new Date().toISOString()
  opportunites = opportunites.map((o) => (o.id === id ? { ...o, ...changements, updated_at: maintenant } : o))
  abonnes.forEach((abonne) => abonne())
}

/** Informations demandées quand on passe en « Pas pour cette fois » */
export interface InfosPasPourCetteFois {
  motif_perte: string | null
  date_recontact: string | null
}

/** Change l'étape d'une opportunité (seul l'utilisateur le fait, jamais automatiquement) */
export function changerEtape(id: string, etape: Etape, infos?: InfosPasPourCetteFois) {
  const maintenant = new Date()
  modifier(id, {
    etape,
    date_changement_etape: maintenant.toISOString(),
    // Signé : date de signature du jour ; retour en arrière : on l'efface
    date_signature: etape === 'signe' ? jourISO(maintenant) : null,
    // Pas pour cette fois : motif et date de recontact ; retour en arrière : on les efface
    motif_perte: etape === 'pas_pour_cette_fois' ? (infos?.motif_perte ?? null) : null,
    date_recontact: etape === 'pas_pour_cette_fois' ? (infos?.date_recontact ?? null) : null,
  })
}

export function useOpportunites() {
  const lignes = useSyncExternalStore(sAbonner, () => opportunites)

  const detaillees = useMemo<OpportuniteDetaillee[]>(
    () =>
      lignes.map((o) => {
        const contacts = demo.contacts.filter((c) => c.entreprise_id === o.entreprise_id)
        const prochaineAction =
          demo.actions
            .filter((a) => a.opportunite_id === o.id && a.statut === 'a_faire')
            .sort((a, b) => a.date_prevue.localeCompare(b.date_prevue))[0] ?? null
        return {
          ...o,
          entreprise: demo.entreprises.find((e) => e.id === o.entreprise_id)!,
          contactPrincipal: contacts.find((c) => c.est_principal) ?? contacts[0] ?? null,
          prochaineAction,
        }
      }),
    [lignes],
  )

  return { opportunites: detaillees, changerEtape }
}
