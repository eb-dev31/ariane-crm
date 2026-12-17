import { TrophyIcon } from '@phosphor-icons/react'

import Bloc from '@/components/commun/Bloc'

interface MaProgressionProps {
  semaine: { faites: number; prevues: number }
  meilleure: { record: number; battueCetteSemaine: boolean }
}

/** Barre de progression en dégradé violet → rose ; l’information est portée par le texte */
export function Barre({ valeur, max }: { valeur: number; max: number }) {
  const part = max > 0 ? Math.min(valeur / max, 1) * 100 : 0
  return (
    <div aria-hidden="true" className="mt-2 h-2.5 overflow-hidden rounded-full bg-secondary">
      <div className="h-full rounded-full bg-linear-to-r from-violet to-rose" style={{ width: `${part}%` }} />
    </div>
  )
}

/**
 * « Cette semaine » (actions faites / prévues) et « Meilleure semaine » (record, qui ne peut que monter).
 * Jamais de comparaison négative. Les jours actifs d'affilée sont dans la barre latérale ; les badges viendront en bas, en dernier.
 */
export default function MaProgression({ semaine, meilleure }: MaProgressionProps) {
  return (
    <Bloc id="bloc-progression" titre="Ma progression" className="h-full">
      <div className="flex flex-col gap-8">
        <div>
          <p className="flex items-baseline justify-between gap-2 text-sm">
            <span className="font-semibold">Cette semaine</span>
            <span className="font-semibold">
              {semaine.faites} / {semaine.prevues}
            </span>
          </p>
          <p className="text-xs text-muted-foreground">
            {semaine.prevues === 0
              ? 'Aucune action prévue cette semaine.'
              : `${semaine.faites} action${semaine.faites > 1 ? 's' : ''} faite${semaine.faites > 1 ? 's' : ''} sur ${semaine.prevues} prévue${semaine.prevues > 1 ? 's' : ''} · remise à zéro chaque lundi`}
          </p>
          <Barre valeur={semaine.faites} max={semaine.prevues} />
        </div>

        <div className="flex items-center gap-3 rounded-carte bg-orange-pastel px-3 py-3 text-sm">
          <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-card shadow-xs">
            <TrophyIcon className="text-orange" />
          </span>
          <p className="min-w-0 flex-1">
            <span className="block font-semibold">Meilleure semaine</span>
            <span className="text-xs text-muted-foreground">
              {meilleure.battueCetteSemaine
                ? 'Nouveau record cette semaine, bravo !'
                : meilleure.record === 0
                  ? 'Votre record démarre à votre première action faite.'
                  : 'Votre record d’actions faites en une semaine.'}
            </span>
          </p>
          <span className="font-heading text-xl font-semibold">{meilleure.record}</span>
        </div>
      </div>
    </Bloc>
  )
}
