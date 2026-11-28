import { useState, type FormEvent } from 'react'
import { LockSimpleIcon, PlusCircleIcon } from '@phosphor-icons/react'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { nomContact } from '@/lib/format'
import type { NoteASavoir } from '@/types/database'
import type { ContactFiche } from '@/types/vues'
import Bloc from '@/components/commun/Bloc'

const NOMBRE_VISIBLE = 3

interface BlocASavoirProps {
  notes: NoteASavoir[]
  contacts: ContactFiche[]
  onAjouter: (texte: string, privee: boolean) => void
}

/**
 * Ce qu'il faut retenir sur l'entreprise ou un contact (préférences, contraintes, budget…).
 * Une note privée n'est jamais envoyée à l'IA.
 */
export default function BlocASavoir({ notes, contacts, onAjouter }: BlocASavoirProps) {
  const [toutVoir, setToutVoir] = useState(false)
  const [saisie, setSaisie] = useState(false)
  const [texte, setTexte] = useState('')
  const [privee, setPrivee] = useState(false)
  const visibles = toutVoir ? notes : notes.slice(0, NOMBRE_VISIBLE)

  /** Referme le formulaire et oublie la saisie */
  function fermer() {
    setTexte('')
    setPrivee(false)
    setSaisie(false)
  }

  function enregistrer(evenement: FormEvent) {
    evenement.preventDefault()
    // Rien de saisi : on referme simplement le formulaire
    if (texte.trim()) onAjouter(texte.trim(), privee)
    fermer()
  }

  return (
    <Bloc
      id="bloc-a-savoir"
      titre="À savoir"
      aDroite={
        <Button
          variant="ghost"
          size="icon"
          className="size-10"
          aria-label="Ajouter une information à savoir"
          aria-expanded={saisie}
          onClick={() => (saisie ? fermer() : setSaisie(true))}
        >
          <PlusCircleIcon aria-hidden="true" />
        </Button>
      }
    >
      {saisie && (
        <form
          onSubmit={enregistrer}
          onKeyDown={(e) => e.key === 'Escape' && fermer()}
          className="mb-4 flex flex-col gap-2"
        >
          <div className="flex gap-2">
            <label htmlFor="saisie-a-savoir" className="sr-only">
              Information à retenir
            </label>
            <Input
              id="saisie-a-savoir"
              autoFocus
              value={texte}
              onChange={(e) => setTexte(e.target.value)}
              placeholder="Ex. : préfère être appelée le matin"
              className="h-10"
            />
          </div>
          <div className="flex min-h-10 items-center gap-3">
            <Checkbox
              id="saisie-a-savoir-privee"
              checked={privee}
              onCheckedChange={(v) => setPrivee(v === true)}
            />
            <Label htmlFor="saisie-a-savoir-privee" className="font-normal">
              Note privée (jamais envoyée à l’IA)
            </Label>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" size="sm" variant="outline" onClick={fermer}>
              Annuler
            </Button>
            <Button type="submit" size="sm">
              Ajouter
            </Button>
          </div>
        </form>
      )}

      {notes.length === 0 ? (
        <p className="text-sm text-muted-foreground">Rien pour l’instant. Notez ici ce qui compte : préférences, contraintes, budget…</p>
      ) : (
        <ul className="divide-y divide-border">
          {visibles.map((note) => {
            const contact = contacts.find((c) => c.id === note.contact_id)
            return (
              <li key={note.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded bg-secondary px-1.5 py-0.5 text-xs font-medium">
                    {contact ? nomContact(contact) : 'Entreprise'}
                  </span>
                  {note.privee && (
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <LockSimpleIcon aria-hidden="true" size={12} />
                      Privée
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-sm">{note.texte}</p>
              </li>
            )
          })}
        </ul>
      )}

      {notes.length > NOMBRE_VISIBLE && (
        <Button variant="ghost" className="mt-3 h-10 self-start px-2" onClick={() => setToutVoir(!toutVoir)}>
          {toutVoir ? 'Voir moins' : `Voir tout (${notes.length})`}
        </Button>
      )}
    </Bloc>
  )
}
