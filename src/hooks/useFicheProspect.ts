import { useMemo } from 'react'

import { tables } from '@/data/memoire'
import { calculerScore } from '@/lib/score'
import type {
  Action,
  Contact,
  Document,
  Echange,
  Entreprise,
  LigneBase,
  NoteASavoir,
  Opportunite,
  TypeEchange,
} from '@/types/database'
import type { OpportuniteDetaillee } from '@/types/vues'
import { useAujourdhui } from './useAujourdhui'
import { detailler } from './useOpportunites'
import { useTable } from './useTable'

/** Un élément de l'historique : un échange, ou une action marquée faite */
export type ElementHistorique =
  | { genre: 'echange'; id: string; date: string; echange: Echange }
  | { genre: 'action'; id: string; date: string; action: Action }

export interface FicheProspect {
  entreprise: Entreprise
  opportunite: OpportuniteDetaillee | null
  contacts: Contact[]
  /** Le plus récent en haut (échanges passés et actions faites) */
  historique: ElementHistorique[]
  /** Rendez-vous à venir : échanges datés dans le futur, le plus proche en haut */
  aVenir: Echange[]
  notes: NoteASavoir[]
  documents: Document[]
  /** Date du dernier échange ou de la dernière action faite */
  derniereActivite: string | null
}

/** Toutes les données de la fiche d'une entreprise (null si elle n'existe pas) */
export function useFicheProspect(entrepriseId: string | undefined): FicheProspect | null {
  const entreprises = useTable(tables.entreprises)
  const contacts = useTable(tables.contacts)
  const opportunites = useTable(tables.opportunites)
  const echanges = useTable(tables.echanges)
  const actions = useTable(tables.actions)
  const notes = useTable(tables.notesASavoir)
  const documents = useTable(tables.documents)
  const ouverture = useAujourdhui().getTime()

  return useMemo(() => {
    const entreprise = entreprises.find((e) => e.id === entrepriseId)
    if (!entreprise) return null

    const ligne = opportunites.find((o) => o.entreprise_id === entreprise.id)
    const opportunite = ligne ? detailler(ligne, entreprises, contacts, actions) : null
    const idOpp = opportunite?.id

    const temps = (date: string) => new Date(date).getTime()
    // Rendez-vous à venir : daté après l'ouverture de l'écran ET après sa saisie (un échange tout juste ajouté reste passé)
    const estAVenir = (e: Echange) => temps(e.date) > ouverture && temps(e.date) > temps(e.created_at)
    const sesEchanges = echanges.filter((e) => e.opportunite_id === idOpp)
    const historique: ElementHistorique[] = [
      ...sesEchanges
        .filter((e) => !estAVenir(e))
        .map((e) => ({ genre: 'echange' as const, id: e.id, date: e.date, echange: e })),
      ...actions
        .filter((a) => a.opportunite_id === idOpp && a.statut === 'faite')
        .map((a) => ({ genre: 'action' as const, id: a.id, date: a.updated_at, action: a })),
    ].sort((a, b) => temps(b.date) - temps(a.date))

    return {
      entreprise,
      opportunite,
      contacts: contacts
        .filter((c) => c.entreprise_id === entreprise.id)
        .sort((a, b) => Number(b.est_principal) - Number(a.est_principal)),
      historique,
      aVenir: sesEchanges.filter(estAVenir).sort((a, b) => temps(a.date) - temps(b.date)),
      notes: notes.filter((n) => n.entreprise_id === entreprise.id),
      documents: documents.filter((d) => d.opportunite_id === idOpp),
      derniereActivite: historique[0]?.date ?? null,
    }
  }, [ouverture, entrepriseId, entreprises, contacts, opportunites, echanges, actions, notes, documents])
}

/* ---------- Ce que l'utilisateur peut faire depuis la fiche ---------- */

/** Ajoute un échange à l'historique (étape 5 : l'IA en tirera type, date, contact et résumé, à valider) */
export function ajouterEchange(echange: {
  opportunite_id: string
  contact_id: string | null
  type: TypeEchange
  texte: string
}) {
  tables.echanges.ajouter({
    opportunite_id: echange.opportunite_id,
    contact_id: echange.contact_id,
    type: echange.type,
    sens: echange.type === 'email' ? 'envoye' : null,
    date: new Date().toISOString(),
    duree_min: null,
    resume: echange.texte,
    texte_origine: echange.texte,
  })
}

