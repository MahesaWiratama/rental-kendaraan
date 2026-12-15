export type VehicleType = "mobil" | "motor";
export type TransmissionType = "Manual" | "Otomatis";
export type BookingStatus = "menunggu" | "dikonfirmasi" | "selesai" | "batal";

export interface BookedRange {
  tanggalAmbil: string;
  tanggalKembali: string;
}

export interface Vehicle {
  id: number;
  nama: string;
  jenis: VehicleType;
  transmisi: TransmissionType;
  kapasitas: number;
  hargaPerHari: number;
  deskripsi: string;
  foto: string;
  tersedia: boolean;
  createdAt?: string;
  updatedAt?: string;
  bookedRanges?: BookedRange[];
}

export interface Booking {
  id: number;
  vehicleId: number;
  namaPemesan: string;
  noWa: string;
  tanggalAmbil: string;
  tanggalKembali: string;
  totalHarga: number;
  status: BookingStatus;
  createdAt: string;
  jumlahHari?: number;
  vehicle?: {
    id: number;
    nama: string;
    jenis: VehicleType;
    transmisi?: TransmissionType;
    hargaPerHari: number;
    foto?: string;
  };
}

export interface AdminUser {
  id: number;
  username: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  details?: Array<{ field: string; message: string }>;
}
