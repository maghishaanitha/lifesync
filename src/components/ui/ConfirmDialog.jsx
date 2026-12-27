import { Dialog } from './Dialog';

/**
 * Destructive confirmation. Focus starts on Cancel, and the destructive
 * action wears the danger variant, never the primary accent.
 */
export function ConfirmDialog({
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancel',
  onConfirm,
  onClose,
  children,
}) {
  return (
    <Dialog
      title={title}
      description={description}
      onClose={onClose}
      size="sm"
      footer={
        <>
          <button
            type="button"
            className="btn btn--secondary"
            onClick={onClose}
            data-autofocus
          >
            {cancelLabel}
          </button>
          <button type="button" className="btn btn--danger" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </>
      }
    >
      {children}
    </Dialog>
  );
}
