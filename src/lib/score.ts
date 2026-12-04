/**
 * Score par règles (pas par l'IA) : chaque critère du client idéal rempli rapporte
 * des points égaux à son importance (1 à 3), et le total est ramené sur 100.
 */
import type { Critere, Entreprise, TypeCritere } from '@/types/database'
import { LIBELLES_TYPE_CIBLE } from '@/types/libelles'

/** Ce que le score regarde : les caractéristiques d'une entreprise (ou d'un porteur de projet sans entreprise) */
export type CaracteristiquesScore = Pick<Entreprise, 'type_cible' | 'site_statut' | 'secteur_code' | 'departement' | 'effectif'>

/** Porteur de projet sans entreprise : seul le type de cible est connu, le site est à vérifier */
export const CARACTERISTIQUES_PORTEUR: CaracteristiquesScore = {
  type_cible: 'porteur_projet',
  site_statut: 'a_verifier',
  secteur_code: null,
  departement: null,
  effectif: null,
}

export const LIBELLES_CRITERE: Record<TypeCritere, string> = {
  type_cible: 'Type de client',
  secteur: 'Secteur',
  zone: 'Zone',
  effectif: 'Effectif',
  site: 'Site web',
  etablissements: 'Établissements',
  anciennete: 'Ancienneté',
}

const LIBELLES_VALEUR_SITE: Record<string, string> = {
  pas_de_site: 'Pas de site',
  a_verifier: 'Site à vérifier',
  renseigne: 'Site existant',
}

/*
 * Secteur — PROVISOIRE (à revoir avec le parcours de démarrage et l'étape 6) :
 * correspondance entre un secteur choisi et les débuts de code NAF.
 * Zone : une région = la liste de ses départements (colonne entreprises.departement).
 */
const CODES_NAF_PAR_SECTEUR: Record<string, string[]> = {
  'Artisanat et commerce de proximité': ['10', '16', '43', '47', '81', '95', '96'],
}
const DEPARTEMENTS_PAR_ZONE: Record<string, string[]> = {
  Occitanie: ['09', '11', '12', '30', '31', '32', '34', '46', '48', '65', '66', '81', '82'],
}

/** Le critère est-il rempli par cette entreprise ? */
function estRempli(critere: Critere, entreprise: CaracteristiquesScore): boolean {
  switch (critere.critere) {
    case 'type_cible':
      return entreprise.type_cible === critere.valeur
    case 'site':
      return entreprise.site_statut === critere.valeur
    case 'secteur': {
      const codes = CODES_NAF_PAR_SECTEUR[critere.valeur] ?? []
      return !!entreprise.secteur_code && codes.some((code) => entreprise.secteur_code!.startsWith(code))
    }
    case 'zone':
      // La zone peut être une région (liste de départements) ou un département (« 31 »)
      return (
        !!entreprise.departement &&
        (entreprise.departement === critere.valeur ||
          (DEPARTEMENTS_PAR_ZONE[critere.valeur] ?? []).includes(entreprise.departement))
      )
    case 'effectif':
      return !!entreprise.effectif && entreprise.effectif === critere.valeur
    default:
      // Établissements et ancienneté : comparés à l'étape du score (étape 2)
      return false
  }
}

/** Valeur du critère, lisible par un humain (« TPE/PME », « Pas de site »…) */
function valeurLisible(critere: Critere): string {
  if (critere.critere === 'type_cible') return LIBELLES_TYPE_CIBLE[critere.valeur as keyof typeof LIBELLES_TYPE_CIBLE] ?? critere.valeur
  if (critere.critere === 'site') return LIBELLES_VALEUR_SITE[critere.valeur] ?? critere.valeur
  return critere.valeur
}

export interface LigneDetailScore {
  id: string
  libelle: string
  valeur: string
  importance: number
  rempli: boolean
  points: number
}

export interface DetailScore {
  score: number
  lignes: LigneDetailScore[]
}

/** Détail du score critère par critère (plus important en premier) */
export function detailScore(entreprise: CaracteristiquesScore, criteres: Critere[]): DetailScore {
  const lignes = [...criteres]
    .sort((a, b) => b.importance - a.importance)
    .map((c) => {
      const rempli = estRempli(c, entreprise)
      return {
        id: c.id,
        libelle: LIBELLES_CRITERE[c.critere],
        valeur: valeurLisible(c),
        importance: c.importance,
        rempli,
        points: rempli ? c.importance : 0,
      }
    })
  const total = lignes.reduce((s, l) => s + l.importance, 0)
  const obtenus = lignes.reduce((s, l) => s + l.points, 0)
  return { score: total ? Math.round((obtenus / total) * 100) : 0, lignes }
}

/** Libellé qui accompagne le score (mêmes seuils que le filtre du kanban) */
export function libelleScore(score: number): string {
  if (score >= 70) return 'Très bonne correspondance'
  if (score >= 40) return 'Correspondance moyenne'
  return 'Faible correspondance'
}

/** Mots courts pour la raison du score, par critère rempli */
function motCourt(critere: Critere): string {
  switch (critere.critere) {
    case 'type_cible':
      return { tpe_pme: 'TPE', porteur_projet: 'porteur de projet', agence: 'agence' }[critere.valeur] ?? critere.valeur
    case 'secteur':
      return 'secteur visé'
    case 'site':
      return { pas_de_site: 'site absent', a_verifier: 'site à vérifier', renseigne: 'site existant' }[critere.valeur] ?? 'site'
    default:
      return critere.valeur
  }
}

/** Score et raison en quelques mots (« TPE · secteur visé · Occitanie · site absent »), dans l'ordre des critères */
export function calculerScore(entreprise: CaracteristiquesScore, criteres: Critere[]): { score_adequation: number; raison_adequation: string } {
  const remplis = criteres.filter((c) => estRempli(c, entreprise))
  return {
    score_adequation: detailScore(entreprise, criteres).score,
    raison_adequation: remplis.map(motCourt).join(' · ') || 'Aucun critère rempli',
  }
}
