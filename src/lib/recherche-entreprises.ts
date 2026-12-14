/**
 * Auto-complétion d'une entreprise avec l'API Recherche d'entreprises de l'État
 * (recherche-entreprises.api.gouv.fr, données INSEE / base Sirene), et l'API Découpage administratif
 * (geo.api.gouv.fr) pour retrouver le code d'une commune à partir de son nom.
 *
 * Choix technique : appels directs depuis le navigateur. Ces API sont publiques, sans clé, et autorisent
 * les appels d'autres sites (CORS ouvert) : pas besoin d'Edge Function, réservées aux API à clé secrète.
 * Limite de l'API Recherche d'entreprises : 7 requêtes par seconde, d'où une recherche au clic et non à chaque frappe.
 */
import { libelleNaf } from './naf'

const URL_API = 'https://recherche-entreprises.api.gouv.fr/search'
const URL_COMMUNES = 'https://geo.api.gouv.fr/communes'
/** Résultats demandés : 3 affichés d'abord, « Voir plus » jusqu'à 10 */
export const NB_RESULTATS_MAX = 10

/** Champs de l'entreprise remplis à partir des données publiques */
export interface DonneesOfficielles {
  /** Raison sociale officielle, enregistrée à part du nom affiché */
  raison_sociale: string
  siret: string | null
  adresse: string | null
  code_postal: string | null
  ville: string | null
  departement: string | null
  /** Code d'activité NAF 2025 (sous-classe, « 10.71H ») */
  secteur_code: string | null
  /** Libellé officiel du code NAF 2025 (nomenclature de l'INSEE) */
  secteur_libelle: string | null
  /** Code de tranche d'effectif INSEE de l'entreprise (NN, 00, 01…) */
  effectif: string | null
  date_creation: string | null
  /** Établissements ouverts de l'entreprise */
  nb_etablissements: number | null
  /** L'établissement trouvé est-il le siège ? */
  est_siege: boolean | null
  /** Commune du siège, quand l'établissement trouvé n'est pas le siège */
  ville_siege: string | null
}

/** Un résultat de recherche, avec de quoi le reconnaître */
export interface ResultatEntreprise {
  donnees: DonneesOfficielles
  /** Nom complet, sigle compris (« BOULANGERIE DUPONT (BD) ») */
  nomComplet: string
  /** Enseignes et nom commercial de l'établissement (« AU BON PAIN »), souvent le nom connu du public */
  enseignes: string[]
}

/** Ce qui limite la recherche : une commune, des départements, ou rien (numéro SIRET, ou aucune zone connue) */
export type PorteeRecherche =
  | { genre: 'commune'; nom: string; departement: string }
  | { genre: 'departements'; departements: string[] }
  | { genre: 'ville_texte'; ville: string }
  | { genre: 'france' }

export interface ReponseRecherche {
  resultats: ResultatEntreprise[]
  portee: PorteeRecherche
}

/* ---------- Réponse des API (seulement les champs utilisés) ---------- */

interface EtablissementApi {
  siret?: string
  adresse?: string
  code_postal?: string | null
  libelle_commune?: string | null
  departement?: string | null
  activite_principale_naf25?: string | null
  etat_administratif?: string
  est_siege?: boolean
  liste_enseignes?: string[] | null
  nom_commercial?: string | null
}

interface EntrepriseApi {
  nom_complet?: string
  nom_raison_sociale?: string | null
  sigle?: string | null
  activite_principale_naf25?: string | null
  tranche_effectif_salarie?: string | null
  date_creation?: string | null
  nombre_etablissements_ouverts?: number | null
  siege?: EtablissementApi
  matching_etablissements?: EtablissementApi[]
}

interface CommuneApi {
  code: string
  nom: string
  departement?: { code: string }
}

/* ---------- Mise en forme ---------- */

const PETITS_MOTS = new Set(['de', 'du', 'des', 'la', 'le', 'les', 'sur', 'sous', 'en', 'et', 'lès', 'lez', 'aux', 'au'])

/** « LA TESTE-DE-BUCH » → « La Teste-de-Buch » (communes, enseignes ; les accents absents de la base ne peuvent pas être retrouvés) */
export function enCasseTitre(nom: string | null | undefined): string | null {
  if (!nom) return null
  let premier = true
  return nom.toLowerCase().replace(/[a-zàâäéèêëîïôöùûüç]+/g, (mot) => {
    const garder = !premier && PETITS_MOTS.has(mot)
    premier = false
    return garder ? mot : mot.charAt(0).toUpperCase() + mot.slice(1)
  })
}

