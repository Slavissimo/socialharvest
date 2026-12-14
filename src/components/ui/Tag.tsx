import type { ReactNode } from "react";
import "./Tag.css";

type TagProps = {
  children: ReactNode;
  /** Zvýraznený stav (SDS Tag – varianta Brand). */
  active?: boolean;
  icon?: ReactNode;
};

/** SDS Tag – statický štítok (nie je interaktívny). */
export default function Tag({ children, active = false, icon }: TagProps) {
  return (
    <span className={`sds-tag ${active ? "sds-tag--active" : ""}`}>
      {icon}
      {children}
    </span>
  );
}
