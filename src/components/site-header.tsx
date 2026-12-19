"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { Icon } from "./icon";
import { ctaItem, navItems } from "@/lib/site";
import { cn } from "@/lib/cn";

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300";
const EASE = [0.22, 1, 0.36, 1] as const;

const strukturDropdownItems = [
  { label: "Executive Board", href: "/struktur/executive-board", slug: "executive-board" },
  { label: "Talent Improvement", href: "/struktur/talent-improvement", slug: "talent-improvement" },
  { label: "Talent Engagement", href: "/struktur/talent-engagement", slug: "talent-engagement" },
  { label: "Media and Design", href: "/struktur/media-design", slug: "media-design" },
  { label: "Branding and External", href: "/struktur/branding-external", slug: "branding-external" },
  { label: "Social Project", href: "/struktur/social-project", slug: "social-project" },
] as const;

/**
 * Navbar sesuai desain: (1) logo lengkap di "tab" putih yang menggantung dari tepi atas,
 * (2) pill navigasi kaca hijau di kanan dengan dropdown Struktur Organisasi dan tombol "Hubungi Kami".
 */
export function SiteHeader() {
  const pathname = usePathname();
  const [prevPathname, setPrevPathname] = useState(pathname);
  const [open, setOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileStrukturOpen, setMobileStrukturOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef<HTMLLIElement>(null);

  // Tutup menu & dropdown secara permanen setiap kali rute berpindah
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    if (open) setOpen(false);
    if (dropdownOpen) setDropdownOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Tutup dropdown saat klik di luar atau tekan Escape
  useEffect(() => {
    if (!dropdownOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDropdownOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [dropdownOpen]);

  const glass = cn(
    "border border-brand-100/20 backdrop-blur-xl transition-[background-color,box-shadow] duration-500 motion-reduce:transition-none",
    scrolled ? "bg-brand-800/85 shadow-lift" : "bg-brand-700/55",
  );

  return (
    // h-0: header mengambang di atas konten; section pertama tiap halaman memberi padding-top.
    <header className="sticky top-0 z-50 h-0">
      <div className="mx-auto flex max-w-[96rem] items-start justify-between gap-4 px-4 sm:px-6 lg:px-6">
        {/* Tab logo putih menggantung */}
        <Link
          href="/"
          aria-label="TSA IPB, ke Beranda"
          className={cn("block shrink-0 rounded-b-[1.25rem] bg-white px-3 pb-3 pt-4 shadow-card sm:px-3.5 sm:pb-3.5 sm:pt-5", FOCUS)}
        >
          <Image
            src="/brand/logo-tsa.webp"
            alt="Tanoto Scholars Association IPB University"
            width={1200}
            height={812}
            priority
            className="h-11 w-auto sm:h-[3.75rem]"
          />
        </Link>

        {/* Pill navigasi kaca hijau */}
        <div className={cn("mt-6 hidden items-center gap-1 rounded-[1.25rem] p-2 xl:flex", glass)}>
          <nav aria-label="Navigasi utama">
            <ul className="flex items-center">
              {navItems.map((item) => {
                const active = isActive(pathname, item.href);

                // Dropdown interaktif khusus "Struktur Organisasi"
                if (item.href === "/struktur") {
                  return (
                    <li key={item.href} ref={dropdownRef} className="relative">
                      <button
                        type="button"
                        onClick={() => setDropdownOpen((v) => !v)}
                        aria-expanded={dropdownOpen}
                        aria-controls="desktop-struktur-dropdown"
                        className={cn(
                          "inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-4 py-3.5 text-[15px] font-medium transition-colors duration-300",
                          active || dropdownOpen
                            ? "bg-white/15 text-white"
                            : "text-white/85 hover:bg-white/10 hover:text-white",
                          FOCUS,
                        )}
                      >
                        <span>{item.label}</span>
                        <Icon
                          name="chevron-down"
                          className={cn(
                            "size-3.5 opacity-80 transition-transform duration-300",
                            dropdownOpen && "rotate-180",
                          )}
                        />
                      </button>

                      <AnimatePresence>
                        {dropdownOpen && (
                          <m.div
                            id="desktop-struktur-dropdown"
                            initial={{ opacity: 0, y: 8, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 6, scale: 0.98 }}
                            transition={{ duration: 0.24, ease: EASE }}
                            className="absolute left-0 top-full mt-3 w-60 rounded-2xl border border-brand-100/20 bg-brand-800/95 p-2 shadow-lift backdrop-blur-xl"
                          >
                            {/* Struktur Divisi */}
                            <Link
                              href="/struktur"
                              aria-current={pathname === "/struktur" ? "page" : undefined}
                              className={cn(
                                "block rounded-xl px-3.5 py-2.5 text-sm transition-colors",
                                pathname === "/struktur"
                                  ? "bg-white/15 font-medium text-gold-300"
                                  : "text-white/90 hover:bg-white/10 hover:text-white",
                                FOCUS,
                              )}
                            >
                              Struktur Divisi
                            </Link>

                            <div className="my-1.5 h-px bg-white/10" aria-hidden="true" />

                            <ul className="space-y-0.5">
                              {strukturDropdownItems.map((dept) => {
                                const deptActive = pathname === dept.href;
                                return (
                                  <li key={dept.slug}>
                                    <Link
                                      href={dept.href}
                                      aria-current={deptActive ? "page" : undefined}
                                      className={cn(
                                        "block rounded-xl px-3.5 py-2 text-sm transition-colors",
                                        deptActive
                                          ? "bg-white/15 font-medium text-white"
                                          : "text-white/85 hover:bg-white/10 hover:text-white",
                                        FOCUS,
                                      )}
                                    >
                                      {dept.label}
                                    </Link>
                                  </li>
                                );
                              })}
                            </ul>
                          </m.div>
                        )}
                      </AnimatePresence>
                    </li>
                  );
                }

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "block whitespace-nowrap rounded-xl px-4 py-3.5 text-[15px] font-medium transition-colors duration-300",
                        active ? "bg-white/15 text-white" : "text-white/85 hover:bg-white/10 hover:text-white",
                        FOCUS,
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <Link
            href={ctaItem.href}
            className={cn(
              "ml-2 whitespace-nowrap rounded-xl border border-brand-100/60 px-5 py-3 text-[15px] font-semibold text-white transition-colors duration-300 hover:bg-white hover:text-brand-800",
              FOCUS,
            )}
          >
            {ctaItem.label}
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Tutup menu" : "Buka menu"}
          className={cn("mt-4 grid size-12 place-items-center rounded-2xl text-white sm:mt-6 xl:hidden", glass, FOCUS)}
        >
          <Icon name={open ? "close" : "menu"} className="size-6" />
        </button>
      </div>

      {/* Menu Mobile */}
      <AnimatePresence>
        {open && (
          <m.nav
            id="mobile-nav"
            aria-label="Navigasi utama"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="mx-4 mt-3 max-h-[80svh] overflow-y-auto rounded-3xl border border-brand-100/20 bg-brand-800/95 p-3 shadow-lift backdrop-blur-xl sm:mx-6 xl:hidden"
          >
            <ul className="flex flex-col">
              {navItems.map((item) => {
                const active = isActive(pathname, item.href);

                if (item.href === "/struktur") {
                  return (
                    <li key={item.href}>
                      <button
                        type="button"
                        onClick={() => setMobileStrukturOpen((v) => !v)}
                        aria-expanded={mobileStrukturOpen}
                        aria-controls="mobile-struktur-submenu"
                        className={cn(
                          "flex w-full items-center justify-between rounded-2xl px-4 py-3.5 text-left text-white/85 hover:bg-white/5",
                          active && "bg-white/10 text-white",
                          FOCUS,
                        )}
                      >
                        <span>{item.label}</span>
                        <Icon
                          name="chevron-down"
                          className={cn(
                            "size-4 opacity-70 transition-transform duration-300",
                            mobileStrukturOpen && "rotate-180",
                          )}
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {mobileStrukturOpen && (
                          <m.ul
                            id="mobile-struktur-submenu"
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.3, ease: EASE }}
                            className="overflow-hidden pl-3 pr-1"
                          >
                            <li className="pt-1">
                              <Link
                                href="/struktur"
                                aria-current={pathname === "/struktur" ? "page" : undefined}
                                className={cn(
                                  "block rounded-xl px-3.5 py-2.5 text-sm transition-colors",
                                  pathname === "/struktur"
                                    ? "bg-white/15 font-medium text-gold-300"
                                    : "text-white/90 hover:bg-white/10 hover:text-white",
                                  FOCUS,
                                )}
                              >
                                Struktur Divisi
                              </Link>
                            </li>
                            <li aria-hidden="true" className="my-1.5 h-px bg-white/10" />
                            {strukturDropdownItems.map((dept) => {
                              const deptActive = pathname === dept.href;
                              return (
                                <li key={dept.slug}>
                                  <Link
                                    href={dept.href}
                                    aria-current={deptActive ? "page" : undefined}
                                    className={cn(
                                      "block rounded-xl px-3.5 py-2 text-sm transition-colors",
                                      deptActive
                                        ? "bg-white/15 font-medium text-white"
                                        : "text-white/85 hover:bg-white/10 hover:text-white",
                                      FOCUS,
                                    )}
                                  >
                                    {dept.label}
                                  </Link>
                                </li>
                              );
                            })}
                          </m.ul>
                        )}
                      </AnimatePresence>
                    </li>
                  );
                }

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center justify-between rounded-2xl px-4 py-3.5 text-white/85 hover:bg-white/5",
                        active && "bg-white/10 text-white",
                        FOCUS,
                      )}
                    >
                      {item.label}
                      <Icon name="chevron-forward" className="size-4 opacity-40" />
                    </Link>
                  </li>
                );
              })}
              <li className="mt-2">
                <Link
                  href={ctaItem.href}
                  className={cn("block rounded-2xl border border-brand-100/60 px-4 py-3.5 text-center font-semibold text-white", FOCUS)}
                >
                  {ctaItem.label}
                </Link>
              </li>
            </ul>
          </m.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
