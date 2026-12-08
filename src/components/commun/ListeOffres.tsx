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
import DialogueOffre, { EXEMPLES_OFFRES } from './DialogueOffre'

/** Bouton icône seule : rond, bordé, 40 px ; inactif (la première offre ne monte pas…) en violet pâle plutôt qu'en gris */
const ICONE_CERCLE = 'size-10 rounded-full [&_svg]:size-[18px] disabled:border-violet-texte/45 disabled:bg-violet-pastel disabled:text-violet-texte/45'

type ChampsOffre = Pick<Offre, 'nom' | 'description'>

interface ListeOffresProps {
  offres: Offre[]
  annoncer: (message: string) => void
}

/**
 * Les offres de l'utilisateur (1 à 5) : modifier, réordonner, retirer, ajouter.
 * Sans offre (début du parcours), des exemples cliquables ouvrent la fenêtre déjà remplie.
 * Utilisée par les Paramètres et par le parcours de démarrage.
 */
export default function ListeOffres({ offres, annoncer }: ListeOffresProps) {
  // undefined : fenêtre fermée ; null : nouvelle offre
  const [edition, setEdition] = useState<Offre | null | undefined>(undefined)
  const [exemple, setExemple] = useState<ChampsOffre | null>(null)
  const [aRetirer, setARetirer] = useState<Offre | null>(null)
  const pleines = offres.length >= MAX_OFFRES

  function nouvelle(depuis: ChampsOffre | null = null) {
    setExemple(depuis)
    setEdition(null)
  }

  return (
    <>
      {offres.length === 0 ? (
        <div className="rounded-carte bg-background p-4">
          <p className="text-sm font-medium">Partez d’un exemple, vous pourrez le modifier :</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {EXEMPLES_OFFRES.map((ex) => (
              <li key={ex.nom}>
                <Button type="button" size="sm" variant="outline" onClick={() => nouvelle(ex)}>
                  {ex.nom}
                </Button>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <ol className="flex flex-col gap-2">
          {offres.map((offre, i) => (
            <li key={offre.id} className="flex flex-col gap-2 rounded-carte bg-background p-3 sm:flex-row sm:items-start">
              <div className="min-w-0 flex-1">
                <p className="font-medium">{offre.nom}</p>
                <p className="text-sm text-muted-foreground">{offre.description || 'Pas encore de phrase.'}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Button type="button" size="sm" variant="outline" onClick={() => setEdition(offre)}>
                  Modifier
                </Button>
                <Button
                  type="button"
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
                  type="button"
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
                  type="button"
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
      )}

      {offres.length === 1 && (
        <p className="mt-2 text-xs text-muted-foreground">Gardez au moins une offre : Ariane en a besoin pour vos messages.</p>
      )}

      <div className="mt-4">
        <Button type="button" size="sm" variant="pointille" disabled={pleines} onClick={() => nouvelle()}>
          <PlusIcon aria-hidden="true" size={12} />
          {offres.length === 0 ? 'Écrire mon offre' : 'Ajouter une offre'}
        </Button>
        {pleines && <p className="mt-2 text-xs text-muted-foreground">5 offres au maximum : retirez-en une pour en ajouter une autre.</p>}
      </div>

      <DialogueOffre
        offre={edition}
        exemple={exemple}
        onFermer={() => setEdition(undefined)}
        onEnregistrer={(champs) => {
          if (edition) {
            modifierOffre(edition.id, champs)
            annoncer(`Offre ${champs.nom} enregistrée.`)
          } else if (ajouterOffre(champs)) {
            annoncer(`Offre ${champs.nom} ajoutée.`)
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
    </>
  )
}
