/**
 * Edge Function « preparer-message » (F4, agent B).
 * Reçoit l'identifiant d'une carte (et du destinataire), renvoie un angle d'approche et un message court ;
 * ou, avec une consigne, réécrit le message actuel (plus court, plus chaleureux, plus formel, tutoiement,
 * vouvoiement, info ajoutée).
 *
 * Les données sont lues ici, avec les droits de l'utilisateur (RLS), et non reçues de l'application :
 * c'est la fonction qui garantit ce qui part à l'IA.
 * - Envoyé : l'offre de la carte, l'entreprise (nom, ville, secteur, type, site), la fonction du contact,
 *   l'étape, les échanges, les notes « À savoir » NON privées, la prochaine action, le prénom du freelance.
 * - Jamais envoyé : les notes privées, les coordonnées (email, téléphone, LinkedIn, adresse, SIRET) et le nom
 *   des contacts. Par sécurité, les noms et coordonnées des contacts de la fiche sont aussi masqués
 *   (« [prénom] », « [nom] ») dans tout le texte envoyé (résumés, notes, message à réécrire) et dans la réponse.
 *
 * N'enregistre rien dans les tables métier. Seule écriture : une ligne dans agent_logs (service_role), qui ne
 * garde par défaut que la structure (nombre d'échanges, de notes, consigne, longueurs), jamais le texte.
 *
 * Secrets : ANTHROPIC_API_KEY, SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY (les trois derniers
 * fournis automatiquement). Facultatifs, partagés avec ajout-une-phrase : MODELE_IA, LOGS_DETAILLES.
 */
import Anthropic from 'npm:@anthropic-ai/sdk@1'
import { createClient } from 'npm:@supabase/supabase-js@2'

import { CONSIGNES, FORMAT_REPONSE, PROMPT_SYSTEME, VERSION_PROMPT, type PropositionMessage } from './prompt.ts'

const NOM_AGENT = 'preparation_message'
/** Modèles autorisés et leur prix ($ par million de jetons, entrée / sortie) */
const MODELES: Record<string, [number, number]> = {
  'claude-sonnet-5-5': [2, 10],
  'claude-haiku-5-5': [0.1, 0.5],
}
const MODELE = Deno.env.get('MODELE_IA') && Deno.env.get('MODELE_IA')! in MODELES ? Deno.env.get('MODELE_IA')! : 'claude-sonnet-5-5'
const LOGS_DETAILLES = Deno.env.get('LOGS_DETAILLES') === 'true'
const MAX_TEXTE = 4000
const MAX_INFO = 500
const NB_ECHANGES = 10

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

function repondre(corps: unknown, statut = 200) {
  return new Response(JSON.stringify(corps), { status: statut, headers: { ...CORS, 'Content-Type': 'application/json' } })
}

const estUuid = (v: unknown): v is string =>
  typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v)
const texte = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

const ETAPES: Record<string, string> = {
  a_contacter: 'À contacter (aucun échange encore)',
  contacte: 'Contacté',
  en_discussion: 'En discussion',
  proposition_envoyee: 'Proposition envoyée',
  signe: 'Signé',
  pas_pour_cette_fois: 'Pas pour cette fois',
}
const TYPES_ECHANGE: Record<string, string> = {
  rencontre: 'Rencontre',
  rdv_sur_place: 'Rendez-vous sur place',
  appel: 'Appel',
  visio: 'Visio',
  email: 'Email',
  note: 'Note',
}
const TYPES_ACTION: Record<string, string> = {
  premier_contact: 'Premier contact',
  relance: 'Relance',
  reponse: 'Réponse',
  rdv_a_preparer: 'Rendez-vous à préparer',
  proposition: 'Proposition',
  document_promis: 'Document promis',
  autre: 'Autre',
}
const SIGNAUX: Record<string, string> = {
  besoin_exprime: 'a exprimé un besoin',
  outils_bricoles: 'gère sur papier ou Excel',
  budget_evoque: 'budget évoqué',
  decideur_joignable: 'décideur joignable',
}
const TYPES_CIBLE: Record<string, string> = {
  tpe_pme: 'TPE/PME',
  porteur_projet: 'porteur de projet',
  agence: 'agence',
  esn: 'ESN',
}
const SITES: Record<string, string> = {
  pas_de_site: 'pas de site',
  a_refaire: 'site ancien, à refaire',
  renseigne: 'a un site',
  a_verifier: 'site inconnu',
}

