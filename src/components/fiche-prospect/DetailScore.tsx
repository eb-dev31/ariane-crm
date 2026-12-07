import { CheckCircleIcon, CircleDashedIcon, MinusCircleIcon, QuestionIcon } from '@phosphor-icons/react'

import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import {
  LIBELLES_SIGNAL,
  POINTS_PAR_SIGNAL,
  mentionProvisoire,
  type EtatCritere,
  type EvaluationOpportunite,
} from '@/lib/score'
import type { SignalPotentiel } from '@/types/database'
import Bloc from '@/components/commun/Bloc'

const ICONES: Record<EtatCritere, typeof CheckCircleIcon> = {
  rempli: CheckCircleIcon,
  non_rempli: MinusCircleIcon,
  inconnu: QuestionIcon,
  neutre: CircleDashedIcon,
}

const TEXTES: Record<EtatCritere, string> = {
  rempli: 'Rempli',
  non_rempli: 'Non rempli',
  inconnu: 'Donnée inconnue, critère ignoré',
  neutre: 'Tous les types cochés, critère ignoré',
}

const SIGNAUX = Object.keys(LIBELLES_SIGNAL) as SignalPotentiel[]

/** Points avec une virgule (une valeur acceptée rapporte la moitié : 1,5) */
const formatPoints = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 })

function texteEtat(ligne: { etat: EtatCritere; prioritaire: boolean }): string {
  if (ligne.etat === 'rempli' && !ligne.prioritaire) return 'Rempli par une valeur acceptée (moitié des points)'
  return TEXTES[ligne.etat]
}

interface DetailScoreProps {
  evaluation: EvaluationOpportunite
  /** Signaux cochés de la carte ; null : pas de carte, donc pas de potentiel à cocher */
  signaux: SignalPotentiel[] | null
  onSignaux?: (signaux: SignalPotentiel[]) => void
}

/**
 * Détail du score : l'offre utilisée, l'adéquation critère par critère (rempli, non rempli ou ignoré
 * faute de donnée) et les 4 signaux de potentiel à cocher après un échange.
 */
export default function DetailScore({ evaluation, signaux, onSignaux }: DetailScoreProps) {
  const { adequation, offre, offreDevinee, potentiel } = evaluation
  const provisoire = mentionProvisoire(adequation)

  return (
    <Bloc
      id="bloc-detail-score"
      titre="Détail du score"
      aDroite={
        <span className="font-semibold">
          {evaluation.score}
          <span className="font-normal text-muted-foreground"> / 100</span>
        </span>
      }
    >
      <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-secondary">
        <div className="h-full rounded-full bg-linear-to-r from-violet to-rose" style={{ width: `${evaluation.score}%` }} />
      </div>
      {provisoire && <p className="mt-2 text-xs font-medium text-muted-foreground">{provisoire}</p>}
      <p className="mt-2 text-xs text-muted-foreground">
        60 % de l’adéquation ({evaluation.score_adequation}/100)
        {signaux ? ` + ${potentiel} points de potentiel` : ''}
      </p>

      <h3 className="mt-4 font-heading text-sm font-semibold">Adéquation</h3>
      {offre && (
        <p className="text-xs text-muted-foreground">
          {offreDevinee ? 'Offre la plus proche' : 'Offre'} : {offre.nom}
        </p>
      )}
      {adequation.lignes.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">
          Définissez votre client idéal dans les paramètres pour calculer le score.
        </p>
      ) : (
        <ul className="mt-3 flex flex-col gap-3">
          {adequation.lignes.map((ligne) => {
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
                    {texteEtat(ligne)} · {formatPoints.format(ligne.importance)} point{ligne.importance > 1 ? 's' : ''} possible{ligne.importance > 1 ? 's' : ''}
                  </p>
                </div>
                {ligne.etat === 'inconnu' || ligne.etat === 'neutre' ? (
                  <span className="shrink-0 text-muted-foreground">
                    <span aria-hidden="true">–</span>
                    <span className="sr-only">aucun point</span>
                  </span>
                ) : (
                  <span className="shrink-0 font-semibold tabular-nums">
                    +{formatPoints.format(ligne.points)}
                    <span className="sr-only"> point{ligne.points > 1 ? 's' : ''}</span>
                  </span>
                )}
              </li>
            )
          })}
        </ul>
      )}

      {signaux && (
        <fieldset className="mt-5">
          <legend className="font-heading text-sm font-semibold">Potentiel</legend>
          <p className="text-xs text-muted-foreground">
            À cocher après un échange · +{POINTS_PAR_SIGNAL} points par signal
          </p>
          <div className="mt-1 flex flex-col">
            {SIGNAUX.map((signal) => {
              const id = `signal-${signal}`
              return (
                <div key={signal} className="flex min-h-10 items-center gap-3">
                  <Checkbox
                    id={id}
                    checked={signaux.includes(signal)}
                    onCheckedChange={(coche) =>
                      onSignaux?.(coche === true ? [...signaux, signal] : signaux.filter((s) => s !== signal))
                    }
                  />
                  <Label htmlFor={id} className="font-normal">
                    {LIBELLES_SIGNAL[signal]}
                  </Label>
                </div>
              )
            })}
          </div>
        </fieldset>
      )}
    </Bloc>
  )
}
