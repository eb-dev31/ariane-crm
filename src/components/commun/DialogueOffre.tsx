import { useState, type FormEvent } from 'react'

import { Button } from '@/components/ui/button'
import { Dialog, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { idErreur } from '@/lib/formulaire'
import type { Offre } from '@/types/database'
import Champ from '@/components/commun/Champ'
import ContenuDialogue, { PiedDialogue } from '@/components/commun/ContenuDialogue'

/** Exemples cliquables : l'utilisateur n'est jamais face à un champ vide */
export const EXEMPLES_OFFRES: Pick<Offre, 'nom' | 'description'>[] = [
  {
    nom: 'Sites web',
    description: 'Je crée des sites vitrines clairs et faciles à mettre à jour pour les artisans et les commerçants.',
  },
  {
    nom: 'Outils métier',
    description: 'Je conçois des outils sur mesure pour remplacer les tableurs et les papiers des petites entreprises.',
  },
  {
    nom: 'Sous-traitance pour agences',
    description: 'Je renforce les équipes des agences web en design ou en développement, le temps d’un projet.',
  },
]

const NOM_MAX = 40
const DESCRIPTION_MAX = 300

interface DialogueOffreProps {
  /** undefined : fermée ; null : nouvelle offre ; Offre : modification */
  offre: Offre | null | undefined
  /** Nouvelle offre : exemple choisi avant d'ouvrir la fenêtre (champs pré-remplis, modifiables) */
  exemple?: Pick<Offre, 'nom' | 'description'> | null
  onFermer: () => void
  onEnregistrer: (champs: Pick<Offre, 'nom' | 'description'>) => void
}

export default function DialogueOffre(props: DialogueOffreProps) {
  return (
    <Dialog open={props.offre !== undefined} onOpenChange={(o) => !o && props.onFermer()}>
      <ContenuDialogue taille="m">
        {props.offre !== undefined && <Formulaire key={props.offre?.id ?? `nouvelle-${props.exemple?.nom ?? ''}`} {...props} offre={props.offre} />}
      </ContenuDialogue>
    </Dialog>
  )
}

function Formulaire({ offre, exemple, onEnregistrer }: DialogueOffreProps & { offre: Offre | null }) {
  const depart = offre ?? exemple
  const [nom, setNom] = useState(depart?.nom ?? '')
  const [description, setDescription] = useState(depart?.description ?? '')
  const [erreurs, setErreurs] = useState<{ nom?: string; description?: string }>({})

  function enregistrer(e: FormEvent) {
    e.preventDefault()
    const nouvelles = {
      nom: nom.trim() ? undefined : 'Donnez un nom court à votre offre.',
      // L'IA s'en sert pour rédiger les messages : la phrase est obligatoire
      description: description.trim() ? undefined : 'Décrivez votre offre en une phrase.',
    }
    setErreurs(nouvelles)
    if (nouvelles.nom || nouvelles.description) {
      document.getElementById(nouvelles.nom ? 'offre-nom' : 'offre-description')?.focus()
      return
    }
    onEnregistrer({ nom: nom.trim(), description: description.trim() })
  }

  return (
    <form onSubmit={enregistrer} noValidate className="grid gap-5">
      <DialogHeader>
        <DialogTitle>{offre ? 'Modifier l’offre' : 'Ajouter une offre'}</DialogTitle>
        <DialogDescription>
          Ce que vous vendez, en une phrase. Ariane s’en sert pour préparer des messages adaptés à chaque carte.
        </DialogDescription>
      </DialogHeader>

      {!offre && (
        <fieldset>
          <legend className="text-sm font-medium">Partir d’un exemple</legend>
          <ul className="mt-2 flex flex-wrap gap-2">
            {EXEMPLES_OFFRES.map((ex) => (
              <li key={ex.nom}>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  aria-pressed={nom === ex.nom}
                  onClick={() => {
                    setNom(ex.nom)
                    setDescription(ex.description ?? '')
                    setErreurs({})
                  }}
                >
                  {ex.nom}
                </Button>
              </li>
            ))}
          </ul>
        </fieldset>
      )}

      <Champ id="offre-nom" libelle="Nom court" erreur={erreurs.nom}>
        <Input
          id="offre-nom"
          value={nom}
          onChange={(e) => setNom(e.target.value)}
          maxLength={NOM_MAX}
          placeholder="Ex. : Sites web"
          aria-invalid={!!erreurs.nom}
          aria-describedby={erreurs.nom ? idErreur('offre-nom') : undefined}
          className="h-10"
        />
      </Champ>
      <Champ id="offre-description" libelle="En une phrase" erreur={erreurs.description}>
        <Textarea
          id="offre-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={DESCRIPTION_MAX}
          rows={3}
          placeholder={`Ex. : ${EXEMPLES_OFFRES[0].description}`}
          aria-invalid={!!erreurs.description}
          aria-describedby={erreurs.description ? idErreur('offre-description') : undefined}
        />
      </Champ>

      <PiedDialogue>
        <Button type="submit" className="h-10 font-semibold">
          Enregistrer
        </Button>
      </PiedDialogue>
    </form>
  )
}
