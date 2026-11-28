import type { Etape, TypeAction } from '@/types/database'

/**
 * Couleurs par catégorie, toujours affichées avec leur libellé (jamais la couleur seule).
 * Classes écrites en entier pour que Tailwind les détecte.
 * - pastille : couleur vive (point, barre)
 * - etiquette : fond pastel + texte lisible
 * - bordure : bordure gauche colorée d'une carte
 */
export interface Couleur {
  pastille: string
  etiquette: string
  bordure: string
}

// Violet : celui du menu (le violet vif est réservé aux boutons)
const VIOLET: Couleur = { pastille: 'bg-sidebar', etiquette: 'bg-violet-pastel text-violet-texte', bordure: 'border-l-sidebar' }
const ROSE: Couleur = { pastille: 'bg-rose', etiquette: 'bg-rose-pastel text-rose-texte', bordure: 'border-l-rose' }
const ORANGE: Couleur = { pastille: 'bg-orange', etiquette: 'bg-orange-pastel text-orange-texte', bordure: 'border-l-orange' }
const BLEU: Couleur = { pastille: 'bg-bleu', etiquette: 'bg-bleu-pastel text-bleu-texte', bordure: 'border-l-bleu' }
const VERT: Couleur = { pastille: 'bg-vert', etiquette: 'bg-vert-pastel text-vert-texte', bordure: 'border-l-vert' }
const GRIS: Couleur = { pastille: 'bg-gris', etiquette: 'bg-gris-pastel text-gris-texte', bordure: 'border-l-gris' }

/** Une couleur par étape du kanban (mêmes teintes que les variables --stage-*) */
export const COULEURS_ETAPE: Record<Etape, Couleur> = {
  a_contacter: BLEU,
  contacte: ORANGE,
  en_discussion: ROSE,
  proposition_envoyee: VIOLET,
  signe: VERT,
  pas_pour_cette_fois: GRIS,
}

/**
 * Une couleur par type d'action (tag et bordure gauche des tâches du jour),
 * calée sur l'étape du kanban à laquelle l'action correspond.
 */
export const COULEURS_TYPE_ACTION: Record<TypeAction, Couleur> = {
  premier_contact: BLEU, // À contacter
  relance: ORANGE, // Contacté (la tâche la plus fréquente porte la couleur chaude)
  reponse: ROSE, // En discussion
  rdv_a_preparer: ROSE, // En discussion
  document_promis: ROSE, // En discussion
  proposition: VIOLET, // Proposition envoyée
  autre: GRIS, // aucune étape associée
}
