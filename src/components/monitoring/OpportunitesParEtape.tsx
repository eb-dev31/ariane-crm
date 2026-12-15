import Bloc from '@/components/commun/Bloc'
import type { EtapeCoulisses } from '@/hooks/useCoulisses'
import { COULEURS_ETAPE } from '@/lib/couleurs'
import { euros } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Etape } from '@/types/database'
import { LIBELLES_ETAPE } from '@/types/libelles'
import MiseAJour from './MiseAJour'

/** Les 4 premières colonnes du kanban : le « montant en jeu » */
const EN_JEU: Etape[] = ['a_contacter', 'contacte', 'en_discussion', 'proposition_envoyee']

/** Niveau métier : opportunités par étape (nombre et montant), dans les couleurs du kanban */
export default function OpportunitesParEtape({ etapes, majLe }: { etapes?: EtapeCoulisses[]; majLe?: Date }) {
  const max = Math.max(...(etapes ?? []).map((e) => e.nombre), 1)
  const enJeu = (etapes ?? []).filter((e) => EN_JEU.includes(e.etape))
  const total = enJeu.reduce((s, e) => s + e.nombre, 0)
  const montant = enJeu.reduce((s, e) => s + e.montant, 0)

  return (
    <Bloc id="coulisses-etapes" titre="Opportunités par étape" aDroite={<MiseAJour le={majLe} />} className="h-full">
      {!etapes ? (
        <p className="text-sm text-muted-foreground">Chargement…</p>
      ) : (
        <>
          <p className="-mt-2 mb-4 text-sm text-muted-foreground">
            {total} en cours · {euros(montant)} en jeu
          </p>
          <dl className="flex flex-1 flex-col justify-between gap-3">
            {etapes.map(({ etape, nombre, montant: m }) => (
              <div key={etape}>
                <div className="flex items-baseline justify-between gap-2 text-sm">
                  <dt className="flex items-center gap-2">
                    <span aria-hidden="true" className={cn('size-2.5 rounded-full', COULEURS_ETAPE[etape].pastille)} />
                    {LIBELLES_ETAPE[etape]}
                  </dt>
                  <dd className="tabular-nums">
                    <span className="font-semibold">{nombre}</span>
                    {m > 0 && <span className="ml-2 text-xs text-muted-foreground">{euros(m)}</span>}
                  </dd>
                </div>
                <div aria-hidden="true" className="mt-1 h-2 rounded-full bg-secondary">
                  <div
                    className={cn('h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none', COULEURS_ETAPE[etape].pastille)}
                    style={{ width: `${(nombre / max) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </dl>
        </>
      )}
    </Bloc>
  )
}
