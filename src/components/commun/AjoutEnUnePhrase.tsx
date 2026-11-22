import { useState, type FormEvent } from 'react'
import { ArrowRightIcon, SparkleIcon } from '@phosphor-icons/react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export const ID_AJOUT_UNE_PHRASE = 'ajout-une-phrase'

/**
 * Champ « Ajouter un prospect en une phrase » (F1) + bouton principal « Ajouter ».
 * Phase 1 : visuel seulement. Étape 5 : la phrase part à l'IA (Edge Function) et ouvre la fiche à valider.
 */
export default function AjoutEnUnePhrase({ exemple }: { exemple: string }) {
  const [phrase, setPhrase] = useState('')
  const [message, setMessage] = useState('')

  function envoyer(evenement: FormEvent) {
    evenement.preventDefault()
    if (!phrase.trim()) {
      setMessage('Écrivez ou dictez une phrase sur votre prospect, par exemple qui vous avez rencontré et pourquoi.')
      return
    }
    setMessage('L’ajout en une phrase sera branché à l’IA prochainement. Votre phrase n’a pas été enregistrée.')
  }

  return (
    <form onSubmit={envoyer} className="rounded-lg border border-border bg-card p-2 shadow-xs">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <label htmlFor={ID_AJOUT_UNE_PHRASE} className="sr-only">
            Ajouter un prospect en une phrase
          </label>
          <SparkleIcon
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ia"
          />
          <Input
            id={ID_AJOUT_UNE_PHRASE}
            value={phrase}
            onChange={(e) => setPhrase(e.target.value)}
            placeholder={`Ajouter un prospect en une phrase. Ex. : ${exemple}`}
            className="h-11 border-transparent bg-transparent pl-10 text-base shadow-none focus-visible:border-ring md:text-sm"
          />
        </div>
        <Button type="submit" className="h-11 px-5 font-semibold">
          Ajouter
          <ArrowRightIcon aria-hidden="true" />
        </Button>
      </div>
      <p aria-live="polite" className="px-3 text-sm text-muted-foreground">
        {message && <span className="block pt-2">{message}</span>}
      </p>
    </form>
  )
}
