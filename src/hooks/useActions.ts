import { tables } from '@/data/memoire'
import { jourISO } from '@/lib/dates'
import type { StatutAction } from '@/types/database'

/*
 * Ce que l'utilisateur peut faire d'une action (tableau de bord et fiche prospect).
 * Phase 1 : tables en mémoire ; étape 3 : écriture dans la table actions de Supabase.
 */

/** Une action marquée faite rejoint l'historique (faite_le sert à « Ma progression ») */
export function marquerActionFaite(id: string) {
  tables.actions.modifier(id, { statut: 'faite', faite_le: new Date().toISOString() })
}

/** Annule « faite » ou « reportée » : l'action redevient à faire */
export function remettreAFaire(id: string) {
  tables.actions.modifier(id, { statut: 'a_faire', faite_le: null })
}

/** Une action reportée quitte « À faire aujourd'hui » et rejoint les « Pistes en attente » */
export function reporterAction(id: string) {
  tables.actions.modifier(id, { statut: 'reportee', faite_le: null })
}

/** « Ajouter à aujourd'hui » depuis une action reportée : elle redevient à faire, datée du jour */
export function reprendreAujourdhui(id: string) {
  tables.actions.modifier(id, { statut: 'a_faire', date_prevue: jourISO(new Date()) })
}

/** « Ajouter à aujourd'hui » depuis un prospect sans nouvelles : une relance manuelle datée du jour */
export function ajouterRelanceAujourdhui(piste: { opportunite_id: string; contact_id: string | null; contexte: string }) {
  tables.actions.ajouter({
    ...piste,
    type: 'relance',
    date_prevue: jourISO(new Date()),
    heure: null,
    statut: 'a_faire',
    origine: 'manuelle',
    faite_le: null,
    annulee_le: null,
    motif_annulation: null,
  })
}

/**
 * « Annuler cette action » : elle passe en annulée (rien n'est supprimé), quitte les prochaines actions
 * et le tableau de bord, et laisse une ligne dans l'historique. Renvoie son statut d'avant, pour revenir en arrière.
 */
export function annulerAction(id: string): StatutAction | null {
  const avant = tables.actions.lire().find((a) => a.id === id)?.statut ?? null
  // annulee_le est aussi posé par un trigger de la base
  tables.actions.modifier(id, { statut: 'annulee', annulee_le: new Date().toISOString(), motif_annulation: null })
  return avant
}

/** Revient sur une annulation : l'action retrouve son statut d'avant */
export function retablirAction(id: string, statut: StatutAction) {
  tables.actions.modifier(id, { statut, annulee_le: null, motif_annulation: null })
}