/**
 * Département d'après le code postal, quand l'API ne le donne pas (établissement trouvé hors siège) :
 * 82000 → « 82 », Corse 20000-20199 → « 2A » et 20200-20999 → « 2B », outre-mer 97100 → « 971 ».
 */
export function departementDepuisCodePostal(codePostal: string | null | undefined): string | null {
  if (!codePostal || !/^\d{5}$/.test(codePostal)) return null
  if (codePostal.startsWith('20')) return Number(codePostal) < 20200 ? '2A' : '2B'
  if (codePostal.startsWith('97') || codePostal.startsWith('98')) return codePostal.slice(0, 3)
  return codePostal.slice(0, 2)
}

/** Pour comparer deux noms de commune : sans accents, majuscules, tirets ni espaces */
function cleCommune(nom: string): string {
  return nom
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
}

/** Adresse sans le code postal ni la commune, qui ont leurs propres champs */
function rue(e: EtablissementApi): string | null {
  if (!e.adresse) return null
  const fin = [e.code_postal, e.libelle_commune].filter(Boolean).join(' ')
  const sansFin = fin && e.adresse.endsWith(fin) ? e.adresse.slice(0, -fin.length) : e.adresse
  return sansFin.trim() || null
}

function versResultat(r: EntrepriseApi, siretCherche: string | null): ResultatEntreprise {
  // L'établissement du SIRET cherché, sinon celui qui correspond à la recherche (dans la ville cherchée), sinon le siège
  const etablissement =
    (siretCherche ? [...(r.matching_etablissements ?? []), r.siege].find((e) => e?.siret === siretCherche) : undefined) ??
    r.matching_etablissements?.find((e) => e.etat_administratif !== 'F') ??
    r.siege ??
    {}
  const estSiege = etablissement.est_siege ?? (etablissement.siret !== undefined && etablissement.siret === r.siege?.siret)
  const code = etablissement.activite_principale_naf25 ?? r.activite_principale_naf25 ?? null
  const enseignes = [...(etablissement.liste_enseignes ?? []), etablissement.nom_commercial, r.sigle].filter(
    (n): n is string => !!n?.trim(),
  )
  return {
    nomComplet: r.nom_complet ?? r.nom_raison_sociale ?? 'Nom non diffusé',
    enseignes: [...new Set(enseignes)],
    donnees: {
      raison_sociale: r.nom_raison_sociale ?? r.nom_complet ?? '',
      siret: etablissement.siret ?? null,
      adresse: rue(etablissement),
      code_postal: etablissement.code_postal ?? null,
      ville: enCasseTitre(etablissement.libelle_commune),
      departement: etablissement.departement ?? departementDepuisCodePostal(etablissement.code_postal),
      secteur_code: code,
      secteur_libelle: libelleNaf(code),
      // Taille et âge de l'entreprise (et non de l'établissement) : c'est ce que comparent les critères
      effectif: r.tranche_effectif_salarie ?? null,
      date_creation: r.date_creation ?? null,
      nb_etablissements: r.nombre_etablissements_ouverts ?? null,
      est_siege: estSiege,
      ville_siege: estSiege ? null : enCasseTitre(r.siege?.libelle_commune),
    },
  }
}

/* ---------- Commune ---------- */

/** Paris, Lyon et Marseille : les établissements sont rattachés aux arrondissements, pas à la commune */
const ARRONDISSEMENTS: Record<string, string[]> = {
  '75056': Array.from({ length: 20 }, (_, i) => String(75101 + i)),
  '69123': Array.from({ length: 9 }, (_, i) => String(69381 + i)),
  '13055': Array.from({ length: 16 }, (_, i) => String(13201 + i)),
}

/**
 * Code(s) INSEE de la commune nommée. Plusieurs communes portent le même nom : on préfère celle qui est
 * dans un département de prospection, sinon la plus peuplée. null si la commune est introuvable.
 */
