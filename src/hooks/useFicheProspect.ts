import { useMemo } from 'react'

import { tables } from '@/data/memoire'
import { contactsDeLEntreprise } from '@/lib/relations'
import { calculerScore } from '@/lib/score'
import type { Action, Document, Echange, Entreprise, LigneBase, NoteASavoir, Opportunite, TypeEchange } from '@/types/database'
import type { ContactFiche, OpportuniteDetaillee } from '@/types/vues'
import { useAujourdhui } from './useAujourdhui'
import { detailler, useTablesLiees } from './useOpportunites'
import { useTable } from './useTable'

/** Un élément de l'historique : un échange, ou une action marquée faite */
export type ElementHistorique =
  | { genre: 'echange'; id: string; date: string; echange: Echange }
  | { genre: 'action'; id: string; date: string; action: Action }

export interface FicheProspect {
  entreprise: Entreprise
  opportunite: OpportuniteDetaillee | null
  /** Contacts ayant un poste actif dans l'entreprise, le contact principal de la carte en premier */
  contacts: ContactFiche[]
  /** Le plus récent en haut (échanges passés et actions faites) */
  historique: ElementHistorique[]
  /** Rendez-vous à venir : échanges datés dans le futur, le plus proche en haut */
  aVenir: Echange[]
  notes: NoteASavoir[]
  documents: Document[]
  /** Date du dernier échange ou de la dernière action faite */
  derniereActivite: string | null
}

/** Toutes les données de la fiche d'une entreprise (null si elle n'existe pas ou est archivée) */
export function useFicheProspect(entrepriseId: string | undefined): FicheProspect | null {
  const liees = useTablesLiees()
  const opportunites = useTable(tables.opportunites)
  const echanges = useTable(tables.echanges)
  const notes = useTable(tables.notesASavoir)
  const documents = useTable(tables.documents)
  const ouverture = useAujourdhui().getTime()

  return useMemo(() => {
    const entreprise = liees.entreprises.find((e) => e.id === entrepriseId)
    if (!entreprise || entreprise.archivee_le) return null

    const ligne = opportunites.find((o) => o.entreprise_id === entreprise.id && !o.archivee_le)
    const opportunite = ligne ? detailler(ligne, liees) : null
    const idOpp = opportunite?.id
    const principalId = opportunite?.contact_id

    const contacts = contactsDeLEntreprise(entreprise.id, liees.contacts, liees.postes).sort(
      (a, b) => Number(b.id === principalId) - Number(a.id === principalId),
    )
    const idsContacts = new Set(contacts.map((c) => c.id))

    const temps = (date: string) => new Date(date).getTime()
    // Rendez-vous à venir : daté après l'ouverture de l'écran ET après sa saisie (un échange tout juste ajouté reste passé)
    const estAVenir = (e: Echange) => temps(e.date) > ouverture && temps(e.date) > temps(e.created_at)
    // Échanges de l'entreprise (avec ou sans carte) et ceux de sa carte
    const sesEchanges = echanges.filter((e) => e.entreprise_id === entreprise.id || (!!idOpp && e.opportunite_id === idOpp))
    const historique: ElementHistorique[] = [
      ...sesEchanges
        .filter((e) => !estAVenir(e))
        .map((e) => ({ genre: 'echange' as const, id: e.id, date: e.date, echange: e })),
      ...liees.actions
        .filter((a) => a.opportunite_id === idOpp && a.statut === 'faite')
        .map((a) => ({ genre: 'action' as const, id: a.id, date: a.faite_le ?? a.updated_at, action: a })),
    ].sort((a, b) => temps(b.date) - temps(a.date))

    return {
      entreprise,
      opportunite,
      contacts,
      historique,
      aVenir: sesEchanges.filter(estAVenir).sort((a, b) => temps(a.date) - temps(b.date)),
      // Notes de l'entreprise et de ses contacts
      notes: notes.filter((n) => n.entreprise_id === entreprise.id || (!!n.contact_id && idsContacts.has(n.contact_id))),
      documents: documents.filter((d) => d.opportunite_id === idOpp),
      derniereActivite: historique[0]?.date ?? null,
    }
  }, [ouverture, entrepriseId, liees, opportunites, echanges, notes, documents])
}

/* ---------- Ce que l'utilisateur peut faire depuis la fiche ---------- */

/** Ajoute un échange à l'historique (étape 5 : l'IA en tirera type, date, contact et résumé, à valider) */
export function ajouterEchange(echange: {
  entreprise_id: string
  opportunite_id: string | null
  contact_id: string | null
  type: TypeEchange
  texte: string
}) {
  tables.echanges.ajouter({
    entreprise_id: echange.entreprise_id,
    opportunite_id: echange.opportunite_id,
    contact_id: echange.contact_id,
    type: echange.type,
    // sens et lien_email : seulement pour un email (contrainte de la base)
    sens: echange.type === 'email' ? 'envoye' : null,
    lien_email: null,
    date: new Date().toISOString(),
    duree_min: null,
    resume: echange.texte,
    texte_origine: echange.texte,
  })
}

