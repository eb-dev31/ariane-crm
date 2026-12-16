import { expect, test as setup } from '@playwright/test'

import { avecIdentifiants, identifiants } from './outils'

/** Connexion une seule fois ; la session est gardée pour les tests « connecté » (fichier non commité) */
setup('connexion au compte de test', async ({ page }) => {
  setup.skip(!avecIdentifiants(), 'E2E_EMAIL et E2E_PASSWORD absents : volet connecté non joué')
  const { email, motDePasse } = identifiants()
  await page.goto('/connexion')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Mot de passe').fill(motDePasse)
  await page.getByRole('button', { name: 'Se connecter' }).click()
  await expect(page).toHaveURL(/\/(tableau-de-bord|bienvenue)/)
  await page.context().storageState({ path: 'e2e/resultats/.session.json' })
})
