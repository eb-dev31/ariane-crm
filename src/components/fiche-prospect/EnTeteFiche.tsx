import { Link } from 'react-router'
import {
  ArchiveIcon,
  ClockIcon,
  DotsThreeOutlineIcon,
  KanbanIcon,
  MapPinIcon,
  PencilSimpleIcon,
  SparkleIcon,
} from '@phosphor-icons/react'

import BadgeCible from '@/components/commun/BadgeCible'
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
import { euros, initiales } from '@/lib/format'
import { libelleScore } from '@/lib/score'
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
}

/** Ligne sous le nom : score + libellé, ou date de signature, ou motif et date de recontact */
function Situation({ opportunite, aujourdHui }: { opportunite: OpportuniteDetaillee; aujourdHui: Date }) {
  if (opportunite.etape === 'signe') {
    return opportunite.date_signature ? (
      <p className="text-sm text-muted-foreground">Signé le {jourCourt(opportunite.date_signature, aujourdHui)}</p>
    ) : null
  }
  if (opportunite.etape === 'pas_pour_cette_fois') {
    const morceaux = [
      opportunite.motif_perte && `Motif : ${opportunite.motif_perte}`,
      opportunite.date_recontact && `À recontacter le ${jourCourt(opportunite.date_recontact, aujourdHui)}`,
    ].filter(Boolean)
    return morceaux.length ? <p className="text-sm text-muted-foreground">{morceaux.join(' · ')}</p> : null
  }
  return (
    <p className="inline-flex w-fit flex-wrap items-center gap-x-1.5 rounded-md bg-ia/10 px-2.5 py-1 text-sm">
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
}: EnTeteFicheProps) {
  return (
    <header className="flex flex-col gap-6 rounded-lg border border-transparent bg-card p-5 shadow-sm md:p-6 lg:flex-row lg:items-start">
      {/* Identité */}
      <div className="flex min-w-0 flex-1 gap-4">
        <div
          aria-hidden="true"
          className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-secondary text-lg font-bold"
        >
          {initiales(nom)}
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <div>
            <h1 className="text-2xl font-bold tracking-tight break-words md:text-3xl">{nom}</h1>
            {raisonSociale && raisonSociale.toLocaleLowerCase('fr') !== nom.toLocaleLowerCase('fr') && (
              <p className="text-xs break-words text-muted-foreground">
                <span className="sr-only">Raison sociale : </span>
                {raisonSociale}
              </p>
            )}
            {opportunite && <p className="mt-0.5 text-base text-muted-foreground">{opportunite.titre}</p>}
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            <BadgeCible type={typeCible} />
            {ville && (
              <span className="inline-flex items-center gap-1 text-muted-foreground">
                <MapPinIcon aria-hidden="true" size={16} />
                {ville}
              </span>
            )}
          </div>
          {opportunite && <Situation opportunite={opportunite} aujourdHui={aujourdHui} />}
        </div>
      </div>

      {/* Dernière activité et montant */}
      <dl className="flex shrink-0 flex-row flex-wrap gap-x-8 gap-y-2 text-sm lg:flex-col lg:items-end lg:text-right">
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <ClockIcon aria-hidden="true" size={16} />
          <dt>Dernière activité</dt>
          <dd>{derniereActivite ? depuis(derniereActivite, aujourdHui) : 'aucune'}</dd>
        </div>
        {opportunite && (
          <div className="flex items-center gap-2 lg:-mr-2">
            <dt className="text-muted-foreground">Montant estimé</dt>
            <dd className="text-xl font-bold">{opportunite.montant !== null ? euros(opportunite.montant) : 'à définir'}</dd>
            <Button
              variant="ghost"
              size="icon"
              className="size-10"
              aria-label="Modifier le titre, le montant et l’offre"
              onClick={onModifierMontant}
            >
              <PencilSimpleIcon aria-hidden="true" />
            </Button>
          </div>
        )}
        {opportunite?.offre && (
          <div className="flex gap-1.5 text-muted-foreground lg:max-w-72">
            <dt>Offre :</dt>
            <dd className="truncate text-foreground" title={opportunite.offre.nom}>
              {opportunite.offre.nom}
            </dd>
          </div>
        )}
      </dl>

      {/* Étape, menu et action principale */}
      {opportunite && (
        <div className="flex shrink-0 flex-col gap-2 sm:w-72">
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
                  <PencilSimpleIcon aria-hidden="true" />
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
    </header>
  )
}
