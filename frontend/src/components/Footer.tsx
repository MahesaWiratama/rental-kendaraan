import Link from "next/link";
import { MapPin, Phone, Clock } from "lucide-react";
import { formatWaDisplay, RENTAL_CITY, RENTAL_NAME, WA_NUMBER } from "@/lib/format";

export function Footer() {
  return (
    <footer className="border-t border-zinc-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <h2 className="text-base font-bold text-zinc-900">{RENTAL_NAME}</h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600">
              Layanan sewa mobil keluarga dan motor gede (600cc ke atas) di {RENTAL_CITY}.
              Unit terawat, harga transparan, dan pemesanan langsung.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-zinc-900">Navigasi</h3>
            <ul className="mt-3 space-y-2 text-sm text-zinc-600">
              <li>
                <Link href="/" className="hover:text-brand">
                  Beranda
                </Link>
              </li>
              <li>
                <Link href="/kendaraan" className="hover:text-brand">
                  Daftar Kendaraan
                </Link>
              </li>
              <li>
                <Link href="/#syarat" className="hover:text-brand">
                  Syarat &amp; Ketentuan Sewa
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-brand">
                  Portal Admin
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-zinc-900">Informasi Garasi</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-zinc-600">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                <span>Jl. Teuku Umar Barat No. 88, {RENTAL_CITY}</span>
              </li>
              <li className="flex items-center gap-2">
                <Clock className="h-4 w-4 shrink-0 text-brand" />
                <span>Setiap hari, 07.00 – 21.00 WITA</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-brand" />
                <span>WhatsApp: {formatWaDisplay(WA_NUMBER)}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-zinc-200 pt-6 text-xs text-zinc-500">
          &copy; {new Date().getFullYear()} {RENTAL_NAME} &mdash; {RENTAL_CITY}.
        </div>
      </div>
    </footer>
  );
}
