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

/** Les 3 prochains rendez-vous (échanges datés dans le futur) */
export default function ProchainsRendezVous({ rendezVous }: { rendezVous: RendezVous[] }) {
  return (
    <Bloc
      id="bloc-rendez-vous"
      titre="Prochains rendez-vous"
      aDroite={
        <Link
          to="/rendez-vous"
          className="-mr-2 inline-flex h-10 items-center gap-1 rounded-md px-2 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          Agenda
          <CaretRightIcon aria-hidden="true" size={16} />
        </Link>
      }
    >
      {rendezVous.length === 0 ? (
        <p className="text-sm text-muted-foreground">Aucun rendez-vous prévu pour l’instant.</p>
      ) : (
        <ul className="divide-y divide-border">
          {rendezVous.map(({ echange, opportunite }) => {
            const mode = MODES[echange.type]
            const Icone = mode?.icone
            return (
              <li key={echange.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <time dateTime={echange.date} className="rounded-md bg-secondary px-2 py-0.5 text-xs font-semibold">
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
