/**
 * Score par règles (pas par l'IA). La signification des valeurs de critère est dans lib/criteres.ts.
 *
 * Adéquation (automatique) : critères communs + critères de l'offre de la carte (sans offre :
 * l'offre active qui correspond le mieux).
 * - Les lignes d'un même critère (même offre, même type, ex. type_cible tpe_pme + agence)
 *   forment un seul critère à choix multiple, qui vaut son importance (1 à 3). Il est rempli si une
 *   des valeurs l'est : une valeur prioritaire (étoile) rapporte tous les points, une valeur
 *   simplement cochée la moitié (« Tarn · zone acceptée » dans la raison).
 * - Donnée manquante côté entreprise : critère ignoré (ni gagné ni perdu), signalé dans la raison.
 * - Tous les types de client cochés : critère neutre, ignoré (il ne départage plus).
 * - Adéquation = points obtenus / points possibles des critères connus, ramenée sur 100.
 * - La moitié des critères connus ou moins (hors critères neutres) : score provisoire.
 *
 * Score affiché = 0,6 × adéquation + 10 points par signal de potentiel coché (au plus 100) :
 * cocher un signal ne peut que faire monter le score.
 */
import type { Critere, Offre, SignalPotentiel, TypeCible, TypeCritere } from '@/types/database'
import { LIBELLES_TYPE_CIBLE } from '@/types/libelles'
import {
  LIBELLES_CRITERE,
  evaluerCritere,
  libelleValeur,
  trancheEffectif,
  type CaracteristiquesScore,
} from './criteres'
import { nomDepartement } from './departements'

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

/** inconnu : donnée manquante côté entreprise ; neutre : tous les types de client cochés. Les deux sont ignorés. */
export type EtatCritere = 'rempli' | 'non_rempli' | 'inconnu' | 'neutre'

export interface LigneDetailScore {
  id: string
  critere: TypeCritere
  libelle: string
  /** Valeurs attendues, lisibles (« TPE/PME, Agence ») */
  valeur: string
  /** Importance du critère (la plus haute de ses valeurs) : les points qu'il vaut */
  importance: number
  etat: EtatCritere
  /** Points obtenus : l'importance pour une valeur prioritaire remplie, la moitié pour une valeur acceptée */
  points: number
  /** Rempli par une valeur prioritaire (étoile) ? false : par une valeur seulement acceptée */
  prioritaire: boolean
}

