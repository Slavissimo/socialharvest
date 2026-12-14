import type { HTMLAttributes, ReactNode } from "react";
import "./Card.css";

type CardProps = HTMLAttributes<HTMLElement> & { children: ReactNode };

/** SDS Card – rámček s obsahom a akciami. */
export default function Card({ children, className = "", ...props }: CardProps) {
  return (
    <article className={`sds-card ${className}`} {...props}>
      {children}
    </article>
  );
}