const echapper = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * Masque les noms et coordonnées des contacts dans un texte : « Julie » → « [prénom] », « Martin » → « [nom] ».
 * Mot entier, sans tenir compte de la casse ; les valeurs de moins de 2 lettres sont ignorées.
 */
function masqueur(contacts: { prenom: string | null; nom: string | null; email: string | null; telephone: string | null; linkedin: string | null }[]) {
  const regles: [RegExp, string, number][] = []
  const ajouter = (valeur: string | null, remplacement: string, motEntier = true) => {
    const v = valeur?.trim()
    if (!v || v.length < 2) return
    const motif = motEntier ? `(?<![\\p{L}\\p{N}])${echapper(v)}(?![\\p{L}\\p{N}])` : echapper(v)
    regles.push([new RegExp(motif, 'giu'), remplacement, v.length])
  }
  for (const c of contacts) {
    ajouter(c.email, '[email]', false)
    ajouter(c.linkedin, '[lien]', false)
    ajouter(c.telephone, '[téléphone]', false)
    ajouter(c.nom, '[nom]')
    ajouter(c.prenom, '[prénom]')
  }
  // Les valeurs les plus longues d'abord (l'email avant le prénom qu'il contient, « Marie-Claire » avant « Marie »)
  regles.sort((a, b) => b[2] - a[2])
  return (s: string) => regles.reduce((t, [motif, remplacement]) => t.replace(motif, remplacement), s)
}