async function trouverCommune(
  ville: string,
  departements: string[],
): Promise<{ codes: string[]; nom: string; departement: string } | null> {
  const parametres = new URLSearchParams({ nom: ville, fields: 'code,nom,departement', boost: 'population', limit: '10' })
  const reponse = await fetch(`${URL_COMMUNES}?${parametres}`, { signal: AbortSignal.timeout(5_000) })
  if (!reponse.ok) return null
  const communes = (await reponse.json()) as CommuneApi[]
  const memeNom = communes.filter((c) => cleCommune(c.nom) === cleCommune(ville))
  const candidates = memeNom.length > 0 ? memeNom : communes.slice(0, 1)
  const commune = candidates.find((c) => departements.includes(c.departement?.code ?? '')) ?? candidates[0]
  if (!commune) return null
  return {
    codes: ARRONDISSEMENTS[commune.code] ?? [commune.code],
    nom: commune.nom,
    departement: commune.departement?.code ?? '',
  }
}

/** Une commune et son département, pour déduire le département d'une ville saisie */
export interface CommuneTrouvee {
  code: string
  nom: string
  departement: string
}

/**
 * Communes qui portent exactement ce nom (« Saint-Paul » : une dizaine), les plus peuplées d'abord.
 * Sert à déduire le département quand l'entreprise n'est pas trouvée dans la base Sirene.
 * Lève une erreur si l'API ne répond pas.
 */
export async function communesDuNom(ville: string): Promise<CommuneTrouvee[]> {
  const parametres = new URLSearchParams({ nom: ville, fields: 'code,nom,departement', boost: 'population', limit: '50' })
  const reponse = await fetch(`${URL_COMMUNES}?${parametres}`, { signal: AbortSignal.timeout(5_000) })
  if (!reponse.ok) throw new Error(`API Découpage administratif : ${reponse.status}`)
  const communes = (await reponse.json()) as CommuneApi[]
  return communes
    .filter((c) => c.departement?.code && cleCommune(c.nom) === cleCommune(ville))
    .map((c) => ({ code: c.code, nom: c.nom, departement: c.departement!.code }))
}

/* ---------- Recherche ---------- */

interface Recherche {
  /** Nom de l'entreprise, ou son SIRET / SIREN */
  texte: string
  /** Ville connue (celle de la phrase, ou du formulaire) : elle limite la recherche à cette commune */
  ville: string
  /** Départements de prospection de l'utilisateur, utilisés quand la ville n'est pas connue */
  departements: string[]
}

/**
 * Cherche une entreprise active par nom ou par SIRET / SIREN, limitée à la ville si on la connaît,
 * sinon aux départements de prospection. Renvoie au plus 10 résultats, et la portée de la recherche.
 * Lève une erreur si l'API ne répond pas.
 */
export async function rechercherEntreprises({ texte, ville, departements }: Recherche): Promise<ReponseRecherche> {
  const chiffres = texte.replace(/\s/g, '')
  const parNumero = /^\d{9}(\d{5})?$/.test(chiffres)
  const nom = texte.trim()
  if (!nom) return { resultats: [], portee: { genre: 'france' } }

  const parametres = new URLSearchParams({
    q: parNumero ? chiffres : nom,
    per_page: String(NB_RESULTATS_MAX),
    page: '1',
    etat_administratif: 'A',
  })

  // Un numéro désigne une seule entreprise : pas besoin de limiter la zone
  let portee: PorteeRecherche = { genre: 'france' }
  if (!parNumero && ville.trim()) {
    const commune = await trouverCommune(ville.trim(), departements).catch(() => null)
    if (commune) {
      parametres.set('code_commune', commune.codes.join(','))
      portee = { genre: 'commune', nom: commune.nom, departement: commune.departement }
    } else {
      // Commune introuvable (faute de frappe, API indisponible) : la ville rejoint le texte cherché
      parametres.set('q', `${nom} ${ville.trim()}`)
      portee = { genre: 'ville_texte', ville: ville.trim() }
    }
  } else if (!parNumero && departements.length > 0) {
    parametres.set('departement', departements.join(','))
    portee = { genre: 'departements', departements }
  }

  const reponse = await fetch(`${URL_API}?${parametres}`, { signal: AbortSignal.timeout(10_000) })
  if (!reponse.ok) throw new Error(`API Recherche d'entreprises : ${reponse.status}`)
  const json = (await reponse.json()) as { results?: EntrepriseApi[] }
  const siretCherche = chiffres.length === 14 && parNumero ? chiffres : null
  return { resultats: (json.results ?? []).map((r) => versResultat(r, siretCherche)), portee }
}
