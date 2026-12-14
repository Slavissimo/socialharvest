import { useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Header from "./Header";
import "./AppLayout.css";

/**
 * Spoločné rozloženie: odkaz na preskočenie navigácie, hlavička a obsah stránky.
 * Pri prechode na inú stránku sa fokus presunie na jej nadpis, aby čítačka obrazovky
 * oznámila novú stránku a používateľ klávesnice nezačínal znova od hlavičky.
 */
export default function AppLayout() {
  const location = useLocation();
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    window.scrollTo(0, 0);
    document.querySelector<HTMLElement>("#main h1")?.focus();
  }, [location.pathname]);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">
        Preskočiť na obsah
      </a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
    </div>
  );
}
