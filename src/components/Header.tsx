import { useEffect, useState } from "react";
import { FiMenu, FiSun, FiX } from "react-icons/fi";
import { Link, NavLink } from "react-router-dom";
import { Button } from "./ui";

const navItems = [
  { to: "/", label: "Nové sťahovanie" },
  { to: "/downloads", label: "Moje sťahovania" },
  { to: "/contact", label: "Kontakt" },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dark, setDark] = useState(() => localStorage.getItem("theme") === "dark");

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  return (
    <header className="site-header">
      <Link to="/" className="brand" onClick={() => setMenuOpen(false)}>
        SocialHarvest
      </Link>
      <nav
        id="mobile-navigation"
        className={`main-nav ${menuOpen ? "main-nav--open" : ""}`}
        aria-label="Hlavná navigácia"
      >
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            onClick={() => setMenuOpen(false)}
            className={({ isActive }) => (isActive ? "nav-link nav-link--active" : "nav-link")}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="header-actions">
        <Button
          variant="icon"
          aria-label={dark ? "Zapnúť svetlú tému" : "Zapnúť tmavú tému"}
          onClick={() => setDark((value) => !value)}
        >
          {dark ? (
            <FiSun aria-hidden="true" />
          ) : (
            <img className="sds-icon" src="/assets/93686dd3e10969ab.svg" alt="" />
          )}
        </Button>
        <Link to="/profile" className="profile-link" aria-label="Profil Anny Novákovej">
          <img src="/assets/b2e219bf69d72080.png" alt="" />
          <img className="sds-icon" src="/assets/a7a20ca69c0457ca.svg" alt="" />
        </Link>
        <Button
          variant="icon"
          className="menu-button"
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          aria-label={menuOpen ? "Zavrieť menu" : "Otvoriť menu"}
          onClick={() => setMenuOpen((value) => !value)}
        >
          {menuOpen ? <FiX aria-hidden="true" /> : <FiMenu aria-hidden="true" />}
        </Button>
      </div>
    </header>
  );
}
