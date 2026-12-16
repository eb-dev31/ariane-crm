import type { Page } from '@playwright/test'

/** Erreurs relevées pendant un test : console (error), exceptions non rattrapées, requêtes en échec (4xx/5xx) */
export interface Releve {
  console: string[]
  exceptions: string[]
  requetes: string[]
}

/** Commence à relever les erreurs de la page. Les messages ne contiennent ni jeton ni mot de passe (URL sans paramètres). */
export function releverErreurs(page: Page): Releve {
  const releve: Releve = { console: [], exceptions: [], requetes: [] }
  page.on('console', (m) => {
    if (m.type() === 'error') releve.console.push(m.text().slice(0, 300))
  })
  page.on('pageerror', (e) => releve.exceptions.push(e.message.slice(0, 300)))
  page.on('response', (r) => {
    if (r.status() >= 400) {
      const url = new URL(r.url())
      releve.requetes.push(`${r.status()} ${r.request().method()} ${url.host}${url.pathname}`)
    }
  })
  return releve
}

export const identifiants = () => ({ email: process.env.E2E_EMAIL ?? '', motDePasse: process.env.E2E_PASSWORD ?? '' })
export const avecIdentifiants = () => !!process.env.E2E_EMAIL && !!process.env.E2E_PASSWORD
