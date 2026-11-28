import { Link } from 'react-router'
import { CaretRightIcon, MapPinIcon, PhoneIcon, VideoCameraIcon, type Icon } from '@phosphor-icons/react'

import Bloc from '@/components/commun/Bloc'
import { jourSemaineEtHeure } from '@/lib/dates'
import type { RendezVous } from '@/lib/tableau-de-bord'
import type { TypeEchange } from '@/types/database'

const MODES: Partial<Record<TypeEchange, { libelle: string; icone: Icon }>> = {
  visio: { libelle: 'Visio', icone: VideoCameraIcon },
  rdv_sur_place: { libelle: 'Sur place', icone: MapPinIcon },
  appel: { libelle: 'Téléphone', icone: PhoneIcon },
}

/** Les 3 prochains rendez-vous (échanges datés dans le futur), en violet pâle neutre : la couleur est réservée aux tâches */
export default function ProchainsRendezVous({ rendezVous }: { rendezVous: RendezVous[] }) {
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
                className="rounded-carte border-l-4 border-l-violet/30 bg-background p-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <time
                    dateTime={echange.date}
                    className="rounded-full bg-violet-pastel px-2.5 py-0.5 text-xs font-semibold text-violet-texte"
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
                  to={`/prospects/${opportunite.entreprise_id}`}
                  className="mt-1.5 inline-block font-semibold hover:underline"
                >
                  {opportunite.entreprise.nom}
                </Link>
                <p className="line-clamp-2 text-sm text-muted-foreground">{echange.resume}</p>
              </li>
            )
          })}
        </ul>
      )}
    </Bloc>
  )
}
