import { Link } from 'react-router'
import { PlusIcon } from '@phosphor-icons/react'

import Bloc from '@/components/commun/Bloc'
import { Button } from '@/components/ui/button'
import type { Piste } from '@/lib/tableau-de-bord'
import { LIBELLES_ETAPE, LIBELLES_TYPE_ACTION } from '@/types/libelles'

interface PistesEnAttenteProps {
  pistes: Piste[]
  delaiJours: number
  onAjouter: (piste: Piste) => void
}

/** Prospects sans nouvelles depuis le délai réglé, et actions reportées */
export default function PistesEnAttente({ pistes, delaiJours, onAjouter }: PistesEnAttenteProps) {
  return (
    <Bloc id="bloc-pistes" titre="Pistes en attente">
      {pistes.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Aucune piste en attente : tous vos prospects ont eu des nouvelles depuis moins de {delaiJours} jours.
        </p>
      ) : (
        <ul className="divide-y divide-border">
          {pistes.map((piste) => {
            const { opportunite } = piste
            const cle = piste.genre === 'reportee' ? piste.action.id : opportunite.id
            return (
              <li key={cle} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <div className="min-w-0 flex-1">
                  <Link to={`/prospects/${opportunite.entreprise_id}`} className="font-semibold hover:underline">
                    {opportunite.entreprise.nom}
                  </Link>
                  <p className="text-sm text-muted-foreground">
                    {LIBELLES_ETAPE[opportunite.etape]} ·{' '}
                    {piste.genre === 'silence'
                      ? `sans nouvelles depuis ${piste.joursSansNouvelles} jours`
                      : `action reportée (${LIBELLES_TYPE_ACTION[piste.action.type].toLowerCase()})`}
                  </p>
                </div>
                <Button
                  variant="outline"
                  className="h-10 shrink-0 gap-1.5 px-3"
                  aria-label={`Ajouter ${opportunite.entreprise.nom} à aujourd’hui`}
                  onClick={() => onAjouter(piste)}
                >
                  <PlusIcon aria-hidden="true" />
                  <span className="hidden sm:inline xl:hidden 2xl:inline">Ajouter à aujourd’hui</span>
                  <span className="sm:hidden xl:inline 2xl:hidden">Aujourd’hui</span>
                </Button>
              </li>
            )
          })}
        </ul>
      )}
    </Bloc>
  )
}
