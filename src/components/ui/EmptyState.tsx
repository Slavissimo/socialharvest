import type { ReactNode } from "react";
import "./EmptyState.css";

type EmptyStateProps = {
  title: string;
  children?: ReactNode;
  actions?: ReactNode;
  headingLevel?: 2 | 3;
};

/** Prázdny stav zoznamu – nadpis, vysvetlenie a ďalší krok. */
export default function EmptyState({
  title,
  children,
  actions,
  headingLevel = 2,
}: EmptyStateProps) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <section className="empty-state">
      <Heading className="empty-state__title">{title}</Heading>
      {children && <div className="text-secondary">{children}</div>}
      {actions && <div className="actions">{actions}</div>}
    </section>
  );
}
