import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { definirCritere, lignesCritere, type ValeurCritere } from '@/hooks/useParametres'
import {
  LIBELLES_CRITERE,
  LIBELLES_IMPORTANCE,
  OPTIONS_CRITERE,
  libelleValeur,
  type Importance,
} from '@/lib/criteres'
import { POSTES_CRITERE_SECTEUR } from '@/lib/naf'
import type { Critere, TypeCritere } from '@/types/database'
import BoutonPrioritaire from './BoutonPrioritaire'
import ChoixMultipleRecherche, { type OptionChoix } from './ChoixMultipleRecherche'

/** Ce que veut dire chaque critère, en une phrase */
const AIDES: Record<TypeCritere, string> = {
  type_cible: 'À qui s’adresse cette offre.',
  site: 'Ce qui montre qu’ils pourraient avoir besoin de vous.',
  secteur: 'Une section ou une division couvre toutes les activités qu’elle regroupe (nomenclature NAF 2025 de l’INSEE).',
  effectif: 'La taille de l’entreprise, en nombre de salariés.',
  etablissements: 'Les entreprises qui ont plusieurs adresses (boutiques, agences…).',
  anciennete: 'Les entreprises récentes, qui n’ont souvent pas encore d’outils en place.',
  zone: 'Les départements où vous prospectez. Ils limitent aussi la recherche d’entreprises.',
}

/** Libellés plus parlants que ceux du score pour certains critères */
const TITRES: Partial<Record<TypeCritere, string>> = {
  site: 'Besoin repéré',
  zone: 'Départements',
}

/** Secteurs proposés : les 22 sections, chacune suivie de ses divisions */
const OPTIONS_SECTEUR: OptionChoix[] = POSTES_CRITERE_SECTEUR.flatMap((s) => [
  { valeur: s.valeur, libelle: s.libelle },
  ...s.divisions.map((d) => ({ ...d, enRetrait: true })),
])

/** Critères à longue liste : choix avec recherche ; les autres en cases à cocher */
const AVEC_RECHERCHE: Partial<Record<TypeCritere, { quoi: string; options: OptionChoix[] }>> = {
  secteur: { quoi: 'secteur', options: OPTIONS_SECTEUR },
  zone: { quoi: 'département', options: OPTIONS_CRITERE.zone ?? [] },
}

const IMPORTANCE_PAR_DEFAUT: Importance = 2

interface LigneCritereProps {
  /** null : critère commun à toutes les offres (zone) */
  offreId: string | null
  critere: TypeCritere
  /** Tous les critères de l'utilisateur */
  criteres: Critere[]
  /** Annonce le changement aux lecteurs d'écran */
  annoncer: (message: string) => void
  /**
   * Étoile « prioritaire » sur chaque valeur cochée (Paramètres) : bonus de 10 points.
   * Le parcours de démarrage ne la montre pas, pour rester simple.
   */
  avecEtoile?: boolean
}

/**
 * Un critère du client idéal, enregistré à chaque changement : les valeurs visées (choix multiple),
 * chacune pouvant être prioritaire (étoile, bonus de 10 points), et l'importance du critère.
 */
export default function LigneCritere({ offreId, critere, criteres, annoncer, avecEtoile = true }: LigneCritereProps) {
  const lignes = lignesCritere(criteres, offreId, critere)
  const valeurs: ValeurCritere[] = lignes.map((l) => ({ valeur: l.valeur, prioritaire: l.prioritaire }))
  const cochee = (valeur: string) => valeurs.find((v) => v.valeur === valeur)
  // Une seule importance par critère (la plus haute si d'anciennes valeurs en avaient plusieurs)
  const importance = (lignes.length ? Math.max(...lignes.map((l) => l.importance)) : IMPORTANCE_PAR_DEFAUT) as Importance
  const titre = TITRES[critere] ?? LIBELLES_CRITERE[critere]
  const id = `critere-${offreId ?? 'commun'}-${critere}`
  const options = OPTIONS_CRITERE[critere] ?? []
  const recherche = AVEC_RECHERCHE[critere]
  // Tous les types de client cochés : le critère ne départage plus personne (score : critère neutre)
  const neutre = critere === 'type_cible' && options.every((o) => cochee(o.valeur))

  function enregistrer(nouvelles: ValeurCritere[], nouvelleImportance: Importance = importance, message?: string) {
    definirCritere(offreId, critere, nouvelles, nouvelleImportance)
    annoncer(message ?? `${titre} enregistré. Les scores sont recalculés.`)
  }

  const cocher = (valeur: string, coche: boolean) =>
    enregistrer(coche ? [...valeurs, { valeur, prioritaire: false }] : valeurs.filter((v) => v.valeur !== valeur))

  function etoiler(valeur: string, prioritaire: boolean) {
    const libelle = libelleValeur(critere, valeur)
    enregistrer(
      valeurs.map((v) => (v.valeur === valeur ? { ...v, prioritaire } : v)),
      importance,
      prioritaire ? `${libelle} prioritaire : bonus de 10 points.` : `${libelle} n’est plus prioritaire.`,
    )
  }

  return (
    <fieldset className="min-w-0 border-t border-border/60 pt-4 first-of-type:border-t-0 first-of-type:pt-0">
      <legend className="font-heading text-sm font-semibold">{titre}</legend>
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_11rem] sm:gap-x-6">
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">{AIDES[critere]}</p>

          <div className="mt-2">
            {recherche ? (
              <ChoixMultipleRecherche
                quoi={recherche.quoi}
                options={recherche.options}
                valeurs={valeurs}
                onChange={(v) => enregistrer(v)}
                onPrioritaire={avecEtoile ? etoiler : undefined}
                libelleEtiquette={(v) => libelleValeur(critere, v)}
              />
            ) : (
              <ul className="flex flex-wrap gap-x-5">
                {options.map((o) => {
                  const idOption = `${id}-${o.valeur}`
                  const valeur = cochee(o.valeur)
                  return (
                    <li key={o.valeur} className="flex min-h-10 items-center gap-2.5">
                      <Checkbox
                        id={idOption}
                        checked={!!valeur}
                        onCheckedChange={(c) => cocher(o.valeur, c === true)}
                      />
                      <Label htmlFor={idOption} className="font-normal">
                        {o.libelle}
                      </Label>
                      {valeur && avecEtoile && (
                        <BoutonPrioritaire
                          libelle={o.libelle}
                          prioritaire={valeur.prioritaire}
                          onChange={(p) => etoiler(o.valeur, p)}
                        />
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
          </div>

          {neutre && (
            <p className="mt-1 text-xs text-muted-foreground">
              Tous les types sont cochés : ce critère ne départage pas vos prospects.
            </p>
          )}
          {valeurs.length === 0 && <p className="mt-1 text-xs text-muted-foreground">Aucun choix : ce critère ne compte pas.</p>}
        </div>

        <div className="grid content-start gap-1.5">
          <Label htmlFor={`${id}-importance`} className="text-xs text-muted-foreground">
            Importance
          </Label>
          <Select
            value={String(importance)}
            disabled={valeurs.length === 0}
            onValueChange={(v) => enregistrer(valeurs, Number(v) as Importance)}
          >
            <SelectTrigger id={`${id}-importance`} className="h-10! w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {([1, 2, 3] as Importance[]).map((n) => (
                <SelectItem key={n} value={String(n)} className="min-h-10">
                  {LIBELLES_IMPORTANCE[n]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </fieldset>
  )
}
