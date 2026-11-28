import { useSyncExternalStore } from 'react'
import { WarningIcon, XIcon } from '@phosphor-icons/react'

import { Button } from '@/components/ui/button'
import { effacerErreur, erreurs } from '@/data/erreursDonnees'

/** Bandeau affiché en haut du contenu quand une lecture ou une écriture dans la base a échoué */
export default function BandeauErreur() {
  const message = useSyncExternalStore(erreurs.sAbonner, erreurs.lire)
  if (!message) return null
  return (
    <div role="alert" className="mb-4 flex items-center gap-3 rounded-carte bg-rose-pastel px-4 py-2 text-sm text-rose-texte">
      <WarningIcon aria-hidden="true" className="shrink-0" />
      <p className="flex-1">{message}</p>
      <Button variant="ghost" size="icon" className="size-10 shrink-0" aria-label="Fermer le message" onClick={effacerErreur}>
        <XIcon aria-hidden="true" weight="bold" />
      </Button>
    </div>
  )
}
