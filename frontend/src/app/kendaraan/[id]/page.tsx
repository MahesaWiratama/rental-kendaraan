"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Loader2,
  MessageSquare,
  Settings2,
  Users,
} from "lucide-react";
import { ApiClientError, createBooking, fetchVehicleById } from "@/lib/api";
import { Booking, Vehicle } from "@/lib/types";
import {
  addDaysToDateInput,
  diffDays,
  formatDateID,
  formatRupiah,
  RENTAL_NAME,
  toDateInputValue,
  WA_NUMBER,
} from "@/lib/format";
import { VehicleImage } from "@/components/VehicleImage";
import { ErrorState, LoadingState } from "@/components/StateFeedback";

export default function VehicleDetailPage() {
  const params = useParams<{ id: string }>();
  const vehicleId = params?.id;

  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const todayStr = toDateInputValue(new Date());
  const [namaPemesan, setNamaPemesan] = useState("");
  const [noWa, setNoWa] = useState("");
  const [tanggalAmbil, setTanggalAmbil] = useState(todayStr);
  const [tanggalKembali, setTanggalKembali] = useState(
    addDaysToDateInput(todayStr, 2)
  );

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [savedBooking, setSavedBooking] = useState<Booking | null>(null);

  const loadVehicle = useCallback(async () => {
    if (!vehicleId) return;
    setLoading(true);
    setError("");
    try {
      const data = await fetchVehicleById(vehicleId);
      setVehicle(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal memuat detail kendaraan."
      );
    } finally {
      setLoading(false);
    }
  }, [vehicleId]);

  useEffect(() => {
    loadVehicle();
  }, [loadVehicle]);

  const estimatedDays = diffDays(tanggalAmbil, tanggalKembali);
  const estimatedTotal =
    vehicle && estimatedDays > 0 ? estimatedDays * vehicle.hargaPerHari : 0;

  async function handleBookingSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!vehicle) return;

    setSubmitError("");
    if (estimatedDays < 1) {
      setSubmitError(
        "Tanggal kembali harus minimal 1 hari setelah tanggal ambil."
      );
      return;
    }

    setSubmitting(true);
    try {
      const created = await createBooking({
        vehicleId: vehicle.id,
        namaPemesan: namaPemesan.trim(),
        noWa: noWa.trim(),
        tanggalAmbil,
        tanggalKembali,
      });
      setSavedBooking(created);
      await loadVehicle();
    } catch (err) {
      if (err instanceof ApiClientError && err.details?.length) {
        setSubmitError(err.details.map((d) => d.message).join(". "));
      } else if (err instanceof Error) {
        setSubmitError(err.message);
      } else {
        setSubmitError("Gagal menyimpan pesanan. Silakan coba lagi.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  function buildWhatsAppLink(booking: Booking, unit: Vehicle): string {
    const text = [
      `Halo ${RENTAL_NAME}, saya ingin konfirmasi pemesanan unit:`,
      `- Kode Pesanan: #${booking.id}`,
      `- Unit: ${unit.nama}`,
      `- Nama Pemesan: ${booking.namaPemesan}`,
      `- No. WhatsApp: ${booking.noWa}`,
      `- Tanggal Ambil: ${formatDateID(booking.tanggalAmbil)}`,
      `- Tanggal Kembali: ${formatDateID(booking.tanggalKembali)}`,
      `- Total Harga: ${formatRupiah(booking.totalHarga)}`,
      "",
      "Mohon konfirmasi ketersediaannya. Terima kasih.",
    ].join("\n");

    return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <Link
        href="/kendaraan"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-900"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Kembali ke Daftar Kendaraan</span>
      </Link>

      <div className="mt-5">
        {loading && <LoadingState message="Memuat detail kendaraan..." />}

        {!loading && error && (
          <ErrorState message={error} onRetry={loadVehicle} />
        )}

        {!loading && !error && vehicle && (
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Left Column: Vehicle Details */}
            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white">
                <div className="aspect-[16/10] w-full bg-zinc-100">
                  <VehicleImage
                    src={vehicle.foto}
                    alt={vehicle.nama}
                    className="h-full w-full"
                  />
                </div>

                <div className="p-5 sm:p-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded border border-zinc-200 bg-surface-muted px-2.5 py-0.5 text-xs font-medium text-zinc-700">
                      {vehicle.jenis === "motor" ? "Moge 600cc+" : "Mobil"}
                    </span>
                    <span
                      className={`rounded px-2.5 py-0.5 text-xs font-medium ${
                        vehicle.tersedia
                          ? "bg-brand-light text-brand"
                          : "bg-zinc-100 text-zinc-500"
                      }`}
                    >
                      {vehicle.tersedia
                        ? "Tersedia untuk Disewa"
                        : "Sedang Tidak Tersedia"}
                    </span>
                  </div>

                  <h1 className="mt-3 text-2xl font-bold text-zinc-900 sm:text-3xl">
                    {vehicle.nama}
                  </h1>

                  <p className="mt-2 text-lg font-bold text-brand">
                    {formatRupiah(vehicle.hargaPerHari)}{" "}
                    <span className="text-sm font-normal text-zinc-500">
                      / hari
                    </span>
                  </p>

                  <div className="mt-5 grid grid-cols-2 gap-3 rounded-lg border border-zinc-200 bg-surface-muted p-4 sm:grid-cols-3">
                    <div>
                      <span className="block text-xs text-zinc-500">
                        Transmisi
                      </span>
                      <span className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-900">
                        <Settings2 className="h-4 w-4 text-zinc-500" />
                        {vehicle.transmisi}
                      </span>
                    </div>
                    <div>
                      <span className="block text-xs text-zinc-500">
                        Kapasitas
                      </span>
                      <span className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-900">
                        <Users className="h-4 w-4 text-zinc-500" />
                        {vehicle.kapasitas}{" "}
                        {vehicle.jenis === "motor" ? "Orang" : "Penumpang"}
                      </span>
                    </div>
                    <div>
                      <span className="block text-xs text-zinc-500">
                        Area Pakai
                      </span>
                      <span className="mt-0.5 block text-sm font-semibold text-zinc-900">
                        Pulau Bali
                      </span>
                    </div>
                  </div>

                  <div className="mt-5">
                    <h2 className="text-sm font-bold text-zinc-900">
                      Deskripsi Unit
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
                      {vehicle.deskripsi}
                    </p>
                  </div>

                  {vehicle.bookedRanges && vehicle.bookedRanges.length > 0 && (
                    <div className="mt-6 rounded-lg border border-zinc-200 bg-surface-muted p-4">
                      <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900">
                        <Calendar className="h-4 w-4 text-brand" />
                        <span>Jadwal yang Sudah Terpesan</span>
                      </div>
                      <ul className="mt-2 space-y-1 text-xs text-zinc-600">
                        {vehicle.bookedRanges.map((range, idx) => (
                          <li key={idx}>
                            &bull; {formatDateID(range.tanggalAmbil)} s/d{" "}
                            {formatDateID(range.tanggalKembali)}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column: Booking Form */}
            <div className="lg:col-span-5">
              <div className="rounded-lg border border-zinc-200 bg-white p-5 sm:p-6">
                {savedBooking ? (
                  <div>
                    <div className="flex items-center gap-2 text-brand">
                      <CheckCircle2 className="h-6 w-6" />
                      <h2 className="text-lg font-bold text-zinc-900">
                        Pesanan Berhasil Disimpan
                      </h2>
                    </div>
                    <p className="mt-2 text-sm text-zinc-600">
                      Pesanan Anda telah tercatat dengan status{" "}
                      <span className="font-semibold text-zinc-900">
                        {savedBooking.status}
                      </span>
                      . Langkah terakhir, konfirmasikan pesanan Anda ke admin
                      melalui WhatsApp.
                    </p>

                    <div className="mt-4 space-y-2 rounded-lg border border-zinc-200 bg-surface-muted p-4 text-sm">
                      <div className="flex justify-between gap-2">
                        <span className="text-zinc-500">Kode Pesanan</span>
                        <span className="font-semibold text-zinc-900">
                          #{savedBooking.id}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-zinc-500">Kendaraan</span>
                        <span className="font-semibold text-zinc-900">
                          {vehicle.nama}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-zinc-500">Pemesan</span>
                        <span className="font-medium text-zinc-900">
                          {savedBooking.namaPemesan}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-zinc-500">Jadwal Sewa</span>
                        <span className="font-medium text-zinc-900">
                          {formatDateID(savedBooking.tanggalAmbil)} &ndash;{" "}
                          {formatDateID(savedBooking.tanggalKembali)}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2 border-t border-zinc-200 pt-2">
                        <span className="font-semibold text-zinc-900">
                          Total Harga
                        </span>
                        <span className="font-bold text-brand">
                          {formatRupiah(savedBooking.totalHarga)}
                        </span>
                      </div>
                    </div>

                    <a
                      href={buildWhatsAppLink(savedBooking, vehicle)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-md bg-brand px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-hover"
                    >
                      <MessageSquare className="h-4 w-4" />
                      <span>Konfirmasi via WhatsApp</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => {
                        setSavedBooking(null);
                        setNamaPemesan("");
                        setNoWa("");
                      }}
                      className="mt-2.5 w-full rounded-md border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
                    >
                      Buat Pesanan Baru
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleBookingSubmit}>
                    <h2 className="text-lg font-bold text-zinc-900">
                      Form Pemesanan Unit
                    </h2>
                    <p className="mt-1 text-xs text-zinc-600">
                      Total biaya sewa dihitung otomatis di server berdasarkan
                      jumlah hari.
                    </p>

                    <div className="mt-4 space-y-4">
                      <div>
                        <label
                          htmlFor="namaPemesan"
                          className="block text-xs font-medium text-zinc-700"
                        >
                          Nama Lengkap
                        </label>
                        <input
                          id="namaPemesan"
                          type="text"
                          value={namaPemesan}
                          onChange={(e) => setNamaPemesan(e.target.value)}
                          placeholder="Masukkan nama sesuai KTP"
                          className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-brand focus:outline-none"
                          required
                          minLength={2}
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="noWa"
                          className="block text-xs font-medium text-zinc-700"
                        >
                          Nomor WhatsApp Aktif
                        </label>
                        <input
                          id="noWa"
                          type="tel"
                          value={noWa}
                          onChange={(e) => setNoWa(e.target.value)}
                          placeholder="Contoh: 081234567890"
                          className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-brand focus:outline-none"
                          required
                        />
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="tanggalAmbil"
                            className="block text-xs font-medium text-zinc-700"
                          >
                            Tanggal Ambil
                          </label>
                          <input
                            id="tanggalAmbil"
                            type="date"
                            min={todayStr}
                            value={tanggalAmbil}
                            onChange={(e) => {
                              const next = e.target.value;
                              setTanggalAmbil(next);
                              if (tanggalKembali <= next) {
                                setTanggalKembali(addDaysToDateInput(next, 1));
                              }
                            }}
                            className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-brand focus:outline-none"
                            required
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="tanggalKembali"
                            className="block text-xs font-medium text-zinc-700"
                          >
                            Tanggal Kembali
                          </label>
                          <input
                            id="tanggalKembali"
                            type="date"
                            min={addDaysToDateInput(tanggalAmbil || todayStr, 1)}
                            value={tanggalKembali}
                            onChange={(e) => setTanggalKembali(e.target.value)}
                            className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-brand focus:outline-none"
                            required
                          />
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 rounded-lg border border-zinc-200 bg-surface-muted p-4">
                      <div className="flex items-center justify-between text-xs text-zinc-600">
                        <span>Durasi sewa</span>
                        <span>
                          {estimatedDays > 0 ? `${estimatedDays} hari` : "-"}
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-center justify-between text-xs text-zinc-600">
                        <span>Tarif per hari</span>
                        <span>{formatRupiah(vehicle.hargaPerHari)}</span>
                      </div>
                      <div className="mt-2.5 flex items-center justify-between border-t border-zinc-200 pt-2.5 text-sm font-bold text-zinc-900">
                        <span>Estimasi Total</span>
                        <span className="text-brand">
                          {estimatedTotal > 0
                            ? formatRupiah(estimatedTotal)
                            : "-"}
                        </span>
                      </div>
                    </div>

                    {submitError && (
                      <div
                        role="alert"
                        className="mt-4 rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
                      >
                        {submitError}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={!vehicle.tersedia || submitting}
                      className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-md bg-brand px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:bg-zinc-300 disabled:text-zinc-500"
                    >
                      {submitting && (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      )}
                      <span>
                        {!vehicle.tersedia
                          ? "Unit Tidak Tersedia"
                          : submitting
                          ? "Menyimpan Pesanan..."
                          : "Pesan Sekarang"}
                      </span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
