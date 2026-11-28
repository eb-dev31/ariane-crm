import { FireIcon } from '@phosphor-icons/react'

import Bloc from '@/components/commun/Bloc'

interface MaProgressionProps {
  mois: string
  objectif: { valeur: number; cible: number; unite: string } | null
  semaine: { faites: number; prevues: number }
  joursActifs: number
}

/** Barre de progression en dégradé violet → rose ; l’information est portée par le texte */
function Barre({ valeur, max }: { valeur: number; max: number }) {
  const part = max > 0 ? Math.min(valeur / max, 1) * 100 : 0
  return (
    <div aria-hidden="true" className="mt-2 h-2.5 overflow-hidden rounded-full bg-secondary">
      <div className="h-full rounded-full bg-linear-to-r from-violet to-rose" style={{ width: `${part}%` }} />
    </div>
  )
}

/** Objectif du mois, actions de la semaine, jours actifs d'affilée (les badges viendront en bas, en dernier) */
export default function MaProgression({ mois, objectif, semaine, joursActifs }: MaProgressionProps) {
  return (
    <Bloc id="bloc-progression" titre="Ma progression" aDroite={<span className="text-sm text-muted-foreground">{mois}</span>}>
      <div className="flex flex-col gap-5">
        {objectif && (
          <div>
            <p className="flex items-baseline justify-between gap-2 text-sm">
              <span>Objectif du mois</span>
              <span className="font-semibold">
                {objectif.valeur} / {objectif.cible}
              </span>
            </p>
            <p className="text-xs text-muted-foreground">{objectif.unite}</p>
            <Barre valeur={objectif.valeur} max={objectif.cible} />
          </div>
        )}

        <div>
          <p className="flex items-baseline justify-between gap-2 text-sm">
            <span>Actions de la semaine</span>
            <span className="font-semibold">
              {semaine.faites} / {semaine.prevues}
            </span>
          </p>
          <p className="text-xs text-muted-foreground">
            {semaine.prevues === 0
              ? 'Aucune action prévue cette semaine.'
              : `${semaine.faites} faite${semaine.faites > 1 ? 's' : ''} sur ${semaine.prevues} prévue${semaine.prevues > 1 ? 's' : ''} · remise à zéro chaque lundi`}
          </p>
          <Barre valeur={semaine.faites} max={semaine.prevues} />
        </div>

        <p className="flex items-center gap-3 rounded-carte bg-orange-pastel px-3 py-3 text-sm">
          <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-card shadow-xs"><FireIcon className="text-orange" /></span>
          {joursActifs > 0 ? (
            <span>
              <span className="font-semibold">
                {joursActifs} jour{joursActifs > 1 ? 's' : ''} actif{joursActifs > 1 ? 's' : ''}
              </span>{' '}
              d’affilée
            </span>
          ) : (
            <span>Une nouvelle série commence à votre prochain échange.</span>
          )}
        </p>
      </div>
    </Bloc>
  )
}
