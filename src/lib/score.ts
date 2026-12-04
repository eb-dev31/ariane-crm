/**
 * Score d'adéquation par règles (pas par l'IA). La signification des valeurs de critère
 * est dans lib/criteres.ts.
 *
 * - Les lignes d'un même critère (même offre, même type, ex. type_cible tpe_pme + agence)
 *   forment un seul critère à choix multiple : il est rempli si une des valeurs l'est, et
 *   rapporte l'importance de la meilleure valeur remplie, sur l'importance la plus haute du groupe.
 * - Donnée manquante côté entreprise : critère ignoré (ni gagné ni perdu), signalé dans la raison.
 * - Tous les types de client cochés : critère neutre, ignoré (il ne départage plus).
 * - Score = points obtenus / points possibles des critères connus, ramené sur 100.
 */
import type { Critere, TypeCible, TypeCritere } from '@/types/database'
import { LIBELLES_TYPE_CIBLE } from '@/types/libelles'
import {
  LIBELLES_CRITERE,
  evaluerCritere,
  libelleValeur,
  trancheEffectif,
  type CaracteristiquesScore,
} from './criteres'

export { LIBELLES_CRITERE, type CaracteristiquesScore }

/** Porteur de projet sans entreprise : seul le type de cible est connu */
export const CARACTERISTIQUES_PORTEUR: CaracteristiquesScore = {
  type_cible: 'porteur_projet',
  site_statut: 'a_verifier',
  secteur_code: null,
  departement: null,
  effectif: null,
  nb_etablissements: null,
  date_creation: null,
}

export type EtatCritere = 'rempli' | 'non_rempli' | 'inconnu'

export interface LigneDetailScore {
  id: string
  critere: TypeCritere
  libelle: string
  /** Valeurs attendues, lisibles (« TPE/PME, Agence ») */
  valeur: string
  /** Importance du critère (la plus haute de ses valeurs) */
  importance: number
  etat: EtatCritere
  points: number
}

export interface DetailScore {
  score: number
  lignes: LigneDetailScore[]
}

const NB_TYPES_CIBLE = Object.keys(LIBELLES_TYPE_CIBLE).length

/** Regroupe les lignes d'un même critère (même offre ou commun, même type), dans l'ordre d'arrivée */
function grouper(criteres: Critere[]): Critere[][] {
  const groupes = new Map<string, Critere[]>()
  for (const c of criteres) {
    const cle = `${c.offre_id ?? 'commun'}:${c.critere}`
    groupes.set(cle, [...(groupes.get(cle) ?? []), c])
  }
  return [...groupes.values()]
}

/** Tous les types de client cochés : le critère ne départage plus personne */
function estNeutre(groupe: Critere[]): boolean {
  return groupe[0].critere === 'type_cible' && new Set(groupe.map((c) => c.valeur as TypeCible)).size >= NB_TYPES_CIBLE
}

function evaluerGroupe(groupe: Critere[], entreprise: CaracteristiquesScore, aujourdhui: Date): LigneDetailScore {
  const importance = Math.max(...groupe.map((c) => c.importance))
  const resultats = groupe.map((c) => ({ c, rempli: evaluerCritere(c.critere, c.valeur, entreprise, aujourdhui) }))
  const remplis = resultats.filter((r) => r.rempli === true)
  const etat: EtatCritere =
    estNeutre(groupe) || resultats.every((r) => r.rempli === null) ? 'inconnu' : remplis.length ? 'rempli' : 'non_rempli'
  return {
    id: groupe[0].id,
    critere: groupe[0].critere,
    libelle: LIBELLES_CRITERE[groupe[0].critere],
    valeur: [...groupe]
      .sort((a, b) => b.importance - a.importance)
      .map((c) => libelleValeur(c.critere, c.valeur))
      .join(', '),
    importance,
    etat,
    points: etat === 'rempli' ? Math.max(...remplis.map((r) => r.c.importance)) : 0,
  }
}

/** Détail du score critère par critère (plus important en premier) */
export function detailScore(
  entreprise: CaracteristiquesScore,
  criteres: Critere[],
  aujourdhui: Date = new Date(),
): DetailScore {
  const lignes = grouper(criteres)
    .map((g) => evaluerGroupe(g, entreprise, aujourdhui))
    .sort((a, b) => b.importance - a.importance)
  const connues = lignes.filter((l) => l.etat !== 'inconnu')
  const possibles = connues.reduce((s, l) => s + l.importance, 0)
  const obtenus = connues.reduce((s, l) => s + l.points, 0)
  return { score: possibles ? Math.round((obtenus / possibles) * 100) : 0, lignes }
}

/** Libellé qui accompagne le score (mêmes seuils que le filtre du kanban) */
export function libelleScore(score: number): string {
  if (score >= 70) return 'Très bonne correspondance'
  if (score >= 40) return 'Correspondance moyenne'
  return 'Faible correspondance'
}

const MOTS_TYPE_CIBLE: Record<TypeCible, string> = {
  tpe_pme: 'TPE/PME',
  porteur_projet: 'porteur de projet',
  agence: 'agence',
  esn: 'ESN',
}

const MOTS_SITE: Record<string, string> = {
  pas_de_site: 'sans site',
  a_refaire: 'site à refaire',
  renseigne: 'site existant',
  a_verifier: 'site à vérifier',
}

/** Ce qui est rempli, en quelques mots, d'après l'entreprise (« TPE/PME », « site à refaire », « 10 à 49 salariés ») */
function motRempli(ligne: LigneDetailScore, e: CaracteristiquesScore): string {
  switch (ligne.critere) {
    case 'type_cible':
      return e.type_cible ? MOTS_TYPE_CIBLE[e.type_cible] : 'type visé'
    case 'site':
      return MOTS_SITE[e.site_statut] ?? 'site'
    case 'zone':
      return `dép. ${e.departement}`
    case 'secteur':
      return 'secteur visé'
    case 'effectif': {
      const tranche = trancheEffectif(e.effectif)
      return tranche === 'seul' ? 'sans salarié' : tranche === '50+' ? '50 salariés et +' : `${tranche?.replace('-', ' à ')} salariés`
    }
    case 'etablissements':
      return `${e.nb_etablissements} établissements`
    case 'anciennete':
      return 'entreprise récente'
  }
}

const MOTS_INCONNU: Record<TypeCritere, string> = {
  type_cible: 'type inconnu',
  site: 'site à vérifier',
  zone: 'département inconnu',
  secteur: 'secteur inconnu',
  effectif: 'effectif inconnu',
  etablissements: 'établissements inconnus',
  anciennete: 'ancienneté inconnue',
}

/**
 * Score d'adéquation et sa raison en quelques mots, critères remplis d'abord puis données manquantes
 * (« TPE/PME · site à refaire · dép. 31 · effectif inconnu »).
 */
export function calculerScore(
  entreprise: CaracteristiquesScore,
  criteres: Critere[],
  aujourdhui: Date = new Date(),
): { score_adequation: number; raison_adequation: string } {
  const { score, lignes } = detailScore(entreprise, criteres, aujourdhui)
  const remplis = lignes.filter((l) => l.etat === 'rempli').map((l) => motRempli(l, entreprise))
  // Un critère neutre (tous les types cochés) n'est pas une donnée manquante
  const inconnus = lignes
    .filter((l) => l.etat === 'inconnu' && !(l.critere === 'type_cible' && entreprise.type_cible))
    .map((l) => MOTS_INCONNU[l.critere])
  const raison = [...new Set([...remplis, ...inconnus])].join(' · ') || 'Aucun critère rempli'
  return { score_adequation: score, raison_adequation: raison.slice(0, 255) }
}
