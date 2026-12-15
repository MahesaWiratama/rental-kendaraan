import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { RENTAL_CITY, RENTAL_NAME } from "@/lib/format";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${RENTAL_NAME} — Rental Mobil & Moge 600cc+ di ${RENTAL_CITY}`,
  description: `Layanan sewa mobil dan moge 600cc ke atas di ${RENTAL_CITY}. Pesan online dan konfirmasi langsung via WhatsApp.`,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={plusJakarta.variable}>
      <body className="flex min-h-screen flex-col bg-surface-muted text-zinc-900">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
