"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Car,
  ClipboardList,
  Loader2,
  LogOut,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import {
  adminLogout,
  ApiClientError,
  createVehicle,
  deleteVehicle,
  fetchAdminMe,
  fetchBookings,
  fetchVehicles,
  updateBookingStatus,
  updateVehicle,
  VehiclePayload,
} from "@/lib/api";
import {
  AdminUser,
  Booking,
  BookingStatus,
  TransmissionType,
  Vehicle,
  VehicleType,
} from "@/lib/types";
import { formatDateID, formatRupiah } from "@/lib/format";
import { VehicleImage } from "@/components/VehicleImage";
import { EmptyState, ErrorState, LoadingState } from "@/components/StateFeedback";

type ActiveTab = "vehicles" | "bookings";

const LOCAL_PHOTO_PRESETS = [
  { label: "Toyota Avanza 1.5 G", value: "/images/toyota-avanza.jpg" },
  { label: "Honda Brio RS", value: "/images/honda-brio.jpg" },
  { label: "Toyota Kijang Innova", value: "/images/toyota-innova.jpg" },
  { label: "Mitsubishi Xpander", value: "/images/mitsubishi-xpander.jpg" },
  { label: "Porsche 911 Carrera", value: "/images/porsche-911.jpg" },
  { label: "BMW M4 Competition", value: "/images/bmw-m4.jpg" },
  { label: "Kawasaki Ninja ZX-6R", value: "/images/kawasaki-zx6r.jpg" },
  { label: "Kawasaki Z900", value: "/images/kawasaki-z900.jpg" },
  { label: "Yamaha YZF-R1", value: "/images/yamaha-r1.jpg" },
  { label: "Ducati Panigale V4", value: "/images/ducati-panigale-v4.jpg" },
];

const emptyForm: VehiclePayload = {
  nama: "",
  jenis: "mobil",
  transmisi: "Otomatis",
  kapasitas: 5,
  hargaPerHari: 350000,
  deskripsi: "",
  foto: "/images/toyota-avanza.jpg",
  tersedia: true,
};

const statusBadgeClass: Record<BookingStatus, string> = {
  menunggu: "bg-amber-50 text-amber-800 border-amber-200",
  dikonfirmasi: "bg-brand-light text-brand border-brand-border",
  selesai: "bg-zinc-100 text-zinc-700 border-zinc-200",
  batal: "bg-red-50 text-red-700 border-red-200",
};

