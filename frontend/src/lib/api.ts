import {
  AdminUser,
  ApiResponse,
  Booking,
  BookingStatus,
  TransmissionType,
  Vehicle,
  VehicleType,
} from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export class ApiClientError extends Error {
  status: number;
  details?: Array<{ field: string; message: string }>;

  constructor(
    message: string,
    status: number,
    details?: Array<{ field: string; message: string }>
  ) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  const json = (await res.json().catch(() => ({}))) as ApiResponse<T>;

  if (!res.ok || !json.success) {
    throw new ApiClientError(
      json.message || `Permintaan gagal (${res.status})`,
      res.status,
      json.details
    );
  }

  return json.data as T;
}

export interface VehicleFilters {
  jenis?: VehicleType | "";
  transmisi?: TransmissionType | "";
  tersedia?: "true" | "false" | "";
  q?: string;
  tanggalAmbil?: string;
  tanggalKembali?: string;
}

export async function fetchVehicles(filters: VehicleFilters = {}): Promise<Vehicle[]> {
  const params = new URLSearchParams();
  if (filters.jenis) params.set("jenis", filters.jenis);
  if (filters.transmisi) params.set("transmisi", filters.transmisi);
  if (filters.tersedia) params.set("tersedia", filters.tersedia);
  if (filters.q) params.set("q", filters.q);
  if (filters.tanggalAmbil && filters.tanggalKembali) {
    params.set("tanggalAmbil", filters.tanggalAmbil);
    params.set("tanggalKembali", filters.tanggalKembali);
  }
  const qs = params.toString();
  return request<Vehicle[]>(`/api/vehicles${qs ? `?${qs}` : ""}`, {
    cache: "no-store",
  });
}

export async function fetchVehicleById(id: number | string): Promise<Vehicle> {
  return request<Vehicle>(`/api/vehicles/${id}`, {
    cache: "no-store",
  });
}

export interface CreateBookingPayload {
  vehicleId: number;
  namaPemesan: string;
  noWa: string;
  tanggalAmbil: string;
  tanggalKembali: string;
}

export async function createBooking(payload: CreateBookingPayload): Promise<Booking> {
  return request<Booking>("/api/bookings", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function adminLogin(username: string, password: string): Promise<AdminUser> {
  return request<AdminUser>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
}

export async function adminLogout(): Promise<void> {
  await request<unknown>("/api/auth/logout", {
    method: "POST",
  });
}

export async function fetchAdminMe(): Promise<AdminUser> {
  return request<AdminUser>("/api/auth/me", {
    cache: "no-store",
  });
}

export interface VehiclePayload {
  nama: string;
  jenis: VehicleType;
  transmisi: TransmissionType;
  kapasitas: number;
  hargaPerHari: number;
  deskripsi: string;
  foto: string;
  tersedia: boolean;
}

export async function createVehicle(payload: VehiclePayload): Promise<Vehicle> {
  return request<Vehicle>("/api/vehicles", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateVehicle(
  id: number,
  payload: Partial<VehiclePayload>
): Promise<Vehicle> {
  return request<Vehicle>(`/api/vehicles/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function deleteVehicle(id: number): Promise<void> {
  await request<unknown>(`/api/vehicles/${id}`, {
    method: "DELETE",
  });
}

export async function fetchBookings(status?: BookingStatus | ""): Promise<Booking[]> {
  const qs = status ? `?status=${encodeURIComponent(status)}` : "";
  return request<Booking[]>(`/api/bookings${qs}`, {
    cache: "no-store",
  });
}

export async function updateBookingStatus(
  id: number,
  status: BookingStatus
): Promise<Booking> {
  return request<Booking>(`/api/bookings/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}
