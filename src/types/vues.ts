import type { Action, Contact, Entreprise, Message, Offre, Opportunite, Poste, TypeCible } from './database'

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

/**
 * Opportunité prête à afficher. Une carte est rattachée à une entreprise, ou directement à un contact
 * (porteur de projet sans entreprise).
 */
export interface OpportuniteDetaillee extends Opportunite {
  entreprise: Entreprise | null
  /** Offre de la carte (null : pas encore choisie) */
  offre: Offre | null
  /** Nom affiché : celui de l'entreprise, sinon celui du contact */
  nom: string
  /** Type de cible : celui de l'entreprise, « porteur de projet » s'il n'y a pas d'entreprise */
  typeCible: TypeCible | null
  /** Fiche prospect : /prospects/:id (entreprise) ou /prospects/contact/:id (contact sans entreprise) */
  lienFiche: string
  /** Contact principal de la carte (opportunites.contact_id) */
  contactPrincipal: ContactFiche | null
  /** Prochaine action à faire (la plus proche dans le temps), ou null */
  prochaineAction: ActionAvecBrouillon | null
  /** « Score provisoire · 1 critère connu sur 4 » quand la moitié des critères ou moins sont connus, sinon null */
  mentionScore: string | null
  /** Critères connus sur le total quand le score est provisoire, sinon null (carte du kanban : « 2/4 critères connus ») */
  criteresConnus: { connus: number; total: number } | null
}
