import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

interface DialogueConfirmationProps {
  ouvert: boolean
  titre: string
  description: string
  /** Libellé du bouton qui confirme (« Supprimer ») */
  action: string
  onAnnuler: () => void
  onConfirmer: () => void
}

/** Confirmation avant une suppression définitive (note « À savoir », document…) */
export default function DialogueConfirmation({
  ouvert,
  titre,
  description,
  action,
  onAnnuler,
  onConfirmer,
}: DialogueConfirmationProps) {
  return (
    <AlertDialog open={ouvert} onOpenChange={(o) => !o && onAnnuler()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{titre}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="h-10">Annuler</AlertDialogCancel>
          <AlertDialogAction variant="destructive" className="h-10 font-semibold" onClick={onConfirmer}>
            {action}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