export default function AdminDashboardPage() {
  const router = useRouter();
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [activeTab, setActiveTab] = useState<ActiveTab>("vehicles");

  // Vehicles state
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [vehiclesLoading, setVehiclesLoading] = useState(true);
  const [vehiclesError, setVehiclesError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formState, setFormState] = useState<VehiclePayload>(emptyForm);
  const [formSaving, setFormSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [vehicleActionError, setVehicleActionError] = useState("");

  // Bookings state
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [bookingsError, setBookingsError] = useState("");
  const [statusFilter, setStatusFilter] = useState<BookingStatus | "">("");
  const [bookingActionError, setBookingActionError] = useState("");
  const [updatingBookingId, setUpdatingBookingId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    fetchAdminMe()
      .then((user) => {
        if (active) {
          setAdmin(user);
          setAuthChecking(false);
        }
      })
      .catch(() => {
        if (active) router.replace("/admin/login");
      });
    return () => {
      active = false;
    };
  }, [router]);

  const loadVehicles = useCallback(async () => {
    setVehiclesLoading(true);
    setVehiclesError("");
    try {
      const data = await fetchVehicles();
      setVehicles(data);
    } catch (err) {
      setVehiclesError(
        err instanceof Error ? err.message : "Gagal memuat data kendaraan."
      );
    } finally {
      setVehiclesLoading(false);
    }
  }, []);

  const loadBookings = useCallback(async () => {
    setBookingsLoading(true);
    setBookingsError("");
    try {
      const data = await fetchBookings(statusFilter);
      setBookings(data);
    } catch (err) {
      setBookingsError(
        err instanceof Error ? err.message : "Gagal memuat data pesanan."
      );
    } finally {
      setBookingsLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    if (!authChecking && admin) {
      loadVehicles();
    }
  }, [authChecking, admin, loadVehicles]);

  useEffect(() => {
    if (!authChecking && admin) {
      loadBookings();
    }
  }, [authChecking, admin, loadBookings]);

  async function handleLogout() {
    await adminLogout().catch(() => undefined);
    router.replace("/admin/login");
  }

  function openCreateForm() {
    setEditingId(null);
    setFormState(emptyForm);
    setFormError("");
    setShowForm(true);
  }

  function openEditForm(vehicle: Vehicle) {
    setEditingId(vehicle.id);
    setFormState({
      nama: vehicle.nama,
      jenis: vehicle.jenis,
      transmisi: vehicle.transmisi,
      kapasitas: vehicle.kapasitas,
      hargaPerHari: vehicle.hargaPerHari,
      deskripsi: vehicle.deskripsi,
      foto: vehicle.foto,
      tersedia: vehicle.tersedia,
    });
    setFormError("");
    setShowForm(true);
  }

  async function handleVehicleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    setFormSaving(true);

    try {
      if (editingId) {
        await updateVehicle(editingId, formState);
      } else {
        await createVehicle(formState);
      }
      setShowForm(false);
      setEditingId(null);
      await loadVehicles();
    } catch (err) {
      if (err instanceof ApiClientError && err.details?.length) {
        setFormError(err.details.map((d) => d.message).join(". "));
      } else {
        setFormError(
          err instanceof Error ? err.message : "Gagal menyimpan kendaraan."
        );
      }
    } finally {
      setFormSaving(false);
    }
  }

  async function handleDeleteVehicle(vehicle: Vehicle) {
    const confirmed = window.confirm(
      `Hapus unit "${vehicle.nama}"? Tindakan ini tidak dapat dibatalkan.`
    );
    if (!confirmed) return;

    setVehicleActionError("");
    try {
      await deleteVehicle(vehicle.id);
      await loadVehicles();
    } catch (err) {
      setVehicleActionError(
        err instanceof Error ? err.message : "Gagal menghapus kendaraan."
      );
    }
  }

  async function handleToggleAvailability(vehicle: Vehicle) {
    setVehicleActionError("");
    try {
      await updateVehicle(vehicle.id, { tersedia: !vehicle.tersedia });
      await loadVehicles();
    } catch (err) {
      setVehicleActionError(
        err instanceof Error ? err.message : "Gagal memperbarui status unit."
      );
    }
  }

  async function handleBookingStatusChange(
    bookingId: number,
    nextStatus: BookingStatus
  ) {
    setBookingActionError("");
    setUpdatingBookingId(bookingId);
    try {
      await updateBookingStatus(bookingId, nextStatus);
      await loadBookings();
    } catch (err) {
      setBookingActionError(
        err instanceof Error ? err.message : "Gagal memperbarui status pesanan."
      );
    } finally {
      setUpdatingBookingId(null);
    }
  }

  if (authChecking) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <LoadingState message="Memuat dashboard admin..." />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-zinc-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">Panel Admin</h1>
          <p className="mt-0.5 text-sm text-zinc-600">
            Masuk sebagai{" "}
            <span className="font-semibold text-zinc-900">
              {admin?.username}
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center justify-center gap-2 self-start rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 sm:self-auto"
        >
          <LogOut className="h-4 w-4" />
          <span>Keluar</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex gap-2 border-b border-zinc-200">
        <button
          type="button"
          onClick={() => setActiveTab("vehicles")}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors ${
            activeTab === "vehicles"
              ? "border-brand text-brand"
              : "border-transparent text-zinc-600 hover:text-zinc-900"
          }`}
        >
          <Car className="h-4 w-4" />
          <span>Kelola Kendaraan ({vehicles.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("bookings")}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors ${
            activeTab === "bookings"
              ? "border-brand text-brand"
              : "border-transparent text-zinc-600 hover:text-zinc-900"
          }`}
        >
          <ClipboardList className="h-4 w-4" />
          <span>Kelola Pesanan ({bookings.length})</span>
        </button>
      </div>

      {/* Vehicles Tab */}
      {activeTab === "vehicles" && (
        <section className="mt-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-lg font-bold text-zinc-900">
              Daftar Armada
            </h2>
            <button
              type="button"
              onClick={openCreateForm}
              className="inline-flex items-center justify-center gap-1.5 rounded-md bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-hover"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah Kendaraan</span>
            </button>
          </div>

          {vehicleActionError && (
            <div
              role="alert"
              className="mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700"
            >
              {vehicleActionError}
            </div>
          )}

          {showForm && (
            <form
              onSubmit={handleVehicleSubmit}
              className="mt-5 rounded-lg border border-zinc-200 bg-white p-5"
            >
              <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
                <h3 className="text-base font-bold text-zinc-900">
                  {editingId ? "Ubah Data Kendaraan" : "Tambah Kendaraan Baru"}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded p-1 text-zinc-500 hover:bg-zinc-100"
                  aria-label="Tutup form"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-zinc-700">
                    Nama Kendaraan
                  </label>
                  <input
                    type="text"
                    value={formState.nama}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, nama: e.target.value }))
                    }
                    placeholder="Contoh: Kawasaki Ninja ZX-6R (636cc)"
                    className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:border-brand focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-700">
                    Jenis
                  </label>
                  <select
                    value={formState.jenis}
                    onChange={(e) =>
                      setFormState((s) => ({
                        ...s,
                        jenis: e.target.value as VehicleType,
                      }))
                    }
                    className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:border-brand focus:outline-none"
                  >
                    <option value="mobil">Mobil</option>
                    <option value="motor">Motor (Moge 600cc+)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-700">
                    Transmisi
                  </label>
                  <select
                    value={formState.transmisi}
                    onChange={(e) =>
                      setFormState((s) => ({
                        ...s,
                        transmisi: e.target.value as TransmissionType,
                      }))
                    }
                    className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:border-brand focus:outline-none"
                  >
                    <option value="Otomatis">Otomatis</option>
                    <option value="Manual">Manual</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-700">
                    Kapasitas (Penumpang / Pengendara)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={formState.kapasitas}
                    onChange={(e) =>
                      setFormState((s) => ({
                        ...s,
                        kapasitas: Number(e.target.value),
                      }))
                    }
                    className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:border-brand focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-700">
                    Harga per Hari (Rp)
                  </label>
                  <input
                    type="number"
                    min={50000}
                    step={10000}
                    value={formState.hargaPerHari}
                    onChange={(e) =>
                      setFormState((s) => ({
                        ...s,
                        hargaPerHari: Number(e.target.value),
                      }))
                    }
                    className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:border-brand focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-700">
                    Foto (Path Lokal atau URL)
                  </label>
                  <input
                    type="text"
                    value={formState.foto}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, foto: e.target.value }))
                    }
                    placeholder="/images/toyota-avanza.jpg"
                    className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:border-brand focus:outline-none"
                    required
                  />
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {LOCAL_PHOTO_PRESETS.map((preset) => (
                      <button
                        key={preset.value}
                        type="button"
                        onClick={() =>
                          setFormState((s) => ({ ...s, foto: preset.value }))
                        }
                        className="rounded border border-zinc-200 bg-surface-muted px-2 py-0.5 text-xs text-zinc-600 hover:bg-zinc-100"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-zinc-700">
                    Deskripsi
                  </label>
                  <textarea
                    rows={3}
                    value={formState.deskripsi}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, deskripsi: e.target.value }))
                    }
                    className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm focus:border-brand focus:outline-none"
                    required
                    minLength={10}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="inline-flex items-center gap-2 text-sm text-zinc-800">
                    <input
                      type="checkbox"
                      checked={formState.tersedia}
                      onChange={(e) =>
                        setFormState((s) => ({
                          ...s,
                          tersedia: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 rounded border-zinc-300 text-brand focus:ring-brand"
                    />
                    <span>Unit tersedia untuk disewa</span>
                  </label>
                </div>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="mt-4 rounded-md border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700"
                >
                  {formError}
                </div>
              )}

              <div className="mt-5 flex flex-wrap gap-2.5">
                <button
                  type="submit"
                  disabled={formSaving}
                  className="inline-flex items-center gap-2 rounded-md bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-hover disabled:bg-zinc-300"
                >
                  {formSaving && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>{editingId ? "Simpan Perubahan" : "Tambah Unit"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Batal
                </button>
              </div>
            </form>
          )}

          <div className="mt-5">
            {vehiclesLoading && <LoadingState message="Memuat daftar kendaraan..." />}

            {!vehiclesLoading && vehiclesError && (
              <ErrorState message={vehiclesError} onRetry={loadVehicles} />
            )}

            {!vehiclesLoading && !vehiclesError && vehicles.length === 0 && (
              <EmptyState
                title="Belum ada data kendaraan"
                description="Tambahkan kendaraan pertama untuk ditampilkan pada katalog pelanggan."
                actionLabel="Tambah Kendaraan"
                onAction={openCreateForm}
              />
            )}

            {!vehiclesLoading && !vehiclesError && vehicles.length > 0 && (
              <div className="space-y-3">
                {vehicles.map((vehicle) => (
                  <div
                    key={vehicle.id}
                    className="flex flex-col gap-4 rounded-lg border border-zinc-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-start gap-4">
                      <div className="h-20 w-28 shrink-0 overflow-hidden rounded border border-zinc-200 bg-zinc-100">
                        <VehicleImage
                          src={vehicle.foto}
                          alt={vehicle.nama}
                          className="h-full w-full"
                        />
                      </div>

                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-bold text-zinc-900">
                            {vehicle.nama}
                          </h3>
                          <span className="rounded border border-zinc-200 bg-surface-muted px-2 py-0.5 text-xs text-zinc-700">
                            {vehicle.jenis === "motor" ? "Moge 600cc+" : "Mobil"}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-zinc-600">
                          {vehicle.transmisi} &bull; {vehicle.kapasitas} orang
                          &bull;{" "}
                          <span className="font-semibold text-zinc-900">
                            {formatRupiah(vehicle.hargaPerHari)} / hari
                          </span>
                        </p>
                        <button
                          type="button"
                          onClick={() => handleToggleAvailability(vehicle)}
                          className={`mt-2 inline-block rounded px-2.5 py-0.5 text-xs font-medium ${
                            vehicle.tersedia
                              ? "bg-brand-light text-brand"
                              : "bg-zinc-100 text-zinc-600"
                          }`}
                        >
                          {vehicle.tersedia
                            ? "Status: Tersedia (klik untuk ubah)"
                            : "Status: Nonaktif (klik untuk aktifkan)"}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={() => openEditForm(vehicle)}
                        className="inline-flex items-center gap-1.5 rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>Ubah</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteVehicle(vehicle)}
                        className="inline-flex items-center gap-1.5 rounded-md border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Hapus</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Bookings Tab */}
      {activeTab === "bookings" && (
        <section className="mt-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-lg font-bold text-zinc-900">
              Daftar Pesanan Masuk
            </h2>

            <div className="flex items-center gap-2">
              <label
                htmlFor="booking-status-filter"
                className="text-xs font-medium text-zinc-600"
              >
                Filter Status:
              </label>
              <select
                id="booking-status-filter"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as BookingStatus | "")
                }
                className="rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm text-zinc-900 focus:border-brand focus:outline-none"
              >
                <option value="">Semua Status</option>
                <option value="menunggu">Menunggu</option>
                <option value="dikonfirmasi">Dikonfirmasi</option>
                <option value="selesai">Selesai</option>
                <option value="batal">Batal</option>
              </select>
            </div>
          </div>

          {bookingActionError && (
            <div
              role="alert"
              className="mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700"
            >
              {bookingActionError}
            </div>
          )}

          <div className="mt-5">
            {bookingsLoading && <LoadingState message="Memuat data pesanan..." />}

            {!bookingsLoading && bookingsError && (
              <ErrorState message={bookingsError} onRetry={loadBookings} />
            )}

            {!bookingsLoading && !bookingsError && bookings.length === 0 && (
              <EmptyState
                title="Belum ada pesanan"
                description="Pesanan baru dari pelanggan akan muncul di sini."
              />
            )}

            {!bookingsLoading && !bookingsError && bookings.length > 0 && (
              <div className="space-y-3">
                {bookings.map((booking) => (
                  <div
                    key={booking.id}
                    className="flex flex-col gap-4 rounded-lg border border-zinc-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-zinc-500">
                          #{booking.id}
                        </span>
                        <h3 className="text-sm font-bold text-zinc-900">
                          {booking.vehicle?.nama ?? `Unit #${booking.vehicleId}`}
                        </h3>
                        <span
                          className={`rounded border px-2 py-0.5 text-xs font-medium capitalize ${
                            statusBadgeClass[booking.status]
                          }`}
                        >
                          {booking.status}
                        </span>
                      </div>

                      <p className="text-sm text-zinc-700">
                        Pemesan:{" "}
                        <span className="font-semibold">
                          {booking.namaPemesan}
                        </span>{" "}
                        &bull; WA:{" "}
                        <a
                          href={`https://wa.me/${booking.noWa.replace(/^0/, "62")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-brand underline"
                        >
                          {booking.noWa}
                        </a>
                      </p>

                      <p className="text-xs text-zinc-600">
                        Jadwal: {formatDateID(booking.tanggalAmbil)} &ndash;{" "}
                        {formatDateID(booking.tanggalKembali)} &bull; Total:{" "}
                        <span className="font-semibold text-zinc-900">
                          {formatRupiah(booking.totalHarga)}
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <label
                        htmlFor={`status-${booking.id}`}
                        className="text-xs text-zinc-500"
                      >
                        Ubah Status:
                      </label>
                      <select
                        id={`status-${booking.id}`}
                        value={booking.status}
                        disabled={updatingBookingId === booking.id}
                        onChange={(e) =>
                          handleBookingStatusChange(
                            booking.id,
                            e.target.value as BookingStatus
                          )
                        }
                        className="rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-900 focus:border-brand focus:outline-none disabled:bg-zinc-100"
                      >
                        <option value="menunggu">Menunggu</option>
                        <option value="dikonfirmasi">Dikonfirmasi</option>
                        <option value="selesai">Selesai</option>
                        <option value="batal">Batal</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
