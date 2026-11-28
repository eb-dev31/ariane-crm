import type { ReactNode } from 'react'

import Logo from './Logo'

/** Mise en page sans menu (connexion, parcours de démarrage, page introuvable) */
export default function PageCentree({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <main className="grid min-h-svh place-items-center bg-background px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-transparent bg-card p-8 shadow-md">
        <div className="mb-6">
          <Logo />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">{titre}</h1>
        <div className="mt-2 text-muted-foreground">{children}</div>
      </div>
    </main>
  )
}
