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

test('prospects : liste, recherche, tri par score, ouverture d’une fiche', async ({ page }) => {
  const releve = releverErreurs(page)
  await page.goto('/prospects')
  const tableau = page.getByRole('table')
  await expect(tableau.getByRole('columnheader', { name: 'Contact principal' })).toBeVisible()
  const lignes = tableau.locator('tbody tr')
  await expect(lignes.first()).toBeVisible()
  const total = await lignes.count()
  // Recherche par le nom de la première ligne : au moins elle, jamais plus que le total
  const nom = (await lignes.first().getByRole('link').innerText()).trim()
  const recherche = page.getByLabel('Rechercher par nom')
  await recherche.fill(nom)
  await expect(lignes.first().getByRole('link')).toHaveText(nom)
  expect(await lignes.count()).toBeLessThanOrEqual(total)
  // Aucun résultat : message clair
  await recherche.fill('zzz-aucun-prospect')
  await expect(page.locator('section[aria-labelledby="liste-prospects"]').getByText(/Aucun prospect ne correspond/)).toBeVisible()
  await recherche.fill('')
  await expect(lignes).toHaveCount(total)
  // Tri par score : scores décroissants (les lignes sans score en dernier)
  await page.getByLabel('Trier par').click()
  await page.getByRole('option', { name: 'Score' }).click()
  const scores = (await tableau.locator('tbody tr td:nth-child(5)').allInnerTexts()).map((t) => parseInt(t) || -1)
  expect(scores).toEqual([...scores].sort((a, b) => b - a))
  // Clic sur une ligne : la fiche
  await lignes.first().getByRole('link').click()
  await expect(page).toHaveURL(/\/prospects\/(contact\/)?[0-9a-f-]{36}$/)
  sansErreur(releve)
})

test('rendez-vous : à venir par jour, passés repliés, lien « Agenda » du tableau de bord', async ({ page }) => {
  const releve = releverErreurs(page)
  await page.goto('/tableau-de-bord')
  await page.getByRole('link', { name: 'Agenda' }).click()
  await expect(page).toHaveURL(/\/rendez-vous$/)
  const aVenir = page.locator('section[aria-labelledby="rendez-vous-a-venir"]')
  await expect(aVenir.getByRole('heading', { name: 'À venir' })).toBeVisible()
  // Des rendez-vous groupés par jour (titre de jour + liste), ou le message vide
  const jours = aVenir.locator('section')
  if ((await jours.count()) > 0) {
    await expect(jours.first().getByRole('heading')).toBeVisible()
    await expect(jours.first().getByRole('listitem').first().getByRole('link')).toBeVisible()
  } else {
    await expect(aVenir.getByText('Aucun rendez-vous prévu')).toBeVisible()
  }
  // Rendez-vous passés : repliés, puis ouverts au clic
  const passes = page.locator('details')
  await expect(passes).not.toHaveAttribute('open')
  await passes.getByText('Rendez-vous passés').click()
  await expect(passes).toHaveAttribute('open')
  sansErreur(releve)
})

test('rendez-vous : calendrier du mois, clavier, filtre par jour et « Voir tous »', async ({ page }) => {
  const releve = releverErreurs(page)
  await page.goto('/rendez-vous')
  const calendrier = page.locator('section[aria-labelledby="titre-calendrier"]')
  const grille = calendrier.getByRole('grid')
  await expect(grille).toBeVisible()
  // Aujourd'hui mis en évidence, seul jour dans l'ordre de tabulation
  const aujourdhui = grille.locator('button[aria-current="date"]')
  await expect(aujourdhui).toHaveCount(1)
  await expect(aujourdhui).toHaveAttribute('tabindex', '0')
  // Clavier : la flèche droite passe au lendemain
  await aujourdhui.focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('[data-jour]:focus')).not.toHaveAttribute('aria-current', 'date')
  // Mois suivant, puis retour
  const mois = calendrier.locator('#mois-calendrier')
  const libelle = (await mois.textContent()) ?? ''
  await calendrier.getByRole('button', { name: 'Mois suivant' }).click()
  await expect(mois).not.toHaveText(libelle)
  await calendrier.getByRole('button', { name: 'Mois précédent' }).click()
  await expect(mois).toHaveText(libelle)
  // Clic sur un jour qui a des rendez-vous : la liste ne montre que ce jour, « Voir tous » revient à la liste complète
  const aVenir = page.locator('section[aria-labelledby="rendez-vous-a-venir"]')
  const duJour = page.locator('section[aria-labelledby="rendez-vous-du-jour"]')
  const avecRdv = grille.locator('button[aria-label*="rendez-vous"]').first()
  const jour = (await avecRdv.count()) ? avecRdv : aujourdhui
  const nombre = Number(/(\d+) rendez-vous/.exec((await jour.getAttribute('aria-label')) ?? '')?.[1] ?? 0)
  await jour.click()
  await expect(jour).toHaveAttribute('aria-pressed', 'true')
  await expect(duJour).toBeVisible()
  await expect(aVenir).toHaveCount(0)
  if (nombre > 0) await expect(duJour.getByRole('listitem')).toHaveCount(nombre)
  else await expect(duJour.getByText('Aucun rendez-vous ce jour-là.')).toBeVisible()
  await duJour.getByRole('button', { name: 'Voir tous' }).click()
  await expect(aVenir).toBeVisible()
  await expect(duJour).toHaveCount(0)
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
