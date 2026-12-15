import { tables } from '@/data/memoire'
import { CARACTERISTIQUES_PORTEUR, evaluerOpportunite } from '@/lib/score'
import type { Etape, SignalPotentiel, SiteStatut, TypeAction, TypeEchange } from '@/types/database'
import type { ChampsEntreprise } from './useFicheProspect'

/** Fiche vérifiée par l'utilisateur dans la fenêtre « Ajouter en une phrase », prête à enregistrer */
export interface FicheValidee {
  /** La phrase d'origine, gardée dans l'échange */
  phrase: string
  /** Entreprise déjà enregistrée (« Ajouter à cette fiche »), nouvelle entreprise, ou aucune (porteur de projet) */
  entreprise:
    | {
        genre: 'existante'
        id: string
        /** Statut du site appris dans la phrase, à enregistrer sur l'entreprise (null = rien de nouveau) */
        site: { site_statut: SiteStatut; site_web: string | null } | null
      }
    | { genre: 'nouvelle'; champs: ChampsEntreprise } | { genre: 'aucune' }
  /** Contact déjà enregistré dans l'entreprise, nouveau contact, ou null (aucun champ rempli, personne en particulier) */
  contact:
    | { genre: 'existant'; id: string }
    | {
        genre: 'nouveau'
        champs: {
          prenom: string | null
          nom: string | null
          fonction: string | null
          email: string | null
          telephone: string | null
        }
      }
    | null
  carte: {
    titre: string
    offre_id: string | null
    montant: number | null
    etape: Etape
  }
  echange: { type: TypeEchange; date: string; resume: string } | null
  /** Signaux de potentiel cochés par l'utilisateur après l'échange (jamais par l'IA) */
  signaux: SignalPotentiel[]
  action: { type: TypeAction; date: string; contexte: string | null }
  notes: { texte: string; privee: boolean }[]
}

/** Carte encore ouverte d'une entreprise (ni archivée, ni signée, ni « pas pour cette fois ») : on y ajoute plutôt que d'en créer une */
function carteOuverte(entrepriseId: string) {
  return tables.opportunites
    .lire()
    .filter(
      (o) =>
        o.entreprise_id === entrepriseId && !o.archivee_le && o.etape !== 'signe' && o.etape !== 'pas_pour_cette_fois',
    )
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))[0]
}

/** Un jour « AAAA-MM-JJ » en date-heure : maintenant si c'est aujourd'hui, sinon midi ce jour-là */
function horodatage(jour: string): string {
  const maintenant = new Date()
  const [a, m, j] = jour.split('-').map(Number)
  const date = new Date(a, m - 1, j, 12)
  if (date.toDateString() === maintenant.toDateString()) return maintenant.toISOString()
  return date.toISOString()
}

/**
 * Enregistre en une fois ce que l'utilisateur a validé : entreprise, contact et son poste, carte (avec son score),
 * échange, prochaine action et notes « À savoir ». Renvoie l'adresse de la fiche.
 */
