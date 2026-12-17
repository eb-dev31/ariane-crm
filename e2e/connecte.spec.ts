import { expect, test, type Page } from '@playwright/test'

import { avecIdentifiants, releverErreurs, type Releve } from './outils'

/**
 * Volet connecté (compte démo) : parcours principaux et utilisateur maladroit.
 * Rien n'est enregistré, sauf le dernier test (double clic sur « Valider »), joué seulement avec E2E_ECRITURES=true.
 * Un seul appel à l'IA (environ 1 centime) : le double clic sur « Ajouter » du tableau de bord.
 */
test.skip(!avecIdentifiants(), 'E2E_EMAIL et E2E_PASSWORD absents')

/** Aucune exception, aucune erreur console, aucune requête en échec */
function sansErreur(releve: Releve) {
  expect(releve.exceptions, 'exceptions').toEqual([])
  expect(releve.console, 'erreurs console').toEqual([])
  expect(releve.requetes, 'requêtes en échec').toEqual([])
}

const appelsFonction = (page: Page, nom: string) => {
  const compteur = { n: 0 }
  page.on('request', (r) => {
    if (r.method() === 'POST' && r.url().includes(`/functions/v1/${nom}`)) compteur.n++
  })
  return compteur
}

test('tableau de bord : chargé, rempli, sans erreur', async ({ page }) => {
  const releve = releverErreurs(page)
  await page.goto('/tableau-de-bord')
  await expect(page.getByRole('heading', { name: /À faire aujourd.hui/ })).toBeVisible()
  await expect(page.getByRole('heading', { name: /Prochains rendez-vous/ })).toBeVisible()
  await expect(page.getByRole('heading', { name: /Ma progression/ })).toBeVisible()
  sansErreur(releve)
})

test('navigation : chaque entrée du menu se charge sans erreur', async ({ page }) => {
  const releve = releverErreurs(page)
  await page.goto('/tableau-de-bord')
  const menu = page.getByRole('navigation').first()
  for (const [libelle, chemin, titre] of [
    ['Opportunités', '/opportunites', 'Opportunités'],
    ['Prospects', '/prospects', 'Prospects'],
    ['Rendez-vous', '/rendez-vous', 'Rendez-vous'],
    ['Paramètres', '/parametres', 'Paramètres'],
    ['Tableau de bord', '/tableau-de-bord', /À faire aujourd.hui/],
  ] as const) {
    await menu.getByRole('link', { name: libelle, exact: true }).click()
    await expect(page).toHaveURL(new RegExp(chemin))
    await expect(page.getByRole('heading', { name: titre }).first()).toBeVisible()
  }
  sansErreur(releve)
})

test('compte démo : pas de Monitoring (entrée absente, page introuvable)', async ({ page }) => {
  await page.goto('/tableau-de-bord')
  await expect(page.getByRole('link', { name: 'Monitoring' })).toHaveCount(0)
  await page.goto('/monitoring')
  await expect(page.getByRole('heading', { name: 'Page introuvable' })).toBeVisible()
})

test('adresse inconnue et fiche inexistante : messages clairs', async ({ page }) => {
  const releve = releverErreurs(page)
  await page.goto('/nimporte-quoi')
  await expect(page.getByRole('heading', { name: 'Page introuvable' })).toBeVisible()
  await page.goto('/prospects/00000000-0000-0000-0000-000000000000')
  await expect(page.getByRole('heading', { name: 'Prospect introuvable' })).toBeVisible()
  expect(releve.exceptions).toEqual([])
})

