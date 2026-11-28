import type { Action, Contact, Entreprise, Message, Opportunite, Poste } from './database'

/**
 * Types « prêts à afficher » : une ligne de table + ce qu'on va chercher dans les tables liées.
 * Avec Supabase, ce seront des requêtes avec jointures.
 */

/** Un contact avec son poste actif (entreprise et fonction viennent de `postes`) */
export interface ContactFiche extends Contact {
  poste: Poste | null
  /** Raccourci de poste.fonction */
  fonction: string | null
}

/** Une action avec son brouillon (le message lié par action_id, encore à l'état de brouillon) */
export interface ActionAvecBrouillon extends Action {
  brouillon: Message | null
}

/** Opportunité prête à afficher (seules les cartes rattachées à une entreprise sont affichées pour l'instant) */
export interface OpportuniteDetaillee extends Opportunite {
  entreprise: Entreprise
  /** Contact principal de la carte (opportunites.contact_id) */
  contactPrincipal: ContactFiche | null
  /** Prochaine action à faire (la plus proche dans le temps), ou null */
  prochaineAction: ActionAvecBrouillon | null
}
