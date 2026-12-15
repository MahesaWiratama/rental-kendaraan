import Link from "next/link";
import {
  Check,
  Clock,
  MapPin,
  MessageSquare,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { HomeSearchForm } from "@/components/HomeSearchForm";
import { PopularVehicles } from "@/components/PopularVehicles";
import {
  formatWaDisplay,
  RENTAL_CITY,
  RENTAL_NAME,
  WA_NUMBER,
} from "@/lib/format";

const carRequirements = [
  "e-KTP dan SIM A asli yang masih berlaku",
  "Bersedia diverifikasi identitas sebelum serah terima unit",
  "Penggunaan khusus wilayah Pulau Bali (lepas kunci)",
  "Pembayaran sewa dilunasi saat pengambilan unit",
  "Bahan bakar dikembalikan sesuai posisi awal saat serah terima",
];

const mogeRequirements = [
  "e-KTP dan SIM C asli yang masih berlaku",
  "Berpengalaman mengendarai motor kopling kapasitas 600cc ke atas",
  "Wajib menggunakan helm standar dan perlengkapan berkendara aman",
  "Deposit keamanan sesuai kesepakatan saat serah terima unit",
  "Dilarang digunakan untuk balapan liar, sirkuit, atau keluar Pulau Bali",
];

const bookingSteps = [
  {
    step: "01",
    title: "Pilih Unit & Tanggal",
    desc: "Cari ketersediaan mobil atau moge 600cc+ sesuai jadwal perjalanan Anda di Bali.",
  },
  {
    step: "02",
    title: "Isi Form Pemesanan",
    desc: "Masukkan nama lengkap, nomor WhatsApp aktif, serta tanggal ambil dan kembali.",
  },
  {
    step: "03",
    title: "Konfirmasi WhatsApp",
    desc: "Setelah pesanan tersimpan, klik tombol konfirmasi WhatsApp untuk validasi jadwal.",
  },
  {
    step: "04",
    title: "Serah Terima di Denpasar",
    desc: "Ambil unit langsung di garasi Denpasar atau jadwalkan pengantaran ke area sekitar.",
  },
];

export default function HomePage() {
  const waHref = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(
    `Halo ${RENTAL_NAME}, saya ingin bertanya ketersediaan sewa kendaraan di ${RENTAL_CITY}.`
  )}`;

  return (
    <div>
      {/* Hero Section */}
      <section className="border-b border-zinc-200 bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-12">
          <div className="lg:col-span-6">
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
              Tama Rent, #1 Rental di Bali
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-zinc-600 sm:text-base">
              {RENTAL_NAME} menyediakan armada mobil harian untuk keluarga serta
              motor gede khusus kapasitas 600cc ke atas di Denpasar, Bali. Kondisi unit terawat,
              tarif jelas per hari, dan pengecekan jadwal langsung secara online.
            </p>

            <div className="mt-6">
              <HomeSearchForm />
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100">
              <img
                src="/images/hero-garage.jpg"
                alt="Garasi armada mobil dan kendaraan premium Tama Rent di Denpasar, Bali"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
            <p className="mt-2 text-xs text-zinc-500">
              Garasi terawat di Denpasar dengan layanan antar-jemput Bandara
              Ngurah Rai dan area Bali Selatan.
            </p>
          </div>
        </div>
      </section>

      {/* Unit Populer */}
      <PopularVehicles />

      {/* Syarat Sewa */}
      <section id="syarat" className="border-y border-zinc-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="text-xl font-bold text-zinc-900 sm:text-2xl">
              Syarat Sewa Kendaraan
            </h2>
            <p className="mt-1 text-sm text-zinc-600">
              Pastikan dokumen dan ketentuan berikut terpenuhi sebelum jadwal
              pengambilan unit.
            </p>
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div className="rounded-lg border border-zinc-200 bg-surface-muted p-5">
              <div className="flex items-center gap-2 text-zinc-900">
                <ShieldCheck className="h-5 w-5 text-brand" />
                <h3 className="text-base font-bold">Sewa Mobil</h3>
              </div>
              <ul className="mt-4 space-y-2.5">
                {carRequirements.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-zinc-700"
                  >
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-zinc-200 bg-surface-muted p-5">
              <div className="flex items-center gap-2 text-zinc-900">
                <ShieldCheck className="h-5 w-5 text-brand" />
                <h3 className="text-base font-bold">Sewa Motor (Moge 600cc+)</h3>
              </div>
              <ul className="mt-4 space-y-2.5">
                {mogeRequirements.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-zinc-700"
                  >
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Cara Pesan */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="text-xl font-bold text-zinc-900 sm:text-2xl">
            Cara Pemesanan
          </h2>
          <p className="mt-1 text-sm text-zinc-600">
            Empat langkah ringkas untuk memesan unit di {RENTAL_NAME}.
          </p>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {bookingSteps.map((item) => (
            <div
              key={item.step}
              className="rounded-lg border border-zinc-200 bg-white p-5"
            >
              <span className="inline-block rounded bg-brand-light px-2 py-0.5 text-xs font-bold text-brand">
                {item.step}
              </span>
              <h3 className="mt-3 text-base font-bold text-zinc-900">
                {item.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Kontak */}
      <section id="kontak" className="border-t border-zinc-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <h2 className="text-xl font-bold text-zinc-900 sm:text-2xl">
                Kontak &amp; Lokasi Garasi
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                Butuh informasi pengantaran ke Bandara I Gusti Ngurah Rai, Kuta,
                Seminyak, Sanur, atau Canggu? Hubungi admin kami melalui WhatsApp.
              </p>

              <div className="mt-5 space-y-3 text-sm text-zinc-700">
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  <span>
                    Jl. Teuku Umar Barat No. 88, Denpasar Barat, Kota Denpasar,
                    Bali 80119
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 shrink-0 text-brand" />
                  <span>Jam Operasional: Setiap hari, 07.00 – 21.00 WITA</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-brand" />
                  <span>WhatsApp Admin: {formatWaDisplay(WA_NUMBER)}</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-lg border border-zinc-200 bg-surface-muted p-6">
                <h3 className="text-base font-bold text-zinc-900">
                  Siap Memesan Unit?
                </h3>
                <p className="mt-1.5 text-sm text-zinc-600">
                  Pilih unit dari katalog untuk mengunci tanggal sewa, atau
                  tanyakan langsung ke admin.
                </p>
                <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                  <Link
                    href="/kendaraan"
                    className="inline-flex items-center justify-center rounded-md bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover"
                  >
                    Lihat Daftar Unit
                  </Link>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-md border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-800 hover:bg-zinc-50"
                  >
                    <MessageSquare className="h-4 w-4 text-brand" />
                    <span>Chat WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
