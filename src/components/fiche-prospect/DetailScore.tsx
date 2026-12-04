import { CheckCircleIcon, MinusCircleIcon, QuestionIcon } from '@phosphor-icons/react'

import type { DetailScore as Detail, EtatCritere } from '@/lib/score'
import Bloc from '@/components/commun/Bloc'

const ICONES: Record<EtatCritere, typeof CheckCircleIcon> = {
  rempli: CheckCircleIcon,
  non_rempli: MinusCircleIcon,
  inconnu: QuestionIcon,
}

const TEXTES: Record<EtatCritere, string> = {
  rempli: 'Rempli',
  non_rempli: 'Non rempli',
  inconnu: 'Donnée inconnue, critère ignoré',
}

/** Détail du score critère par critère : rempli, non rempli ou ignoré (donnée inconnue), et les points selon l'importance */
export default function DetailScore({ detail }: { detail: Detail }) {
  return (
    <Bloc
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
        <div className="h-full rounded-full bg-linear-to-r from-violet to-rose" style={{ width: `${detail.score}%` }} />
      </div>

      {detail.lignes.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">
          Définissez votre client idéal dans les paramètres pour calculer le score.
        </p>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {detail.lignes.map((ligne) => {
            const Icone = ICONES[ligne.etat]
            return (
              <li key={ligne.id} className="flex items-start gap-2.5 text-sm">
                <Icone
                  aria-hidden="true"
                  className={ligne.etat === 'rempli' ? 'mt-0.5 shrink-0 text-ia' : 'mt-0.5 shrink-0 text-muted-foreground'}
                />
                <div className="min-w-0 flex-1">
                  <p className="font-medium">
                    {ligne.libelle} : {ligne.valeur}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {TEXTES[ligne.etat]} · importance {ligne.importance} sur 3
                  </p>
                </div>
                {ligne.etat === 'inconnu' ? (
                  <span className="shrink-0 text-muted-foreground">
                    <span aria-hidden="true">–</span>
                    <span className="sr-only">aucun point</span>
                  </span>
                ) : (
                  <span className="shrink-0 font-semibold tabular-nums">
                    +{ligne.points}
                    <span className="sr-only"> point{ligne.points > 1 ? 's' : ''}</span>
                  </span>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </Bloc>
  )
}
