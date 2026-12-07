/**
 * Convention des valeurs de la table criteres (colonne `valeur`), commune au score,
 * au parcours de démarrage et aux Paramètres : c'est ici, et seulement ici, qu'on
 * décide ce qu'une valeur veut dire et comment la comparer à une entreprise.
 *
 * | critere        | valeur                                   | comparée à                              |
 * | -------------- | ---------------------------------------- | --------------------------------------- |
 * | type_cible     | tpe_pme, porteur_projet, agence, esn     | entreprises.type_cible                  |
 * | site           | pas_de_site, a_refaire, renseigne, a_verifier | entreprises.site_statut            |
 * | zone           | code du département (« 31 »)             | entreprises.departement                 |
 * | secteur        | poste NAF 2025 : section (« J »), division (« 62 ») ou code plus fin (« 62.10Y ») | entreprises.secteur_code (tous les codes sous ce poste) |
 * | effectif       | seul, 1-9, 10-49, 50+                    | tranche calculée depuis le code INSEE   |
 * | etablissements | 2+                                       | entreprises.nb_etablissements >= 2      |
 * | anciennete     | moins_3_ans                              | entreprises.date_creation < 3 ans       |
 *
 * Donnée manquante côté entreprise = critère inconnu (ignoré par le score, signalé dans la raison).
 * Secteur : nomenclature NAF 2025 de l'INSEE (voir ./naf.ts) ; les Paramètres proposent sections et divisions.
 */
import type { Entreprise, SiteStatut, TypeCible, TypeCritere } from '@/types/database'
import { LIBELLES_SITE_STATUT, LIBELLES_TYPE_CIBLE } from '@/types/libelles'
import { DEPARTEMENTS, libelleDepartement } from './departements'
import { POSTES_CRITERE_SECTEUR, codeCouvert, libellePosteNaf } from './naf'

/** Ce que les critères regardent chez une entreprise (ou un porteur de projet sans entreprise) */
export type CaracteristiquesScore = Pick<
  Entreprise,
  'type_cible' | 'site_statut' | 'secteur_code' | 'departement' | 'effectif' | 'nb_etablissements' | 'date_creation'
>

export const LIBELLES_CRITERE: Record<TypeCritere, string> = {
  type_cible: 'Type de client',
  secteur: 'Secteur',
  zone: 'Zone',
  effectif: 'Effectif',
  site: 'Site web',
  etablissements: 'Établissements',
  anciennete: 'Ancienneté',
}

/** Critères propres à chaque offre, dans l'ordre d'affichage (parcours : les 2 premiers ; Paramètres : tous) */
export const CRITERES_PAR_OFFRE: TypeCritere[] = ['type_cible', 'site', 'secteur', 'effectif', 'etablissements', 'anciennete']
/** Critères communs à toutes les offres (criteres.offre_id vide) */
export const CRITERES_COMMUNS: TypeCritere[] = ['zone']
/** Critères d'affinage : seulement dans les Paramètres, pas dans le parcours de démarrage */
export const CRITERES_AFFINAGE: TypeCritere[] = ['secteur', 'effectif', 'etablissements', 'anciennete']

export type Importance = 1 | 2 | 3

/** Importance d'un critère (criteres.importance) : les points qu'il rapporte au score d'adéquation */
export const LIBELLES_IMPORTANCE: Record<Importance, string> = {
  1: 'Un plus',
  2: 'Important',
  3: 'Très important',
}

// ===== EFFECTIF =====

export type TrancheEffectif = 'seul' | '1-9' | '10-49' | '50+'

export const LIBELLES_TRANCHE_EFFECTIF: Record<TrancheEffectif, string> = {
  seul: 'Seul·e (sans salarié)',
  '1-9': '1 à 9 salariés',
  '10-49': '10 à 49 salariés',
  '50+': '50 salariés et plus',
}

/**
 * Tranche Ariane d'après le code de tranche d'effectif salarié INSEE (Sirene), tel que renvoyé
 * par l'API Recherche d'entreprises (`tranche_effectif_salarie`) :
 * - NN : unité non employeuse (aucun salarié dans l'année) et 00 : 0 salarié au 31/12 → seul·e ;
 * - 01 (1-2), 02 (3-5), 03 (6-9) → 1-9 ;
 * - 11 (10-19), 12 (20-49) → 10-49 ;
 * - 21 (50-99) à 53 (10 000 et plus) → 50+.
 * Code absent (null) ou inconnu → null : l'effectif n'est pas connu.
 */