/** Date du jour à Paris : « mardi 8 décembre 2026 » */
function aujourdhui() {
  return new Intl.DateTimeFormat('fr-FR', {
    timeZone: 'Europe/Paris',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date())
}
const dateCourte = (iso: string) =>
  new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', day: 'numeric', month: 'long', year: 'numeric' }).format(
    new Date(iso),
  )

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  if (req.method !== 'POST') return repondre({ erreur: 'Méthode non autorisée' }, 405)

  // L'utilisateur connecté : toutes les lectures se font avec ses droits (RLS)
  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
  })
  const { data: utilisateur } = await supabase.auth.getUser()
  if (!utilisateur.user) return repondre({ erreur: 'Connexion requise' }, 401)

  let corps: Record<string, unknown>
  try {
    corps = await req.json()
  } catch {
    return repondre({ erreur: 'Requête mal formée' }, 400)
  }
  if (!estUuid(corps.opportunite_id)) return repondre({ erreur: 'Opportunité manquante' }, 400)
  const destinataireId = estUuid(corps.contact_id) ? corps.contact_id : null
  const consigne = typeof corps.consigne === 'string' && corps.consigne in CONSIGNES ? corps.consigne : null
  const messageActuel = texte(corps.message, MAX_TEXTE)
  const angleActuel = texte(corps.angle, MAX_INFO)
  const info = texte(corps.info, MAX_INFO)
  if (consigne && !messageActuel) return repondre({ erreur: 'Message à réécrire manquant' }, 400)
  if (consigne === 'info' && !info) return repondre({ erreur: 'Info à ajouter manquante' }, 400)

  /* ---------- Lecture de la fiche (RLS : seulement les lignes de l'utilisateur) ---------- */

  const { data: opp } = await supabase
    .from('opportunites')
    .select('id, titre, etape, offre_id, entreprise_id, contact_id, signaux')
    .eq('id', corps.opportunite_id)
    .maybeSingle()
  if (!opp) return repondre({ erreur: 'Opportunité introuvable' }, 404)

  const [{ data: profil }, { data: offres }, { data: entreprise }, { data: postes }] = await Promise.all([
    supabase.from('profils').select('prenom').eq('id', utilisateur.user.id).maybeSingle(),
    opp.offre_id
      ? supabase.from('offres').select('nom, description').eq('id', opp.offre_id)
      : supabase.from('offres').select('nom, description').is('archivee_le', null).order('ordre'),
    opp.entreprise_id
      ? supabase
          .from('entreprises')
          .select('nom, ville, secteur_libelle, type_cible, site_statut, site_web')
          .eq('id', opp.entreprise_id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
    opp.entreprise_id
      ? supabase.from('postes').select('contact_id, fonction, statut').eq('entreprise_id', opp.entreprise_id)
      : Promise.resolve({ data: [] as { contact_id: string; fonction: string | null; statut: string }[] }),
  ])

  // Contacts de la fiche : seulement pour masquer leurs noms et coordonnées, jamais envoyés
  const idsContacts = [...new Set([...(postes ?? []).map((p) => p.contact_id), opp.contact_id, destinataireId].filter(Boolean))] as string[]
  const { data: contacts } = idsContacts.length
    ? await supabase.from('contacts').select('id, prenom, nom, email, telephone, linkedin').in('id', idsContacts)
    : { data: [] }
  const masquer = masqueur(contacts ?? [])
  const destinataire = destinataireId ?? opp.contact_id
  const fonction = (postes ?? []).find((p) => p.contact_id === destinataire && p.statut === 'actif')?.fonction ?? null

  const filtreFiche = [
    `opportunite_id.eq.${opp.id}`,
    opp.entreprise_id ? `entreprise_id.eq.${opp.entreprise_id}` : null,
    idsContacts.length ? `contact_id.in.(${idsContacts.join(',')})` : null,
  ]
    .filter(Boolean)
    .join(',')
  const filtreNotes = [
    opp.entreprise_id ? `entreprise_id.eq.${opp.entreprise_id}` : null,
    idsContacts.length ? `contact_id.in.(${idsContacts.join(',')})` : null,
  ]
    .filter(Boolean)
    .join(',')

  const [{ data: echanges }, { data: notes }, { data: actions }] = await Promise.all([
    supabase
      .from('echanges')
      .select('type, date, sens, resume')
      .or(filtreFiche)
      .order('date', { ascending: false })
      .limit(NB_ECHANGES),
    filtreNotes
      ? supabase.from('notes_a_savoir').select('texte').eq('privee', false).or(filtreNotes).order('created_at')
      : Promise.resolve({ data: [] as { texte: string }[] }),
    supabase
      .from('actions')
      .select('type, date_prevue, contexte')
      .eq('opportunite_id', opp.id)
      .eq('statut', 'a_faire')
      .order('date_prevue')
      .limit(1),
  ])

  /* ---------- Message envoyé à l'IA ---------- */

  const maintenant = Date.now()
  const lignesOffres = (offres ?? []).map((o) => `- ${o.nom} : ${o.description ?? ''}`)
  const lignesEchanges = (echanges ?? []).map((e) => {
    const prevu = new Date(e.date).getTime() > maintenant ? ' (prévu)' : ''
    const sens = e.sens === 'envoye' ? ' envoyé' : e.sens === 'recu' ? ' reçu' : ''
    return `- ${dateCourte(e.date)} · ${TYPES_ECHANGE[e.type] ?? e.type}${sens}${prevu}${e.resume ? ` : ${masquer(e.resume)}` : ''}`
  })
  const action = actions?.[0]
  const signaux = (opp.signaux ?? []).map((s: string) => SIGNAUX[s] ?? s)

  const contexte = [
    `Date du jour : ${aujourdhui()}.`,
    `Prénom du freelance (pour signer) : ${profil?.prenom ?? '[votre prénom]'}`,
    '',
    opp.offre_id ? 'Offre concernée :' : 'Offres du freelance (aucune n’est encore choisie pour cette opportunité) :',
    lignesOffres.length ? lignesOffres.join('\n') : '(aucune)',
    '',
    '<fiche>',
    entreprise
      ? [
          `Entreprise : ${masquer(entreprise.nom)}${entreprise.ville ? `, ${entreprise.ville}` : ''}`,
          entreprise.secteur_libelle ? `Secteur : ${entreprise.secteur_libelle}` : null,
          entreprise.type_cible ? `Type : ${TYPES_CIBLE[entreprise.type_cible] ?? entreprise.type_cible}` : null,
          `Site : ${SITES[entreprise.site_statut] ?? 'site inconnu'}${entreprise.site_statut === 'renseigne' && entreprise.site_web ? ` (${entreprise.site_web})` : ''}`,
        ]
          .filter(Boolean)
          .join('\n')
      : 'Pas encore d’entreprise : porteur de projet.',
    `Contact : [prénom]${fonction ? `, ${fonction}` : ''}`,
    `Opportunité : ${masquer(opp.titre ?? '')} · étape ${ETAPES[opp.etape] ?? opp.etape}`,
    signaux.length ? `Signaux notés : ${signaux.join(', ')}` : null,
    action
      ? `Prochaine action prévue : ${TYPES_ACTION[action.type] ?? action.type}${action.contexte ? ` (${masquer(action.contexte)})` : ''}`
      : null,
    '',
    'Échanges (du plus récent au plus ancien) :',
    lignesEchanges.length ? lignesEchanges.join('\n') : '(aucun échange)',
    '',
    'À savoir :',
    notes?.length ? notes.map((n) => `- ${masquer(n.texte)}`).join('\n') : '(rien)',
    '</fiche>',
  ]
    .filter((l) => l !== null)
    .join('\n')

  const demande = consigne
    ? [
        contexte,
        '',
        '<angle_actuel>',
        masquer(angleActuel),
        '</angle_actuel>',
        '<message_actuel>',
        masquer(messageActuel),
        '</message_actuel>',
        '',
        `Consigne : ${CONSIGNES[consigne]}`,
        consigne === 'info' ? `<info_ajoutee>\n${masquer(info)}\n</info_ajoutee>` : null,
      ]
        .filter((l) => l !== null)
        .join('\n')
    : `${contexte}\n\nPropose un angle d’approche et un message.`

  /* ---------- Appel à l'IA ---------- */

  const anthropic = new Anthropic({ apiKey: Deno.env.get('ANTHROPIC_API_KEY') })
  const debut = Date.now()
  let tokensEntree = 0
  let tokensSortie = 0
  let proposition: PropositionMessage | null = null
  let erreur: string | null = null

  for (let essai = 1; essai <= 2 && !proposition; essai++) {
    try {
      const reponse = await anthropic.messages.create({
        model: MODELE,
        max_tokens: 2000,
        system: PROMPT_SYSTEME,
        messages: [{ role: 'user', content: demande }],
        output_config: { effort: 'low', format: { type: 'json_schema', schema: FORMAT_REPONSE } },
      })
      tokensEntree += reponse.usage.input_tokens
      tokensSortie += reponse.usage.output_tokens
      if (reponse.stop_reason === 'refusal') {
        erreur = 'Refus du modèle'
        break
      }
      const bloc = reponse.content.find((b) => b.type === 'text')
      if (reponse.stop_reason === 'max_tokens' || !bloc || bloc.type !== 'text') {
        erreur = `Réponse incomplète (${reponse.stop_reason})`
        continue
      }
      const brut = JSON.parse(bloc.text) as PropositionMessage
      if (!brut.message?.trim()) {
        erreur = 'Message vide'
        continue
      }
      // Garde-fou : aucun nom ni coordonnée d'un contact ne ressort, même si le modèle en écrivait
      proposition = { angle: masquer(brut.angle.trim()), message: masquer(brut.message.trim()) }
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

  /* ---------- Journal (structure seule par défaut) ---------- */

  const [prixEntree, prixSortie] = MODELES[MODELE]
  const duree = Date.now() - debut
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
  const { error: erreurJournal } = await admin.from('agent_logs').insert({
    nom_agent: NOM_AGENT,
    version: `${VERSION_PROMPT} · ${MODELE}`,
    declencheur: 'manuel',
    user_id: utilisateur.user.id,
    entree: {
      detaille: LOGS_DETAILLES,
      mode: consigne ? 'reecriture' : 'proposition',
      consigne,
      etape: opp.etape,
      offre_de_la_carte: !!opp.offre_id,
      nb_offres: lignesOffres.length,
      avec_entreprise: !!entreprise,
      nb_echanges: lignesEchanges.length,
      nb_notes_partagees: notes?.length ?? 0,
      prochaine_action: !!action,
      longueur_message_actuel: messageActuel.length || null,
      longueur_info: info.length || null,
      modele: MODELE,
      ...(LOGS_DETAILLES ? { demande } : {}),
    },
    sortie: proposition
      ? LOGS_DETAILLES
        ? proposition
        : { longueur_angle: proposition.angle.length, longueur_message: proposition.message.length }
      : null,
    duree_ms: duree,
    cout_usd: (tokensEntree * prixEntree + tokensSortie * prixSortie) / 1e6,
    tokens_entree: tokensEntree,
    tokens_sortie: tokensSortie,
    statut: proposition ? 'succes' : 'echec',
    erreur,
  })
  if (erreurJournal) console.error('agent_logs :', erreurJournal.message)

  if (!proposition) return repondre({ erreur: erreur ?? 'Échec' }, 502)
  return repondre({ ...proposition, modele: MODELE, version: VERSION_PROMPT, duree_ms: duree })
})
