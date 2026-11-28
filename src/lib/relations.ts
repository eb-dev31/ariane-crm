/**
 * Liens entre les tables, calculés côté client (phase 1).
 * Avec Supabase, ces liens deviendront des jointures dans les requêtes, avec les mêmes résultats.
 */
import type { Action, Contact, Echange, Message, Opportunite, Poste } from '@/types/database'
import type { ActionAvecBrouillon, ContactFiche } from '@/types/vues'

/** Ajoute à un contact son poste actif et sa fonction */
export function versContactFiche(contact: Contact, postes: Poste[]): ContactFiche {
  const poste = postes.find((p) => p.contact_id === contact.id && p.statut === 'actif') ?? null
  return { ...contact, poste, fonction: poste?.fonction ?? null }
}

/** Contacts qui ont un poste actif dans l'entreprise (les contacts pseudonymisés sont exclus) */
export function contactsDeLEntreprise(entrepriseId: string, contacts: Contact[], postes: Poste[]): ContactFiche[] {
  const ids = new Set(
    postes.filter((p) => p.entreprise_id === entrepriseId && p.statut === 'actif').map((p) => p.contact_id),
  )
  return contacts.filter((c) => ids.has(c.id) && !c.pseudonymise_le).map((c) => versContactFiche(c, postes))
}

/** Le brouillon d'une action est le message qui lui est lié, encore à l'état de brouillon (le plus récent) */
export function avecBrouillon(action: Action, messages: Message[]): ActionAvecBrouillon {
  const brouillon =
    messages
      .filter((m) => m.action_id === action.id && m.statut === 'brouillon')
      .sort((a, b) => b.created_at.localeCompare(a.created_at))[0] ?? null
  return { ...action, brouillon }
}

/**
 * Échanges d'une carte : ceux qui lui sont rattachés, plus ceux de son entreprise qui ne sont rattachés
 * à aucune carte (ex. une rencontre notée sans projet).
 */
export function echangesDeLaCarte(o: Pick<Opportunite, 'id' | 'entreprise_id'>, echanges: Echange[]): Echange[] {
  return echanges.filter(
    (e) => e.opportunite_id === o.id || (e.opportunite_id === null && !!o.entreprise_id && e.entreprise_id === o.entreprise_id),
  )
}
