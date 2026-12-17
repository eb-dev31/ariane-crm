/**
 * Calculs du tableau de bord : rien n'est stocké en double, tout est recalculé
 * à partir des tables (opportunités, échanges, actions) à l'ouverture et à chaque action.
 */
import type { Action, Echange, Etape, Message, TypeEchange } from '@/types/database'
import type { ActionAvecBrouillon, OpportuniteDetaillee } from '@/types/vues'
import { jourISO, lireJour } from './dates'
import { ETAPES_EN_JEU, totalMontant } from './opportunites'
import { avecBrouillon, echangesDeLaCarte } from './relations'

const temps = (date: string) => new Date(date).getTime()
const UN_JOUR = 86_400_000

/** Lundi 0 h de la semaine de `date` */
export function debutDeSemaine(date: Date): Date {
  const lundi = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  lundi.setDate(lundi.getDate() - ((lundi.getDay() + 6) % 7))
  return lundi
}

/* ---------- Indicateurs ---------- */

/** Types d'échanges qui sont des rendez-vous (le type donne le mode : visio, sur place, téléphone) */
export const TYPES_RENDEZ_VOUS: TypeEchange[] = ['visio', 'rdv_sur_place', 'appel']

export interface Indicateurs {
  enCours: number
  montantEnJeu: number
  rendezVousSemaine: number
  signesMois: number
  montantSigneMois: number
}

export function indicateurs(opportunites: OpportuniteDetaillee[], echanges: Echange[], maintenant: Date): Indicateurs {
  const enJeu = opportunites.filter((o) => ETAPES_EN_JEU.includes(o.etape))
  const lundi = debutDeSemaine(maintenant).getTime()
  const moisEnCours = jourISO(maintenant).slice(0, 7)
  const signes = opportunites.filter((o) => o.etape === 'signe' && o.date_signature?.startsWith(moisEnCours))
  return {
    enCours: enJeu.length,
    montantEnJeu: totalMontant(enJeu),
    // Du lundi au dimanche, rendez-vous passés compris
    rendezVousSemaine: echanges.filter(
      (e) => TYPES_RENDEZ_VOUS.includes(e.type) && temps(e.date) >= lundi && temps(e.date) < lundi + 7 * UN_JOUR,
    ).length,
    signesMois: signes.length,
    montantSigneMois: totalMontant(signes),
  }
}

/* ---------- À faire aujourd'hui ---------- */

export interface ActionDuJour {
  action: ActionAvecBrouillon
  opportunite: OpportuniteDetaillee
}

/** Actions à faire datées d'aujourd'hui ou avant, avec leur brouillon, classées par date, heure puis score */
export function actionsDuJour(
  actions: Action[],
  messages: Message[],
  opportunites: OpportuniteDetaillee[],
  maintenant: Date,
) {
  const jour = jourISO(maintenant)
  const liste: ActionDuJour[] = actions
    .filter((a) => a.statut === 'a_faire' && a.date_prevue <= jour)
    .map((action) => ({
      action: avecBrouillon(action, messages),
      opportunite: opportunites.find((o) => o.id === action.opportunite_id),
    }))
    // Signé et Pas pour cette fois : plus aucune action
    .filter((x): x is ActionDuJour => !!x.opportunite && ETAPES_EN_JEU.includes(x.opportunite.etape))
    .sort(
      (a, b) =>
        a.action.date_prevue.localeCompare(b.action.date_prevue) ||
        (a.action.heure ?? '99').localeCompare(b.action.heure ?? '99') ||
        (b.opportunite.score ?? 0) - (a.opportunite.score ?? 0),
    )
  return {
    enRetard: liste.filter((x) => x.action.date_prevue < jour),
    aujourdhui: liste.filter((x) => x.action.date_prevue === jour),
  }
}

/* ---------- Prochains rendez-vous ---------- */

export interface RendezVous {
  echange: Echange
  opportunite: OpportuniteDetaillee
}

