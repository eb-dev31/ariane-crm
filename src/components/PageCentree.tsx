import type { ReactNode } from 'react'

/** Mise en page sans menu (connexion, parcours de démarrage, page introuvable) */
export default function PageCentree({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <main className="grid min-h-svh place-items-center bg-background px-4 py-10">
      <div className="w-full max-w-md rounded-xl border border-border bg-card p-8 shadow-sm">
        <div className="mb-6 flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="grid size-9 place-items-center rounded-md bg-primary text-lg font-bold text-primary-foreground"
          >
            A
          </span>
          <span className="text-lg font-bold tracking-tight">Ariane</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight">{titre}</h1>
        <div className="mt-2 text-muted-foreground">{children}</div>
      </div>
    </main>
  )
}
