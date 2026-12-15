"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { RENTAL_CITY, RENTAL_NAME } from "@/lib/format";

const navItems = [
  { href: "/", label: "Beranda" },
  { href: "/kendaraan", label: "Daftar Kendaraan" },
  { href: "/#syarat", label: "Syarat Sewa" },
  { href: "/#kontak", label: "Kontak" },
  { href: "/admin", label: "Admin" },
];

export function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-zinc-900"
          onClick={() => setMenuOpen(false)}
        >
          <svg
            width="38"
            height="28"
            viewBox="0 0 38 28"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="shrink-0"
          >
            <path
              d="M3 19C6.5 11.5 13 7 21.5 7H35L31.5 12H21C15.5 12 11 14.5 8.5 19H3Z"
              fill="#1F5C45"
            />
            <path
              d="M11 22C13.2 17.5 17.5 15 23 15H33L30.5 19.5H22.5C19.2 19.5 16.8 20.6 15.5 22.5L11 22Z"
              fill="#18181B"
            />
            <circle cx="29.5" cy="22.5" r="2.5" fill="#1F5C45" />
          </svg>
          <span className="leading-tight">
            <span className="block text-base font-bold tracking-tight text-zinc-900">
              {RENTAL_NAME}
            </span>
            <span className="block text-[11px] font-medium text-zinc-500">
              {RENTAL_CITY}
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Navigasi utama">
          {navItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : !item.href.includes("#") && pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm font-medium transition-colors ${
                  isActive
                    ? "text-brand"
                    : "text-zinc-600 hover:text-zinc-900"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/kendaraan"
            className="rounded-md bg-brand px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-hover"
          >
            Pesan Sekarang
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-md border border-zinc-200 p-2 text-zinc-700 hover:bg-zinc-50 md:hidden"
          aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-zinc-200 bg-white px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Navigasi seluler">
            {navItems.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : !item.href.includes("#") && pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`rounded-md px-3 py-2.5 text-sm font-medium ${
                    isActive
                      ? "bg-brand-light text-brand"
                      : "text-zinc-700 hover:bg-zinc-50"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/kendaraan"
              onClick={() => setMenuOpen(false)}
              className="mt-2 rounded-md bg-brand px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-brand-hover"
            >
              Pesan Sekarang
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
