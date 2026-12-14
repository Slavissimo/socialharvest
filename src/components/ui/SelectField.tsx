import { useId, type ReactNode, type SelectHTMLAttributes } from "react";
import Icon from "./Icon";
import "./Field.css";

type SelectFieldProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  hideLabel?: boolean;
  children: ReactNode;
};

/** SDS Select Field – natívny select kvôli prístupnosti a ovládaniu na mobile. */
export default function SelectField({
  label,
  hideLabel,
  id,
  children,
  className = "",
  ...props
}: SelectFieldProps) {
  const autoId = useId();
  const fieldId = id ?? `select-${autoId}`;
  return (
    <div className={`sds-field ${className}`}>
      <label htmlFor={fieldId} className={hideLabel ? "sr-only" : "sds-field__label"}>
        {label}
      </label>
      <div className="sds-select">
        <select id={fieldId} className="sds-field__control sds-select__control" {...props}>
          {children}
        </select>
        <Icon name="chevronDown" size={16} className="sds-select__chevron" />
      </div>
    </div>
  );
}
