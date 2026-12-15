"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { fetchVehicles } from "@/lib/api";
import { Vehicle } from "@/lib/types";
import { VehicleCard } from "./VehicleCard";
import { EmptyState, ErrorState, VehicleGridSkeleton } from "./StateFeedback";

export function PopularVehicles() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadVehicles = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchVehicles({ tersedia: "true" });
      setTotalCount(data.length);

      // Tampilkan campuran representatif: mobil keluarga, mobil sport mewah, dan moge 600cc+
      const priorityOrder = [
        "Porsche 911 Carrera (992)",
        "BMW M4 Competition Coupé",
        "Toyota Avanza 1.5 G",
        "Toyota Kijang Innova Venturer",
        "Ducati Panigale V4 (1103cc)",
        "Kawasaki Ninja ZX-6R (636cc)",
      ];

      const featured: Vehicle[] = [];
      for (const name of priorityOrder) {
        const match = data.find((v) => v.nama === name);
        if (match) featured.push(match);
      }
      for (const v of data) {
        if (featured.length >= 6) break;
        if (!featured.some((f) => f.id === v.id)) featured.push(v);
      }

      setVehicles(featured);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Tidak dapat terhubung ke server."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadVehicles();
  }, [loadVehicles]);

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 sm:text-2xl">
            Unit Pilihan
          </h2>
          <p className="mt-1 text-sm text-zinc-600">
            Pilihan mobil keluarga, mobil sport mewah, dan motor sport moge
            600cc ke atas yang siap pakai di Bali.
          </p>
        </div>

        <Link
          href="/kendaraan"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-hover"
        >
          <span>
            {totalCount > 0
              ? `Lihat semua ${totalCount} unit`
              : "Lihat semua unit"}
          </span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-6">
        {loading && <VehicleGridSkeleton count={6} />}

        {!loading && error && (
          <ErrorState message={error} onRetry={loadVehicles} />
        )}

        {!loading && !error && vehicles.length === 0 && (
          <EmptyState
            title="Belum ada unit tersedia"
            description="Saat ini belum ada kendaraan yang tersedia untuk disewa. Silakan hubungi admin melalui WhatsApp."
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
    </section>
  );
}
