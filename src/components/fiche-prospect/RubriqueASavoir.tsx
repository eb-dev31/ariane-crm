import { useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { LockSimpleIcon, PlusIcon } from '@phosphor-icons/react'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { nomContact } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { NoteASavoir } from '@/types/database'
import type { ContactFiche } from '@/types/vues'
import DialogueConfirmation from '@/components/commun/DialogueConfirmation'
import Rubrique from './Rubrique'

interface RubriqueASavoirProps {
  notes: NoteASavoir[]
  contacts: ContactFiche[]
  onAjouter: (texte: string, privee: boolean) => void
  onSupprimer: (id: string) => void
}

/** Notes regroupées : « Sur l'entreprise », puis « Sur Julie », « Sur Marc »… (groupes vides omis) */
function grouper(notes: NoteASavoir[], contacts: ContactFiche[]) {
  const groupes = [
    { cle: 'entreprise', titre: 'Sur l’entreprise', notes: notes.filter((n) => !n.contact_id) },
    ...contacts.map((c) => ({
      cle: c.id,
      titre: `Sur ${c.prenom?.trim() || nomContact(c)}`,
      notes: notes.filter((n) => n.contact_id === c.id),
    })),
  ]
  return groupes.filter((g) => g.notes.length > 0)
}

/**
 * Ce qu'il faut retenir sur l'entreprise ou ses contacts (préférences, contraintes, budget…), dans le bloc Entreprise.
 * Hauteur limitée : au-delà, « Voir plus » (pas de défilement dans un bloc). Une note privée n'est jamais envoyée à l'IA.
 */
export default function RubriqueASavoir({ notes, contacts, onAjouter, onSupprimer }: RubriqueASavoirProps) {
  const [aSupprimer, setASupprimer] = useState<NoteASavoir | null>(null)
  const [toutVoir, setToutVoir] = useState(false)
  const [deborde, setDeborde] = useState(false)
  const [saisie, setSaisie] = useState(false)
  const [texte, setTexte] = useState('')
  const [privee, setPrivee] = useState(false)
  const contenu = useRef<HTMLDivElement>(null)
  const groupes = grouper(notes, contacts)

  // Le contenu dépasse-t-il la hauteur maximale ? (« Voir plus » seulement dans ce cas)
  useLayoutEffect(() => {
    const element = contenu.current
    if (!element) return
    const mesurer = () => setDeborde(element.scrollHeight > element.clientHeight + 1)
    mesurer()
    const observateur = new ResizeObserver(mesurer)
    observateur.observe(element)
    return () => observateur.disconnect()
  }, [notes, toutVoir])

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
    <Rubrique
      id="rubrique-a-savoir"
      titre="À savoir"
      aDroite={
        <Button
          size="sm"
          variant="pointille"
          aria-label="Ajouter une information à savoir"
          aria-expanded={saisie}
          onClick={() => (saisie ? fermer() : setSaisie(true))}
        >
          <PlusIcon aria-hidden="true" size={12} />
          Ajouter
        </Button>
      }
    >
      {saisie && (
        <form
          onSubmit={enregistrer}
          onKeyDown={(e) => e.key === 'Escape' && fermer()}
          className="mb-4 flex flex-col gap-2"
        >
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
          <div className="flex min-h-10 items-center gap-3">
            <Checkbox id="saisie-a-savoir-privee" checked={privee} onCheckedChange={(v) => setPrivee(v === true)} />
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
        <p className="text-sm text-muted-foreground">
          Rien pour l’instant. Notez ici ce qui compte : préférences, contraintes, budget…
        </p>
      ) : (
        <div className="relative">
          {/* Le clavier arrive sur une note cachée : on déplie tout plutôt que de la laisser hors de vue */}
          <div
            ref={contenu}
            onFocus={() => deborde && setToutVoir(true)}
            className={cn('flex flex-col gap-4', !toutVoir && 'max-h-72 overflow-hidden')}
          >
            {groupes.map((groupe) => (
              <div key={groupe.cle}>
                <h4 className="text-xs font-semibold text-muted-foreground">{groupe.titre}</h4>
                <ul className="mt-1 divide-y divide-border">
                  {groupe.notes.map((note) => (
                    <li key={note.id} className="flex items-start gap-1 py-1 text-sm">
                      <p className="min-w-0 flex-1 py-1.5">
                        {note.texte}
                        {note.privee && (
                          <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-violet-pastel px-2 py-0.5 align-middle text-xs font-medium text-violet-texte">
                            <LockSimpleIcon aria-hidden="true" size={12} />
                            Privée
                          </span>
                        )}
                      </p>
                      {/* Corbeille retirée le 14 déc. (trop lourde) : la suppression reste prête (setASupprimer + confirmation),
                          son point d'entrée sera revu plus tard. */}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          {/* Fondu en bas quand le texte est coupé */}
          {deborde && !toutVoir && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-linear-to-t from-card" />
          )}
        </div>
      )}

      {(deborde || toutVoir) && (
        <Button variant="link" size="sm" className="mt-1 h-10 px-0" aria-expanded={toutVoir} onClick={() => setToutVoir(!toutVoir)}>
          {toutVoir ? 'Voir moins' : 'Voir plus'}
        </Button>
      )}
      <DialogueConfirmation
        ouvert={aSupprimer !== null}
        titre="Supprimer cette note ?"
        description={aSupprimer ? `« ${aSupprimer.texte} » sera définitivement supprimée.` : ''}
        action="Supprimer"
        onAnnuler={() => setASupprimer(null)}
        onConfirmer={() => {
          if (aSupprimer) onSupprimer(aSupprimer.id)
          setASupprimer(null)
        }}
      />
    </Rubrique>
  )
}
