import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { modifierProfil } from '@/hooks/useProfil'
import type { JourSemaine, Profil, Rythme } from '@/types/database'

const JOURS: [JourSemaine, string][] = [
  ['lundi', 'Lundi'],
  ['mardi', 'Mardi'],
  ['mercredi', 'Mercredi'],
  ['jeudi', 'Jeudi'],
  ['vendredi', 'Vendredi'],
  ['samedi', 'Samedi'],
  ['dimanche', 'Dimanche'],
]
const MAX_JOURS = 2

const RYTHMES: { valeur: Rythme; libelle: string; detail: string }[] = [
  { valeur: 'quotidien', libelle: 'Chaque jour', detail: 'Quelques actions par jour, en quelques minutes.' },
  { valeur: 'hebdo', libelle: 'Une à deux fois par semaine', detail: 'Une séance les jours que vous choisissez.' },
]

interface ChoixRythmeProps {
  profil: Profil
  annoncer: (message: string) => void
}

/**
 * Rythme de prospection : chaque jour, ou 1 à 2 séances par semaine aux jours choisis.
 * Enregistré à chaque clic. Utilisé par les Paramètres et par le parcours de démarrage.
 */
export default function ChoixRythme({ profil, annoncer }: ChoixRythmeProps) {
  function choisirRythme(rythme: Rythme) {
    void modifierProfil({ rythme, jours: rythme === 'quotidien' ? [] : profil.jours })
    annoncer(`Rythme enregistré : ${RYTHMES.find((r) => r.valeur === rythme)?.libelle}.`)
  }

  function basculerJour(jour: JourSemaine, coche: boolean) {
    const choisis = coche ? [...profil.jours, jour] : profil.jours.filter((j) => j !== jour)
    // Dans l'ordre de la semaine, quel que soit l'ordre des clics
    void modifierProfil({ jours: JOURS.map(([j]) => j).filter((j) => choisis.includes(j)) })
    annoncer(`Jours enregistrés.`)
  }

  return (
    <>
      <fieldset>
        <legend className="text-sm text-muted-foreground">
          Quand voulez-vous prospecter ? Ariane prépare 3 à 5 actions pour chaque séance.
        </legend>
        <RadioGroup value={profil.rythme ?? ''} onValueChange={(v) => choisirRythme(v as Rythme)} className="mt-3 grid gap-2">
          {RYTHMES.map((r) => (
            <Label
              key={r.valeur}
              htmlFor={`rythme-${r.valeur}`}
              className="flex min-h-10 cursor-pointer items-start gap-3 rounded-carte bg-background p-3 font-normal"
            >
              <RadioGroupItem id={`rythme-${r.valeur}`} value={r.valeur} className="mt-0.5" />
              <span>
                <span className="block font-medium">{r.libelle}</span>
                <span className="block text-xs text-muted-foreground">{r.detail}</span>
              </span>
            </Label>
          ))}
        </RadioGroup>
      </fieldset>

      {profil.rythme === 'hebdo' && (
        <fieldset className="mt-4">
          <legend className="text-sm font-medium">Vos jours (1 ou 2)</legend>
          <ul className="mt-1 flex flex-wrap gap-x-5">
            {JOURS.map(([jour, libelle]) => {
              const coche = profil.jours.includes(jour)
              return (
                <li key={jour} className="flex min-h-10 items-center gap-2.5">
                  <Checkbox
                    id={`jour-${jour}`}
                    checked={coche}
                    // 2 jours au plus : les autres se décochent d'abord
                    disabled={!coche && profil.jours.length >= MAX_JOURS}
                    onCheckedChange={(c) => basculerJour(jour, c === true)}
                  />
                  <Label htmlFor={`jour-${jour}`} className="font-normal">
                    {libelle}
                  </Label>
                </li>
              )
            })}
          </ul>
          {profil.jours.length === 0 && (
            <p className="mt-1 text-xs text-muted-foreground">Choisissez au moins un jour pour vos séances.</p>
          )}
        </fieldset>
      )}
    </>
  )
}
