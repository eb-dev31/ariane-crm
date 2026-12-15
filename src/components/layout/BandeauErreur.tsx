import { useSyncExternalStore } from 'react'
import { XIcon } from '@phosphor-icons/react'

import Alerte from '@/components/commun/Alerte'
import { Button } from '@/components/ui/button'
import { effacerErreur, erreurs } from '@/data/erreursDonnees'

/** Bandeau affiché en haut du contenu quand une lecture ou une écriture dans la base a échoué (alerte bloquante, rouge) */
export default function BandeauErreur() {
  const message = useSyncExternalStore(erreurs.sAbonner, erreurs.lire)
  if (!message) return null
  return (
    <Alerte
      genre="bloquant"
      role="alert"
      className="mb-4 items-center py-1.5"
      actions={
        <Button variant="ghost" size="icon" className="size-10 shrink-0" aria-label="Fermer le message" onClick={effacerErreur}>
          <XIcon aria-hidden="true" weight="bold" />
        </Button>
      }
    >
      {message}
    </Alerte>
  )
}
