import { useState, type FormEvent } from 'react'
import { PlusIcon } from '@phosphor-icons/react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { nomContact } from '@/lib/format'
import type { Contact, NoteASavoir } from '@/types/database'
import BlocFiche from './BlocFiche'

const NOMBRE_VISIBLE = 3

interface BlocASavoirProps {
  notes: NoteASavoir[]
  contacts: Contact[]
  onAjouter: (texte: string) => void
}

/** Ce qu'il faut retenir sur l'entreprise ou un contact (préférences, contraintes, budget…) */
export default function BlocASavoir({ notes, contacts, onAjouter }: BlocASavoirProps) {
  const [toutVoir, setToutVoir] = useState(false)
  const [saisie, setSaisie] = useState(false)
  const [texte, setTexte] = useState('')
  const visibles = toutVoir ? notes : notes.slice(0, NOMBRE_VISIBLE)

  function enregistrer(evenement: FormEvent) {
    evenement.preventDefault()
    if (!texte.trim()) return
    onAjouter(texte.trim())
    setTexte('')
    setSaisie(false)
  }

  return (
    <BlocFiche
      id="bloc-a-savoir"
      titre="À savoir"
      aDroite={
        <Button
          variant="ghost"
          size="icon"
          className="size-10"
          aria-label="Ajouter une information à savoir"
          aria-expanded={saisie}
          onClick={() => setSaisie(!saisie)}
        >
          <PlusIcon aria-hidden="true" />
        </Button>
      }
    >
      {saisie && (
        <form onSubmit={enregistrer} className="mb-4 flex gap-2">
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
          <Button type="submit" variant="outline" className="h-10">
            Ajouter
          </Button>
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
                <span className="rounded bg-secondary px-1.5 py-0.5 text-xs font-medium">
                  {contact ? nomContact(contact) : 'Entreprise'}
                </span>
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
    </BlocFiche>
  )
}
