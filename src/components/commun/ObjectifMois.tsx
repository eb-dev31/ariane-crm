interface ObjectifMoisProps {
  valeur: number
  objectif: number
  /** Ce qui est compté, ex. « prospects ajoutés » */
  unite: string
}

/** Objectif du mois : « 7 / 15 prospects ajoutés » avec barre (en foreground, jamais en lime) */
export default function ObjectifMois({ valeur, objectif, unite }: ObjectifMoisProps) {
  const part = Math.min(valeur / objectif, 1) * 100
  return (
    <div className="w-full max-w-xs">
      <p className="text-sm">
        <span className="font-semibold">Objectif du mois</span>
        <span className="text-muted-foreground">
          {' · '}
          {valeur} / {objectif} {unite}
        </span>
      </p>
      <div aria-hidden="true" className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary">
        <div className="h-full rounded-full bg-linear-to-r from-violet to-rose" style={{ width: `${part}%` }} />
      </div>
    </div>
  )
}
