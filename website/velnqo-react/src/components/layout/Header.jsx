import { useState } from "react";
import "./Header.css";

const NAV_LINKS = [
  { label: "Home", href: "#home", current: true },
  { label: "Discover", href: "#discover" },
  { label: "Custom Order Enquiry", href: "#enquire" },
  { label: "Shop All", href: "#shop" },
  { label: "Kurtis", href: "#category/Fashion" },
  { label: "Apparel", href: "#category/Apparel" },
  { label: "Mobile Covers", href: "#category/Tech" },
  { label: "Drinkware", href: "#category/Drinkware" },
  { label: "Gifts", href: "#category/Gifts" },
  { label: "✦ VELNQO Studio", href: "#studio", accent: true }
];

export default function Header() {
  const [navOpen, setNavOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="site-header__top">
        <button
          type="button"
          className="site-header__toggle"
          aria-expanded={navOpen}
          aria-controls="primary-nav"
          aria-label="Open navigation"
          onClick={() => setNavOpen((open) => !open)}
        >
          <span />
          <span />
          <span />
        </button>

        <a href="#home" className="site-header__wordmark" aria-label="VELNQO home">
          VELNQO
        </a>

        <div className="site-header__search">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="10" cy="10" r="6" />
            <path d="m15 15 6 6" />
          </svg>
          <input placeholder="Find your next favourite..." aria-label="Search products" />
        </div>

        <div className="site-header__utility">
          <button aria-label="Wishlist">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 20 4 12C-2 5 7 1 12 7c5-6 14-2 8 5z" />
            </svg>
            <small>0</small>
          </button>
          <button aria-label="Account">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="7" r="4" />
              <path d="M3 22v-3a9 9 0 0 1 18 0v3" />
            </svg>
          </button>
          <button aria-label="Shopping bag">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 7h16l2 15H2zM8 8V5a4 4 0 0 1 8 0v3" />
            </svg>
            <small>0</small>
          </button>
        </div>
      </div>

      <nav id="primary-nav" className={navOpen ? "site-nav is-open" : "site-nav"}>
        {NAV_LINKS.map((link) => (
          <a
            key={link.label}
            href={link.href}
            className={link.accent ? "site-nav__link is-accent" : "site-nav__link"}
            aria-current={link.current ? "page" : undefined}
          >
            {link.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