/**
 * Rendez-vous à venir (visio, sur place, appel datés dans le futur), du plus proche au plus lointain.
 * nombre : 3 sur le tableau de bord, tous sur la page Rendez-vous (Infinity).
 */
export function prochainsRendezVous(
  echanges: Echange[],
  opportunites: OpportuniteDetaillee[],
  maintenant: Date,
  nombre = 3,
): RendezVous[] {
  const futurs = echanges
    .filter((e) => TYPES_RENDEZ_VOUS.includes(e.type) && temps(e.date) > maintenant.getTime())
    .sort((a, b) => temps(a.date) - temps(b.date))
  return avecCarte(futurs, opportunites).slice(0, nombre)
}

/** Rendez-vous passés des derniers jours (30 par défaut), du plus récent au plus ancien */
export function rendezVousPasses(
  echanges: Echange[],
  opportunites: OpportuniteDetaillee[],
  maintenant: Date,
  jours = 30,
): RendezVous[] {
  const fin = maintenant.getTime()
  const debut = fin - jours * UN_JOUR
  const passes = echanges
    .filter((e) => TYPES_RENDEZ_VOUS.includes(e.type) && temps(e.date) <= fin && temps(e.date) >= debut)
    .sort((a, b) => temps(b.date) - temps(a.date))
  return avecCarte(passes, opportunites)
}

/** Associe chaque échange à sa carte (pour le nom et le lien vers la fiche) ; sans carte trouvée, il est écarté */
function avecCarte(echanges: Echange[], opportunites: OpportuniteDetaillee[]): RendezVous[] {
  return echanges
    .map((echange) => ({
      echange,
      // La carte de l'échange, ou à défaut celle de son entreprise, ou celle de son contact (porteur de projet)
      opportunite: echange.opportunite_id
        ? opportunites.find((o) => o.id === echange.opportunite_id)
        : echange.entreprise_id
          ? opportunites.find((o) => o.entreprise_id === echange.entreprise_id)
          : opportunites.find((o) => !o.entreprise_id && o.contact_id === echange.contact_id),
    }))
    .filter((x): x is RendezVous => !!x.opportunite)
}

/* ---------- Pistes en attente ---------- */

/** Étapes où l'on attend une réponse */
const ETAPES_EN_ATTENTE: Etape[] = ['contacte', 'en_discussion', 'proposition_envoyee']

export type Piste =
  | { genre: 'silence'; opportunite: OpportuniteDetaillee; joursSansNouvelles: number }
  | { genre: 'reportee'; opportunite: OpportuniteDetaillee; action: Action }

/**
 * Prospects Contacté → Proposition envoyée sans échange depuis le délai réglé (et sans action prévue),
 * puis actions reportées.
 */
export function pistesEnAttente(
  opportunites: OpportuniteDetaillee[],
  echanges: Echange[],
  actions: Action[],
  delaiJours: number,
  maintenant: Date,
): Piste[] {
  const aujourdHui = lireJour(jourISO(maintenant)).getTime()

  const silences: Piste[] = opportunites
    .filter((o) => ETAPES_EN_ATTENTE.includes(o.etape))
    .filter((o) => !actions.some((a) => a.opportunite_id === o.id && a.statut === 'a_faire'))
    .flatMap((o) => {
      const passes = echangesDeLaCarte(o, echanges)
        .filter((e) => temps(e.date) <= maintenant.getTime())
        .map((e) => temps(e.date))
      const dernier = passes.length ? Math.max(...passes) : temps(o.date_changement_etape)
      const jours = Math.floor((aujourdHui - lireJour(jourISO(new Date(dernier))).getTime()) / UN_JOUR)
      return jours >= delaiJours ? [{ genre: 'silence' as const, opportunite: o, joursSansNouvelles: jours }] : []
    })
    .sort((a, b) => b.joursSansNouvelles - a.joursSansNouvelles)

  const reportees: Piste[] = actions
    .filter((a) => a.statut === 'reportee')
    .flatMap((action) => {
      const opportunite = opportunites.find((o) => o.id === action.opportunite_id)
      return opportunite && ETAPES_EN_JEU.includes(opportunite.etape)
        ? [{ genre: 'reportee' as const, opportunite, action }]
        : []
    })

  return [...silences, ...reportees]
}

