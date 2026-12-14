/**
 * Edge Function « ajout-une-phrase » (F1, agent A).
 * Reçoit une phrase, renvoie une fiche proposée (contact, entreprise, échange, action, carte, notes).
 * N'enregistre rien dans les tables métier : l'utilisateur valide dans l'application.
 * Seule écriture : une ligne dans agent_logs (service_role), à chaque passage. Par défaut, entree et sortie
 * n'y gardent que la structure (champs remplis, nombre de notes et de notes privées, statut) : à ce stade,
 * la phrase n'est pas validée (elle n'est enregistrée, dans l'échange, qu'au clic sur « Valider »).
 *
 * Secrets : ANTHROPIC_API_KEY (à ajouter dans Supabase), SUPABASE_URL, SUPABASE_ANON_KEY et
 * SUPABASE_SERVICE_ROLE_KEY (fournis automatiquement). Facultatifs : MODELE_IA (Sonnet par défaut),
 * LOGS_DETAILLES (« true » : phrase et fiche complètes dans le journal, pour les tests ; à désactiver ensuite).
 */
import Anthropic from 'npm:@anthropic-ai/sdk@1'
import { createClient } from 'npm:@supabase/supabase-js@2'

import { formatReponse, PROMPT_SYSTEME, VERSION_PROMPT, type Proposition } from './prompt.ts'

const NOM_AGENT = 'saisie_phrase'
/** Modèles autorisés et leur prix ($ par million de jetons, entrée / sortie) */
const MODELES: Record<string, [number, number]> = {
  'claude-sonnet-5-5': [2, 10],
  'claude-haiku-5-5': [0.1, 0.5],
}
const MODELE_DEFAUT = Deno.env.get('MODELE_IA') ?? 'claude-sonnet-5-5'
/** Journal détaillé (phrase et fiche complètes) seulement si le secret LOGS_DETAILLES vaut true : pour les tests */
const LOGS_DETAILLES = Deno.env.get('LOGS_DETAILLES') === 'true'
const LONGUEUR_MAX = 2000

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

function repondre(corps: unknown, statut = 200) {
  return new Response(JSON.stringify(corps), { status: statut, headers: { ...CORS, 'Content-Type': 'application/json' } })
}

/** Date du jour à Paris : « 2026-12-08 » et « mardi 8 décembre 2026 » */
function aujourdhui() {
  const maintenant = new Date()
  const iso = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(maintenant)
  const long = new Intl.DateTimeFormat('fr-FR', {
    timeZone: 'Europe/Paris',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(maintenant)
  return { iso, long }
}

const estDate = (v: string | null | undefined): v is string => !!v && /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v))
const chiffres = (s: string) => s.replace(/\D/g, '')

/**
 * Garde-fous après la réponse de l'IA : ce que la phrase ne contient pas ne peut pas sortir.
 * Le prompt le demande déjà ; ici on le vérifie, sans faire confiance au modèle.
 */
