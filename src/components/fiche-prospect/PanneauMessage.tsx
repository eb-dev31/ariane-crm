import { useState } from 'react'
import { PaperPlaneTiltIcon, SparkleIcon } from '@phosphor-icons/react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Textarea } from '@/components/ui/textarea'
import { nomContact } from '@/lib/format'
import type { ContactFiche } from '@/types/vues'
import type { OpportuniteDetaillee } from '@/types/vues'
import BoutonCopier from '@/components/commun/BoutonCopier'

const REECRITURES = ['Plus court', 'Plus chaleureux', 'Plus formel', 'Tutoyer']

interface PanneauMessageProps {
  ouvert: boolean
  onFermer: () => void
  opportunite: OpportuniteDetaillee
  contacts: ContactFiche[]
  signature: string
  onEnvoye: (message: { contact_id: string | null; angle: string; texte: string }) => void
}

/**
 * Brouillon proposé à l'ouverture.
 * Phase 1 : brouillon de la prochaine action s'il existe, sinon un modèle d'exemple.
 * Étape 5 : l'IA (Edge Function) proposera l'angle et le message à partir de l'offre, de la fiche et de l'historique.
 */
function brouillonInitial(opportunite: OpportuniteDetaillee, contact: ContactFiche | undefined, signature: string) {
  const action = opportunite.prochaineAction
  const prenom = contact?.prenom ?? ''
  return {
    angle: action?.contexte ?? 'L’angle d’approche sera proposé par l’IA, à partir de votre offre et de l’historique.',
    texte:
      action?.brouillon?.texte ??
      `Bonjour ${prenom},\n\n[Exemple : l’IA rédigera ici un message court, adapté à votre offre et à vos échanges.]\n\nBien à vous,\n${signature}`,
  }
}

export default function PanneauMessage(props: PanneauMessageProps) {
  return (
    <Sheet open={props.ouvert} onOpenChange={(ouvert) => !ouvert && props.onFermer()}>
      <SheetContent className="w-full gap-0 overflow-y-auto sm:max-w-lg">
        {/* Contenu remonté à chaque ouverture : on repart du brouillon proposé */}
        {props.ouvert && <Contenu {...props} />}
      </SheetContent>
    </Sheet>
  )
}

function Contenu({ opportunite, contacts, signature, onEnvoye }: PanneauMessageProps) {
  const [contactId, setContactId] = useState(opportunite.prochaineAction?.contact_id ?? contacts[0]?.id ?? '')
  const contact = contacts.find((c) => c.id === contactId)
  const [{ angle }] = useState(() => brouillonInitial(opportunite, contact, signature))
  const [texte, setTexte] = useState(() => brouillonInitial(opportunite, contact, signature).texte)

  return (
    <>
      <SheetHeader className="border-b border-border p-5">
        <SheetTitle className="flex items-center gap-2 text-lg">
          <SparkleIcon aria-hidden="true" className="text-ia" />
          Préparer un message
        </SheetTitle>
        <SheetDescription>
          Pour {contact ? nomContact(contact) : 'votre contact'} · {opportunite.entreprise.nom}. Rien n’est envoyé à votre
          place : copiez le message, envoyez-le depuis votre messagerie, puis marquez-le comme envoyé.
        </SheetDescription>
      </SheetHeader>

      <div className="flex flex-col gap-5 p-5">
        {contacts.length > 1 && (
          <div className="grid gap-1.5">
            <Label htmlFor="message-contact">Destinataire</Label>
            <Select value={contactId} onValueChange={setContactId}>
              <SelectTrigger id="message-contact" className="h-10! w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {contacts.map((c) => (
                  <SelectItem key={c.id} value={c.id} className="min-h-10">
                    {nomContact(c)}
                    {c.fonction && <span className="text-muted-foreground"> · {c.fonction}</span>}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        <section aria-labelledby="titre-angle" className="rounded-lg bg-ia/10 p-4">
          <h3 id="titre-angle" className="flex items-center gap-1.5 text-sm font-semibold">
            <SparkleIcon aria-hidden="true" className="text-ia" />
            Angle d’approche
          </h3>
          <p className="mt-1 text-sm">{angle}</p>
        </section>

        <div className="grid gap-1.5">
          <Label htmlFor="message-texte">Message</Label>
          <Textarea
            id="message-texte"
            value={texte}
            onChange={(e) => setTexte(e.target.value)}
            className="min-h-48 resize-y"
          />
        </div>

        <fieldset className="grid gap-2" aria-describedby="reecriture-bientot">
          <legend className="mb-2 text-sm font-medium">Réécrire</legend>
          <div className="flex flex-wrap gap-2">
            {REECRITURES.map((libelle) => (
              <Button key={libelle} variant="outline" className="h-10" disabled>
                {libelle}
              </Button>
            ))}
          </div>
          <Label htmlFor="message-info" className="sr-only">
            Ajouter une info
          </Label>
          <Input
            id="message-info"
            disabled
            placeholder="Ajouter une info (ex. : mentionner qu’on s’est vus au salon)"
            className="h-10"
          />
          <p id="reecriture-bientot" className="text-xs text-muted-foreground">
            La réécriture par l’IA arrive avec l’étape 5. En attendant, vous pouvez modifier le message à la main.
          </p>
        </fieldset>
      </div>

      <SheetFooter className="mt-auto flex-row flex-wrap justify-end gap-2 border-t border-border p-5">
        <BoutonCopier texte={texte} libelle="Copier le message" avecTexte variant="outline" />
        <Button
          className="h-10 gap-2 font-semibold"
          disabled={!texte.trim()}
          onClick={() => onEnvoye({ contact_id: contactId || null, angle, texte: texte.trim() })}
        >
          <PaperPlaneTiltIcon aria-hidden="true" />
          Marquer comme envoyé
        </Button>
      </SheetFooter>
    </>
  )
}
