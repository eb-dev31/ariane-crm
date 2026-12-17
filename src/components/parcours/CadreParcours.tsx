import { useEffect, useRef, type ReactNode } from 'react'
import { CaretLeftIcon } from '@phosphor-icons/react'

import { Button } from '@/components/ui/button'
import Logo from '@/components/commun/Logo'
import BandeauErreur from '@/components/layout/BandeauErreur'

const ETAPES = ['Offres', 'Clients idéaux', 'Rythme', 'Prospects']

export const NOMBRE_ETAPES = ETAPES.length

/**
 * Progression : « Étape 2 sur 4 · Clients idéaux » centré au-dessus d'une barre en dégradé violet → rose.
 * Le texte porte l'information, la barre est décorative.
 */
export function Progression({ etape }: { etape: number }) {
  return (
    <div>
      <p className="text-center text-sm text-muted-foreground">
        Étape {etape} sur {NOMBRE_ETAPES} · <span className="font-semibold text-foreground">{ETAPES[etape - 1]}</span>
      </p>
      <div aria-hidden="true" className="mt-2 h-2.5 overflow-hidden rounded-full bg-secondary">
        <div
          className="h-full rounded-full bg-linear-to-r from-violet to-rose transition-[width] duration-300 motion-reduce:transition-none"
          style={{ width: `${(etape / NOMBRE_ETAPES) * 100}%` }}
        />
      </div>
    </div>
  )
}

interface CadreParcoursProps {
  etape: number
  titre: string
  description: ReactNode
  /** Bouton principal (« Continuer », « Terminer ») */
  libelleSuivant: string
  /** Le bouton principal passe l'étape plutôt qu'il ne la valide : bordure au lieu de plein */
  suivantSecondaire?: boolean
  onSuivant: () => void
  onRetour?: () => void
  /** Ce qui manque pour continuer, affiché au-dessus des boutons */
  erreur?: string
  children: ReactNode
}

/** Mise en page d'une étape du parcours de démarrage : logo, progression, titre, contenu, boutons */
export default function CadreParcours({
  etape,
  titre,
  description,
  libelleSuivant,
  suivantSecondaire = false,
  onSuivant,
  onRetour,
  erreur,
  children,
}: CadreParcoursProps) {
  const refTitre = useRef<HTMLHeadingElement>(null)
  const premierAffichage = useRef(true)

  // Changement d'étape : le focus va sur le nouveau titre, que le lecteur d'écran annonce
  useEffect(() => {
    if (premierAffichage.current) {
      premierAffichage.current = false
      return
    }
    refTitre.current?.focus()
    window.scrollTo({ top: 0 })
  }, [etape])

  return (
    <main className="min-h-svh bg-background px-4 py-8 md:py-14">
      <div className="mx-auto w-full max-w-4xl">
        <div className="flex justify-center">
          <Logo />
        </div>
        <div className="mt-8">
          <BandeauErreur />
        </div>

        <div className="rounded-lg bg-card p-5 shadow-md md:p-10">
          <Progression etape={etape} />

          <h1 ref={refTitre} tabIndex={-1} className="mt-8 font-heading text-2xl font-bold tracking-tight outline-none">
            {titre}
          </h1>
          <div className="mt-4 text-muted-foreground">{description}</div>

          <div className="mt-8">{children}</div>

          <p role="alert" className="mt-8 text-sm text-destructive empty:hidden">
            {erreur}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            {/* Sans marge intérieure : la flèche s'aligne sur le texte de l'étape */}
            {onRetour && (
              <Button type="button" variant="link" size="sm" className="px-0!" onClick={onRetour}>
                <CaretLeftIcon aria-hidden="true" weight="regular" />
                <span>Retour</span>
              </Button>
            )}
            <div className="ml-auto">
              <Button type="button" size="sm" variant={suivantSecondaire ? 'outline' : 'default'} onClick={onSuivant}>
                {libelleSuivant}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
