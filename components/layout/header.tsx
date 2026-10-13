import { navLinks } from "@/constants/landing";
import DropDownMenu from "../sections/drop-down-menu";

export function Header() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-noite/70 backdrop-blur-md">
      <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
        <a href="#top" className="font-display font-extrabold tracking-tight expanded">
          Iago Liziero
        </a>
        <nav aria-label="Seções" className="hidden lg:block">
          <ul className="flex gap-8">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="nav-link">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <DropDownMenu />
      </div>
    </header>
  );
}
