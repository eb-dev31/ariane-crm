import { Link } from 'react-router'
import {
  ArchiveIcon,
  ClockIcon,
  DotsThreeOutlineIcon,
  KanbanIcon,
  MapPinIcon,
  PencilIcon,
  SparkleIcon,
} from '@phosphor-icons/react'

import BadgeCible from '@/components/commun/BadgeCible'
import { LigneRelance } from '@/components/commun/RelanceProgrammee'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { depuis, jourCourt } from '@/lib/dates'
import { COULEURS_NIVEAU_SCORE } from '@/lib/couleurs'
import { euros } from '@/lib/format'
import { libelleScore, niveauScore } from '@/lib/score'
import { cn } from '@/lib/utils'
import type { Etape, TypeCible } from '@/types/database'
import { LIBELLES_ETAPE, ORDRE_ETAPES } from '@/types/libelles'
import type { OpportuniteDetaillee } from '@/types/vues'

interface EnTeteFicheProps {
  /** Nom de l'entreprise, ou du contact pour un porteur de projet sans entreprise */
  nom: string
  /** Raison sociale officielle, affichée en petit sous le nom quand elle en diffère */
  raisonSociale: string | null
  typeCible: TypeCible | null
  ville: string | null
  opportunite: OpportuniteDetaillee | null
  derniereActivite: string | null
  aujourdHui: Date
  onChangerEtape: (etape: Etape) => void
  onPreparerMessage: () => void
  onModifierMontant: () => void
  onSupprimer: () => void
  /** Carte « Pas pour cette fois » : programmer ou modifier la relance */
  onRelance: () => void
  onAnnonce: (message: string) => void
}

/** Ligne sous le nom : score + libellé, ou date de signature, ou motif et relance programmée */
function Situation({
  opportunite,
  aujourdHui,
  onRelance,
  onAnnonce,
}: {
  opportunite: OpportuniteDetaillee
  aujourdHui: Date
  onRelance: () => void
  onAnnonce: (message: string) => void
}) {
  if (opportunite.etape === 'signe') {
    return opportunite.date_signature ? (
      <p className="text-sm text-muted-foreground">Signé le {jourCourt(opportunite.date_signature, aujourdHui)}</p>
    ) : null
  }
  if (opportunite.etape === 'pas_pour_cette_fois') {
    return (
      <div>
        {opportunite.motif_perte && <p className="text-sm text-muted-foreground">Motif : {opportunite.motif_perte}</p>}
        <LigneRelance opportunite={opportunite} onOuvrir={onRelance} onAnnonce={onAnnonce} className="text-sm" />
      </div>
    )
  }
  return (
    <p
      className={cn(
        'inline-flex w-fit flex-wrap items-center gap-x-1.5 rounded-full px-3 py-1 text-sm',
        COULEURS_NIVEAU_SCORE[niveauScore(opportunite.score)],
      )}
    >
      <span className="font-semibold whitespace-nowrap">Score {opportunite.score}/100</span>
      <span aria-hidden="true">·</span>
      {/* Score provisoire : on dit combien de critères sont connus plutôt qu'un libellé peu fiable */}
      <span className="whitespace-nowrap">{opportunite.mentionScore ?? libelleScore(opportunite.score)}</span>
    </p>
  )
}