function verifier(p: Proposition, phrase: string, idsOffres: string[], jour: string): Proposition {
  const minuscules = phrase.toLowerCase()
  const { contact, entreprise, opportunite } = p
  if (contact.email && !minuscules.includes(contact.email.toLowerCase())) contact.email = null
  if (contact.telephone && !chiffres(phrase).includes(chiffres(contact.telephone))) contact.telephone = null
  if (entreprise.site_web && !minuscules.includes(entreprise.site_web.toLowerCase().replace(/^https?:\/\//, '').replace(/\/$/, '')))
    entreprise.site_web = null
  if (entreprise.site_statut === 'renseigne' && !entreprise.site_web) entreprise.site_statut = 'a_verifier'
  if (opportunite.offre_id && !idsOffres.includes(opportunite.offre_id)) opportunite.offre_id = null
  if (opportunite.montant !== null && (!/\d/.test(phrase) || opportunite.montant <= 0)) opportunite.montant = null
  if (p.echange && !estDate(p.echange.date)) p.echange.date = jour
  // Une action datée dans le passé n'a pas de sens : l'application proposera une date selon le rythme
  if (p.action && p.action.date && (!estDate(p.action.date) || p.action.date < jour)) p.action.date = null
  return p
}

/** Chemins des champs remplis (« contact.prenom », « action.date »…), sans leur contenu */
function champsRemplis(valeur: unknown, chemin = ''): string[] {
  if (valeur === null || valeur === undefined || valeur === '') return []
  if (Array.isArray(valeur)) return []
  if (typeof valeur === 'object')
    return Object.entries(valeur as Record<string, unknown>).flatMap(([cle, v]) =>
      champsRemplis(v, chemin ? `${chemin}.${cle}` : cle),
    )
  return chemin ? [chemin] : []
}

/** Ce que le journal garde de la fiche proposée par défaut : sa structure, jamais son contenu */
function structure(p: Proposition | null) {
  if (!p) return null
  return {
    suffisant: p.suffisant,
    champs_remplis: champsRemplis({ ...p, suffisant: undefined, notes: undefined }),
    nb_notes: p.notes.length,
    nb_notes_privees: p.notes.filter((n) => n.privee).length,
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  if (req.method !== 'POST') return repondre({ erreur: 'Méthode non autorisée' }, 405)

  // L'utilisateur connecté : ses offres sont lues avec ses droits (RLS)
  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
  })
  const { data: utilisateur } = await supabase.auth.getUser()
  if (!utilisateur.user) return repondre({ erreur: 'Connexion requise' }, 401)

  let corps: { phrase?: unknown; modele?: unknown }
  try {
    corps = await req.json()
  } catch {
    return repondre({ erreur: 'Requête mal formée' }, 400)
  }
  const phrase = typeof corps.phrase === 'string' ? corps.phrase.trim() : ''
  if (!phrase) return repondre({ erreur: 'Phrase vide' }, 400)
  if (phrase.length > LONGUEUR_MAX) return repondre({ erreur: `Phrase trop longue (${LONGUEUR_MAX} caractères au plus)` }, 400)
  const modele = typeof corps.modele === 'string' && corps.modele in MODELES ? corps.modele : MODELE_DEFAUT

  const { data: offres } = await supabase
    .from('offres')
    .select('id, nom, description')
    .is('archivee_le', null)
    .order('ordre')
  const listeOffres = offres ?? []
  const idsOffres = listeOffres.map((o) => o.id)
  const jour = aujourdhui()

  // Ce qui change à chaque appel va dans le message, après le prompt système qui, lui, ne bouge pas
  const message = [
    `Date du jour : ${jour.long} (${jour.iso}).`,
    '',
    'Offres du freelance (id · nom · description) :',
    listeOffres.length ? listeOffres.map((o) => `- ${o.id} · ${o.nom} · ${o.description ?? ''}`).join('\n') : '(aucune)',
    '',
    '<phrase>',
    phrase,
    '</phrase>',
  ].join('\n')

  const anthropic = new Anthropic({ apiKey: Deno.env.get('ANTHROPIC_API_KEY') })
  const debut = Date.now()
  let tokensEntree = 0
  let tokensSortie = 0
  let proposition: Proposition | null = null
  let erreur: string | null = null

  // Un nouvel essai si la réponse est mal formée (cas d'échec prévu par la fiche de l'agent)
  for (let essai = 1; essai <= 2 && !proposition; essai++) {
    try {
      const reponse = await anthropic.messages.create({
        model: modele,
        max_tokens: 4000,
        system: PROMPT_SYSTEME,
        messages: [{ role: 'user', content: message }],
        output_config: { effort: 'medium', format: { type: 'json_schema', schema: formatReponse(idsOffres) } },
      })
      tokensEntree += reponse.usage.input_tokens
      tokensSortie += reponse.usage.output_tokens
      if (reponse.stop_reason === 'refusal') {
        erreur = 'Refus du modèle'
        break
      }
      const texte = reponse.content.find((b) => b.type === 'text')
      if (reponse.stop_reason === 'max_tokens' || !texte || texte.type !== 'text') {
        erreur = `Réponse incomplète (${reponse.stop_reason})`
        continue
      }
      proposition = verifier(JSON.parse(texte.text) as Proposition, phrase, idsOffres, jour.iso)
      erreur = null
    } catch (e) {
      if (e instanceof Anthropic.AuthenticationError) {
        erreur = 'Clé de l’API Claude absente ou invalide'
        break
      } else if (e instanceof Anthropic.RateLimitError) {
        erreur = 'Trop de demandes : limite de l’API Claude atteinte'
        break
      } else if (e instanceof Anthropic.APIError) {
        erreur = `API Claude : ${e.status} ${e.message}`
        break
      }
      erreur = e instanceof SyntaxError ? 'Réponse mal formée' : String(e)
    }
  }

  const [prixEntree, prixSortie] = MODELES[modele]
  const duree = Date.now() - debut
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
  const { error: erreurJournal } = await admin.from('agent_logs').insert({
    nom_agent: NOM_AGENT,
    version: `${VERSION_PROMPT} · ${modele}`,
    declencheur: 'manuel',
    user_id: utilisateur.user.id,
    // Par défaut, la structure seulement : la phrase n'est pas validée à ce stade (contenu complet si LOGS_DETAILLES)
    entree: {
      detaille: LOGS_DETAILLES,
      longueur_phrase: phrase.length,
      nb_offres: listeOffres.length,
      date: jour.iso,
      modele,
      ...(LOGS_DETAILLES ? { phrase, offres: listeOffres.map((o) => o.nom) } : {}),
    },
    sortie: LOGS_DETAILLES ? proposition : structure(proposition),
    duree_ms: duree,
    cout_usd: (tokensEntree * prixEntree + tokensSortie * prixSortie) / 1e6,
    tokens_entree: tokensEntree,
    tokens_sortie: tokensSortie,
    statut: proposition ? 'succes' : 'echec',
    erreur,
  })
  if (erreurJournal) console.error('agent_logs :', erreurJournal.message)

  if (!proposition) return repondre({ erreur: erreur ?? 'Échec' }, 502)
  return repondre({ proposition, modele, version: VERSION_PROMPT, duree_ms: duree })
})
