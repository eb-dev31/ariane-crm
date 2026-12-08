import { useState } from 'react'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { modifierProfil } from '@/hooks/useProfil'
import type { Profil } from '@/types/database'
import Bloc from '@/components/commun/Bloc'
import ChoixRythme from '@/components/commun/ChoixRythme'

const DELAI_MIN = 1
const DELAI_MAX = 60

interface BlocRythmeProps {
  profil: Profil
  annoncer: (message: string) => void
}

/** Rythme de prospection (jours des séances) et délai avant de proposer une relance */
export default function BlocRythme({ profil, annoncer }: BlocRythmeProps) {
  const [delai, setDelai] = useState(String(profil.delai_relance))
  const [erreurDelai, setErreurDelai] = useState('')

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
      <ChoixRythme profil={profil} annoncer={annoncer} />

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
