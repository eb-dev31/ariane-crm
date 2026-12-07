/**
 * Nomenclature d'activités française NAF 2025 (INSEE), en vigueur au 1er janvier 2027 :
 * 22 sections (A à V) → 87 divisions (« 62 ») → groupes (« 62.1 ») → classes (« 62.10 »)
 * → 747 sous-classes (« 62.10Y »), le code d'activité d'une entreprise.
 *
 * Le fichier naf/naf-2025.json est généré depuis le fichier officiel de l'INSEE
 * (« Structure NAF 2025 Maj 2026-10 », insee.fr/fr/information/8617910). C'est la version que l'API
 * Recherche d'entreprises renvoie dans `activite_principale_naf25`.
 *
 * Choix technique : un fichier dans le code plutôt qu'une table Supabase. C'est une donnée publique,
 * identique pour tous et qui ne change qu'avec une nouvelle version de l'INSEE ; elle se lit sans
 * appel réseau, y compris pour calculer le score (≈ 27 Ko une fois compressée).
 */
import donnees from './naf/naf-2025.json'

export interface SectionNaf {
  /** Lettre de la section (« J ») */
  code: string
  libelle: string
  /** Codes des divisions de la section (« 58 », « 59 »…) */
  divisions: string[]
}

export const SECTIONS_NAF: SectionNaf[] = (donnees.sections as [string, string, string[]][]).map(
  ([code, libelle, divisions]) => ({ code, libelle, divisions }),
)

/** Libellé de tous les postes chiffrés : divisions, groupes, classes et sous-classes */
const POSTES = donnees.postes as Record<string, string>

const SECTION_DE_DIVISION = new Map(SECTIONS_NAF.flatMap((s) => s.divisions.map((d) => [d, s] as const)))

const est = {
  section: (code: string) => /^[A-Z]$/.test(code),
  division: (code: string) => /^\d\d$/.test(code),
}

/** Code tel qu'on le compare : sans espaces, en majuscules (« 62.10y » → « 62.10Y ») */
function normaliser(code: string): string {
  return code.replace(/\s/g, '').toUpperCase()
}

/** Libellé officiel d'un code, quel que soit son niveau (« J », « 62 », « 62.10Y »), ou null s'il n'existe pas */
export function libelleNaf(code: string | null | undefined): string | null {
  if (!code) return null
  const c = normaliser(code)
  if (est.section(c)) return SECTIONS_NAF.find((s) => s.code === c)?.libelle ?? null
  return POSTES[c] ?? null
}

/** Section d'un code d'activité (« 62.10Y » → section K) */
export function sectionNaf(code: string | null | undefined): SectionNaf | null {
  if (!code) return null
  return SECTION_DE_DIVISION.get(normaliser(code).slice(0, 2)) ?? null
}

/**
 * Le code d'activité d'une entreprise fait-il partie du poste choisi dans un critère ?
 * Section (« J ») : toutes ses divisions ; code chiffré (« 62 », « 62.1 », « 62.10Y ») : tous les codes qui commencent par lui.
 */
export function codeCouvert(poste: string, codeEntreprise: string): boolean {
  const p = normaliser(poste)
  const c = normaliser(codeEntreprise)
  if (est.section(p)) return sectionNaf(c)?.code === p
  return p !== '' && c.startsWith(p)
}

/** « Section K · Télécommunications, … », « Division 62 · Programmation, conseil… », « 62.10Y · Activités de… » */
export function libellePosteNaf(poste: string): string {
  const p = normaliser(poste)
  const libelle = libelleNaf(p)
  if (!libelle) return `Code NAF ${p}`
  if (est.section(p)) return `Section ${p} · ${libelle}`
  if (est.division(p)) return `Division ${p} · ${libelle}`
  return `${p} · ${libelle}`
}

/**
 * Postes proposés pour un critère de secteur (Paramètres) : à un niveau large, section ou division,
 * qui couvre tous les codes en dessous.
 */
export const POSTES_CRITERE_SECTEUR = SECTIONS_NAF.map((s) => ({
  valeur: s.code,
  libelle: libellePosteNaf(s.code),
  divisions: s.divisions.map((d) => ({ valeur: d, libelle: libellePosteNaf(d) })),
}))
