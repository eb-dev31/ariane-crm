import type { NiveauScore } from '@/lib/score'
import type { Etape, TypeAction } from '@/types/database'

/**
 * Couleurs par catégorie, toujours affichées avec leur libellé (jamais la couleur seule).
 * Classes écrites en entier pour que Tailwind les détecte.
 * - pastille : couleur vive (point, barre)
 * - etiquette : fond pastel + texte lisible
 * - etiquetteForte : fond vif + texte foncé (4,6 à 5,5:1, AA), pour un tag posé sur un fond gris ; violet nuit + texte blanc
 * - bordure : bordure gauche colorée d'une carte
 * - texte : texte seul, lisible sur blanc et sur le pastel
 */
export interface Couleur {
  pastille: string
  etiquette: string
  etiquetteForte: string
  bordure: string
  texte: string
}

// Violet : celui du menu (le violet vif est réservé aux boutons)
const VIOLET: Couleur = { pastille: 'bg-sidebar', etiquette: 'bg-violet-pastel text-violet-texte', etiquetteForte: 'bg-sidebar text-sidebar-foreground', bordure: 'border-l-sidebar', texte: 'text-violet-texte' }
const ROSE: Couleur = { pastille: 'bg-rose', etiquette: 'bg-rose-pastel text-rose-texte', etiquetteForte: 'bg-rose text-foreground', bordure: 'border-l-rose', texte: 'text-rose-texte' }
const ORANGE: Couleur = { pastille: 'bg-orange', etiquette: 'bg-orange-pastel text-orange-texte', etiquetteForte: 'bg-orange text-foreground', bordure: 'border-l-orange', texte: 'text-orange-texte' }
const BLEU: Couleur = { pastille: 'bg-bleu', etiquette: 'bg-bleu-pastel text-bleu-texte', etiquetteForte: 'bg-bleu text-foreground', bordure: 'border-l-bleu', texte: 'text-bleu-texte' }
const VERT: Couleur = { pastille: 'bg-vert', etiquette: 'bg-vert-pastel text-vert-texte', etiquetteForte: 'bg-vert text-foreground', bordure: 'border-l-vert', texte: 'text-vert-texte' }
const GRIS: Couleur = { pastille: 'bg-gris', etiquette: 'bg-gris-pastel text-gris-texte', etiquetteForte: 'bg-gris text-foreground', bordure: 'border-l-gris', texte: 'text-gris-texte' }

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

/**
 * Pastille du score dans l'en-tête de la fiche, toujours avec son chiffre et son libellé :
 * vert (très bonne correspondance), jaune (moyenne), orange (faible). Le jaune reprend les tons de `warning`
 * (#8a5a00 sur #fff4db, AA), faute de famille jaune.
 */
export const COULEURS_NIVEAU_SCORE: Record<NiveauScore, string> = {
  haut: 'bg-vert-pastel text-vert-texte',
  moyen: 'bg-warning-bg text-warning',
  faible: 'bg-orange-pastel text-orange-texte',
}