export function enregistrerFiche(fiche: FicheValidee): string {
  // Entreprise
  let entrepriseId: string | null = null
  if (fiche.entreprise.genre === 'existante') {
    entrepriseId = fiche.entreprise.id
    // Statut du site appris dans la phrase (le score suit : useRecalculScores)
    if (fiche.entreprise.site) tables.entreprises.modifier(entrepriseId, fiche.entreprise.site)
  } else if (fiche.entreprise.genre === 'nouvelle')
    entrepriseId = tables.entreprises.ajouter({
      ...fiche.entreprise.champs,
      google_place_id: null,
      archivee_le: null,
    }).id

  // Contact : on réutilise la personne déjà enregistrée dans cette entreprise sous le même prénom et nom
  let contactId: string | null = null
  if (fiche.contact?.genre === 'existant') contactId = fiche.contact.id
  else if (fiche.contact) {
    const { fonction, ...coordonnees } = fiche.contact.champs
    const meme = (a: string | null, b: string | null) =>
      (a ?? '').trim().toLowerCase() === (b ?? '').trim().toLowerCase()
    const postes = entrepriseId
      ? tables.postes.lire().filter((p) => p.entreprise_id === entrepriseId && p.statut === 'actif')
      : []
    const existant = tables.contacts
      .lire()
      .find(
        (c) =>
          !c.pseudonymise_le &&
          postes.some((p) => p.contact_id === c.id) &&
          meme(c.prenom, coordonnees.prenom) &&
          (!coordonnees.nom || meme(c.nom, coordonnees.nom)),
      )
    if (existant) {
      contactId = existant.id
      // On complète seulement ce qui manquait
      const complements = Object.fromEntries(
        Object.entries(coordonnees).filter(([cle, valeur]) => valeur && !existant[cle as keyof typeof coordonnees]),
      )
      if (Object.keys(complements).length > 0) tables.contacts.modifier(existant.id, complements)
    } else {
      contactId = tables.contacts.ajouter({
        ...coordonnees,
        linkedin: null,
        pseudonymise_le: null,
      }).id
      if (entrepriseId) {
        tables.postes.ajouter({
          contact_id: contactId,
          entreprise_id: entrepriseId,
          fonction,
          statut: 'actif',
          debut: null,
          fin: null,
        })
      }
    }
  }

  // Carte : celle déjà ouverte pour cette entreprise, sinon une nouvelle, avec son score
  let carte = fiche.entreprise.genre === 'existante' ? carteOuverte(fiche.entreprise.id) : undefined
  if (carte) {
    // Signaux ajoutés à ceux déjà cochés (un signal ne se décoche pas ici) ; le score suit (useRecalculScores)
    const signaux = [...new Set([...carte.signaux, ...fiche.signaux])]
    const changements = {
      ...(!carte.contact_id && contactId ? { contact_id: contactId } : {}),
      ...(signaux.length > carte.signaux.length ? { signaux } : {}),
      // Montant chiffré dans la phrase (et vérifié dans la fenêtre) : il remplace l'estimation de la carte
      ...(fiche.carte.montant != null ? { montant: fiche.carte.montant } : {}),
    }
    if (Object.keys(changements).length > 0) tables.opportunites.modifier(carte.id, changements)
  } else {
    const entreprise = entrepriseId ? tables.entreprises.lire().find((e) => e.id === entrepriseId) : null
    const evaluation = evaluerOpportunite(
      {
        caracteristiques: entreprise ?? CARACTERISTIQUES_PORTEUR,
        offreId: fiche.carte.offre_id,
        signaux: fiche.signaux,
      },
      tables.criteres.lire(),
      tables.offres.lire(),
    )
    carte = tables.opportunites.ajouter({
      entreprise_id: entrepriseId,
      contact_id: contactId,
      titre: fiche.carte.titre,
      offre_id: fiche.carte.offre_id,
      montant: fiche.carte.montant,
      etape: fiche.carte.etape,
      signaux: fiche.signaux,
      score: evaluation.score,
      score_adequation: evaluation.score_adequation,
      raison_adequation: evaluation.raison_adequation,
      date_changement_etape: new Date().toISOString(),
      date_signature: null,
      motif_perte: null,
      relance_refus: null,
      date_recontact: null,
      celebree: false,
      archivee_le: null,
    })
  }

  // Échange (la rencontre, l'appel…), avec la phrase d'origine
  if (fiche.echange) {
    tables.echanges.ajouter({
      entreprise_id: entrepriseId,
      contact_id: contactId,
      opportunite_id: carte.id,
      type: fiche.echange.type,
      sens: fiche.echange.type === 'email' ? 'envoye' : null,
      lien_email: null,
      date: horodatage(fiche.echange.date),
      duree_min: null,
      resume: fiche.echange.resume || null,
      texte_origine: fiche.phrase,
    })
  }

  // Prochaine action
  tables.actions.ajouter({
    opportunite_id: carte.id,
    contact_id: contactId,
    type: fiche.action.type,
    date_prevue: fiche.action.date,
    heure: null,
    statut: 'a_faire',
    origine: 'manuelle',
    contexte: fiche.action.contexte,
    faite_le: null,
    annulee_le: null,
    motif_annulation: null,
  })

  // Notes « À savoir » : une information privée va sur la personne, le reste sur l'entreprise
  for (const note of fiche.notes) {
    const surContact = !entrepriseId || (note.privee && contactId)
    tables.notesASavoir.ajouter({
      entreprise_id: surContact ? null : entrepriseId,
      contact_id: surContact ? contactId : null,
      texte: note.texte,
      privee: note.privee,
    })
  }

  return entrepriseId ? `/prospects/${entrepriseId}` : `/prospects/contact/${contactId}`
}
