import { useEffect, useId, useRef, type ReactNode } from "react";
import Button from "./Button";
import Icon from "./Icon";
import "./Dialog.css";

type DialogProps = {
  title: string;
  description?: ReactNode;
  children: ReactNode;
  onClose: () => void;
};

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * SDS Dialog – modálne okno. Fokus sa presunie dovnútra, Tab ostáva v dialógu,
 * Esc ho zavrie a po zatvorení sa fokus vráti na prvok, ktorý dialóg otvoril.
 */
export default function Dialog({ title, description, children, onClose }: DialogProps) {
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const firstField = dialogRef.current?.querySelector<HTMLElement>("input, select, textarea");
    (firstField ?? dialogRef.current)?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, []);

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.stopPropagation();
      onClose();
      return;
    }
    if (event.key !== "Tab") return;
    const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE);
    if (!focusable?.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return (
    <div
      className="sds-dialog-backdrop"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        ref={dialogRef}
        className="sds-dialog fade-in"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        onKeyDown={handleKeyDown}
      >
        <div className="sds-dialog__header">
          <h2 id={titleId} className="sds-dialog__title">
            {title}
          </h2>
          <Button variant="subtle" iconOnly onClick={onClose} aria-label="Zavrieť dialóg">
            <Icon name="x" />
          </Button>
        </div>
        {description && (
          <p id={descriptionId} className="sds-dialog__description">
            {description}
          </p>
        )}
        {children}
      </div>
    </div>
  );
}
