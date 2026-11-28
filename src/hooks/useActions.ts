import { tables } from '@/data/memoire'
import { jourISO } from '@/lib/dates'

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
  })
}
