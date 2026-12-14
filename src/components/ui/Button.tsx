import { forwardRef, type ButtonHTMLAttributes } from "react";
import "./Button.css";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Varianty podľa SDS komponentu Button. */
  variant?: "primary" | "neutral" | "subtle";
  size?: "medium" | "small";
  /** Ikonové tlačidlo (SDS Icon Button) – vyžaduje aria-label. */
  iconOnly?: boolean;
};

const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "primary",
    size = "medium",
    iconOnly = false,
    className = "",
    type = "button",
    ...props
  },
  ref,
) {
  const classes = [
    "sds-button",
    `sds-button--${variant}`,
    `sds-button--${size}`,
    iconOnly ? "sds-button--icon" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");
  return <button ref={ref} type={type} className={classes} {...props} />;
});

export default Button;
