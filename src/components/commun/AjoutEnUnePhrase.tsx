import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { ArrowCircleRightIcon, SparkleIcon } from '@phosphor-icons/react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import DialogueAjoutPhrase from './DialogueAjoutPhrase'

export const ID_AJOUT_UNE_PHRASE = 'ajout-une-phrase'

/**
 * Champ « Ajouter un prospect en une phrase » (F1) + bouton principal « Ajouter ».
 * La phrase part à l'IA (Edge Function « ajout-une-phrase ») ; la fiche proposée s'ouvre pour validation.
 */
export default function AjoutEnUnePhrase({ exemple }: { exemple: string }) {
  const [phrase, setPhrase] = useState('')
  const [envoyee, setEnvoyee] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [ajout, setAjout] = useState<{ nom: string; chemin: string } | null>(null)

  function envoyer(evenement: FormEvent) {
    evenement.preventDefault()
    setAjout(null)
    if (!phrase.trim()) {
      setMessage('Écrivez ou dictez une phrase sur votre prospect, par exemple qui vous avez rencontré et pourquoi.')
      return
    }
    setMessage('')
    setEnvoyee(phrase.trim())
  }

  return (
    <>
      {/* La fenêtre reste hors du formulaire : sinon son propre « Valider » remonterait jusqu'ici (portail React) */}
      <form
        onSubmit={envoyer}
        className="rounded-[1.75rem] border border-transparent bg-card p-2 text-foreground shadow-md"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <label htmlFor={ID_AJOUT_UNE_PHRASE} className="sr-only">
              Ajouter un prospect en une phrase
            </label>
            <SparkleIcon
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ia"
            />
            <Input
              id={ID_AJOUT_UNE_PHRASE}
              value={phrase}
              onChange={(e) => setPhrase(e.target.value)}
              maxLength={2000}
              placeholder={`Ajouter un prospect en une phrase. Ex. : ${exemple}`}
              className="h-12 rounded-full border-transparent bg-transparent pl-11 text-[1rem] shadow-none focus-visible:border-ring md:text-sm"
            />
          </div>
          <Button type="submit" className="h-12 px-6 font-semibold">
            Ajouter
          </Button>
        </div>
        <div aria-live="polite" className="px-3 text-sm text-muted-foreground">
          {message && <p className="pt-2">{message}</p>}
          {ajout && (
            <p className="flex flex-wrap items-center gap-x-3 pt-2">
              <span>{ajout.nom} est ajouté à vos prospects.</span>
              <Button asChild size="sm" variant="link" className="h-10 px-0!">
                <Link to={ajout.chemin}>
                  <ArrowCircleRightIcon aria-hidden="true" />
                  <span>Ouvrir la fiche</span>
                </Link>
              </Button>
            </p>
          )}
        </div>
      </form>

      <DialogueAjoutPhrase
        phrase={envoyee}
        onFermer={() => setEnvoyee(null)}
        onEnregistree={(nom, chemin) => {
          setEnvoyee(null)
          setPhrase('')
          setAjout({ nom, chemin })
        }}
      />
    </>
  )
}
