import { useState } from 'react'

import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { modifierProfil } from '@/hooks/useProfil'
import type { JourSemaine, Profil, Rythme } from '@/types/database'
import Bloc from '@/components/commun/Bloc'

export const JOURS: [JourSemaine, string][] = [
  ['lundi', 'Lundi'],
  ['mardi', 'Mardi'],
  ['mercredi', 'Mercredi'],
  ['jeudi', 'Jeudi'],
  ['vendredi', 'Vendredi'],
  ['samedi', 'Samedi'],
  ['dimanche', 'Dimanche'],
]
const MAX_JOURS = 2
const DELAI_MIN = 1
const DELAI_MAX = 60

const RYTHMES: { valeur: Rythme; libelle: string; detail: string }[] = [
  { valeur: 'quotidien', libelle: 'Chaque jour', detail: 'Quelques actions par jour, en quelques minutes.' },
  { valeur: 'hebdo', libelle: 'Une à deux fois par semaine', detail: 'Une séance les jours que vous choisissez.' },
]

interface BlocRythmeProps {
  profil: Profil
  annoncer: (message: string) => void
}

/** Rythme de prospection (jours des séances) et délai avant de proposer une relance */
export default function BlocRythme({ profil, annoncer }: BlocRythmeProps) {
  const [delai, setDelai] = useState(String(profil.delai_relance))
  const [erreurDelai, setErreurDelai] = useState('')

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

  function enregistrerDelai() {
    const n = Number(delai)
    if (!Number.isInteger(n) || n < DELAI_MIN || n > DELAI_MAX) {
      setErreurDelai(`Un nombre de jours entre ${DELAI_MIN} et ${DELAI_MAX}.`)
      return
    }
    setErreurDelai('')
    if (n !== profil.delai_relance) {
      void modifierProfil({ delai_relance: n })
      annoncer(`Relance proposée après ${n} jours sans réponse.`)
    }
  }

  return (
    <Bloc id="bloc-rythme" titre="Votre rythme">
      <fieldset>
        <legend className="text-sm text-muted-foreground">
          Quand voulez-vous prospecter ? Ariane prépare 3 à 5 actions pour chaque séance.
        </legend>
        <RadioGroup
          value={profil.rythme ?? ''}
          onValueChange={(v) => choisirRythme(v as Rythme)}
          className="mt-3 grid gap-2"
        >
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

      <div className="mt-5 grid gap-1.5">
        <Label htmlFor="delai-relance">Relancer après</Label>
        <div className="flex items-center gap-2">
          <Input
            id="delai-relance"
            type="number"
            inputMode="numeric"
            min={DELAI_MIN}
            max={DELAI_MAX}
            value={delai}
            onChange={(e) => setDelai(e.target.value)}
            onBlur={enregistrerDelai}
            onKeyDown={(e) => e.key === 'Enter' && enregistrerDelai()}
            aria-invalid={!!erreurDelai}
            aria-describedby={erreurDelai ? 'delai-relance-erreur' : 'delai-relance-aide'}
            className="h-10 w-20"
          />
          <span className="text-sm">jours sans réponse</span>
        </div>
        {erreurDelai ? (
          <p id="delai-relance-erreur" className="text-sm text-destructive">
            {erreurDelai}
          </p>
        ) : (
          <p id="delai-relance-aide" className="text-xs text-muted-foreground">
            Une relance vous est proposée après ce délai, et la piste apparaît dans « Pistes en attente ».
          </p>
        )}
      </div>
    </Bloc>
  )
}
