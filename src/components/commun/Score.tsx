/**
 * Score sur 100, toujours avec sa raison en quelques mots.
 * La barre est décorative : le chiffre et la raison portent l'information.
 * « 48 / 100 » garde toujours sa largeur et ne passe jamais à la ligne : c'est le libellé qui rétrécit.
 */
export default function Score({
  score,
  raison,
  criteresConnus = null,
}: {
  score: number | null
  raison: string | null
  /** Score provisoire (la moitié des critères connus ou moins) : « 2/4 critères connus » sous la barre */
  criteresConnus?: { connus: number; total: number } | null
}) {
  if (score === null) {
    return <p className="text-xs text-muted-foreground">Score à calculer</p>
  }
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <span className="min-w-0 truncate text-muted-foreground">{criteresConnus ? 'Score provisoire' : 'Score'}</span>
        <span className="shrink-0 font-semibold whitespace-nowrap">
          {score}
          <span className="font-normal text-muted-foreground"> / 100</span>
        </span>
      </div>
      <div aria-hidden="true" className="mt-1 h-1.5 overflow-hidden rounded-full bg-secondary">
        <div className="h-full rounded-full bg-linear-to-r from-violet to-rose" style={{ width: `${score}%` }} />
      </div>
      {criteresConnus && (
        <p className="mt-1 text-xs text-muted-foreground italic">
          {criteresConnus.connus}/{criteresConnus.total} {criteresConnus.connus > 1 ? 'critères connus' : 'critère connu'}
        </p>
      )}
      {raison && (
        <p className="mt-1 truncate text-xs text-muted-foreground" title={raison}>
          {raison}
        </p>
      )}
    </div>
  )
}
