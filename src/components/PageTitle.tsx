import type { ReactNode } from "react";

/** Hlavný nadpis stránky. Po zmene stránky naň aplikácia presunie fokus (tabIndex -1). */
export default function PageTitle({ children }: { children: ReactNode }) {
  return (
    <h1 className="page-title" tabIndex={-1}>
      {children}
    </h1>
  );
}
