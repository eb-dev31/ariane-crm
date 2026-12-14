import { CheckCircleIcon, CircleDashedIcon, MinusCircleIcon, QuestionIcon } from '@phosphor-icons/react'

import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import {
  BONUS_PRIORITAIRE,
  LIBELLES_SIGNAL,
  PART_ADEQUATION,
  POINTS_PAR_SIGNAL,
  mentionProvisoire,
  type EtatCritere,
  type EvaluationOpportunite,
  type LigneDetailScore,
} from '@/lib/score'
import { cn } from '@/lib/utils'
import type { SignalPotentiel } from '@/types/database'
import Bloc from '@/components/commun/Bloc'

const ICONES: Record<EtatCritere, typeof CheckCircleIcon> = {
  rempli: CheckCircleIcon,
  non_rempli: MinusCircleIcon,
  inconnu: QuestionIcon,
  neutre: CircleDashedIcon,
}

/** Ce que dit chaque icône, pour les lecteurs d'écran (l'état n'est jamais porté par la couleur seule) */
const ETATS: Record<EtatCritere, string> = {
  rempli: 'rempli',
  non_rempli: 'non rempli',
  inconnu: 'ne compte pas, donnée inconnue',
  neutre: 'ne compte pas, tous les types cochés',
}

const SIGNAUX = Object.keys(LIBELLES_SIGNAL) as SignalPotentiel[]

/** Points maximum de chaque partie du score affiché : profil (60 % de l'adéquation) et échanges (4 signaux) */
const MAX_PROFIL = Math.round(PART_ADEQUATION * 100)
const MAX_ECHANGES = SIGNAUX.length * POINTS_PAR_SIGNAL

const formatPoints = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 })

interface DetailScoreProps {
  evaluation: EvaluationOpportunite
  /** Signaux cochés de la carte ; null : pas de carte, donc pas de potentiel à cocher */
  signaux: SignalPotentiel[] | null
  onSignaux?: (signaux: SignalPotentiel[]) => void
}

/**
 * Détail du score : barre en deux parties proportionnelles (profil sur 60, échanges sur 40),
 * puis l'adéquation critère par critère (« +3 / 3 ») et les 4 signaux de potentiel à cocher après un échange.
 */
export default function DetailScore({ evaluation, signaux, onSignaux }: DetailScoreProps) {
  const { adequation, offre, offreDevinee, potentiel } = evaluation
  const provisoire = mentionProvisoire(adequation)
  const profil = Math.round(PART_ADEQUATION * evaluation.score_adequation)

  return (
    <Bloc
      id="bloc-detail-score"
      titre="Détail du score"
      className="h-full"
      aDroite={
        <span className="font-semibold">
          {evaluation.score}
          <span className="font-normal text-muted-foreground"> / 100</span>
        </span>
      }
    >
      <BarreDeuxParties profil={profil} echanges={signaux ? potentiel : null} />
      {provisoire && <p className="mt-2 text-xs font-medium text-muted-foreground">{provisoire}</p>}

      <h3 className="mt-4 font-heading text-sm font-semibold">
        Adéquation
        {offre && (
          <span className="font-sans text-xs font-normal text-muted-foreground">
            {' '}
            · {offreDevinee ? 'offre la plus proche : ' : ''}
            {offre.nom}
          </span>
        )}
      </h3>
      {adequation.lignes.length === 0 ? (
        <p className="mt-1 text-sm text-muted-foreground">
          Définissez votre client idéal dans les paramètres pour calculer le score.
        </p>
      ) : (
        <ul className="mt-1.5 flex flex-col gap-1">
          {adequation.lignes.map((ligne) => (
            <LigneCritere key={ligne.id} ligne={ligne} />
          ))}
        </ul>
      )}

      {signaux && (
        <fieldset className="mt-4">
          <legend className="font-heading text-sm font-semibold">
            Potentiel{' '}
            <span className="font-sans text-xs font-normal text-muted-foreground">
              · +{POINTS_PAR_SIGNAL} points par signal
            </span>
          </legend>
          <div className="mt-1 grid grid-cols-2 gap-x-4">
            {SIGNAUX.map((signal) => {
              const id = `signal-${signal}`
              return (
                <div key={signal} className="flex min-h-8 items-center gap-2.5">
                  <Checkbox
                    id={id}
                    checked={signaux.includes(signal)}
                    onCheckedChange={(coche) =>
                      onSignaux?.(coche === true ? [...signaux, signal] : signaux.filter((s) => s !== signal))
                    }
                  />
                  <Label htmlFor={id} className="cursor-pointer text-sm leading-tight font-normal">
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

/** « ✓ Type de client ………… +3 / 3 » : le « +3 » prend la couleur quand le critère est rempli, « / 3 » reste gris */
function LigneCritere({ ligne }: { ligne: LigneDetailScore }) {
  const Icone = ICONES[ligne.etat]
  const rempli = ligne.etat === 'rempli'
  const compte = ligne.etat === 'rempli' || ligne.etat === 'non_rempli'
  return (
    <li className="flex items-center gap-2.5 text-sm" title={ligne.valeur}>
      <Icone aria-hidden="true" size={18} className={cn('shrink-0', rempli ? 'text-violet-texte' : 'text-muted-foreground')} />
      <span className="min-w-0 flex-1 truncate">
        {ligne.libelle}
        {ligne.prioritaire && (
          <span className="text-muted-foreground">
            {' '}
            ★<span className="sr-only"> valeur prioritaire, bonus de {BONUS_PRIORITAIRE} points</span>
          </span>
        )}
        <span className="sr-only"> : {ETATS[ligne.etat]}</span>
      </span>
      <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
        {compte ? (
          <>
            <span className={cn(rempli && 'font-semibold text-violet-texte')}>+{formatPoints.format(ligne.points)}</span> /{' '}
            {formatPoints.format(ligne.importance)}
            <span className="sr-only"> points</span>
          </>
        ) : (
          <span aria-hidden="true">– / {formatPoints.format(ligne.importance)}</span>
        )}
      </span>
    </li>
  )
}

/**
 * Barre en deux parties proportionnelles : 60 % de la largeur pour le profil (sur 60), 40 % pour les échanges
 * (sur 40), chacune remplie selon ses points. Dessous : « Profil 42 / 60 · Échanges 10 / 40 ».
 * echanges null : pas de carte, donc pas de signaux à cocher.
 */
function BarreDeuxParties({ profil, echanges }: { profil: number; echanges: number | null }) {
  return (
    <>
      <div aria-hidden="true" className="flex h-1.5 gap-1">
        <div className="h-full overflow-hidden rounded-full bg-secondary" style={{ width: `${MAX_PROFIL}%` }}>
          <div className="h-full rounded-full bg-violet" style={{ width: `${(profil / MAX_PROFIL) * 100}%` }} />
        </div>
        <div className="h-full overflow-hidden rounded-full bg-secondary" style={{ width: `${MAX_ECHANGES}%` }}>
          <div className="h-full rounded-full bg-rose" style={{ width: `${((echanges ?? 0) / MAX_ECHANGES) * 100}%` }} />
        </div>
      </div>
      <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="size-2 rounded-full bg-violet" />
          Profil <span className="font-semibold text-foreground tabular-nums">{profil} / {MAX_PROFIL}</span>
        </span>
        {echanges !== null && (
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="size-2 rounded-full bg-rose" />
            Échanges <span className="font-semibold text-foreground tabular-nums">{echanges} / {MAX_ECHANGES}</span>
          </span>
        )}
      </p>
    </>
  )
}
