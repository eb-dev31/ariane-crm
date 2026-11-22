import type { Action, Contact, Entreprise, Opportunite } from './database'

/**
 * Opportunité prête à afficher : la ligne de la table + ce qu'on va chercher dans les tables liées.
 * Avec Supabase, ce sera une requête avec jointures (select avec entreprises(*), contacts(*), actions(*)).
 */
export interface OpportuniteDetaillee extends Opportunite {
  entreprise: Entreprise
  contactPrincipal: Contact | null
  /** Prochaine action à faire (la plus proche dans le temps), ou null */
  prochaineAction: Action | null
}
