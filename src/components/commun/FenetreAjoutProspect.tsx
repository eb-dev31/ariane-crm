import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { SparkleIcon } from '@phosphor-icons/react'

import { Button } from '@/components/ui/button'
import { Dialog, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import ContenuDialogue, { PiedDialogue } from './ContenuDialogue'
import DialogueAjoutPhrase from './DialogueAjoutPhrase'

const EXEMPLE = 'Rencontré Julie, gérante de la boulangerie Maison Rivage à Montauban, veut un site pour le printemps'

interface FenetreAjoutProspectProps {
  ouverte: boolean
  onFermer: () => void
}

/**
 * Ajout d'un prospect depuis n'importe quelle page (bouton de la barre du haut, touche N) :
 * une fenêtre pour écrire la phrase, puis la même vérification que sur le tableau de bord (DialogueAjoutPhrase).
 * Une fois la fiche validée, on l'ouvre.
 */
export default function FenetreAjoutProspect({ ouverte, onFermer }: FenetreAjoutProspectProps) {
  const [phrase, setPhrase] = useState('')
  const [erreur, setErreur] = useState('')
  const [envoyee, setEnvoyee] = useState<string | null>(null)
  const naviguer = useNavigate()

  function fermer() {
    setErreur('')
    onFermer()
  }

  function envoyer(evenement: FormEvent) {
    evenement.preventDefault()
    if (!phrase.trim()) {
      setErreur('Écrivez ou dictez une phrase sur votre prospect, par exemple qui vous avez rencontré et pourquoi.')
      return
    }
    setErreur('')
    setEnvoyee(phrase.trim())
    onFermer()
  }

  return (
    <>
      <Dialog open={ouverte} onOpenChange={(o) => !o && fermer()}>
        <ContenuDialogue taille="m">
          <form onSubmit={envoyer} noValidate className="grid gap-5">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <SparkleIcon aria-hidden="true" className="text-ia" />
                Ajouter un prospect
              </DialogTitle>
              <DialogDescription>
                Décrivez-le en une phrase : l’IA prépare la fiche, vous la vérifiez avant de l’enregistrer.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-1.5">
              <Label htmlFor="fenetre-ajout-phrase">Votre phrase</Label>
              <Textarea
                id="fenetre-ajout-phrase"
                value={phrase}
                onChange={(e) => setPhrase(e.target.value)}
                // Entrée envoie la phrase (Maj + Entrée pour aller à la ligne)
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    e.currentTarget.form?.requestSubmit()
                  }
                }}
                maxLength={2000}
                rows={3}
                placeholder={`Ex. : ${EXEMPLE}`}
                aria-invalid={!!erreur}
                aria-describedby={erreur ? 'fenetre-ajout-erreur' : undefined}
              />
              {erreur && (
                <p id="fenetre-ajout-erreur" className="text-sm text-destructive">
                  {erreur}
                </p>
              )}
            </div>
            <PiedDialogue>
              <Button type="button" size="sm" variant="outline" onClick={fermer}>
                Annuler
              </Button>
              <Button type="submit" size="sm" className="font-semibold">
                Ajouter
              </Button>
            </PiedDialogue>
          </form>
        </ContenuDialogue>
      </Dialog>

      <DialogueAjoutPhrase
        phrase={envoyee}
        onFermer={() => setEnvoyee(null)}
        onEnregistree={(_nom, chemin) => {
          setEnvoyee(null)
          setPhrase('')
          naviguer(chemin)
        }}
      />
    </>
  )
}
