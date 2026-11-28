import Bloc from '@/components/commun/Bloc'
import { plageSemaine } from '@/lib/dates'
import { euros } from '@/lib/format'
import type { SemaineMontant } from '@/lib/tableau-de-bord'
import type { Etape } from '@/types/database'
import { LIBELLES_ETAPE } from '@/types/libelles'
import { COULEURS_ETAPE } from '@/lib/couleurs'
import { cn } from '@/lib/utils'

interface EvolutionProps {
  semaines: SemaineMontant[]
  repartition: { etape: Etape; nombre: number }[]
}

/** Montant en jeu : 4 barres verticales en dégradé violet, valeur au-dessus de chaque barre */
function MontantParSemaine({ semaines }: { semaines: SemaineMontant[] }) {
  const max = Math.max(...semaines.map((s) => s.montant), 1)
  return (
    <figure aria-labelledby="titre-montant-semaines" className="flex flex-col">
      <figcaption id="titre-montant-semaines" className="text-sm font-semibold">
        Montant en jeu · 4 dernières semaines
      </figcaption>

      {/* Graphique visuel ; le tableau caché juste après donne les mêmes chiffres aux lecteurs d'écran */}
      <div aria-hidden="true" className="mt-4 grid min-h-44 flex-1 grid-cols-4 items-end gap-3 border-b border-border sm:gap-6">
        {semaines.map((s) => (
          <div key={s.debut.toISOString()} className="flex h-full flex-col items-center justify-end gap-1.5">
            <span className="text-xs font-semibold whitespace-nowrap tabular-nums">{euros(s.montant)}</span>
            <div
              className="w-full max-w-14 rounded-t-xl bg-linear-to-t from-violet-texte to-violet"
              style={{ height: `${Math.max((s.montant / max) * 100, s.montant > 0 ? 2 : 0)}%` }}
            />
          </div>
        ))}
      </div>
      <div aria-hidden="true" className="mt-2 grid h-4 grid-cols-4 gap-3 text-center text-xs leading-4 text-muted-foreground sm:gap-6">
        {semaines.map((s) => (
          <span key={s.debut.toISOString()} className={s.enCours ? 'font-semibold text-foreground' : undefined}>
            {s.enCours ? 'Cette semaine' : plageSemaine(s.debut, s.fin)}
          </span>
        ))}
      </div>

      <table className="sr-only">
        <caption>Montant en jeu à la fin de chaque semaine</caption>
        <thead>
          <tr>
            <th scope="col">Semaine</th>
            <th scope="col">Montant en jeu</th>
          </tr>
        </thead>
        <tbody>
          {semaines.map((s) => (
            <tr key={s.debut.toISOString()}>
              <th scope="row">{s.enCours ? 'Cette semaine' : `Semaine du ${plageSemaine(s.debut, s.fin)}`}</th>
              <td>{euros(s.montant)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}

/** Répartition par étape : une barre par étape dans la couleur du kanban, libellé et nombre affichés, aucun pourcentage */
function RepartitionParEtape({ repartition }: { repartition: EvolutionProps['repartition'] }) {
  const max = Math.max(...repartition.map((r) => r.nombre), 1)
  const total = repartition.reduce((s, r) => s + r.nombre, 0)
  return (
    <section aria-labelledby="titre-repartition" className="flex flex-col lg:pb-6">
      <div className="flex items-baseline justify-between gap-2">
        <h3 id="titre-repartition" className="text-sm font-semibold">
          Opportunités par étape
        </h3>
        <span className="text-xs text-muted-foreground">
          {total} en cours
        </span>
      </div>
      <dl className="mt-4 flex flex-1 flex-col justify-between gap-3">
        {repartition.map(({ etape, nombre }) => (
          <div key={etape}>
            <div className="flex items-baseline justify-between gap-2 text-sm">
              <dt className="flex items-center gap-2">
                <span aria-hidden="true" className={cn('size-2.5 rounded-full', COULEURS_ETAPE[etape].pastille)} />
                {LIBELLES_ETAPE[etape]}
              </dt>
              <dd className="font-semibold tabular-nums">{nombre}</dd>
            </div>
            <div aria-hidden="true" className="mt-1 h-2 rounded-full bg-secondary">
              <div className={cn('h-full rounded-full', COULEURS_ETAPE[etape].pastille)} style={{ width: `${(nombre / max) * 100}%` }} />
            </div>
          </div>
        ))}
      </dl>
    </section>
  )
}

export default function Evolution({ semaines, repartition }: EvolutionProps) {
  return (
    <Bloc id="bloc-evolution" titre="Évolution" className="h-full">
      <div className="grid flex-1 gap-8 lg:grid-cols-[3fr_2fr]">
        <MontantParSemaine semaines={semaines} />
        <RepartitionParEtape repartition={repartition} />
      </div>
    </Bloc>
  )
}
