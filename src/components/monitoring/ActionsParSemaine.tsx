import Bloc from '@/components/commun/Bloc'
import type { SemaineCoulisses } from '@/hooks/useCoulisses'
import { lireJour, plageSemaine } from '@/lib/dates'
import MiseAJour from './MiseAJour'

function bornes(semaine: string) {
  const debut = lireJour(semaine)
  const fin = new Date(debut)
  fin.setDate(fin.getDate() + 6)
  return { debut, fin }
}

/** Niveau métier : actions faites par semaine (8 semaines), barres verticales + tableau pour les lecteurs d'écran */
export default function ActionsParSemaine({ semaines, majLe }: { semaines?: SemaineCoulisses[]; majLe?: Date }) {
  const max = Math.max(...(semaines ?? []).map((s) => s.faites), 1)
  const derniere = semaines?.at(-1)?.semaine
  const libelle = (s: SemaineCoulisses) => {
    const { debut, fin } = bornes(s.semaine)
    return s.semaine === derniere ? 'Cette semaine' : plageSemaine(debut, fin)
  }

  return (
    <Bloc id="coulisses-semaines" titre="Actions faites par semaine" aDroite={<MiseAJour le={majLe} />} className="h-full">
      {!semaines ? (
        <p className="text-sm text-muted-foreground">Chargement…</p>
      ) : (
        <figure aria-labelledby="coulisses-semaines" className="flex flex-1 flex-col">
          {/* Graphique visuel ; le tableau caché donne les mêmes chiffres aux lecteurs d'écran */}
          <div
            aria-hidden="true"
            className="grid min-h-48 flex-1 items-end gap-2 border-b border-border sm:gap-4"
            style={{ gridTemplateColumns: `repeat(${semaines.length}, minmax(0, 1fr))` }}
          >
            {semaines.map((s) => (
              <div key={s.semaine} className="flex h-full flex-col items-center justify-end gap-1.5">
                <span className="text-xs font-semibold tabular-nums">{s.faites}</span>
                <div
                  className="w-full max-w-12 rounded-t-xl bg-linear-to-t from-violet-texte to-violet transition-[height] duration-500 motion-reduce:transition-none"
                  style={{ height: `${Math.max((s.faites / max) * 100, s.faites > 0 ? 2 : 0)}%` }}
                />
              </div>
            ))}
          </div>
          <div
            aria-hidden="true"
            className="mt-2 grid gap-2 text-center text-xs leading-4 text-muted-foreground sm:gap-4"
            style={{ gridTemplateColumns: `repeat(${semaines.length}, minmax(0, 1fr))` }}
          >
            {semaines.map((s) => (
              <span key={s.semaine} className={s.semaine === derniere ? 'font-semibold text-foreground' : undefined}>
                {libelle(s)}
              </span>
            ))}
          </div>

          <table className="sr-only">
            <caption>Actions faites par semaine</caption>
            <thead>
              <tr>
                <th scope="col">Semaine</th>
                <th scope="col">Actions faites</th>
              </tr>
            </thead>
            <tbody>
              {semaines.map((s) => (
                <tr key={s.semaine}>
                  <th scope="row">{s.semaine === derniere ? 'Cette semaine' : `Semaine du ${libelle(s)}`}</th>
                  <td>{s.faites}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </figure>
      )}
    </Bloc>
  )
}
