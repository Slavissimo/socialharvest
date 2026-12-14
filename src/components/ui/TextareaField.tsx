import { forwardRef, useId, type ReactNode, type TextareaHTMLAttributes } from "react";
import "./Field.css";

type TextareaFieldProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  description?: ReactNode;
  error?: string;
};

/** SDS Textarea Field. */
const TextareaField = forwardRef<HTMLTextAreaElement, TextareaFieldProps>(function TextareaField(
  { label, description, error, id, className = "", ...props },
  ref,
) {
  const autoId = useId();
  const fieldId = id ?? `field-${autoId}`;
  const descriptionId = description ? `${fieldId}-description` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  return (
    <div className={`sds-field ${error ? "sds-field--error" : ""} ${className}`}>
      <label htmlFor={fieldId} className="sds-field__label">
        {label}
      </label>
      {description && (
        <p id={descriptionId} className="sds-field__description">
          {description}
        </p>
      )}
      <textarea
        ref={ref}
        id={fieldId}
        className="sds-field__control sds-field__control--textarea"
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

export default TextareaField;
