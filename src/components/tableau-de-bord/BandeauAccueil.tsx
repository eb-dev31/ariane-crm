import AjoutEnUnePhrase from '@/components/commun/AjoutEnUnePhrase'
import { dateLongue, jourISO } from '@/lib/dates'

interface BandeauAccueilProps {
  prenom: string
  aujourdHui: Date
  actionsDuJour: number
  rendezVousSemaine: number
}

function pluriel(n: number, mot: string) {
  return `${n} ${mot}${n > 1 ? 's' : ''}`
}

/** Bandeau violet en haut du tableau de bord : bonjour, date, résumé de la journée, ajout en une phrase */
export default function BandeauAccueil({ prenom, aujourdHui, actionsDuJour, rendezVousSemaine }: BandeauAccueilProps) {
  const resume =
    actionsDuJour === 0
      ? 'Rien de prévu aujourd’hui : un bon moment pour ajouter un prospect.'
      : `${pluriel(actionsDuJour, 'action')} au programme aujourd’hui, ${pluriel(rendezVousSemaine, 'rendez-vous')} cette semaine.`

  return (
    <section
      aria-labelledby="titre-accueil"
      className="relative isolate overflow-hidden rounded-2xl bg-linear-to-br from-violet via-violet-texte to-sidebar p-5 text-primary-foreground shadow-md md:px-7 md:py-6"
    >
      {/* Formes décoratives (rose et orange), à droite, loin du texte */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <span className="absolute -top-16 -right-10 size-56 rounded-full bg-rose opacity-60 blur-2xl" />
        <span className="absolute -right-6 -bottom-24 size-64 rounded-full bg-orange opacity-50 blur-3xl" />
        <span className="absolute top-6 right-[28%] hidden size-16 rounded-full border-[6px] border-primary-foreground/25 lg:block" />
        <span className="absolute right-[18%] bottom-8 hidden size-5 rounded-full bg-primary-foreground/40 lg:block" />
      </div>

      <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-10">
        <div>
          <p className="text-sm font-medium opacity-90">
            <time dateTime={jourISO(aujourdHui)}>{dateLongue(aujourdHui)}</time>
          </p>
          <h1 id="titre-accueil" className="mt-1 text-2xl font-semibold tracking-tight">
            Bonjour{prenom && ` ${prenom}`} <span aria-hidden="true">👋</span>
          </h1>
          <p className="mt-2 max-w-md opacity-90">{resume}</p>
        </div>
        <AjoutEnUnePhrase exemple="Rencontré Julie, gérante de la boulangerie Maison Rivage à Montauban, veut un site pour le printemps" />
      </div>
    </section>
  )
}
