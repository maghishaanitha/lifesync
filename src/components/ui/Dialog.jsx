import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

/**
 * Native <dialog> opened with showModal(). It sits in the browser's top layer,
 * so nothing behind it is reachable by keyboard or pointer while open.
 * Render it conditionally: mounting opens it, unmounting closes it.
 */
export function Dialog({
  title,
  description,
  children,
  footer,
  onClose,
  size = 'md',
  closeLabel = 'Close dialog',
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;

    const previouslyFocused = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else if (typeof dialog.setAttribute === 'function') {
      dialog.setAttribute('open', '');
    }

    const target =
      dialog.querySelector('[data-autofocus]') ??
      dialog.querySelector('input:not([type="hidden"]), select, textarea, button');
    if (target instanceof HTMLElement) {
      target.focus({ preventScroll: true });
    }

    return () => {
      document.body.style.overflow = previousOverflow;
      if (dialog.open) dialog.close();
      if (previouslyFocused instanceof HTMLElement && document.contains(previouslyFocused)) {
        previouslyFocused.focus({ preventScroll: true });
      }
    };
  }, []);

  const handleCancel = (event) => {
    event.preventDefault();
    onClose();
  };

  const handleBackdropPointer = (event) => {
    if (event.target === event.currentTarget) onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className={`dialog dialog--${size}`}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={handleCancel}
      onMouseDown={handleBackdropPointer}
    >
      <div className="dialog__panel">
        <div className="dialog__head">
          <div className="min-w-0">
            <h2 id={titleId} className="dialog__title">
              {title}
            </h2>
            {description ? (
              <p id={descriptionId} className="dialog__desc">
                {description}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            className="btn btn--quiet dialog__close"
            aria-label={closeLabel}
            onClick={onClose}
          >
            <X className="icon" aria-hidden="true" />
          </button>
        </div>
        <div className="dialog__body">{children}</div>
        {footer ? <div className="dialog__foot">{footer}</div> : null}
      </div>
    </dialog>
  );
}
