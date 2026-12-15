import Link from "next/link";
import { Users, Settings2, ArrowRight } from "lucide-react";
import { Vehicle } from "@/lib/types";
import { formatRupiah } from "@/lib/format";
import { VehicleImage } from "./VehicleImage";

interface VehicleCardProps {
  vehicle: Vehicle;
}

export function VehicleCard({ vehicle }: VehicleCardProps) {
  const jenisLabel = vehicle.jenis === "motor" ? "Moge 600cc+" : "Mobil";

  return (
    <article className="flex flex-col overflow-hidden rounded-lg border border-zinc-200 bg-white">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-100">
        <VehicleImage
          src={vehicle.foto}
          alt={vehicle.nama}
          className="h-full w-full"
        />
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-block rounded border border-zinc-200 bg-surface-muted px-2 py-0.5 text-xs font-medium text-zinc-700">
            {jenisLabel}
          </span>
          <span
            className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${
              vehicle.tersedia
                ? "bg-brand-light text-brand"
                : "bg-zinc-100 text-zinc-500"
            }`}
          >
            {vehicle.tersedia ? "Tersedia" : "Tidak Tersedia"}
          </span>
        </div>

        <h3 className="mt-2.5 text-base font-bold text-zinc-900">
          {vehicle.nama}
        </h3>

        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-zinc-600">
          {vehicle.deskripsi}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-zinc-600">
          <span className="inline-flex items-center gap-1.5">
            <Settings2 className="h-3.5 w-3.5 text-zinc-400" />
            {vehicle.transmisi}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-zinc-400" />
            {vehicle.kapasitas} {vehicle.jenis === "motor" ? "Pengendara" : "Penumpang"}
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-zinc-100 pt-4 mt-4">
          <div>
            <span className="block text-xs text-zinc-500">Harga sewa</span>
            <span className="text-base font-bold text-zinc-900">
              {formatRupiah(vehicle.hargaPerHari)}
            </span>
            <span className="text-xs text-zinc-500"> / hari</span>
          </div>

          <Link
            href={`/kendaraan/${vehicle.id}`}
            className="inline-flex items-center gap-1.5 rounded-md bg-brand px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-hover"
          >
            <span>Detail</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
