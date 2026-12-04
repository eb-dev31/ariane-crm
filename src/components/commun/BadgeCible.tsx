import { cn } from '@/lib/utils'
import { LIBELLES_TYPE_CIBLE } from '@/types/libelles'
import type { TypeCible } from '@/types/database'

const COULEURS: Record<TypeCible, string> = {
  tpe_pme: 'bg-tag-bleu text-tag-bleu-text',
  porteur_projet: 'bg-tag-rose text-tag-rose-text',
  agence: 'bg-tag-violet text-tag-violet-text',
  esn: 'bg-orange-pastel text-orange-texte',
}

/** Tag du type de cible : TPE/PME (bleu), Porteur de projet (rose), Agence (violet), ESN (orange) */
export default function BadgeCible({ type, className }: { type: TypeCible | null; className?: string }) {
  if (!type) return null
  return (
    <span className={cn('inline-flex w-fit items-center rounded-md px-2 py-0.5 text-xs font-medium', COULEURS[type], className)}>
      {LIBELLES_TYPE_CIBLE[type]}
    </span>
  )
}
