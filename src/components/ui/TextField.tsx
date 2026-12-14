import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from "react";
import "./Field.css";

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  /** Pomocný text pod názvom poľa (SDS Input Field – Description). */
  description?: ReactNode;
  /** Chybová hláška (SDS Input Field – stav Error). */
  error?: string;
  hideLabel?: boolean;
};

/** SDS Input Field: názov, popis, pole a chybová hláška prepojené cez aria atribúty. */
const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { label, description, error, hideLabel, id, className = "", ...props },
  ref,
) {
  const autoId = useId();
  const fieldId = id ?? `field-${autoId}`;
  const descriptionId = description ? `${fieldId}-description` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  return (
    <div className={`sds-field ${error ? "sds-field--error" : ""} ${className}`}>
      <label htmlFor={fieldId} className={hideLabel ? "sr-only" : "sds-field__label"}>
        {label}
      </label>
      {description && (
        <p id={descriptionId} className="sds-field__description">
          {description}
        </p>
      )}
      <input
        ref={ref}
        id={fieldId}
        className="sds-field__control"
        aria-invalid={error ? true : undefined}
        aria-describedby={[descriptionId, errorId].filter(Boolean).join(" ") || undefined}
        {...props}
      />
      {error && (
        <p id={errorId} className="sds-field__error">
          {error}
        </p>
      )}
    </div>
  );
});

export default TextField;
