import { useState } from 'react'
import { ArrowDownIcon, ArrowUpIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { MAX_OFFRES, ajouterOffre, archiverOffre, deplacerOffre, modifierOffre } from '@/hooks/useParametres'
import type { Offre } from '@/types/database'
import Bloc from '@/components/commun/Bloc'
import DialogueOffre from './DialogueOffre'

/** Bouton icône seule : rond, bordé, 40 px ; inactif (la première offre ne monte pas…) en violet pâle plutôt qu'en gris */
const ICONE_CERCLE = 'size-10 rounded-full [&_svg]:size-[18px] disabled:border-violet-texte/45 disabled:bg-violet-pastel disabled:text-violet-texte/45'

interface BlocOffresProps {
  offres: Offre[]
  annoncer: (message: string) => void
}

/** Les offres de l'utilisateur : 1 à 5, chacune avec un nom court et une phrase (envoyée à l'IA) */
export default function BlocOffres({ offres, annoncer }: BlocOffresProps) {
  // undefined : fenêtre fermée ; null : nouvelle offre
  const [edition, setEdition] = useState<Offre | null | undefined>(undefined)
  const [aRetirer, setARetirer] = useState<Offre | null>(null)
  const pleines = offres.length >= MAX_OFFRES

  return (
    <Bloc id="bloc-offres" titre="Vos offres" aDroite={<span className="text-sm text-muted-foreground">{offres.length} / {MAX_OFFRES}</span>}>
      <p className="-mt-2 mb-4 text-sm text-muted-foreground">
        Chaque carte est rattachée à une offre. Ariane s’en sert pour calculer le score et préparer vos messages.
      </p>

      <ol className="flex flex-col gap-2">
        {offres.map((offre, i) => (
          <li key={offre.id} className="flex flex-col gap-2 rounded-carte bg-background p-3 sm:flex-row sm:items-start">
            <div className="min-w-0 flex-1">
              <p className="font-medium">{offre.nom}</p>
              <p className="text-sm text-muted-foreground">{offre.description || 'Pas encore de phrase.'}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Button size="sm" variant="outline" onClick={() => setEdition(offre)}>
                Modifier
              </Button>
              <Button
                variant="outline"
                size="icon"
                className={ICONE_CERCLE}
                aria-label={`Monter l’offre ${offre.nom}`}
                disabled={i === 0}
                onClick={() => {
                  deplacerOffre(offre.id, -1)
                  annoncer(`${offre.nom} montée en position ${i}.`)
                }}
              >
                <ArrowUpIcon aria-hidden="true" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className={ICONE_CERCLE}
                aria-label={`Descendre l’offre ${offre.nom}`}
                disabled={i === offres.length - 1}
                onClick={() => {
                  deplacerOffre(offre.id, 1)
                  annoncer(`${offre.nom} descendue en position ${i + 2}.`)
                }}
              >
                <ArrowDownIcon aria-hidden="true" />
              </Button>
              {/* La dernière offre ne se retire pas : l'IA en a besoin */}
              <Button
                variant="outline"
                size="icon"
                className={ICONE_CERCLE}
                aria-label={`Retirer l’offre ${offre.nom}`}
                disabled={offres.length <= 1}
                onClick={() => setARetirer(offre)}
              >
                <TrashIcon aria-hidden="true" />
              </Button>
            </div>
          </li>
        ))}
      </ol>

      {offres.length <= 1 && (
        <p className="mt-2 text-xs text-muted-foreground">Gardez au moins une offre : Ariane en a besoin pour vos messages.</p>
      )}

      <div className="mt-4">
        <Button size="sm" variant="pointille" disabled={pleines} onClick={() => setEdition(null)}>
          <PlusIcon aria-hidden="true" size={12} />
          Ajouter une offre
        </Button>
        {pleines && <p className="mt-2 text-xs text-muted-foreground">5 offres au maximum : retirez-en une pour en ajouter une autre.</p>}
      </div>

      <DialogueOffre
        offre={edition}
        onFermer={() => setEdition(undefined)}
        onEnregistrer={(champs) => {
          if (edition) {
            modifierOffre(edition.id, champs)
            annoncer(`Offre ${champs.nom} enregistrée.`)
          } else if (ajouterOffre(champs)) {
            annoncer(`Offre ${champs.nom} ajoutée. Définissez son client idéal dans son onglet.`)
          }
          setEdition(undefined)
        }}
      />

      <AlertDialog open={!!aRetirer} onOpenChange={(o) => !o && setARetirer(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Retirer l’offre « {aRetirer?.nom} » ?</AlertDialogTitle>
            <AlertDialogDescription>
              Elle ne sera plus proposée pour vos nouvelles cartes et son client idéal ne sera plus modifiable. Les cartes
              qui y sont déjà rattachées la gardent, avec leur score calculé sur ses critères.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (aRetirer && archiverOffre(aRetirer.id)) annoncer(`Offre ${aRetirer.nom} retirée.`)
                setARetirer(null)
              }}
            >
              Retirer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Bloc>
  )
}