export interface DetailScore {
  score: number
  lignes: LigneDetailScore[]
  /** Critères dont la donnée est connue (remplis ou non) */
  connus: number
  /** Critères qui départagent (tous sauf les neutres) */
  total: number
  /** La moitié des critères connus ou moins : le score est provisoire */
  provisoire: boolean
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
  // Valeur prioritaire : tous les points du critère ; valeur acceptée : la moitié
  const meilleur = Math.max(0, ...remplis.map((r) => (r.c.prioritaire ? r.c.importance : r.c.importance / 2)))
  const etat: EtatCritere = estNeutre(groupe)
    ? 'neutre'
    : resultats.every((r) => r.rempli === null)
      ? 'inconnu'
      : remplis.length
        ? 'rempli'
        : 'non_rempli'
  return {
    id: groupe[0].id,
    critere: groupe[0].critere,
    libelle: LIBELLES_CRITERE[groupe[0].critere],
    valeur: [...groupe]
      .sort((a, b) => Number(b.prioritaire) - Number(a.prioritaire))
      .map((c) => libelleValeur(c.critere, c.valeur) + (c.prioritaire ? ' ★' : ''))
      .join(', '),
    importance,
    etat,
    points: etat === 'rempli' ? meilleur : 0,
    prioritaire: etat === 'rempli' && remplis.some((r) => r.c.prioritaire),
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
  const connues = lignes.filter((l) => l.etat === 'rempli' || l.etat === 'non_rempli')
  const total = lignes.filter((l) => l.etat !== 'neutre').length
  const possibles = connues.reduce((s, l) => s + l.importance, 0)
  const obtenus = connues.reduce((s, l) => s + l.points, 0)
  return {
    score: possibles ? Math.round((obtenus / possibles) * 100) : 0,
    lignes,
    connus: connues.length,
    total,
    provisoire: total > 0 && connues.length <= total / 2,
  }
}

/** Seuils sur l'échelle du score affiché (sans signal, il plafonne à 60) : libellé de la fiche et filtre du kanban */
export const SEUIL_SCORE_HAUT = 50
export const SEUIL_SCORE_MOYEN = 30

/** Libellé qui accompagne le score (mêmes seuils que le filtre du kanban) */
export function libelleScore(score: number): string {
  if (score >= SEUIL_SCORE_HAUT) return 'Très bonne correspondance'
  if (score >= SEUIL_SCORE_MOYEN) return 'Correspondance moyenne'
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
      return e.departement ? nomDepartement(e.departement) : 'zone'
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

/** Ajouté après le mot d'un critère rempli par une valeur acceptée, non prioritaire (« Tarn · zone acceptée ») */
const MOTS_ACCEPTE: Record<TypeCritere, string> = {
  type_cible: 'type accepté',
  site: 'besoin accepté',
  zone: 'zone acceptée',
  secteur: 'secteur accepté',
  effectif: 'taille acceptée',
  etablissements: 'établissements acceptés',
  anciennete: 'ancienneté acceptée',
}

/** Mots d'un critère rempli : « Tarn », ou « Tarn · zone acceptée » si la valeur n'est pas prioritaire */
function motsRempli(ligne: LigneDetailScore, e: CaracteristiquesScore): string[] {
  if (ligne.prioritaire) return [motRempli(ligne, e)]
  // « secteur visé · secteur accepté » serait redondant
  if (ligne.critere === 'secteur') return [MOTS_ACCEPTE.secteur]
  return [motRempli(ligne, e), MOTS_ACCEPTE[ligne.critere]]
}

const AUCUN_CRITERE = 'Aucun critère rempli'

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
 * (« TPE/PME · site à refaire · Tarn · zone acceptée · effectif inconnu »).
 */
export function calculerScore(
  entreprise: CaracteristiquesScore,
  criteres: Critere[],
  aujourdhui: Date = new Date(),
): { score_adequation: number; raison_adequation: string } {
  const { score, lignes } = detailScore(entreprise, criteres, aujourdhui)
  const remplis = lignes.filter((l) => l.etat === 'rempli').flatMap((l) => motsRempli(l, entreprise))
  // Un critère neutre (tous les types cochés) n'est pas une donnée manquante : il n'apparaît pas
  const inconnus = lignes
    .filter((l) => l.etat === 'inconnu')
    .map((l) => MOTS_INCONNU[l.critere])
  const raison = [...new Set([...remplis, ...inconnus])].join(' · ') || AUCUN_CRITERE
  return { score_adequation: score, raison_adequation: raison.slice(0, 255) }
}

// ===== OFFRE, POTENTIEL ET SCORE AFFICHÉ =====

/** Part de l'adéquation dans le score affiché (une adéquation de 100 donne 60 points) */
export const PART_ADEQUATION = 0.6
/** Points ajoutés au score affiché par signal de potentiel coché (4 signaux = 40 points) */
export const POINTS_PAR_SIGNAL = 10

/** Signaux de potentiel, dans l'ordre d'affichage */
export const LIBELLES_SIGNAL: Record<SignalPotentiel, string> = {
  besoin_exprime: 'A exprimé un besoin',
  outils_bricoles: 'Gère sur papier ou Excel',
  budget_evoque: 'Budget évoqué',
  decideur_joignable: 'Décideur joignable',
}

const MOTS_SIGNAL: Record<SignalPotentiel, string> = {
  besoin_exprime: 'besoin exprimé',
  outils_bricoles: 'papier ou Excel',
  budget_evoque: 'budget évoqué',
  decideur_joignable: 'décideur joignable',
}

/** Critères qui comptent pour une offre : ceux de l'offre + ceux communs à toutes les offres */
export function criteresPourOffre(criteres: Critere[], offreId: string | null): Critere[] {
  return criteres.filter((c) => c.offre_id === null || c.offre_id === offreId)
}

export interface EvaluationOpportunite {
  /** Offre dont les critères sont utilisés (null : aucune offre, seuls les critères communs comptent) */
  offre: Offre | null
  /** true : la carte n'a pas d'offre, c'est celle qui correspond le mieux */
  offreDevinee: boolean
  adequation: DetailScore
  score_adequation: number
  /** Offre et critères remplis en quelques mots (« Sites web · TPE/PME · site à refaire ») */
  raison_adequation: string
  /** Points de potentiel : 10 par signal coché */
  potentiel: number
  /** Score affiché : 0,6 × adéquation + potentiel, au plus 100 */
  score: number
}

export function evaluerOpportunite(
  carte: { caracteristiques: CaracteristiquesScore; offreId: string | null; signaux: SignalPotentiel[] },
  criteres: Critere[],
  offres: Offre[],
  aujourdhui: Date = new Date(),
): EvaluationOpportunite {
  const adequationPour = (offre: Offre | null) =>
    calculerScore(carte.caracteristiques, criteresPourOffre(criteres, offre?.id ?? null), aujourdhui)

  // L'offre de la carte, sinon l'offre active qui correspond le mieux (à égalité : la première dans l'ordre choisi)
  let offre = carte.offreId ? (offres.find((o) => o.id === carte.offreId) ?? null) : null
  const offreDevinee = offre === null
  if (offreDevinee) {
    const actives = offres.filter((o) => !o.archivee_le).sort((a, b) => a.ordre - b.ordre)
    let meilleur = -1
    for (const candidate of actives) {
      const s = adequationPour(candidate).score_adequation
      if (s > meilleur) {
        meilleur = s
        offre = candidate
      }
    }
  }

  const { score_adequation, raison_adequation } = adequationPour(offre)
  const signaux = [...new Set(carte.signaux)]
  const potentiel = signaux.length * POINTS_PAR_SIGNAL
  return {
    offre,
    offreDevinee: offreDevinee && offre !== null,
    adequation: detailScore(carte.caracteristiques, criteresPourOffre(criteres, offre?.id ?? null), aujourdhui),
    score_adequation,
    raison_adequation: (offre
      ? `${offre.nom} · ${raison_adequation === AUCUN_CRITERE ? 'aucun critère rempli' : raison_adequation}`
      : raison_adequation
    ).slice(0, 255),
    potentiel,
    score: Math.min(100, Math.round(PART_ADEQUATION * score_adequation) + potentiel),
  }
}

/** Raison affichée avec le score : celle de l'adéquation, suivie des signaux cochés (« Sites web · TPE/PME · besoin exprimé ») */
export function raisonAffichee(raisonAdequation: string | null, signaux: SignalPotentiel[]): string | null {
  const mots = (Object.keys(LIBELLES_SIGNAL) as SignalPotentiel[]).filter((s) => signaux.includes(s)).map((s) => MOTS_SIGNAL[s])
  return [raisonAdequation, ...mots].filter(Boolean).join(' · ') || null
}

/** « Score provisoire · 1 critère connu sur 4 », ou null quand plus de la moitié des critères sont connus */
export function mentionProvisoire(detail: Pick<DetailScore, 'connus' | 'total' | 'provisoire'>): string | null {
  if (!detail.provisoire) return null
  const pluriel = detail.connus > 1 ? 's' : ''
  return `Score provisoire · ${detail.connus} critère${pluriel} connu${pluriel} sur ${detail.total}`
}
