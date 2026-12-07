import logo from "../../assets/images/profile/logo.webp";
import { Link, NavLink } from "react-router";
import NavbarSearch from "./NavbarSearch";
import type { Product } from "../../types";
import { isAdminAuthenticated } from "../../services/authApi";

interface NavbarProps {
  products: Product[];
}

const links = [
  { id: "home", label: "Beranda", href: "/" },
  { id: "products", label: "Produk", href: "/products" },
  { id: "about", label: "Tentang Kami", href: "/about" },
  { id: "order", label: "Pesan / Kontak", href: "/order" },
];

const Navbar = ({ products }: NavbarProps) => {
  const adminHref = isAdminAuthenticated() ? "/admin" : "/admin/login";

  return (
  <header>
    <div className="border-b border-brand-border bg-brand-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-4 sm:px-8 lg:flex-row lg:items-center lg:gap-8">
        <Link
          className="flex shrink-0 items-center gap-3 text-brand-ink no-underline"
          to="/"
          aria-label="Beranda MADU PETANI"
        >
          <img className="h-11 w-11 rounded-full object-cover" src={logo} alt="" />
          <span className="text-lg font-extrabold tracking-[0.12em]">
            MADU PETANI
          </span>
        </Link>

        <nav aria-label="Navigasi utama" className="lg:ml-auto">
          <ul className="m-0 flex list-none flex-wrap justify-center gap-1 p-0 sm:gap-2">
            {links.map((link) => (
              <li key={link.id}>
                <NavLink
                  className={({ isActive }) =>
                    `inline-flex rounded-full px-3 py-2 text-sm font-semibold no-underline transition sm:px-4 ${
                      isActive
                        ? "bg-brand-forest text-brand-white"
                        : "text-brand-ink hover:bg-brand-cream"
                    }`
                  }
                  to={link.href}
                  end={link.href === "/"}
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex w-full items-center gap-2 sm:max-w-sm lg:ml-auto lg:w-80 lg:shrink-0">
          <NavbarSearch products={products} />
          <Link
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-brand-border bg-brand-white text-brand-forest transition hover:border-brand-forest-hover hover:bg-brand-forest-hover hover:text-brand-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
            to={adminHref}
            aria-label="Masuk Pengelola"
            title="Masuk Pengelola"
          >
            <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.7" />
              <path d="M5.5 20c.7-3.2 3.1-5 6.5-5s5.8 1.8 6.5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
          </Link>
        </div>
      </div>
    </div>
  </header>
  );
};

export default Navbar;
