"use client";

import { navLinks } from "@/constants/landing";
import { useEffect, useState } from "react";
import ButtonMenu from "../ui/base-button-menu";

const DropDownMenu = () => {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  return (
    <div className="lg:hidden">
      <ButtonMenu
        isOpen={isOpen}
        controls="mobile-menu"
        onClick={() => setIsOpen((prev) => !prev)}
      />

      <nav
        id="mobile-menu"
        aria-label="Seções"
        className={`absolute right-5 top-full mt-2 w-56 origin-top-right rounded-2xl border border-borda bg-superficie p-6 transition-[opacity,scale,visibility] duration-200 ease-out sm:right-8 ${
          isOpen ? "visible scale-100 opacity-100" : "invisible scale-95 opacity-0"
        }`}
      >
        <ul className="flex flex-col gap-5">
          {navLinks.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="text-lead text-nevoa transition-colors hover:text-luz"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
};

export default DropDownMenu;
