import { expect, test } from '@playwright/test'

import { avecIdentifiants, releverErreurs } from './outils'

/** Sur téléphone (Pixel 7) : pas de défilement horizontal, barre de navigation du bas */
test.skip(!avecIdentifiants(), 'E2E_EMAIL et E2E_PASSWORD absents')

for (const chemin of ['/tableau-de-bord', '/opportunites', '/prospects', '/rendez-vous', '/parametres']) {
  test(`téléphone ${chemin} : pas de défilement horizontal, sans erreur`, async ({ page }) => {
    const releve = releverErreurs(page)
    await page.goto(chemin)
    await page.waitForLoadState('networkidle')
    const debord = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(debord, 'pixels qui dépassent').toBeLessThanOrEqual(1)
    await expect(page.getByRole('link', { name: 'Opportunités' }).last()).toBeVisible()
    expect(releve.exceptions).toEqual([])
    expect(releve.console).toEqual([])
  })
}