export function trancheEffectif(codeInsee: string | null): TrancheEffectif | null {
  switch (codeInsee) {
    case 'NN':
    case '00':
      return 'seul'
    case '01':
    case '02':
    case '03':
      return '1-9'
    case '11':
    case '12':
      return '10-49'
    case '21':
    case '22':
    case '31':
    case '32':
    case '41':
    case '42':
    case '51':
    case '52':
    case '53':
      return '50+'
    default:
      return null
  }
}

// ===== VALEURS PROPOSÉES (parcours et Paramètres) =====

export interface OptionCritere {
  valeur: string
  libelle: string
}

/**
 * Valeurs à choisir pour chaque critère (parcours et Paramètres). Zone : les départements.
 * Secteur : sections puis divisions NAF 2025 (regroupées par section dans POSTES_CRITERE_SECTEUR).
 */
export const OPTIONS_CRITERE: Partial<Record<TypeCritere, OptionCritere[]>> = {
  type_cible: (Object.keys(LIBELLES_TYPE_CIBLE) as TypeCible[]).map((v) => ({ valeur: v, libelle: LIBELLES_TYPE_CIBLE[v] })),
  // Besoin repéré : « à vérifier » n'en est pas un (c'est l'absence d'information)
  site: (['pas_de_site', 'a_refaire', 'renseigne'] as SiteStatut[]).map((v) => ({
    valeur: v,
    libelle: LIBELLES_SITE_STATUT[v],
  })),
  effectif: (Object.keys(LIBELLES_TRANCHE_EFFECTIF) as TrancheEffectif[]).map((v) => ({
    valeur: v,
    libelle: LIBELLES_TRANCHE_EFFECTIF[v],
  })),
  etablissements: [{ valeur: '2+', libelle: 'Plusieurs établissements' }],
  anciennete: [{ valeur: 'moins_3_ans', libelle: 'Créée il y a moins de 3 ans' }],
  secteur: POSTES_CRITERE_SECTEUR.flatMap((s) => [{ valeur: s.valeur, libelle: s.libelle }, ...s.divisions]),
  zone: DEPARTEMENTS.map(([code]) => ({ valeur: code, libelle: libelleDepartement(code) })),
}

/** Valeur d'un critère, lisible par un humain (« TPE/PME », « Site à refaire », « Département 31 »…) */
export function libelleValeur(critere: TypeCritere, valeur: string): string {
  if (critere === 'zone') return libelleDepartement(valeur)
  if (critere === 'site') return LIBELLES_SITE_STATUT[valeur as SiteStatut] ?? valeur
  if (critere === 'secteur') return libellePosteNaf(valeur)
  return OPTIONS_CRITERE[critere]?.find((o) => o.valeur === valeur)?.libelle ?? valeur
}

// ===== COMPARAISON =====

/** Il y a `annees` ans, au format AAAA-MM-JJ */
function ilYA(annees: number, aujourdhui: Date): string {
  const d = new Date(aujourdhui.getFullYear() - annees, aujourdhui.getMonth(), aujourdhui.getDate())
  const deux = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}`
}

/**
 * La valeur de critère est-elle remplie par cette entreprise ?
 * true / false, ou null quand la donnée de l'entreprise manque (critère inconnu, à ignorer).
 */
export function evaluerCritere(
  critere: TypeCritere,
  valeur: string,
  e: CaracteristiquesScore,
  aujourdhui: Date = new Date(),
): boolean | null {
  switch (critere) {
    case 'type_cible':
      return e.type_cible === null ? null : e.type_cible === valeur
    case 'site':
      // « À vérifier » = on ne sait pas encore (l'outil ne devine pas le site)
      if (valeur === 'a_verifier') return e.site_statut === 'a_verifier'
      return e.site_statut === 'a_verifier' ? null : e.site_statut === valeur
    case 'zone':
      return e.departement === null ? null : e.departement === valeur.trim()
    case 'secteur':
      return e.secteur_code === null ? null : codeCouvert(valeur, e.secteur_code)
    case 'effectif': {
      const tranche = trancheEffectif(e.effectif)
      return tranche === null ? null : tranche === valeur
    }
    case 'etablissements': {
      const minimum = /^(\d+)\+$/.exec(valeur)
      if (!minimum || e.nb_etablissements === null) return null
      return e.nb_etablissements >= Number(minimum[1])
    }
    case 'anciennete': {
      const maximum = /^moins_(\d+)_ans$/.exec(valeur)
      if (!maximum || e.date_creation === null) return null
      return e.date_creation > ilYA(Number(maximum[1]), aujourdhui)
    }
  }
}
