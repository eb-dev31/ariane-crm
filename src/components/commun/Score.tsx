/**
 * Score sur 100, toujours avec sa raison en quelques mots.
 * La barre est décorative : le chiffre et la raison portent l'information.
 */
export default function Score({
  score,
  raison,
  mention = null,
}: {
  score: number | null
  raison: string | null
  /** « Score provisoire · 1 critère connu sur 4 », affiché à la place de « Score » */
  mention?: string | null
}) {
  if (score === null) {
    return <p className="text-xs text-muted-foreground">Score à calculer</p>
  }
  return (
    <div>
      <div className="flex items-baseline justify-between text-xs">
        <span className={mention ? 'font-medium text-muted-foreground' : 'text-muted-foreground'}>{mention ?? 'Score'}</span>
        <span className="font-semibold">
          {score}
          <span className="font-normal text-muted-foreground"> / 100</span>
        </span>
      </div>
      <div aria-hidden="true" className="mt-1 h-1.5 overflow-hidden rounded-full bg-secondary">
        <div className="h-full rounded-full bg-linear-to-r from-violet to-rose" style={{ width: `${score}%` }} />
      </div>
      {raison && (
        <p className="mt-1 truncate text-xs text-muted-foreground" title={raison}>
          {raison}
        </p>
      )}
    </div>
  )
}
