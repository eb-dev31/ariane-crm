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

interface DialogueSuppressionProps {
  ouvert: boolean
  nom: string
  onAnnuler: () => void
  onConfirmer: () => void
}

/** Confirmation avant de supprimer un prospect et tout ce qui lui est lié */
export default function DialogueSuppression({ ouvert, nom, onAnnuler, onConfirmer }: DialogueSuppressionProps) {
  return (
    <AlertDialog open={ouvert} onOpenChange={(o) => !o && onAnnuler()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Supprimer {nom} ?</AlertDialogTitle>
          <AlertDialogDescription>
            L’entreprise, ses contacts, son opportunité, son historique, ses actions, ses notes et ses documents seront
            supprimés définitivement. Cette suppression ne peut pas être annulée.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="h-10">Annuler</AlertDialogCancel>
          <AlertDialogAction variant="destructive" className="h-10 font-semibold" onClick={onConfirmer}>
            Supprimer définitivement
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
