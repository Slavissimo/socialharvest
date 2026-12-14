import {
  ButtonHTMLAttributes,
  forwardRef,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "icon";
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", className = "", type = "button", ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={`sds-button sds-button--${variant} ${className}`}
      {...props}
    />
  );
});

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
  error?: string;
};

export const Field = forwardRef<HTMLInputElement, FieldProps>(function Field(
  { label, hint, error, id, className = "", ...props },
  ref,
) {
  const fieldId = id || `field-${label.replace(/\s/g, "-").toLowerCase()}`;
  const messageId = `${fieldId}-message`;
  return (
    <div className={`sds-field ${error ? "sds-field--error" : ""} ${className}`}>
      <label htmlFor={fieldId}>{label}</label>
      {hint && (
        <span id={messageId} className="sds-hint">
          {hint}
        </span>
      )}
      <input
        ref={ref}
        id={fieldId}
        aria-invalid={Boolean(error)}
        aria-describedby={hint || error ? messageId : undefined}
        {...props}
      />
      {error && (
        <span id={messageId} className="sds-error" role="alert">
          {error}
        </span>
      )}
    </div>
  );
});

type TextareaFieldProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  hint?: string;
  error?: string;
};

export function TextareaField({
  label,
  hint,
  error,
  id,
  className = "",
  ...props
}: TextareaFieldProps) {
  const fieldId = id || `field-${label.replace(/\s/g, "-").toLowerCase()}`;
  const messageId = `${fieldId}-message`;
  return (
    <div className={`sds-field ${error ? "sds-field--error" : ""} ${className}`}>
      <label htmlFor={fieldId}>{label}</label>
      {hint && (
        <span id={messageId} className="sds-hint">
          {hint}
        </span>
      )}
      <textarea
        id={fieldId}
        aria-invalid={Boolean(error)}
        aria-describedby={hint || error ? messageId : undefined}
        {...props}
      />
      {error && (
        <span id={messageId} className="sds-error" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

type SelectFieldProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  hideLabel?: boolean;
  children: ReactNode;
};

export function SelectField({
  label,
  hideLabel,
  id,
  children,
  className = "",
  ...props
}: SelectFieldProps) {
  const fieldId = id || `select-${label.replace(/\s/g, "-").toLowerCase()}`;
  return (
    <div className={`sds-field sds-select ${className}`}>
      <label htmlFor={fieldId} className={hideLabel ? "sr-only" : ""}>
        {label}
      </label>
      <select id={fieldId} {...props}>
        {children}
      </select>
    </div>
  );
}

export function PageTitle({ children }: { children: ReactNode }) {
  return <h1 className="sds-page-title">{children}</h1>;
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <article className={`sds-card ${className}`}>{children}</article>;
}

export function Notification({
  title,
  children,
  action,
  onClose,
}: {
  title: string;
  children: ReactNode;
  action?: ReactNode;
  onClose?: () => void;
}) {
  return (
    <section className="sds-notification" role="status">
      <img className="notification-icon" src="/assets/367beba080956271.svg" alt="" />
      <div className="notification-content">
        <strong>{title}</strong>
        <p>{children}</p>
        {action}
      </div>
      {onClose && (
        <Button
          variant="icon"
          className="notification-close"
          onClick={onClose}
          aria-label="Zavrieť"
        >
          <img className="sds-icon" src="/assets/e7f7c20711cdff23.svg" alt="" />
        </Button>
      )}
    </section>
  );
}
