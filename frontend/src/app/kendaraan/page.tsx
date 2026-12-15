"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Filter, RotateCcw, Search } from "lucide-react";
import { fetchVehicles } from "@/lib/api";
import { TransmissionType, Vehicle, VehicleType } from "@/lib/types";
import { addDaysToDateInput, toDateInputValue } from "@/lib/format";
import { VehicleCard } from "@/components/VehicleCard";
import {
  EmptyState,
  ErrorState,
  VehicleGridSkeleton,
} from "@/components/StateFeedback";

function VehiclesCatalogContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [jenis, setJenis] = useState<VehicleType | "">(
    (searchParams.get("jenis") as VehicleType) || ""
  );
  const [transmisi, setTransmisi] = useState<TransmissionType | "">(
    (searchParams.get("transmisi") as TransmissionType) || ""
  );
  const [q, setQ] = useState(searchParams.get("q") || "");
  const [tanggalAmbil, setTanggalAmbil] = useState(
    searchParams.get("tanggalAmbil") || ""
  );
  const [tanggalKembali, setTanggalKembali] = useState(
    searchParams.get("tanggalKembali") || ""
  );

  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [dateWarning, setDateWarning] = useState("");

  const todayStr = toDateInputValue(new Date());

  const loadData = useCallback(async () => {
    setError("");
    setDateWarning("");

    const hasStart = Boolean(tanggalAmbil);
    const hasEnd = Boolean(tanggalKembali);

    if (hasStart !== hasEnd) {
      setDateWarning(
        "Isi tanggal ambil dan tanggal kembali keduanya untuk menyaring ketersediaan jadwal."
      );
    } else if (hasStart && hasEnd && tanggalKembali <= tanggalAmbil) {
      setDateWarning("Tanggal kembali harus setelah tanggal ambil.");
      setVehicles([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const data = await fetchVehicles({
        jenis,
        transmisi,
        q: q.trim(),
        ...(hasStart && hasEnd ? { tanggalAmbil, tanggalKembali } : {}),
      });
      setVehicles(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal memuat daftar kendaraan dari server."
      );
    } finally {
      setLoading(false);
    }
  }, [jenis, transmisi, q, tanggalAmbil, tanggalKembali]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function handleReset() {
    setJenis("");
    setTransmisi("");
    setQ("");
    setTanggalAmbil("");
    setTanggalKembali("");
    router.replace("/kendaraan");
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
          Daftar Kendaraan
        </h1>
        <p className="mt-1 text-sm text-zinc-600">
          Pilih mobil keluarga atau moge 600cc ke atas sesuai kebutuhan perjalanan
          Anda di Denpasar dan seluruh Bali.
        </p>
      </div>

      {/* Filter Panel */}
      <section
        aria-label="Filter kendaraan"
        className="mt-6 rounded-lg border border-zinc-200 bg-white p-4 sm:p-5"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900">
            <Filter className="h-4 w-4 text-brand" />
            <span>Filter Pencarian</span>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-900"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Filter</span>
          </button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label
              htmlFor="filter-q"
              className="block text-xs font-medium text-zinc-700"
            >
              Cari Nama / Deskripsi
            </label>
            <div className="relative mt-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
              <input
                id="filter-q"
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Contoh: Avanza, ZX-6R"
                className="w-full rounded-md border border-zinc-300 bg-white py-2 pl-9 pr-3 text-sm text-zinc-900 focus:border-brand focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="filter-jenis"
              className="block text-xs font-medium text-zinc-700"
            >
              Jenis Unit
            </label>
            <select
              id="filter-jenis"
              value={jenis}
              onChange={(e) => setJenis(e.target.value as VehicleType | "")}
              className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-brand focus:outline-none"
            >
              <option value="">Semua Jenis</option>
              <option value="mobil">Mobil</option>
              <option value="motor">Moge (600cc+)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-transmisi"
              className="block text-xs font-medium text-zinc-700"
            >
              Transmisi
            </label>
            <select
              id="filter-transmisi"
              value={transmisi}
              onChange={(e) =>
                setTransmisi(e.target.value as TransmissionType | "")
              }
              className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-brand focus:outline-none"
            >
              <option value="">Semua Transmisi</option>
              <option value="Otomatis">Otomatis</option>
              <option value="Manual">Manual</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-start"
              className="block text-xs font-medium text-zinc-700"
            >
              Tanggal Ambil
            </label>
            <input
              id="filter-start"
              type="date"
              min={todayStr}
              value={tanggalAmbil}
              onChange={(e) => {
                const val = e.target.value;
                setTanggalAmbil(val);
                if (val && tanggalKembali && tanggalKembali <= val) {
                  setTanggalKembali(addDaysToDateInput(val, 1));
                }
              }}
              className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-brand focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="filter-end"
              className="block text-xs font-medium text-zinc-700"
            >
              Tanggal Kembali
            </label>
            <input
              id="filter-end"
              type="date"
              min={addDaysToDateInput(tanggalAmbil || todayStr, 1)}
              value={tanggalKembali}
              onChange={(e) => setTanggalKembali(e.target.value)}
              className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-brand focus:outline-none"
            />
          </div>
        </div>

        {dateWarning && (
          <p className="mt-3 text-xs font-medium text-amber-700">
            {dateWarning}
          </p>
        )}
      </section>

      {/* Results */}
      <div className="mt-6">
        {!loading && !error && (
          <p className="mb-4 text-sm text-zinc-600">
            Menampilkan <span className="font-semibold text-zinc-900">{vehicles.length}</span>{" "}
            kendaraan
            {tanggalAmbil && tanggalKembali && tanggalKembali > tanggalAmbil
              ? ` yang tersedia untuk ${tanggalAmbil} s/d ${tanggalKembali}`
              : ""}
            .
          </p>
        )}

        {loading && <VehicleGridSkeleton count={6} />}

        {!loading && error && <ErrorState message={error} onRetry={loadData} />}

        {!loading && !error && vehicles.length === 0 && (
          <EmptyState
            title="Tidak ada kendaraan yang cocok"
            description="Coba ubah filter jenis, transmisi, kata kunci, atau pilih tanggal sewa lainnya."
            actionLabel="Reset Filter"
            onAction={handleReset}
          />
        )}

        {!loading && !error && vehicles.length > 0 && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {vehicles.map((vehicle) => (
              <VehicleCard key={vehicle.id} vehicle={vehicle} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function KendaraanPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <VehicleGridSkeleton count={6} />
        </div>
      }
    >
      <VehiclesCatalogContent />
    </Suspense>
  );
}
