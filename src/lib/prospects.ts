/**
 * Liste des prospects (page /prospects) : entreprises non archivées et porteurs de projet (contacts sans entreprise).
 * Lecture seule, tout est calculé depuis les tables : rien n'est stocké en double.
 */
import { nomContact } from '@/lib/format'
import { ETAPES_EN_JEU } from '@/lib/opportunites'
import type { Contact, Echange, Entreprise, Etape, Poste } from '@/types/database'
import type { OpportuniteDetaillee } from '@/types/vues'

export interface LigneProspect {
  id: string
  nom: string
  /** Raison sociale, quand elle diffère du nom affiché (comptée dans la recherche) */
  raisonSociale: string | null
  ville: string | null
  /** Prénom et nom du contact principal */
  contact: string | null
  /** Étape de la carte en cours ; null : aucune carte */
  etape: Etape | null
  score: number | null
  /** Date du dernier échange passé (horodatage) */
  dernierEchange: string | null
  lien: string
  /** Pour rattacher un nouvel échange (rendez-vous planifié) : entreprise, carte en cours, contacts possibles */
  entrepriseId: string | null
  opportuniteId: string | null
  contacts: { id: string; nom: string }[]
  /** Contact principal de la carte en cours, sinon le premier contact */
  contactParDefautId: string | null
}

export type TriProspects = 'nom' | 'score' | 'dernier_echange'

/**
 * Carte en cours d'un prospect : la plus récemment déplacée parmi les étapes en jeu (À contacter → Proposition envoyée),
 * sinon la plus récente de toutes (Signé, Pas pour cette fois).
 */
function carteEnCours(cartes: OpportuniteDetaillee[]): OpportuniteDetaillee | null {
  const recentes = [...cartes].sort((a, b) => b.date_changement_etape.localeCompare(a.date_changement_etape))
  return recentes.find((c) => ETAPES_EN_JEU.includes(c.etape)) ?? recentes[0] ?? null
}

function dernierEchange(echanges: Echange[], maintenant: number): string | null {
  return (
    echanges
      .filter((e) => new Date(e.date).getTime() <= maintenant)
      .map((e) => e.date)
      .sort()
      .at(-1) ?? null
  )
}

export function lignesProspects(
  entreprises: Entreprise[],
  contacts: Contact[],
  postes: Poste[],
  opportunites: OpportuniteDetaillee[],
  echanges: Echange[],
  maintenant: Date = new Date(),
): LigneProspect[] {
  const t = maintenant.getTime()
  const actifs = new Map(contacts.filter((c) => !c.pseudonymise_le).map((c) => [c.id, c]))
  const lignes: LigneProspect[] = []

  for (const e of entreprises) {
    if (e.archivee_le) continue
    const cartes = opportunites.filter((o) => o.entreprise_id === e.id)
    const carte = carteEnCours(cartes)
    const idsContacts = new Set(postes.filter((p) => p.entreprise_id === e.id).map((p) => p.contact_id))
    const idsCartes = new Set(cartes.map((c) => c.id))
    const posteActif = postes.find((p) => p.entreprise_id === e.id && p.statut === 'actif' && actifs.has(p.contact_id))
    const contact = carte?.contactPrincipal ?? (posteActif ? actifs.get(posteActif.contact_id) : undefined)
    const sesContacts = postes
      .filter((p) => p.entreprise_id === e.id && p.statut === 'actif' && actifs.has(p.contact_id))
      .map((p) => actifs.get(p.contact_id)!)
      .map((c) => ({ id: c.id, nom: nomContact(c) }))
    lignes.push({
      id: e.id,
      nom: e.nom,
      raisonSociale: e.raison_sociale && e.raison_sociale !== e.nom ? e.raison_sociale : null,
      ville: e.ville,
      contact: contact ? nomContact(contact) : null,
      etape: carte?.etape ?? null,
      score: carte?.score ?? null,
      dernierEchange: dernierEchange(
        echanges.filter(
          (x) =>
            x.entreprise_id === e.id ||
            (x.contact_id !== null && idsContacts.has(x.contact_id)) ||
            (x.opportunite_id !== null && idsCartes.has(x.opportunite_id)),
        ),
        t,
      ),
      lien: `/prospects/${e.id}`,
      entrepriseId: e.id,
      opportuniteId: carte?.id ?? null,
      contacts: sesContacts,
      contactParDefautId: contact?.id ?? sesContacts[0]?.id ?? null,
    })
  }

  // Porteurs de projet : contacts sans aucun poste et sans carte rattachée à une entreprise
  const avecPoste = new Set(postes.map((p) => p.contact_id))
  const avecCarteEntreprise = new Set(opportunites.filter((o) => o.entreprise_id).map((o) => o.contact_id))
  for (const c of actifs.values()) {
    if (avecPoste.has(c.id) || avecCarteEntreprise.has(c.id)) continue
    const cartes = opportunites.filter((o) => o.contact_id === c.id && !o.entreprise_id)
    const carte = carteEnCours(cartes)
    const idsCartes = new Set(cartes.map((o) => o.id))
    lignes.push({
      id: c.id,
      nom: nomContact(c),
      raisonSociale: null,
      ville: null,
      contact: nomContact(c),
      etape: carte?.etape ?? null,
      score: carte?.score ?? null,
      dernierEchange: dernierEchange(
        echanges.filter((x) => x.contact_id === c.id || (x.opportunite_id !== null && idsCartes.has(x.opportunite_id))),
        t,
      ),
      lien: `/prospects/contact/${c.id}`,
      entrepriseId: null,
      opportuniteId: carte?.id ?? null,
      contacts: [{ id: c.id, nom: nomContact(c) }],
      contactParDefautId: c.id,
    })
  }
  return lignes
}

/** Minuscules sans accents, pour une recherche tolérante (« lea » trouve « Léa ») */
const simplifier = (texte: string) =>
  texte
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()

export function filtrerEtTrier(lignes: LigneProspect[], recherche: string, tri: TriProspects): LigneProspect[] {
  const cherche = simplifier(recherche.trim())
  const filtrees = cherche
    ? lignes.filter((l) => [l.nom, l.raisonSociale, l.contact].some((v) => v && simplifier(v).includes(cherche)))
    : lignes
  const parNom = (a: LigneProspect, b: LigneProspect) => a.nom.localeCompare(b.nom, 'fr', { sensitivity: 'base' })
  return [...filtrees].sort((a, b) => {
    if (tri === 'score') return (b.score ?? -1) - (a.score ?? -1) || parNom(a, b)
    if (tri === 'dernier_echange') return (b.dernierEchange ?? '').localeCompare(a.dernierEchange ?? '') || parNom(a, b)
    return parNom(a, b)
  })
}
