
"use client";

import Link from "next/link";
import { useState } from "react";
import GallerySearch from "../gallery/GallerySearch";
import { usePathname } from "next/navigation";

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => {
    setIsOpen((prev) => !prev);
  };

  const closeMenu = () => {
    setIsOpen(false);
  };

  const pathname = usePathname();

  const getLinkClass = (href: string) => {
    const isActive =
      pathname === href ||
      (href !== "/" && pathname.startsWith(`${href}/`));

    return `whitespace-nowrap transition-all duration-200 ${
      isActive
        ? "font-bold underline underline-offset-8 decoration-2 decoration-[var(--background)]"
        : "hover:underline underline-offset-8 hover:decoration-2"
    }`;
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-[var(--border-color)] bg-wine-red px-4 py-3 text-[var(--background)] sm:px-6">

      {/* Övre raden */}
      <div className="relative z-[60] grid grid-cols-[1fr_auto_auto] items-center lg:grid-cols-[1fr_auto_1fr]">

        {/* Logo */}
        <Link
          href="/"
          className="justify-self-start whitespace-nowrap text-xl font-bold"
          onClick={closeMenu}
        >
          Photo Gallery
        </Link>

        {/* Desktop navigation */}
        <div className="hidden items-center justify-center gap-4 text-base lg:flex xl:gap-8 xl:text-lg">
          <Link href="/" className={getLinkClass("/")} onClick={closeMenu}>
            Home
          </Link>
          <Link href="/gallery" className={getLinkClass("/gallery")} onClick={closeMenu}>
            Public Gallery
          </Link>
          <Link href="/private" className={getLinkClass("/private")} onClick={closeMenu}>
            Private Gallery
          </Link>
          <Link href="/about" className={getLinkClass("/about")} onClick={closeMenu}>
            About
          </Link>
          <Link href="/contact" className={getLinkClass("/contact")} onClick={closeMenu}>
            Contact
          </Link>
        </div>

        {/* Desktop search */}
        <div className="hidden w-110 justify-self-end lg:block">
          <GallerySearch />
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={toggleMenu}
          aria-label={isOpen ? "Stäng meny" : "Öppna meny"}
          aria-expanded={isOpen}
          className="relative z-[60] flex h-8 w-8 shrink-0 items-center justify-center justify-self-end lg:hidden"
        >
          {isOpen ? (
            /* Eget kryss */
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-7 w-7 cursor-pointer"
              aria-hidden="true"
            >
              <path
                d="M6 6L18 18M18 6L6 18"
                stroke="#6B2635"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            /* Egen hamburgermeny */
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-7 w-7 cursor-pointer"
              aria-hidden="true"
            >
              <path
                d="M3 6H21M3 12H21M3 18H21"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile search - egen rad */}
      <div className="relative z-[40] mt-3 w-full lg:hidden">
        <GallerySearch />
      </div>

      {/* Mobile menu overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={closeMenu}
        >
          <div
            className="absolute right-0 top-0 flex min-h-screen w-3/4 max-w-xs flex-col gap-5 border-l border-[var(--border-color)] bg-background p-6 pt-20 text-[var(--wine-red)] shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <Link href="/" onClick={closeMenu} className={getLinkClass("/")}>
              Home
            </Link>
            <Link href="/gallery" onClick={closeMenu} className={getLinkClass("/gallery")}>
              Public Gallery
            </Link>
            <Link href="/private" onClick={closeMenu} className={getLinkClass("/private")}>
              Private Gallery
            </Link>
            <Link href="/about" onClick={closeMenu} className={getLinkClass("/about")}>
              About
            </Link>
            <Link href="/contact" onClick={closeMenu} className={getLinkClass("/contact")}>
              Contact
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navbar;
