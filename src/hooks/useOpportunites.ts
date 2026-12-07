import { useMemo } from 'react'

import { tables } from '@/data/memoire'
import { jourISO } from '@/lib/dates'
import { nomContact } from '@/lib/format'
import { avecBrouillon, versContactFiche } from '@/lib/relations'
import { CARACTERISTIQUES_PORTEUR, evaluerOpportunite, mentionProvisoire } from '@/lib/score'
import type { Action, Contact, Critere, Entreprise, Etape, Message, Offre, Opportunite, Poste } from '@/types/database'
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
  const pasPourCetteFois = etape === 'pas_pour_cette_fois'
  tables.opportunites.modifier(id, {
    etape,
    // Avec Supabase, cette date est mise à jour par un trigger
    date_changement_etape: maintenant.toISOString(),
    // Signé : date de signature du jour ; retour en arrière : on l'efface
    date_signature: etape === 'signe' ? jourISO(maintenant) : null,
    // Pas pour cette fois : motif et date de recontact ; retour en arrière : on les efface
    motif_perte: pasPourCetteFois ? (infos?.motif_perte ?? null) : null,
    date_recontact: pasPourCetteFois ? (infos?.date_recontact ?? null) : null,
    // relance_refus n'est permis que dans « Pas pour cette fois » (contrainte de la base)
    ...(pasPourCetteFois ? {} : { relance_refus: null }),
  })
}

/** Tables nécessaires pour détailler une opportunité */
export interface TablesLiees {
  offres: Offre[]
  criteres: Critere[]
  entreprises: Entreprise[]
  contacts: Contact[]
  postes: Poste[]
  actions: Action[]
  messages: Message[]
}

/**
 * Ajoute à une opportunité son entreprise (ou, à défaut, son contact), son contact principal et sa prochaine action.
 * Renvoie null pour une carte archivée, ou rattachée à une entreprise archivée.
 */
export function detailler(o: Opportunite, t: TablesLiees): OpportuniteDetaillee | null {
  if (o.archivee_le) return null
  const entreprise = o.entreprise_id ? t.entreprises.find((e) => e.id === o.entreprise_id) : null
  if (entreprise === undefined || entreprise?.archivee_le) return null
  const contact = t.contacts.find((c) => c.id === o.contact_id && !c.pseudonymise_le)
  // Porteur de projet sans entreprise : la carte n'a de sens qu'avec son contact
  if (!entreprise && !contact) return null
  const prochaineAction =
    t.actions
      .filter((a) => a.opportunite_id === o.id && a.statut === 'a_faire')
      .sort((a, b) => a.date_prevue.localeCompare(b.date_prevue))[0] ?? null
  // La moitié des critères connus ou moins : le score est signalé comme provisoire
  const { adequation } = evaluerOpportunite(
    { caracteristiques: entreprise ?? CARACTERISTIQUES_PORTEUR, offreId: o.offre_id, signaux: o.signaux },
    t.criteres,
    t.offres,
  )
  return {
    ...o,
    entreprise,
    offre: t.offres.find((of) => of.id === o.offre_id) ?? null,
    nom: entreprise ? entreprise.nom : nomContact(contact!),
    typeCible: entreprise ? entreprise.type_cible : 'porteur_projet',
    lienFiche: entreprise ? `/prospects/${entreprise.id}` : `/prospects/contact/${contact!.id}`,
    contactPrincipal: contact ? versContactFiche(contact, t.postes) : null,
    prochaineAction: prochaineAction ? avecBrouillon(prochaineAction, t.messages) : null,
    mentionScore: mentionProvisoire(adequation),
    criteresConnus: adequation.provisoire ? { connus: adequation.connus, total: adequation.total } : null,
  }
}

/** Lit toutes les tables liées aux opportunités */
export function useTablesLiees(): TablesLiees {
  return {
    offres: useTable(tables.offres),
    criteres: useTable(tables.criteres),
    entreprises: useTable(tables.entreprises),
    contacts: useTable(tables.contacts),
    postes: useTable(tables.postes),
    actions: useTable(tables.actions),
    messages: useTable(tables.messages),
  }
}

export function useOpportunites() {
  const lignes = useTable(tables.opportunites)
  const { offres, criteres, entreprises, contacts, postes, actions, messages } = useTablesLiees()

  const detaillees = useMemo(
    () =>
      lignes
        .map((o) => detailler(o, { offres, criteres, entreprises, contacts, postes, actions, messages }))
        .filter((o): o is OpportuniteDetaillee => o !== null),
    [lignes, offres, criteres, entreprises, contacts, postes, actions, messages],
  )

  return { opportunites: detaillees, changerEtape }
}
