import { BriefcaseIcon, CalendarCheckIcon, CoinsIcon, HandCoinsIcon, SealCheckIcon, type Icon } from '@phosphor-icons/react'

import { euros } from '@/lib/format'
import type { Indicateurs } from '@/lib/tableau-de-bord'
import { cn } from '@/lib/utils'

interface IndicateurProps {
  libelle: string
  valeur: string
  icone: Icon
  className?: string
}

/**
 * Tuiles neutres, toutes identiques : la couleur est réservée aux choses à faire.
 * Icône violet du menu (20 px) dans un rond violet pâle de 40 px : même proportion que l’ancien 16 / 32, l’icône ne colle pas au bord.
 */
function Indicateur({ libelle, valeur, icone: Icone, className }: IndicateurProps) {
  return (
    <li className={cn('rounded-lg bg-card px-4 py-3 shadow-sm', className)}>
      <span aria-hidden="true" className="mb-2 grid size-10 place-items-center rounded-full bg-violet-pastel">
        <Icone size={20} className="text-sidebar" />
      </span>
      {/* Libellé à gauche, chiffre à droite sur la même ligne */}
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium">{libelle}</p>
        <p className="shrink-0 font-heading text-xl font-semibold tracking-tight">{valeur}</p>
      </div>
    </li>
  )
}

/** 5 indicateurs compacts, sans aucun pourcentage */
export default function IndicateursCles({ indicateurs }: { indicateurs: Indicateurs }) {
  return (
    <ul aria-label="Chiffres clés" className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 xl:grid-cols-5">
      <Indicateur libelle="Opportunités en cours" valeur={String(indicateurs.enCours)} icone={BriefcaseIcon} />
      <Indicateur libelle="Montant en jeu" valeur={euros(indicateurs.montantEnJeu)} icone={CoinsIcon} />
      <Indicateur
        libelle="Rendez-vous cette semaine"
        valeur={String(indicateurs.rendezVousSemaine)}
        icone={CalendarCheckIcon}
      />
      <Indicateur libelle="Signés ce mois" valeur={String(indicateurs.signesMois)} icone={SealCheckIcon} />
      {/* Sur téléphone (2 colonnes), la 5e tuile prend toute la largeur */}
      <Indicateur
        libelle="Montant signé ce mois"
        valeur={euros(indicateurs.montantSigneMois)}
        icone={HandCoinsIcon}
        className="col-span-2 sm:col-span-1"
      />
    </ul>
  )
}
