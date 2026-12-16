import { expect, test } from '@playwright/test'

import { releverErreurs } from './outils'

/** Volet public : sans compte. Aucune donnée n'est écrite. */

test('la page de connexion se charge, sans erreur console', async ({ page }) => {
  const releve = releverErreurs(page)
  await page.goto('/connexion')
  await expect(page).toHaveTitle(/Connexion · Ariane/)
  await expect(page.getByRole('heading', { name: 'Connexion' })).toBeVisible()
  await expect(page.getByLabel('Email')).toBeVisible()
  await expect(page.getByLabel('Mot de passe')).toBeVisible()
  expect(releve.exceptions).toEqual([])
  expect(releve.console).toEqual([])
})

test('champs vides : message clair, aucune requête envoyée', async ({ page }) => {
  let appelsAuth = 0
  page.on('request', (r) => {
    if (r.url().includes('/auth/v1/token')) appelsAuth++
  })
  await page.goto('/connexion')
  await page.getByRole('button', { name: 'Se connecter' }).click()
  await expect(page.getByText('Indiquez votre email et votre mot de passe.')).toBeVisible()
  await expect(page.getByLabel('Mot de passe')).toHaveAttribute('aria-invalid', 'true')
  // Email seul, mot de passe vide
  await page.getByLabel('Email').fill('quelquun@example.com')
  await page.getByRole('button', { name: 'Se connecter' }).click()
  await expect(page.getByText('Indiquez votre email et votre mot de passe.')).toBeVisible()
  expect(appelsAuth).toBe(0)
})

test('mauvais identifiants : message compréhensible, double clic = une seule tentative', async ({ page }) => {
  let appelsAuth = 0
  page.on('request', (r) => {
    if (r.url().includes('/auth/v1/token')) appelsAuth++
  })
  await page.goto('/connexion')
  await page.getByLabel('Email').fill('qa-inexistant@example.invalid')
  await page.getByLabel('Mot de passe').fill('pas-le-bon-mot-de-passe')
  await page.getByRole('button', { name: 'Se connecter' }).dblclick()
  await expect(page.getByText(/Email ou mot de passe incorrect|Trop de tentatives/)).toBeVisible()
  expect(appelsAuth).toBe(1)
  await expect(page).toHaveURL(/\/connexion/)
})

test('page protégée sans session : retour à la connexion', async ({ page }) => {
  for (const chemin of ['/tableau-de-bord', '/opportunites', '/parametres', '/monitoring']) {
    await page.goto(chemin)
    await expect(page, chemin).toHaveURL(/\/connexion/)
  }
})

test('rechargement sur une route profonde : pas de 404 Vercel', async ({ page }) => {
  const reponse = await page.goto('/prospects/00000000-0000-0000-0000-000000000000')
  expect(reponse?.status()).toBe(200)
  await expect(page).toHaveURL(/\/connexion/)
})

test('en-têtes de sécurité présents', async ({ request }) => {
  const reponse = await request.get('/connexion')
  const entetes = reponse.headers()
  expect(entetes['x-content-type-options']).toBe('nosniff')
  expect(entetes['x-frame-options']).toBe('DENY')
  expect(entetes['strict-transport-security']).toContain('max-age=')
  expect(entetes['referrer-policy']).toBeTruthy()
})

test('connexion au clavier seul', async ({ page }) => {
  await page.goto('/connexion')
  await page.getByLabel('Email').focus()
  await page.keyboard.press('Tab')
  await expect(page.getByLabel('Mot de passe')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Se connecter' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByText('Indiquez votre email et votre mot de passe.')).toBeVisible()
})
