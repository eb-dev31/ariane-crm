import { useMemo } from 'react'

import { tables } from '@/data/memoire'
import { nomContact } from '@/lib/format'
import { avecBrouillon, contactsDeLEntreprise, versContactFiche } from '@/lib/relations'
import { CARACTERISTIQUES_PORTEUR, type CaracteristiquesScore } from '@/lib/score'
import type {
  Action,
  Document,
  Echange,
  Entreprise,
  LigneBase,
  NoteASavoir,
  Opportunite,
  SignalPotentiel,
  TypeCible,
  TypeEchange,
} from '@/types/database'
import type { ActionAvecBrouillon, ContactFiche, OpportuniteDetaillee } from '@/types/vues'
import { useAujourdhui } from './useAujourdhui'
import { detailler, useTablesLiees } from './useOpportunites'
import { useTable } from './useTable'

/** Un élément de l'historique : un échange, ou une action marquée faite ou annulée */
export type ElementHistorique =
  | { genre: 'echange'; id: string; date: string; echange: Echange }
  | { genre: 'action'; id: string; date: string; action: Action }

export interface FicheProspect {
  /** null : porteur de projet sans entreprise (la fiche est celle de son contact) */
  entreprise: Entreprise | null
  /** Contact de la fiche quand il n'y a pas d'entreprise */
  contactSeul: ContactFiche | null
  /** Nom affiché : l'entreprise, sinon le contact */
  nom: string
  typeCible: TypeCible | null
  /** Caractéristiques regardées par le score */
  caracteristiques: CaracteristiquesScore
  opportunite: OpportuniteDetaillee | null
  /** Actions encore à faire de la carte, la plus proche d'abord (la première est la prochaine action) */
  actionsAFaire: ActionAvecBrouillon[]
  /** Contacts ayant un poste actif dans l'entreprise (ou le contact seul), le contact principal de la carte en premier */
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

/** De qui est la fiche : une entreprise (/prospects/:id) ou un contact sans entreprise (/prospects/contact/:id) */
export interface CibleFiche {
  genre: 'entreprise' | 'contact'
  id: string | undefined
}

export type ResultatFiche =
  | { statut: 'introuvable' }
  /** Le contact a désormais une entreprise : sa fiche est celle de l'entreprise */
  | { statut: 'redirection'; vers: string }
  | { statut: 'ok'; fiche: FicheProspect }

/** Toutes les données de la fiche d'une entreprise, ou d'un contact sans entreprise */
export function useFicheProspect(cible: CibleFiche): ResultatFiche {
  const liees = useTablesLiees()
  const opportunites = useTable(tables.opportunites)
  const echanges = useTable(tables.echanges)
  const notes = useTable(tables.notesASavoir)
  const documents = useTable(tables.documents)
  const ouverture = useAujourdhui().getTime()

  return useMemo((): ResultatFiche => {
    let entreprise: Entreprise | null = null
    let contactSeul: ContactFiche | null = null

    if (cible.genre === 'entreprise') {
      entreprise = liees.entreprises.find((e) => e.id === cible.id && !e.archivee_le) ?? null
      if (!entreprise) return { statut: 'introuvable' }
    } else {
      const contact = liees.contacts.find((c) => c.id === cible.id && !c.pseudonymise_le)
      if (!contact) return { statut: 'introuvable' }
      contactSeul = versContactFiche(contact, liees.postes)
      // Une entreprise a été rattachée depuis : on va sur sa fiche
      if (contactSeul.poste) return { statut: 'redirection', vers: `/prospects/${contactSeul.poste.entreprise_id}` }
    }

    const ligne = opportunites.find((o) =>
      !o.archivee_le && (entreprise ? o.entreprise_id === entreprise.id : !o.entreprise_id && o.contact_id === contactSeul!.id),
    )
    const opportunite = ligne ? detailler(ligne, liees) : null
    const idOpp = opportunite?.id
    const principalId = opportunite?.contact_id

    const contacts = entreprise
      ? contactsDeLEntreprise(entreprise.id, liees.contacts, liees.postes).sort(
          (a, b) => Number(b.id === principalId) - Number(a.id === principalId),
        )
      : [contactSeul!]
    const idsContacts = new Set(contacts.map((c) => c.id))

    const temps = (date: string) => new Date(date).getTime()
    // Rendez-vous à venir : daté après l'ouverture de l'écran ET après sa saisie (un échange tout juste ajouté reste passé)
    const estAVenir = (e: Echange) => temps(e.date) > ouverture && temps(e.date) > temps(e.created_at)
    // Échanges de l'entreprise (ou du contact seul), avec ou sans carte, et ceux de sa carte
    const sesEchanges = echanges.filter(
      (e) =>
        (entreprise ? e.entreprise_id === entreprise.id : e.contact_id === contactSeul!.id) ||
        (!!idOpp && e.opportunite_id === idOpp),
    )
    const historique: ElementHistorique[] = [
      ...sesEchanges
        .filter((e) => !estAVenir(e))
        .map((e) => ({ genre: 'echange' as const, id: e.id, date: e.date, echange: e })),
      // Actions faites, et actions annulées (une ligne « Relance du 21 déc. annulée : … »)
      ...liees.actions
        .filter((a) => a.opportunite_id === idOpp && (a.statut === 'faite' || a.statut === 'annulee'))
        .map((a) => ({
          genre: 'action' as const,
          id: a.id,
          date: (a.statut === 'faite' ? a.faite_le : a.annulee_le) ?? a.updated_at,
          action: a,
        })),
    ].sort((a, b) => temps(b.date) - temps(a.date))

    return {
      statut: 'ok',
      fiche: {
        entreprise,
        contactSeul,
        nom: entreprise ? entreprise.nom : nomContact(contactSeul!),
        typeCible: entreprise ? entreprise.type_cible : 'porteur_projet',
        caracteristiques: entreprise ?? CARACTERISTIQUES_PORTEUR,
        opportunite,
        actionsAFaire: liees.actions
          .filter((a) => !!idOpp && a.opportunite_id === idOpp && a.statut === 'a_faire')
          .sort((a, b) => a.date_prevue.localeCompare(b.date_prevue) || (a.heure ?? '').localeCompare(b.heure ?? ''))
          .map((a) => avecBrouillon(a, liees.messages)),
        contacts,
        historique,
        aVenir: sesEchanges.filter(estAVenir).sort((a, b) => temps(a.date) - temps(b.date)),
        // Notes de l'entreprise et de ses contacts
        notes: notes.filter(
          (n) => (!!entreprise && n.entreprise_id === entreprise.id) || (!!n.contact_id && idsContacts.has(n.contact_id)),
        ),
        documents: documents.filter((d) => d.opportunite_id === idOpp),
        // Une annulation n'est pas une activité avec le prospect
        derniereActivite: historique.find((el) => el.genre === 'echange' || el.action.statut === 'faite')?.date ?? null,
      },
    }
  }, [ouverture, cible.genre, cible.id, liees, opportunites, echanges, notes, documents])
}

/* ---------- Ce que l'utilisateur peut faire depuis la fiche ---------- */

/** Ajoute un échange à l'historique (étape 5 : l'IA en tirera type, date, contact et résumé, à valider) */
export function ajouterEchange(echange: {
  /** null pour un contact sans entreprise (le contact est alors obligatoire) */
  entreprise_id: string | null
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
  entreprise_id: string | null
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
export function ajouterNoteASavoir(note: { entreprise_id: string | null; contact_id: string | null; texte: string; privee: boolean }) {
  tables.notesASavoir.ajouter(note)
}

/**
 * Archive le prospect : l'entreprise et ses cartes, ou seulement la carte d'un contact sans entreprise.
 * Elles quittent les écrans mais restent en base : la base bloque la suppression d'une entreprise
 * encore utilisée (contacts, échanges) et d'une carte Signé.
 */
export function archiverProspect(prospect: { entrepriseId: string | null; opportuniteId: string | null }) {
  const maintenant = new Date().toISOString()
  if (prospect.entrepriseId) {
    for (const o of tables.opportunites.lire().filter((o) => o.entreprise_id === prospect.entrepriseId)) {
      tables.opportunites.modifier(o.id, { archivee_le: maintenant })
    }
    tables.entreprises.modifier(prospect.entrepriseId, { archivee_le: maintenant })
  } else if (prospect.opportuniteId) {
    tables.opportunites.modifier(prospect.opportuniteId, { archivee_le: maintenant })
  }
}

/* ---------- Modifier l'entreprise, les contacts, l'opportunité ---------- */

/** Champs modifiables de l'entreprise ; auto_completee = remplie depuis la base Sirene (API Recherche d'entreprises) */
export type ChampsEntreprise = Omit<Entreprise, keyof LigneBase | 'google_place_id' | 'archivee_le'>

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

export function modifierEntreprise(id: string, champs: ChampsEntreprise) {
  // Le score des cartes est recalculé par useRecalculScores
  tables.entreprises.modifier(id, champs)
}

/**
 * Ajoute un contact (id absent) avec son poste actif dans l'entreprise, ou modifie un contact et sa fonction.
 * « Contact principal » = destinataire des messages de la carte (opportunites.contact_id).
 */
export function enregistrerContact(
  /** null pour un contact sans entreprise : seules ses coordonnées sont modifiables (pas de poste) */
  entrepriseId: string | null,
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
    if (!entrepriseId) return
  } else {
    if (!entrepriseId) return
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

/** Refus noté à la suppression d'un contact : la personne ne veut plus être contactée */
export interface RefusContact {
  /** Contexte saisi (« a répondu par email… »), vide si rien n'est saisi */
  contexte: string | null
}

/**
 * Supprime un contact à sa demande (droit d'opposition RGPD) : il est pseudonymisé, pas effacé,
 * car la base garde le mini-historique (dates et types d'échanges) et la fonction.
 * Nom et coordonnées vidés, notes le concernant supprimées, résumés de ses échanges effacés.
 * Avec un refus, on note d'abord la personne dans ne_plus_contacter (prénom, nom, entreprise : relevés avant
 * l'effacement) : une nouvelle saisie au même prénom et nom déclenche alors l'alerte bloquante.
 */
export function supprimerContact(id: string, refus: RefusContact | null = null) {
  const maintenant = new Date().toISOString()
  const contact = tables.contacts.lire().find((c) => c.id === id)
  if (refus && contact) {
    const poste = tables.postes.lire().find((p) => p.contact_id === id && p.statut === 'actif')
    const entreprise = poste ? tables.entreprises.lire().find((e) => e.id === poste.entreprise_id) : undefined
    tables.nePlusContacter.ajouter({
      contact_id: id,
      prenom: contact.prenom ?? '',
      nom: contact.nom ?? '',
      entreprise_nom: entreprise?.nom ?? null,
      contexte_refus: refus.contexte,
      refuse_le: maintenant,
      debloque_le: null,
      canal_deblocage: null,
      contexte_deblocage: null,
    })
  }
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
  // Il n'est plus le destinataire des messages de ses cartes. Une carte sans entreprise (porteur de projet)
  // garde le lien, que la base exige, vers le contact désormais anonyme (même règle que la pseudonymisation
  // automatique à 3 ans, migration 20261216100000)
  for (const o of tables.opportunites.lire().filter((o) => o.contact_id === id && o.entreprise_id)) {
    tables.opportunites.modifier(o.id, { contact_id: null })
  }
}

/** Signaux de potentiel cochés sur la fiche après un échange (le score est recalculé par useRecalculScores) */
export function modifierSignaux(id: string, signaux: SignalPotentiel[]) {
  tables.opportunites.modifier(id, { signaux })
}

export function modifierOpportunite(id: string, champs: Pick<Opportunite, 'titre' | 'montant' | 'offre_id'>) {
  tables.opportunites.modifier(id, champs)
}

/**
 * Rattache une entreprise à un porteur de projet : crée l'entreprise, le poste actif du contact,
 * et relie la carte à l'entreprise (le score est recalculé par useRecalculScores). Renvoie l'identifiant de l'entreprise.
 */
export function rattacherEntreprise(contactId: string, opportuniteId: string | null, champs: ChampsEntreprise): string {
  const entreprise = tables.entreprises.ajouter({ ...champs, google_place_id: null, archivee_le: null })
  tables.postes.ajouter({
    contact_id: contactId,
    entreprise_id: entreprise.id,
    fonction: null,
    statut: 'actif',
    debut: null,
    fin: null,
  })
  if (opportuniteId) tables.opportunites.modifier(opportuniteId, { entreprise_id: entreprise.id })
  return entreprise.id
}

/** Supprime une note « À savoir » (après confirmation) */
export function supprimerNoteASavoir(id: string) {
  tables.notesASavoir.supprimer((n) => n.id !== id)
}
