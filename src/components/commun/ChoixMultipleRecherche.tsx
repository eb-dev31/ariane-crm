import { useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { PlusIcon, XIcon } from '@phosphor-icons/react'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import type { ValeurCritere } from '@/hooks/useParametres'
import { cn } from '@/lib/utils'
import BoutonPrioritaire from './BoutonPrioritaire'

export interface OptionChoix {
  valeur: string
  libelle: string
  /** Décalée sous l'option précédente (une division sous sa section) */
  enRetrait?: boolean
}

interface ChoixMultipleRechercheProps {
  /** Ce que l'on choisit, au singulier (« département », « secteur ») */
  quoi: string
  options: OptionChoix[]
  valeurs: ValeurCritere[]
  onChange: (valeurs: ValeurCritere[]) => void
  /**
   * Étoile d'une valeur choisie : prioritaire (bonus de 10 points) ou non.
   * Sans elle (parcours de démarrage), pas d'étoile.
   */
  onPrioritaire?: (valeur: string, prioritaire: boolean) => void
  /** Libellé d'une valeur choisie, pour son étiquette (par défaut, le libellé de l'option) */
  libelleEtiquette?: (valeur: string) => string
}

/** Pour chercher sans tenir compte des accents ni des majuscules */
function cle(texte: string): string {
  return texte
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
}

/**
 * Choix multiple dans une longue liste (départements, secteurs) : les valeurs choisies en étiquettes
 * (étoile « prioritaire » et bouton pour retirer), et un bouton « + Ajouter » qui ouvre la liste avec une recherche.
 *
 * Clavier, dans la liste ouverte : la recherche a le focus ; flèche bas pour entrer dans la liste, flèches
 * haut / bas pour s'y déplacer, Début / Fin pour aller au premier / dernier choix, Espace pour cocher,
 * Échap pour fermer (le focus revient sur « + Ajouter »). Tab parcourt aussi les cases une à une.
 */
export default function ChoixMultipleRecherche({
  quoi,
  options,
  valeurs,
  onChange,
  onPrioritaire,
  libelleEtiquette,
}: ChoixMultipleRechercheProps) {
  const id = useId()
  const [ouvert, setOuvert] = useState(false)
  const [recherche, setRecherche] = useState('')
  const champRecherche = useRef<HTMLInputElement>(null)
  const liste = useRef<HTMLUListElement>(null)
  const libelles = useMemo(() => new Map(options.map((o) => [o.valeur, o.libelle])), [options])
  // Liste à deux niveaux (sections et divisions) : le premier niveau en gras
  const hierarchique = options.some((o) => o.enRetrait)
  const filtrees = useMemo(() => {
    const c = cle(recherche.trim())
    return c ? options.filter((o) => cle(`${o.valeur} ${o.libelle}`).includes(c)) : options
  }, [options, recherche])
  const choisie = (valeur: string) => valeurs.some((v) => v.valeur === valeur)

  const basculer = (valeur: string, coche: boolean) =>
    onChange(coche ? [...valeurs, { valeur, prioritaire: false }] : valeurs.filter((v) => v.valeur !== valeur))

  /** Flèches, Début et Fin entre la recherche et les cases de la liste */
  function naviguer(e: KeyboardEvent) {
    const cases = [...(liste.current?.querySelectorAll<HTMLElement>('[role="checkbox"]') ?? [])]
    if (cases.length === 0) return
    const i = cases.indexOf(document.activeElement as HTMLElement)
    let cible: HTMLElement | null | undefined
    if (e.key === 'ArrowDown') cible = i < 0 ? cases[0] : cases[Math.min(i + 1, cases.length - 1)]
    else if (e.key === 'ArrowUp') cible = i <= 0 ? champRecherche.current : cases[i - 1]
    else if (e.key === 'Home' && i >= 0) cible = cases[0]
    else if (e.key === 'End' && i >= 0) cible = cases[cases.length - 1]
    if (!cible) return
    e.preventDefault()
    cible.focus()
    cible.scrollIntoView({ block: 'nearest' })
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {valeurs.length > 0 && (
        <ul className="contents">
          {valeurs.map(({ valeur, prioritaire }) => {
            const libelle = libelleEtiquette?.(valeur) ?? libelles.get(valeur) ?? valeur
            return (
              <li
                key={valeur}
                className="inline-flex max-w-full min-w-0 items-center gap-1 rounded-full bg-background py-1 pr-1 pl-2 text-sm"
              >
                {onPrioritaire ? (
                  <BoutonPrioritaire libelle={libelle} prioritaire={prioritaire} onChange={(p) => onPrioritaire(valeur, p)} />
                ) : (
                  <span aria-hidden="true" className="w-1" />
                )}
                <span className="truncate" title={libelle}>
                  {libelle}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  className="relative shrink-0 after:absolute after:-inset-2"
                  aria-label={`Retirer ${libelle}`}
                  onClick={() => basculer(valeur, false)}
                >
                  <XIcon aria-hidden="true" />
                </Button>
              </li>
            )
          })}
        </ul>
      )}

      <Popover
        open={ouvert}
        onOpenChange={(o) => {
          setOuvert(o)
          if (!o) setRecherche('')
        }}
      >
        <PopoverTrigger asChild>
          <Button type="button" size="sm" variant="pointille">
            <PlusIcon aria-hidden="true" size={12} />
            Ajouter un {quoi}
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          className="w-[min(24rem,calc(100vw-2rem))] p-3"
          onOpenAutoFocus={(e) => {
            // Le focus va sur la recherche, pas sur la première case
            e.preventDefault()
            champRecherche.current?.focus()
          }}
          onKeyDown={naviguer}
        >
          <Label htmlFor={`${id}-recherche`} className="sr-only">
            Rechercher un {quoi}
          </Label>
          <Input
            ref={champRecherche}
            id={`${id}-recherche`}
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder={`Rechercher un ${quoi}…`}
            aria-describedby={`${id}-aide`}
            className="h-10"
          />
          <p id={`${id}-aide`} className="sr-only">
            Flèche bas pour parcourir la liste, Espace pour cocher, Échap pour fermer.
          </p>
          <p aria-live="polite" className="sr-only">
            {filtrees.length} résultat{filtrees.length > 1 ? 's' : ''}
          </p>
          {filtrees.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted-foreground">Aucun résultat.</p>
          ) : (
            // Liste dans une fenêtre flottante (pas une carte) : elle peut défiler
            <ul ref={liste} className="mt-2 max-h-72 overflow-y-auto px-1">
              {filtrees.map((o) => {
                const idOption = `${id}-${o.valeur}`
                return (
                  <li key={o.valeur} className={cn('flex min-h-10 items-center gap-3 py-1', o.enRetrait && 'pl-6')}>
                    <Checkbox
                      id={idOption}
                      checked={choisie(o.valeur)}
                      onCheckedChange={(c) => basculer(o.valeur, c === true)}
                    />
                    <Label htmlFor={idOption} className={cn('font-normal', hierarchique && !o.enRetrait && 'font-semibold')}>
                      {o.libelle}
                    </Label>
                  </li>
                )
              })}
            </ul>
          )}
        </PopoverContent>
      </Popover>
    </div>
  )
}