/* ---------- Progression ---------- */

/** Actions faites (faite_le renseigné) */
const faites = (actions: Action[]) =>
  actions.filter((a): a is Action & { faite_le: string } => a.statut === 'faite' && !!a.faite_le)

/**
 * « Cette semaine » (remise à zéro chaque lundi) :
 * faites = marquées faites depuis lundi ; prévues = faites + à faire jusqu'à dimanche (retards compris).
 */
export function progressionSemaine(actions: Action[], maintenant: Date) {
  const lundi = debutDeSemaine(maintenant)
  const dimanche = new Date(lundi)
  dimanche.setDate(dimanche.getDate() + 6)
  const faitesSemaine = faites(actions).filter((a) => temps(a.faite_le) >= lundi.getTime()).length
  const aFaire = actions.filter((a) => a.statut === 'a_faire' && a.date_prevue <= jourISO(dimanche)).length
  return { faites: faitesSemaine, prevues: faitesSemaine + aFaire }
}

/**
 * « Meilleure semaine » : record d'actions faites en une semaine (lundi → dimanche), semaine en cours comprise.
 * Il ne peut que monter. `battueCetteSemaine` : la semaine en cours dépasse strictement toutes les précédentes.
 */
export function meilleureSemaine(actions: Action[], maintenant: Date) {
  const lundiCourant = debutDeSemaine(maintenant).getTime()
  const parSemaine = new Map<number, number>()
  for (const a of faites(actions)) {
    const lundi = debutDeSemaine(new Date(a.faite_le)).getTime()
    parSemaine.set(lundi, (parSemaine.get(lundi) ?? 0) + 1)
  }
  const courante = parSemaine.get(lundiCourant) ?? 0
  const precedentes = [...parSemaine].filter(([lundi]) => lundi < lundiCourant).map(([, n]) => n)
  const recordPrecedent = Math.max(0, ...precedentes)
  return { record: Math.max(courante, recordPrecedent), battueCetteSemaine: courante > recordPrecedent && precedentes.length > 0 }
}

/* ---------- Évolution ---------- */

export interface SemaineMontant {
  debut: Date
  fin: Date
  montant: number
  enCours: boolean
}

/**
 * « Montant en jeu » à la fin de chacune des 4 dernières semaines.
 * Reconstitution approchée (aucun historique n'est stocké) : une opportunité compte si elle existait
 * à cette date et si elle est encore en jeu, ou si elle a quitté le jeu (Signé, Pas pour cette fois) après cette date.
 */
export function montantEnJeuParSemaine(opportunites: OpportuniteDetaillee[], maintenant: Date, nombre = 4): SemaineMontant[] {
  const lundiCourant = debutDeSemaine(maintenant)
  return Array.from({ length: nombre }, (_, i) => {
    const debut = new Date(lundiCourant)
    debut.setDate(debut.getDate() - 7 * (nombre - 1 - i))
    const fin = new Date(debut)
    fin.setDate(fin.getDate() + 6)
    const enCours = i === nombre - 1
    const limite = enCours ? maintenant.getTime() : fin.getTime() + UN_JOUR - 1
    const presentes = opportunites.filter(
      (o) =>
        temps(o.created_at) <= limite &&
        (ETAPES_EN_JEU.includes(o.etape) || temps(o.date_changement_etape) > limite),
    )
    return { debut, fin, montant: totalMontant(presentes), enCours }
  })
}

/** Nombre d'opportunités par étape en cours (libellés du kanban, sans pourcentage) */
export function repartitionParEtape(opportunites: OpportuniteDetaillee[]) {
  return ETAPES_EN_JEU.map((etape) => ({ etape, nombre: opportunites.filter((o) => o.etape === etape).length }))
}
