"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { addDaysToDateInput, toDateInputValue } from "@/lib/format";

export function HomeSearchForm() {
  const router = useRouter();
  const todayStr = toDateInputValue(new Date());
  const [tanggalAmbil, setTanggalAmbil] = useState(todayStr);
  const [tanggalKembali, setTanggalKembali] = useState(
    addDaysToDateInput(todayStr, 2)
  );
  const [jenis, setJenis] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!tanggalAmbil || !tanggalKembali) {
      setError("Pilih tanggal ambil dan tanggal kembali.");
      return;
    }

    if (tanggalKembali <= tanggalAmbil) {
      setError("Tanggal kembali harus setelah tanggal ambil.");
      return;
    }

    const params = new URLSearchParams();
    params.set("tanggalAmbil", tanggalAmbil);
    params.set("tanggalKembali", tanggalKembali);
    if (jenis) params.set("jenis", jenis);

    router.push(`/kendaraan?${params.toString()}`);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-lg border border-zinc-200 bg-white p-4 sm:p-5"
    >
      <h2 className="text-sm font-semibold text-zinc-900">
        Cek Ketersediaan Unit
      </h2>

      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <div>
          <label
            htmlFor="home-start"
            className="block text-xs font-medium text-zinc-700"
          >
            Tanggal Ambil
          </label>
          <input
            id="home-start"
            type="date"
            min={todayStr}
            value={tanggalAmbil}
            onChange={(e) => {
              const nextStart = e.target.value;
              setTanggalAmbil(nextStart);
              if (tanggalKembali <= nextStart) {
                setTanggalKembali(addDaysToDateInput(nextStart, 1));
              }
            }}
            className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-brand focus:outline-none"
            required
          />
        </div>

        <div>
          <label
            htmlFor="home-end"
            className="block text-xs font-medium text-zinc-700"
          >
            Tanggal Kembali
          </label>
          <input
            id="home-end"
            type="date"
            min={addDaysToDateInput(tanggalAmbil || todayStr, 1)}
            value={tanggalKembali}
            onChange={(e) => setTanggalKembali(e.target.value)}
            className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-brand focus:outline-none"
            required
          />
        </div>

        <div>
          <label
            htmlFor="home-type"
            className="block text-xs font-medium text-zinc-700"
          >
            Jenis Kendaraan
          </label>
          <select
            id="home-type"
            value={jenis}
            onChange={(e) => setJenis(e.target.value)}
            className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-brand focus:outline-none"
          >
            <option value="">Semua Unit</option>
            <option value="mobil">Mobil</option>
            <option value="motor">Moge (600cc+)</option>
          </select>
        </div>
      </div>

      {error && (
        <p className="mt-2.5 text-xs font-medium text-red-600">{error}</p>
      )}

      <button
        type="submit"
        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-md bg-brand px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-hover sm:w-auto"
      >
        <Search className="h-4 w-4" />
        <span>Cari Kendaraan</span>
      </button>
    </form>
  );
}
