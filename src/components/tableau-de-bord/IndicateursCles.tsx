import { BriefcaseIcon, CalendarCheckIcon, CoinsIcon, SealCheckIcon, type Icon } from '@phosphor-icons/react'

import { euros } from '@/lib/format'
import type { Indicateurs } from '@/lib/tableau-de-bord'

function Indicateur({ libelle, valeur, sousTexte, icone: Icone }: { libelle: string; valeur: string; sousTexte?: string; icone: Icon }) {
  return (
    <li className="rounded-lg border border-border bg-card p-4 shadow-xs">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm text-muted-foreground">{libelle}</p>
        <Icone aria-hidden="true" className="shrink-0 text-muted-foreground" />
      </div>
      <p className="mt-1 font-heading text-2xl font-semibold tracking-tight">{valeur}</p>
      {sousTexte && <p className="text-xs text-muted-foreground">{sousTexte}</p>}
    </li>
  )
}

/** 4 indicateurs compacts, sans aucun pourcentage */
export default function IndicateursCles({ indicateurs }: { indicateurs: Indicateurs }) {
  return (
    <ul aria-label="Chiffres clés" className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
      <Indicateur libelle="Opportunités en cours" valeur={String(indicateurs.enCours)} icone={BriefcaseIcon} />
      <Indicateur libelle="Montant en jeu" valeur={euros(indicateurs.montantEnJeu)} icone={CoinsIcon} />
      <Indicateur
        libelle="Rendez-vous cette semaine"
        valeur={String(indicateurs.rendezVousSemaine)}
        icone={CalendarCheckIcon}
      />
      <Indicateur
        libelle="Signés ce mois"
        valeur={String(indicateurs.signesMois)}
        sousTexte={indicateurs.signesMois > 0 ? `${euros(indicateurs.montantSigneMois)} signés` : undefined}
        icone={SealCheckIcon}
      />
    </ul>
  )
}
