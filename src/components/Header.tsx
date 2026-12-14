import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { Avatar, Button, Icon } from "./ui";
import "./Header.css";

const NAV_ITEMS = [
  { to: "/", label: "Nové sťahovanie" },
  { to: "/stiahnute", label: "Moje sťahovania" },
  { to: "/kontakt", label: "Kontakt" },
];

/** SDS Header: logo, navigácia, prepínač témy a profil. Na mobile sa navigácia skryje do menu. */
export default function Header() {
  const { theme, toggleTheme, profile } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const dark = theme === "dark";

  useEffect(() => setMenuOpen(false), [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <header className="site-header">
      <Link to="/" className="site-header__brand">
        SocialHarvest
      </Link>
      <nav
        id="main-navigation"
        className={`site-header__nav ${menuOpen ? "site-header__nav--open" : ""}`}
        aria-label="Hlavná navigácia"
      >
        <ul>
          {NAV_ITEMS.map((item) => (
            <li key={item.to}>
              <NavLink to={item.to} end={item.to === "/"} className="nav-pill">
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="site-header__actions">
        <Button
          variant="subtle"
          iconOnly
          onClick={toggleTheme}
          aria-label={dark ? "Prepnúť na svetlý režim" : "Prepnúť na tmavý režim"}
          title={dark ? "Svetlý režim" : "Tmavý režim"}
        >
          <Icon name={dark ? "sun" : "moon"} />
        </Button>
        <NavLink
          to="/profil"
          className="site-header__profile"
          aria-label={`Profil: ${profile.name}`}
        >
          <Avatar name={profile.name} />
        </NavLink>
        <Button
          variant="subtle"
          iconOnly
          className="site-header__menu-button"
          aria-expanded={menuOpen}
          aria-controls="main-navigation"
          aria-label={menuOpen ? "Zavrieť menu" : "Otvoriť menu"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <Icon name={menuOpen ? "x" : "menu"} />
        </Button>
      </div>
    </header>
  );
}