test('kanban : 6 étapes, ouverture d’une fiche, retour arrière', async ({ page }) => {
  const releve = releverErreurs(page)
  await page.goto('/opportunites')
  for (const etape of ['À contacter', 'Contacté', 'En discussion', 'Proposition envoyée', 'Signé', 'Pas pour cette fois'])
    await expect(page.getByRole('heading', { name: etape, exact: true }).first(), etape).toBeVisible()

  const lien = page.locator('main article a[href^="/prospects/"]').first()
  const nom = (await lien.innerText()).trim()
  await lien.click()
  await expect(page).toHaveURL(/\/prospects\//)
  await expect(page.getByRole('heading', { name: nom }).first()).toBeVisible()

  // Retour arrière du navigateur : on retrouve le kanban
  await page.goBack()
  await expect(page).toHaveURL(/\/opportunites/)
  await expect(page.getByRole('heading', { name: 'Opportunités' }).first()).toBeVisible()
  // Et en avant : la fiche
  await page.goForward()
  await expect(page).toHaveURL(/\/prospects\//)
  sansErreur(releve)
})

test('fiche : rechargement de la page, panneau « Préparer un message » ouvert puis fermé', async ({ page }) => {
  const releve = releverErreurs(page)
  await page.goto('/opportunites')
  await page.locator('main article a[href^="/prospects/"]').first().click()
  await expect(page).toHaveURL(/\/prospects\//)
  await page.reload()
  await expect(page.getByRole('button', { name: /Préparer un message/ })).toBeVisible()
  await page.getByRole('button', { name: /Préparer un message/ }).click()
  const panneau = page.getByRole('dialog', { name: /Préparer un message/ })
  await expect(panneau).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(panneau).toBeHidden()
  expect(releve.exceptions).toEqual([])
})

test('ajout d’un prospect (barre du haut) : phrase vide refusée sans appel à l’IA, Échap ferme', async ({ page }) => {
  const appels = appelsFonction(page, 'ajout-une-phrase')
  await page.goto('/opportunites')
  await page.getByRole('button', { name: /Ajouter un prospect/ }).click()
  const fenetre = page.getByRole('dialog', { name: 'Ajouter un prospect' })
  await expect(fenetre).toBeVisible()
  await fenetre.getByRole('button', { name: 'Ajouter', exact: true }).click()
  await expect(fenetre.getByText(/Écrivez ou dictez une phrase/)).toBeVisible()
  // Espaces seuls : même refus
  await fenetre.getByLabel('Votre phrase').fill('     ')
  await fenetre.getByLabel('Votre phrase').press('Enter')
  await expect(fenetre.getByText(/Écrivez ou dictez une phrase/)).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(fenetre).toBeHidden()
  // Raccourci N, hors champ texte
  await page.locator('body').click({ position: { x: 5, y: 5 } })
  await page.keyboard.press('n')
  await expect(fenetre).toBeVisible()
  await page.keyboard.press('Escape')
  expect(appels.n).toBe(0)
})

test('tableau de bord : double clic sur « Ajouter » = une seule analyse, « Annuler » n’enregistre rien', async ({ page }) => {
  const releve = releverErreurs(page)
  const appels = appelsFonction(page, 'ajout-une-phrase')
  let ecritures = 0
  page.on('request', (r) => {
    // Les appels /rest/v1/rpc/ (détection de doublons) sont des POST en lecture seule : exclus
    const url = r.url()
    if (url.includes('/rest/v1/') && !url.includes('/rest/v1/rpc/') && ['POST', 'PATCH', 'DELETE'].includes(r.method())) ecritures++
  })
  await page.goto('/tableau-de-bord')
  const champ = page.getByLabel('Ajouter un prospect en une phrase')
  // Vide : message, pas d'appel
  await page.getByRole('button', { name: 'Ajouter', exact: true }).click()
  await expect(page.getByText(/Écrivez ou dictez une phrase/)).toBeVisible()

  await champ.fill('Repéré le garage Test QA à Albi, pas de site, à contacter')
  await page.getByRole('button', { name: 'Ajouter', exact: true }).dblclick()
  await expect(page.getByRole('dialog', { name: 'Vérifier la fiche proposée' })).toBeVisible({ timeout: 30_000 })
  expect(appels.n).toBe(1)
  await page.getByRole('dialog').getByRole('button', { name: 'Annuler', exact: true }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  // La phrase reste dans le champ (rien n'est perdu)
  await expect(champ).toHaveValue(/garage Test QA/)
  expect(ecritures, 'écritures en base').toBe(0)
  expect(releve.exceptions).toEqual([])
})

test('écriture : double clic sur « Valider » crée une seule fiche', async ({ page }) => {
  test.skip(process.env.E2E_ECRITURES !== 'true', 'Écrit dans la base : seulement avec E2E_ECRITURES=true')
  const inserts: string[] = []
  page.on('request', (r) => {
    if (r.method() === 'POST' && /\/rest\/v1\/(entreprises|opportunites)/.test(r.url())) inserts.push(new URL(r.url()).pathname)
  })
  await page.goto('/tableau-de-bord')
  await page.getByLabel('Ajouter un prospect en une phrase').fill('Repéré la menuiserie QA Doublon à Albi, pas de site, à contacter')
  await page.getByRole('button', { name: 'Ajouter', exact: true }).click()
  const fenetre = page.getByRole('dialog', { name: 'Vérifier la fiche proposée' })
  await expect(fenetre).toBeVisible({ timeout: 30_000 })
  await fenetre.getByRole('button', { name: 'Valider', exact: true }).dblclick()
  await expect(fenetre).toBeHidden()
  await page.waitForTimeout(2000)
  expect(inserts.filter((p) => p.endsWith('/entreprises')).length).toBeLessThanOrEqual(1)
  expect(inserts.filter((p) => p.endsWith('/opportunites')).length).toBeLessThanOrEqual(1)
})
