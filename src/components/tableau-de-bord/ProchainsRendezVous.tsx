import { Link } from 'react-router'
import { useState } from 'react'
import { CaretRightIcon } from '@phosphor-icons/react'

import Bloc from '@/components/commun/Bloc'
import DialoguePlanifierRendezVous from '@/components/commun/DialoguePlanifierRendezVous'
import { Button } from '@/components/ui/button'
import { MODES_RENDEZ_VOUS as MODES } from '@/components/commun/ModesRendezVous'
import { COULEURS_ETAPE } from '@/lib/couleurs'
import { jourSemaineEtHeure } from '@/lib/dates'
import { cn } from '@/lib/utils'
import type { RendezVous } from '@/lib/tableau-de-bord'

/** Les 3 prochains rendez-vous (échanges datés dans le futur), en rose : la couleur de l'étape « En discussion » */
const ROSE = COULEURS_ETAPE.en_discussion

export default function ProchainsRendezVous({
  rendezVous,
  onAnnonce,
}: {
  rendezVous: RendezVous[]
  onAnnonce: (texte: string) => void
}) {
  const [planification, setPlanification] = useState(false)
  return (
    <Bloc
      id="bloc-rendez-vous"
      titre="Prochains rendez-vous"
      aDroite={
        <Link
          to="/rendez-vous"
          className="-mr-2 inline-flex h-10 items-center gap-1 rounded-full px-3 text-sm font-medium text-violet-texte hover:bg-accent"
        >
          Agenda
          <CaretRightIcon aria-hidden="true" size={16} />
        </Link>
      }
    >
      {rendezVous.length === 0 ? (
        <p className="text-sm text-muted-foreground">Aucun rendez-vous prévu pour l’instant.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {rendezVous.map(({ echange, opportunite }) => {
            const mode = MODES[echange.type]
            const Icone = mode?.icone
            return (
              <li
                key={echange.id}
                className={cn('rounded-carte border-l-4 bg-background p-3', ROSE.bordure)}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <time
                    dateTime={echange.date}
                    className={cn('rounded-full px-2.5 py-0.5 text-xs font-semibold', ROSE.etiquette)}
                  >
                    {jourSemaineEtHeure(echange.date)}
                  </time>
                  {mode && Icone && (
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <Icone aria-hidden="true" size={14} />
                      {mode.libelle}
                    </span>
                  )}
                </div>
                <Link
                  to={opportunite.lienFiche}
                  className="mt-1.5 inline-block font-semibold hover:underline"
                >
                  {opportunite.nom}
                </Link>
                <p className="line-clamp-2 text-sm text-muted-foreground">{echange.resume}</p>
              </li>
            )
          })}
        </ul>
      )}
      <Button size="sm" variant="pointille" className="mt-3 h-10 w-full" onClick={() => setPlanification(true)}>
        <span aria-hidden="true">+</span> Planifier un rendez-vous
      </Button>
      <DialoguePlanifierRendezVous ouvert={planification} onFermer={() => setPlanification(false)} onPlanifie={onAnnonce} />
    </Bloc>
  )
}
