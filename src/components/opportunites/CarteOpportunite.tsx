import { useState, type HTMLAttributes, type ReactNode, type Ref } from 'react'
import { Link } from 'react-router'
import { WarningIcon } from '@phosphor-icons/react'

import BadgeCible from '@/components/commun/BadgeCible'
import { DialogueRelance, LigneRelance } from '@/components/commun/RelanceProgrammee'
import { useAujourdhui } from '@/hooks/useAujourdhui'
import Score from '@/components/commun/Score'
import { raisonAffichee, raisonSansTypeCible } from '@/lib/score'
import { jourCourt, jourISO } from '@/lib/dates'
import { euros } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Etape } from '@/types/database'
import { LIBELLES_TYPE_ACTION } from '@/types/libelles'
import type { OpportuniteDetaillee } from '@/types/vues'
import MenuCarte from './MenuCarte'

interface CarteOpportuniteProps extends HTMLAttributes<HTMLElement> {
  opportunite: OpportuniteDetaillee
  onDeplacer: (etape: Etape) => void
  menuAPlat?: boolean
  /** Copie affichée sous le pointeur pendant le glisser-déposer */
  fantome?: boolean
  ref?: Ref<HTMLElement>
}

/** Ligne du bas : prochaine action (ou date de signature, ou relance programmée) */
function LignePied({ opportunite, onRelance }: { opportunite: OpportuniteDetaillee; onRelance: () => void }) {
  const { etape, prochaineAction } = opportunite
  const aujourdHui = useAujourdhui()

  if (etape === 'signe') {
    return (
      <Pied libelle="Date de signature" valeur={opportunite.date_signature ? jourCourt(opportunite.date_signature) : '—'} />
    )
  }
  if (etape === 'pas_pour_cette_fois') {
    // « + Programmer une relance », ou « À recontacter le … · Modifier · Retirer »
    return <LigneRelance opportunite={opportunite} onOuvrir={onRelance} />
  }
  if (!prochaineAction) {
    return <p className="text-xs text-muted-foreground">Aucune action prévue</p>
  }

  const enRetard = prochaineAction.date_prevue < jourISO(aujourdHui)
  return (
    <Pied
      libelle={LIBELLES_TYPE_ACTION[prochaineAction.type]}
      valeur={
        enRetard ? (
          <span className="inline-flex items-center gap-1 font-semibold text-destructive">
            <WarningIcon size={14} aria-hidden="true" />
            En retard · {jourCourt(prochaineAction.date_prevue)}
          </span>
        ) : (
          jourCourt(prochaineAction.date_prevue)
        )
      }
    />
  )
}

function Pied({ libelle, valeur }: { libelle: string; valeur: ReactNode }) {
  return (
    <p className="flex items-center justify-between gap-2 text-xs">
      <span className="truncate text-muted-foreground">{libelle}</span>
      <span className="shrink-0 font-medium">{valeur}</span>
    </p>
  )
}

/** Carte d'une opportunité dans le kanban (ou la liste sur téléphone) */
export default function CarteOpportunite({
  opportunite,
  onDeplacer,
  menuAPlat,
  fantome = false,
  className,
  ref,
  ...props
}: CarteOpportuniteProps) {
  const { etape } = opportunite
  const avecScore = etape !== 'signe' && etape !== 'pas_pour_cette_fois'
  const [relanceOuverte, setRelanceOuverte] = useState(false)
  const ouvrirRelance = etape === 'pas_pour_cette_fois' ? () => setRelanceOuverte(true) : undefined

  return (
    <article
      ref={ref}
      aria-label={opportunite.nom}
      className={cn(
        // Bordure légère de 1 px : la carte se distingue bien du fond de la colonne
        'flex flex-col gap-3 rounded-carte border border-border bg-background p-3.5',
        // Carte en cours de glissement : blanche et ombrée pour bien la voir au-dessus des colonnes
        fantome && 'rotate-1 bg-card shadow-lg',
        className,
      )}
      {...props}
    >
      <header className="flex items-start justify-between gap-2">
        <div className="min-w-0 space-y-1.5">
          <h3 className="font-semibold leading-snug">
            <Link to={opportunite.lienFiche} state={{ depuis: 'opportunites' }} className="rounded-sm hover:underline">
              {opportunite.nom}
            </Link>
          </h3>
          {/* Titre du projet sur une ligne ; texte complet au survol (et lu en entier par les lecteurs d'écran) */}
          <p className="truncate text-sm text-muted-foreground" title={opportunite.titre}>
            {opportunite.titre}
          </p>
          <BadgeCible type={opportunite.typeCible} />
        </div>
        {!fantome && (
          <MenuCarte
            opportunite={opportunite}
            onDeplacer={onDeplacer}
            onRelance={ouvrirRelance}
            aPlat={menuAPlat}
          />
        )}
      </header>

      {avecScore && (
        <Score
          score={opportunite.score}
          // Sans le type de cible : l'étiquette au-dessus le dit déjà
          raison={raisonAffichee(raisonSansTypeCible(opportunite.raison_adequation), opportunite.signaux)}
          criteresConnus={opportunite.criteresConnus}
        />
      )}

      {etape === 'pas_pour_cette_fois' && opportunite.motif_perte && (
        <p className="text-sm text-muted-foreground">Motif : {opportunite.motif_perte}</p>
      )}

      <p className={cn('font-bold', opportunite.montant === null ? 'text-sm font-normal text-muted-foreground' : 'text-lg')}>
        {opportunite.montant === null ? 'Montant à définir' : euros(opportunite.montant)}
      </p>

      <div className="border-t border-border pt-2.5">
        <LignePied opportunite={opportunite} onRelance={() => setRelanceOuverte(true)} />
      </div>

      {!fantome && etape === 'pas_pour_cette_fois' && (
        <DialogueRelance opportunite={opportunite} ouvert={relanceOuverte} onFermer={() => setRelanceOuverte(false)} />
      )}
    </article>
  )
}