/** Le message a été envoyé par l'utilisateur lui-même : on le garde et on crée un échange de type email */
export function marquerMessageEnvoye(message: {
  entreprise_id: string
  opportunite_id: string
  contact_id: string | null
  angle: string | null
  texte: string
}) {
  const { entreprise_id, ...champs } = message
  const maintenant = new Date().toISOString()
  tables.messages.ajouter({ ...champs, action_id: null, statut: 'envoye', envoye_le: maintenant })
  tables.echanges.ajouter({
    entreprise_id,
    opportunite_id: message.opportunite_id,
    contact_id: message.contact_id,
    type: 'email',
    sens: 'envoye',
    lien_email: null,
    date: maintenant,
    duree_min: null,
    resume: message.texte,
    texte_origine: null,
  })
}

/** Note « À savoir » ; privée = jamais envoyée à l'IA */
export function ajouterNoteASavoir(note: { entreprise_id: string; contact_id: string | null; texte: string; privee: boolean }) {
  tables.notesASavoir.ajouter(note)
}

/**
 * Archive l'entreprise et ses cartes : elles quittent les écrans mais restent en base.
 * La base bloque la suppression d'une entreprise encore utilisée (contacts, échanges) et d'une carte Signé.
 */
export function archiverProspect(entrepriseId: string) {
  const maintenant = new Date().toISOString()
  for (const o of tables.opportunites.lire().filter((o) => o.entreprise_id === entrepriseId)) {
    tables.opportunites.modifier(o.id, { archivee_le: maintenant })
  }
  tables.entreprises.modifier(entrepriseId, { archivee_le: maintenant })
}

/* ---------- Modifier l'entreprise, les contacts, l'opportunité ---------- */

export type ChampsEntreprise = Omit<Entreprise, keyof LigneBase | 'auto_completee' | 'google_place_id' | 'archivee_le'>

/** Champs du formulaire contact : coordonnées (contacts) + fonction (postes) + contact principal de la carte */
export interface ChampsContact {
  prenom: string | null
  nom: string | null
  fonction: string | null
  email: string | null
  telephone: string | null
  linkedin: string | null
  principal: boolean
}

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

/**
 * Ajoute un contact (id absent) avec son poste actif dans l'entreprise, ou modifie un contact et sa fonction.
 * « Contact principal » = destinataire des messages de la carte (opportunites.contact_id).
 */
export function enregistrerContact(
  entrepriseId: string,
  opportunite: Pick<Opportunite, 'id' | 'contact_id'> | null,
  id: string | null,
  champs: ChampsContact,
) {
  const { fonction, principal, ...coordonnees } = champs
  let contactId = id
  if (contactId) {
    tables.contacts.modifier(contactId, coordonnees)
    const poste = tables.postes
      .lire()
      .find((p) => p.contact_id === contactId && p.entreprise_id === entrepriseId && p.statut === 'actif')
    if (poste) tables.postes.modifier(poste.id, { fonction })
  } else {
    contactId = tables.contacts.ajouter({ ...coordonnees, pseudonymise_le: null }).id
    tables.postes.ajouter({
      contact_id: contactId,
      entreprise_id: entrepriseId,
      fonction,
      statut: 'actif',
      debut: null,
      fin: null,
    })
  }
  // Le contact devient principal s'il est coché, ou si la carte n'en a pas encore
  if (opportunite && (principal || !opportunite.contact_id)) {
    tables.opportunites.modifier(opportunite.id, { contact_id: contactId })
  }
}

/**
 * Supprime un contact à sa demande (droit d'opposition RGPD) : il est pseudonymisé, pas effacé,
 * car la base garde le mini-historique (dates et types d'échanges) et la fonction.
 * Nom et coordonnées vidés, notes le concernant supprimées, résumés de ses échanges effacés.
 */
export function supprimerContact(id: string) {
  const maintenant = new Date().toISOString()
  tables.contacts.modifier(id, {
    prenom: null,
    nom: null,
    email: null,
    telephone: null,
    linkedin: null,
    pseudonymise_le: maintenant,
  })
  for (const e of tables.echanges.lire().filter((e) => e.contact_id === id)) {
    tables.echanges.modifier(e.id, { resume: null, texte_origine: null })
  }
  tables.notesASavoir.supprimer((n) => n.contact_id !== id)
  // Il n'est plus le destinataire des messages de ses cartes
  for (const o of tables.opportunites.lire().filter((o) => o.contact_id === id)) {
    tables.opportunites.modifier(o.id, { contact_id: null })
  }
}

export function modifierOpportunite(id: string, champs: Pick<Opportunite, 'titre' | 'montant' | 'offre_visee'>) {
  tables.opportunites.modifier(id, champs)
}
