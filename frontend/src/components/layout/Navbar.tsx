import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router";
import logo from "../../assets/images/profile/logo.webp";
import { isAdminAuthenticated } from "../../services/authApi";
import type { Product } from "../../types";
import NavbarSearch from "./NavbarSearch";

interface NavbarProps {
  products: Product[];
}

const links = [
  { label: "Beranda", href: "/" },
  { label: "Produk", href: "/products" },
  { label: "Tentang Kami", href: "/about" },
  { label: "Pesan / Kontak", href: "/order" },
];

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold";

const Navbar = ({ products }: NavbarProps) => {
  const [isScrolled, setIsScrolled] = useState(() => window.scrollY > 10);
  const [panel, setPanel] = useState<"search" | "menu" | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLElement>(null);
  const searchButton = useRef<HTMLButtonElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const adminHref = isAdminAuthenticated() ? "/admin" : "/admin/login";

  useEffect(() => {
    const updateScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener("scroll", updateScroll, { passive: true });
    return () => window.removeEventListener("scroll", updateScroll);
  }, []);

  useLayoutEffect(() => {
    if (panel === "menu") menuRef.current?.querySelector("a")?.focus({ preventScroll: true });
  }, [panel]);

  useEffect(() => {
    if (!panel) return;

    const close = () => setPanel(null);
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) close();
    };
    document.addEventListener("pointerdown", closeOutside);
    window.addEventListener("popstate", close);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      window.removeEventListener("popstate", close);
    };
  }, [panel]);

  function closePanel(restoreFocus = false) {
    setPanel(null);
    if (restoreFocus) {
      const trigger = panel === "search" ? searchButton : menuButton;
      trigger.current?.focus({ preventScroll: true });
    }
  }

  return (
    // Keep the space in the page constant as the sticky bar changes height.
    <header
      ref={headerRef}
      className="pointer-events-none sticky top-0 z-50 h-16 md:h-20"
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) closePanel();
      }}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !panel) return;
        event.preventDefault();
        closePanel(true);
      }}
    >
      <div
        className={`pointer-events-auto relative border-b transition-[height,background-color,color,border-color,box-shadow,backdrop-filter] duration-300 ease-out motion-reduce:transition-none ${
          isScrolled
            ? "h-14 border-brand-border/80 bg-brand-white/90 text-brand-ink shadow-sm backdrop-blur-lg md:h-16"
            : "h-16 border-transparent bg-brand-forest text-brand-white backdrop-blur-[0px] md:h-20"
        }`}
      >
        <div className="mx-auto grid h-full max-w-7xl grid-cols-[1fr_auto] items-center gap-2 px-3 md:grid-cols-[1fr_auto_1fr] md:gap-4 md:px-6 lg:px-8">
          <Link
            className={`flex w-fit items-center gap-2 rounded-full text-current no-underline md:gap-3 ${focusRing}`}
            to="/"
            aria-label="Beranda MADU PETANI"
            onClick={() => closePanel()}
          >
            <img className="size-8 shrink-0 rounded-full object-cover md:size-10" src={logo} alt="" />
            <span className="whitespace-nowrap text-xs font-extrabold tracking-[0.09em] sm:text-sm lg:text-base">MADU PETANI</span>
          </Link>

          <nav
            ref={menuRef}
            id="navbar-menu"
            aria-label="Navigasi utama"
            className={`absolute inset-x-3 top-full mt-2 max-h-[min(70dvh,26rem)] overflow-y-auto rounded-2xl border border-brand-border bg-brand-white p-2 text-brand-ink shadow-lg transition-[opacity,translate] duration-200 motion-reduce:transition-none md:visible md:pointer-events-auto md:static md:mt-0 md:max-h-none md:translate-y-0 md:overflow-visible md:rounded-none md:border-0 md:bg-transparent md:p-0 md:text-current md:opacity-100 md:shadow-none ${
              panel === "menu" ? "visible translate-y-0 opacity-100" : "invisible pointer-events-none -translate-y-1 opacity-0"
            }`}
          >
            <ul className="m-0 list-none p-0 md:flex md:items-center md:gap-4 lg:gap-8">
              {links.map((link) => (
                <li key={link.href}>
                  <NavLink
                    to={link.href}
                    end={link.href === "/"}
                    onClick={() => closePanel(panel === "menu")}
                    className={({ isActive }) =>
                      `group relative flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold no-underline md:px-0 ${focusRing} ${
                        isActive ? "bg-brand-cream text-brand-forest md:bg-transparent md:text-current" : "text-current hover:bg-brand-cream md:hover:bg-transparent"
                      }`
                    }
                  >
                    {link.label}
                    <span aria-hidden="true" className="absolute inset-x-0 bottom-1 hidden h-0.5 origin-left scale-x-0 rounded-full bg-brand-gold transition-transform duration-200 group-hover:scale-x-100 group-aria-[current=page]:scale-x-100 motion-reduce:transition-none md:block" />
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-0.5 justify-self-end sm:gap-2">
            <button
              ref={searchButton}
              type="button"
              className={`grid size-11 shrink-0 place-items-center rounded-full transition-colors motion-reduce:transition-none ${focusRing} ${
                isScrolled
                  ? "bg-brand-cream text-brand-forest hover:bg-brand-gold/20 aria-expanded:bg-brand-gold/20"
                  : "bg-brand-white/10 text-brand-white hover:bg-brand-white/20 aria-expanded:bg-brand-white/20"
              }`}
              aria-label={panel === "search" ? "Tutup pencarian" : "Buka pencarian"}
              aria-controls="navbar-search-panel"
              aria-expanded={panel === "search"}
              onClick={() => setPanel(panel === "search" ? null : "search")}
            >
              <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <circle cx="10.8" cy="10.8" r="6.8" />
                <path d="m16 16 4.2 4.2" />
              </svg>
            </button>
            <Link
              className={`inline-flex min-h-11 items-center rounded-full px-3.5 text-sm font-semibold no-underline transition-colors duration-300 motion-reduce:transition-none md:px-5 ${focusRing} ${
                isScrolled
                  ? "bg-brand-forest text-brand-white hover:bg-brand-forest-hover"
                  : "bg-brand-white text-brand-forest hover:bg-brand-cream"
              }`}
              to={adminHref}
              onClick={() => closePanel()}
            >
              Admin
            </Link>
            <button
              ref={menuButton}
              type="button"
              className={`grid size-11 shrink-0 place-items-center rounded-full text-current hover:bg-current/10 aria-expanded:bg-current/10 md:hidden ${focusRing}`}
              aria-label={panel === "menu" ? "Tutup menu" : "Buka menu"}
              aria-controls="navbar-menu"
              aria-expanded={panel === "menu"}
              onClick={() => setPanel(panel === "menu" ? null : "menu")}
            >
              <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d={panel === "menu" ? "m6 6 12 12M18 6 6 18" : "M4 6h16M4 12h16M4 18h16"} />
              </svg>
            </button>
          </div>
          <NavbarSearch products={products} open={panel === "search"} onClose={() => closePanel(true)} />
        </div>
      </div>
    </header>
  );
};

export default Navbar;
