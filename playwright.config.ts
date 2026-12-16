import { existsSync } from 'node:fs'
import { defineConfig, devices } from '@playwright/test'

/**
 * QA de bout en bout (docs/qa-playwright.md).
 * Par défaut sur la production ; E2E_BASE_URL=http://localhost:5173 pour le serveur local.
 * Identifiants du volet « connecté » : E2E_EMAIL et E2E_PASSWORD, dans l'environnement ou dans .env.e2e
 * (jamais commité). Sans eux, seuls les tests publics tournent.
 */
if (existsSync('.env.e2e')) process.loadEnvFile('.env.e2e')

export default defineConfig({
  testDir: './e2e',
  outputDir: './e2e/resultats',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 45_000,
  expect: { timeout: 10_000 },
  reporter: [['list'], ['json', { outputFile: 'e2e/resultats/rapport.json' }]],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? 'https://ariane.elisebasty.fr',
    locale: 'fr-FR',
    timezoneId: 'Europe/Paris',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'connexion', testMatch: /connexion\.setup\.ts/ },
    { name: 'public', testMatch: /public\.spec\.ts/, use: { ...devices['Desktop Chrome'] } },
    {
      name: 'connecte',
      testMatch: /connecte\.spec\.ts/,
      dependencies: ['connexion'],
      use: { ...devices['Desktop Chrome'], storageState: 'e2e/resultats/.session.json' },
    },
    {
      name: 'telephone',
      testMatch: /telephone\.spec\.ts/,
      dependencies: ['connexion'],
      use: { ...devices['Pixel 7'], storageState: 'e2e/resultats/.session.json' },
    },
  ],
})
