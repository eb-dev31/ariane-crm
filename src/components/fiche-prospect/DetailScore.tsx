import { CheckCircleIcon, MinusCircleIcon } from '@phosphor-icons/react'

import type { DetailScore as Detail } from '@/lib/score'
import BlocFiche from './BlocFiche'

/** Détail du score critère par critère : rempli ou non, et les points rapportés selon l'importance */
export default function DetailScore({ detail }: { detail: Detail }) {
  return (
    <BlocFiche
      id="bloc-detail-score"
      titre="Détail du score"
      aDroite={
        <span className="font-semibold">
          {detail.score}
          <span className="font-normal text-muted-foreground"> / 100</span>
        </span>
      }
    >
      <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-secondary">
        <div className="h-full rounded-full bg-ia" style={{ width: `${detail.score}%` }} />
      </div>

      {detail.lignes.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">
          Définissez votre client idéal dans les paramètres pour calculer le score.
        </p>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {detail.lignes.map((ligne) => {
            const Icone = ligne.rempli ? CheckCircleIcon : MinusCircleIcon
            return (
              <li key={ligne.id} className="flex items-start gap-2.5 text-sm">
                <Icone
                  aria-hidden="true"
                  weight={ligne.rempli ? 'fill' : 'regular'}
                  className={ligne.rempli ? 'mt-0.5 shrink-0 text-ia' : 'mt-0.5 shrink-0 text-muted-foreground'}
                />
                <div className="min-w-0 flex-1">
                  <p className="font-medium">
                    {ligne.libelle} : {ligne.valeur}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {ligne.rempli ? 'Rempli' : 'Non rempli'} · importance {ligne.importance} sur 3
                  </p>
                </div>
                <span className="shrink-0 font-semibold tabular-nums">
                  +{ligne.points}
                  <span className="sr-only"> point{ligne.points > 1 ? 's' : ''}</span>
                </span>
              </li>
            )
          })}
        </ul>
      )}
    </BlocFiche>
  )
}