export default function EnTeteFiche({
  nom,
  raisonSociale,
  typeCible,
  ville,
  opportunite,
  derniereActivite,
  aujourdHui,
  onChangerEtape,
  onPreparerMessage,
  onModifierMontant,
  onSupprimer,
  onRelance,
  onAnnonce,
}: EnTeteFicheProps) {
  return (
    <header className="rounded-lg border border-transparent bg-card p-5 shadow-sm md:p-6">
      {/* Nom de l'entreprise (ou du contact), et raison sociale quand elle en diffère */}
      <h1 className="text-2xl font-bold tracking-tight break-words md:text-3xl">{nom}</h1>
      {raisonSociale && raisonSociale.toLocaleLowerCase('fr') !== nom.toLocaleLowerCase('fr') && (
        <p className="text-xs break-words text-muted-foreground">
          <span className="sr-only">Raison sociale : </span>
          {raisonSociale}
        </p>
      )}

      {/* 3 colonnes : le projet | l'activité et le score | les actions */}
      <div className="mt-4 grid gap-5 md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
        {/* 1 : titre du projet, cible et ville, montant estimé, offre */}
        <div className="flex min-w-0 flex-col gap-2">
          {opportunite && <p className="text-base font-medium break-words">{opportunite.titre}</p>}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            <BadgeCible type={typeCible} />
            {ville && (
              <span className="inline-flex items-center gap-1 text-muted-foreground">
                <MapPinIcon aria-hidden="true" size={16} />
                {ville}
              </span>
            )}
          </div>
          {opportunite && (
            <dl className="-my-1 flex items-center gap-2 text-sm">
              <dt className="text-muted-foreground">Montant estimé</dt>
              <dd className="text-xl font-bold">
                {opportunite.montant !== null ? euros(opportunite.montant) : 'à définir'}
              </dd>
              <dd>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-10 rounded-full"
                  aria-label="Modifier le titre, le montant et l’offre"
                  onClick={onModifierMontant}
                >
                  <PencilIcon aria-hidden="true" />
                </Button>
              </dd>
            </dl>
          )}
          {opportunite?.offre && (
            <dl className="flex min-w-0 gap-1.5 text-sm text-muted-foreground">
              <dt>Offre :</dt>
              <dd className="truncate text-foreground" title={opportunite.offre.nom}>
                {opportunite.offre.nom}
              </dd>
            </dl>
          )}
        </div>

        {/* 2 : dernière activité et score, séparés de la colonne 1 par un filet gris clair */}
        <div className="flex min-w-0 flex-col justify-center gap-2 border-border md:border-l md:pl-5">
          <dl className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <ClockIcon aria-hidden="true" size={16} />
            <dt>Dernière activité :</dt>
            <dd className="text-foreground">{derniereActivite ? depuis(derniereActivite, aujourdHui) : 'aucune'}</dd>
          </dl>
          {opportunite && (
            <Situation opportunite={opportunite} aujourdHui={aujourdHui} onRelance={onRelance} onAnnonce={onAnnonce} />
          )}
        </div>

        {/* 3 : étape, menu et action principale, centrés */}
        {opportunite && (
          <div className="flex flex-col justify-center gap-2 md:col-span-2 md:mx-auto md:w-72 lg:col-span-1">
            <div className="flex gap-2">
              <Select value={opportunite.etape} onValueChange={(v) => onChangerEtape(v as Etape)}>
                <SelectTrigger className="h-10! flex-1 bg-card" aria-label="Étape de l’opportunité">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ORDRE_ETAPES.map((etape) => (
                    <SelectItem key={etape} value={etape} className="min-h-10">
                      {LIBELLES_ETAPE[etape]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon" className="size-10" aria-label="Plus d’actions">
                    <DotsThreeOutlineIcon aria-hidden="true" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-60">
                  <DropdownMenuItem asChild className="min-h-10">
                    <Link to="/opportunites">
                      <KanbanIcon aria-hidden="true" />
                      Voir dans les opportunités
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem className="min-h-10" onSelect={onModifierMontant}>
                    <PencilIcon aria-hidden="true" />
                    Modifier le titre, le montant et l’offre…
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="min-h-10" onSelect={onSupprimer}>
                    <ArchiveIcon aria-hidden="true" />
                    Archiver le prospect…
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            <Button className="h-10 gap-2 font-semibold" onClick={onPreparerMessage}>
              <SparkleIcon aria-hidden="true" />
              Préparer un message
            </Button>
          </div>
        )}
      </div>
    </header>
  )
}
