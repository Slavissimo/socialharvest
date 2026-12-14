import type { ReactNode } from "react";
import Button from "./Button";
import Icon from "./Icon";
import "./Notification.css";

type NotificationProps = {
  title: string;
  children?: ReactNode;
  /** info = SDS Notification Message, danger/warning/positive = farebné varianty. */
  tone?: "info" | "positive" | "warning" | "danger";
  actions?: ReactNode;
  onClose?: () => void;
};

/**
 * SDS Notification. Čítačky obrazovky ju oznámia (role status, pri chybe alert).
 */
export default function Notification({
  title,
  children,
  tone = "info",
  actions,
  onClose,
}: NotificationProps) {
  return (
    <section
      className={`sds-notification sds-notification--${tone}`}
      role={tone === "danger" ? "alert" : "status"}
      aria-label={title}
    >
      <Icon name={tone === "positive" ? "check" : tone === "info" ? "info" : "alertCircle"} />
      <div className="sds-notification__content">
        <p className="sds-notification__title">{title}</p>
        {children && <div className="sds-notification__body">{children}</div>}
        {actions && <div className="actions">{actions}</div>}
      </div>
      {onClose && (
        <Button
          variant="subtle"
          size="small"
          iconOnly
          className="sds-notification__close"
          onClick={onClose}
          aria-label="Zavrieť oznámenie"
        >
          <Icon name="x" size={16} />
        </Button>
      )}
    </section>
  );
}
