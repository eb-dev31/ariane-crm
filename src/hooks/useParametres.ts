import { tables } from '@/data/memoire'
import type { Importance } from '@/lib/criteres'
import type { Critere, Offre, TypeCritere } from '@/types/database'

/*
 * Écriture des réglages : offres et critères du client idéal.
 * Le score de toutes les cartes est recalculé automatiquement après chaque changement (useRecalculScores).
 */

/** De 1 à 5 offres actives par utilisateur */
export const MAX_OFFRES = 5

function offresActives(): Offre[] {
  return tables.offres.lire().filter((o) => !o.archivee_le)
}

export function ajouterOffre(champs: Pick<Offre, 'nom' | 'description'>): Offre | null {
  const actives = offresActives()
  if (actives.length >= MAX_OFFRES) return null
  const ordre = Math.max(0, ...tables.offres.lire().map((o) => o.ordre)) + 1
  return tables.offres.ajouter({ ...champs, ordre, archivee_le: null })
}

export function modifierOffre(id: string, champs: Pick<Offre, 'nom' | 'description'>) {
  tables.offres.modifier(id, champs)
}

/**
 * Retire une offre : elle est archivée (pas supprimée) pour que les cartes qui y sont rattachées
 * gardent son nom et son score. Ses critères restent attachés à ces cartes. La dernière offre ne peut pas être retirée.
 */
export function archiverOffre(id: string): boolean {
  if (offresActives().length <= 1) return false
  tables.offres.modifier(id, { archivee_le: new Date().toISOString() })
  return true
}

/** Monte ou descend une offre d'un cran (l'ordre sert à l'affichage et au choix de l'offre la plus proche à égalité) */
export function deplacerOffre(id: string, sens: -1 | 1) {
  const actives = offresActives().sort((a, b) => a.ordre - b.ordre)
  const i = actives.findIndex((o) => o.id === id)
  const voisine = actives[i + sens]
  if (i < 0 || !voisine) return
  const ordreA = actives[i].ordre
  const ordreB = voisine.ordre === ordreA ? ordreA + sens : voisine.ordre
  tables.offres.modifier(id, { ordre: ordreB })
  tables.offres.modifier(voisine.id, { ordre: ordreA })
}

/** Lignes d'un critère : pour une offre, ou communes à toutes (offreId null) */
export function lignesCritere(criteres: Critere[], offreId: string | null, critere: TypeCritere): Critere[] {
  return criteres.filter((c) => c.offre_id === offreId && c.critere === critere)
}

/** Une valeur cochée, prioritaire (étoile : tous les points) ou seulement acceptée (la moitié) */
export interface ValeurCritere {
  valeur: string
  prioritaire: boolean
}

/**
 * Enregistre les valeurs choisies d'un critère (choix multiple = une ligne par valeur), toutes avec la même importance.
 * Aucune valeur = critère supprimé (il ne compte plus dans le score).
 */
export function definirCritere(
  offreId: string | null,
  critere: TypeCritere,
  valeurs: ValeurCritere[],
  importance: Importance,
) {
  const existantes = lignesCritere(tables.criteres.lire(), offreId, critere)
  const voulues = new Map(valeurs.map((v) => [v.valeur, v.prioritaire]))
  // Valeurs retirées
  tables.criteres.supprimer((c) => !(c.offre_id === offreId && c.critere === critere && !voulues.has(c.valeur)))
  // Importance et étoile des valeurs gardées
  for (const c of existantes) {
    const prioritaire = voulues.get(c.valeur)
    if (prioritaire === undefined) continue
    if (c.importance !== importance || c.prioritaire !== prioritaire) {
      tables.criteres.modifier(c.id, { importance, prioritaire })
    }
  }
  // Valeurs ajoutées
  const deja = new Set(existantes.map((c) => c.valeur))
  for (const { valeur, prioritaire } of valeurs) {
    if (!deja.has(valeur)) tables.criteres.ajouter({ offre_id: offreId, critere, valeur, importance, prioritaire })
  }
}
