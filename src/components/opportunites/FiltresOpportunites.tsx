import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useOffres } from '@/hooks/useOffres'
import { FILTRES_PAR_DEFAUT, LIBELLES_SCORE, type FiltreScore, type Filtres } from '@/lib/filtres-opportunites'
import type { TypeCible } from '@/types/database'
import { LIBELLES_TYPE_CIBLE } from '@/types/libelles'

interface FiltresOpportunitesProps {
  filtres: Filtres
  onChange: (filtres: Filtres) => void
}

export default function FiltresOpportunites({ filtres, onChange }: FiltresOpportunitesProps) {
  const offres = useOffres()
  const actifs = filtres.offre !== 'tous' || filtres.typeCible !== 'tous' || filtres.score !== 'tous'
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Select value={filtres.offre} onValueChange={(v) => onChange({ ...filtres, offre: v })}>
        <SelectTrigger className="h-10! bg-card">
          <span className="text-muted-foreground">Offre :</span>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="tous" className="min-h-10">
            Toutes
          </SelectItem>
          {offres.map((o) => (
            <SelectItem key={o.id} value={o.id} className="min-h-10">
              {o.nom}
            </SelectItem>
          ))}
          <SelectItem value="sans" className="min-h-10">
            Sans offre
          </SelectItem>
        </SelectContent>
      </Select>

      <Select
        value={filtres.typeCible}
        onValueChange={(v) => onChange({ ...filtres, typeCible: v as Filtres['typeCible'] })}
      >
        <SelectTrigger className="h-10! bg-card">
          <span className="text-muted-foreground">Type de cible :</span>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="tous" className="min-h-10">
            Tous
          </SelectItem>
          {(Object.keys(LIBELLES_TYPE_CIBLE) as TypeCible[]).map((type) => (
            <SelectItem key={type} value={type} className="min-h-10">
              {LIBELLES_TYPE_CIBLE[type]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={filtres.score} onValueChange={(v) => onChange({ ...filtres, score: v as FiltreScore })}>
        <SelectTrigger className="h-10! bg-card">
          <span className="text-muted-foreground">Score :</span>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {(Object.keys(LIBELLES_SCORE) as FiltreScore[]).map((cle) => (
            <SelectItem key={cle} value={cle} className="min-h-10">
              {LIBELLES_SCORE[cle]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Button variant="ghost" className="h-10" disabled={!actifs} onClick={() => onChange(FILTRES_PAR_DEFAUT)}>
        Réinitialiser
      </Button>
    </div>
  )
}