/** Le message a été envoyé par l'utilisateur lui-même : on le garde et on crée un échange de type email */
export function marquerMessageEnvoye(message: {
  opportunite_id: string
  contact_id: string | null
  angle: string | null
  texte: string
}) {
  tables.messages.ajouter({ ...message, statut: 'envoye' })
  tables.echanges.ajouter({
    opportunite_id: message.opportunite_id,
    contact_id: message.contact_id,
    type: 'email',
    sens: 'envoye',
    date: new Date().toISOString(),
    duree_min: null,
    resume: message.texte,
    texte_origine: null,
  })
}

export function ajouterNoteASavoir(note: { entreprise_id: string; contact_id: string | null; texte: string }) {
  tables.notesASavoir.ajouter(note)
}

/**
 * Supprime l'entreprise et, en cascade, ses contacts, opportunités, échanges, actions, messages, notes et documents
 * (droit d'opposition RGPD). Étape 3 : une seule suppression dans Supabase, la cascade est faite par la base.
 */
export function supprimerProspect(entrepriseId: string) {
  const idsOpp = new Set(tables.opportunites.lire().filter((o) => o.entreprise_id === entrepriseId).map((o) => o.id))
  const horsOpp = (l: { opportunite_id: string }) => !idsOpp.has(l.opportunite_id)
  tables.echanges.supprimer(horsOpp)
  tables.actions.supprimer(horsOpp)
  tables.messages.supprimer(horsOpp)
  tables.documents.supprimer(horsOpp)
  tables.opportunites.supprimer((o) => o.entreprise_id !== entrepriseId)
  tables.notesASavoir.supprimer((n) => n.entreprise_id !== entrepriseId)
  tables.contacts.supprimer((c) => c.entreprise_id !== entrepriseId)
  tables.entreprises.supprimer((e) => e.id !== entrepriseId)
}

/* ---------- Modifier l'entreprise, les contacts, l'opportunité ---------- */

export type ChampsEntreprise = Omit<Entreprise, keyof LigneBase | 'auto_completee'>
export type ChampsContact = Omit<Contact, keyof LigneBase | 'entreprise_id'>

/** Recalcule le score des opportunités de l'entreprise (le score change quand la fiche change) */
function recalculerScore(entrepriseId: string) {
  const entreprise = tables.entreprises.lire().find((e) => e.id === entrepriseId)
  if (!entreprise) return
  const resultat = calculerScore(entreprise, tables.criteres.lire())
  for (const o of tables.opportunites.lire().filter((o) => o.entreprise_id === entrepriseId)) {
    tables.opportunites.modifier(o.id, resultat)
  }
}

export function modifierEntreprise(id: string, champs: ChampsEntreprise) {
  tables.entreprises.modifier(id, champs)
  recalculerScore(id)
}

/** Un seul contact principal par entreprise */
function garderUnSeulPrincipal(entrepriseId: string, principalId: string) {
  for (const c of tables.contacts.lire()) {
    if (c.entreprise_id === entrepriseId && c.id !== principalId && c.est_principal) {
      tables.contacts.modifier(c.id, { est_principal: false })
    }
  }
}

/** Ajoute un contact (id absent) ou modifie un contact existant */
export function enregistrerContact(entrepriseId: string, id: string | null, champs: ChampsContact) {
  const existants = tables.contacts.lire().filter((c) => c.entreprise_id === entrepriseId)
  // Le premier contact d'une entreprise est forcément le principal
  const estPrincipal = champs.est_principal || existants.length === 0 || (existants.length === 1 && existants[0].id === id)
  const valeurs = { ...champs, est_principal: estPrincipal }
  const contactId = id ?? tables.contacts.ajouter({ ...valeurs, entreprise_id: entrepriseId }).id
  if (id) tables.contacts.modifier(id, valeurs)
  if (estPrincipal) garderUnSeulPrincipal(entrepriseId, contactId)
}

/**
 * Supprime un contact (droit d'opposition RGPD). Les échanges, actions, messages et notes restent,
 * mais ne sont plus rattachés à personne. Étape 3 : « on delete set null » dans la base.
 */
export function supprimerContact(id: string) {
  const contact = tables.contacts.lire().find((c) => c.id === id)
  if (!contact) return
  for (const table of [tables.echanges, tables.actions, tables.messages, tables.notesASavoir] as const) {
    for (const ligne of table.lire().filter((l) => l.contact_id === id)) table.modifier(ligne.id, { contact_id: null })
  }
  tables.contacts.supprimer((c) => c.id !== id)
  // Si c'était le principal, le contact suivant le devient
  if (contact.est_principal) {
    const suivant = tables.contacts.lire().find((c) => c.entreprise_id === contact.entreprise_id)
    if (suivant) tables.contacts.modifier(suivant.id, { est_principal: true })
  }
}

export function modifierOpportunite(id: string, champs: Pick<Opportunite, 'montant' | 'offre_visee'>) {
  tables.opportunites.modifier(id, champs)
}
