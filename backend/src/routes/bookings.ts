import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { AppError } from "../middleware/errorHandler";
import { requireAdmin } from "../middleware/auth";
import {
  calculateRentalDays,
  getTodayUTC,
  parseDateOnlyUTC,
} from "../utils/dates";

export const bookingsRouter = Router();

const createBookingSchema = z.object({
  vehicleId: z.coerce.number().int().positive("Kendaraan wajib dipilih"),
  namaPemesan: z
    .string()
    .trim()
    .min(2, "Nama pemesan minimal 2 karakter")
    .max(100),
  noWa: z
    .string()
    .trim()
    .transform((val) => val.replace(/[\s\-()]/g, ""))
    .refine(
      (val) => /^(\+?\d{9,15})$/.test(val),
      "Nomor WhatsApp tidak valid (contoh: 081234567890 atau 6281234567890)"
    ),
  tanggalAmbil: z.string().min(1, "Tanggal ambil wajib diisi"),
  tanggalKembali: z.string().min(1, "Tanggal kembali wajib diisi"),
});

const statusValues = ["menunggu", "dikonfirmasi", "selesai", "batal"] as const;

const updateStatusSchema = z.object({
  status: z.enum(statusValues, {
    message: "Status harus menunggu, dikonfirmasi, selesai, atau batal",
  }),
});

bookingsRouter.post("/", async (req, res, next) => {
  try {
    const parsed = createBookingSchema.parse(req.body);

    const startDate = parseDateOnlyUTC(parsed.tanggalAmbil);
    const endDate = parseDateOnlyUTC(parsed.tanggalKembali);
    if (!startDate || !endDate) {
      throw new AppError("Format tanggal tidak valid (gunakan YYYY-MM-DD)", 400);
    }

    const today = getTodayUTC();
    if (startDate < today) {
      throw new AppError("Tanggal ambil tidak boleh di masa lalu", 400);
    }

    const days = calculateRentalDays(startDate, endDate);
    if (days < 1) {
      throw new AppError("Tanggal kembali harus minimal 1 hari setelah tanggal ambil", 400);
    }
    if (days > 60) {
      throw new AppError("Durasi sewa online maksimal 60 hari. Hubungi admin untuk sewa jangka panjang.", 400);
    }

    const created = await prisma.$transaction(async (tx) => {
      const vehicle = await tx.vehicle.findUnique({
        where: { id: parsed.vehicleId },
      });

      if (!vehicle) {
        throw new AppError("Kendaraan tidak ditemukan", 404);
      }

      if (!vehicle.tersedia) {
        throw new AppError("Unit kendaraan sedang tidak tersedia untuk disewa", 409);
      }

      const conflictingBooking = await tx.booking.findFirst({
        where: {
          vehicleId: vehicle.id,
          status: { in: ["menunggu", "dikonfirmasi"] },
          tanggalAmbil: { lt: endDate },
          tanggalKembali: { gt: startDate },
        },
      });

      if (conflictingBooking) {
        throw new AppError(
          "Tanggal yang dipilih bentrok dengan pesanan lain untuk unit ini. Silakan pilih tanggal lain.",
          409
        );
      }

      const totalHarga = days * vehicle.hargaPerHari;

      const booking = await tx.booking.create({
        data: {
          vehicleId: vehicle.id,
          namaPemesan: parsed.namaPemesan,
          noWa: parsed.noWa,
          tanggalAmbil: startDate,
          tanggalKembali: endDate,
          totalHarga,
          status: "menunggu",
        },
        include: {
          vehicle: {
            select: {
              id: true,
              nama: true,
              jenis: true,
              hargaPerHari: true,
            },
          },
        },
      });

      return { booking, jumlahHari: days };
    });

    res.status(201).json({
      success: true,
      data: {
        ...created.booking,
        jumlahHari: created.jumlahHari,
      },
    });
  } catch (err) {
    next(err);
  }
});

bookingsRouter.get("/", requireAdmin, async (req, res, next) => {
  try {
    const statusParam = req.query.status;
    let statusFilter: (typeof statusValues)[number] | undefined;

    if (typeof statusParam === "string" && statusParam.length > 0) {
      const validated = z.enum(statusValues).safeParse(statusParam);
      if (!validated.success) {
        throw new AppError("Filter status tidak valid", 400);
      }
      statusFilter = validated.data;
    }

    const bookings = await prisma.booking.findMany({
      where: statusFilter ? { status: statusFilter } : undefined,
      include: {
        vehicle: {
          select: {
            id: true,
            nama: true,
            jenis: true,
            transmisi: true,
            hargaPerHari: true,
            foto: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json({
      success: true,
      data: bookings,
    });
  } catch (err) {
    next(err);
  }
});

bookingsRouter.patch("/:id/status", requireAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError("ID pesanan tidak valid", 400);
    }

    const { status } = updateStatusSchema.parse(req.body);

    const updated = await prisma.$transaction(async (tx) => {
      const existing = await tx.booking.findUnique({ where: { id } });
      if (!existing) {
        throw new AppError("Pesanan tidak ditemukan", 404);
      }

      if (status === "menunggu" || status === "dikonfirmasi") {
        const conflict = await tx.booking.findFirst({
          where: {
            id: { not: existing.id },
            vehicleId: existing.vehicleId,
            status: { in: ["menunggu", "dikonfirmasi"] },
            tanggalAmbil: { lt: existing.tanggalKembali },
            tanggalKembali: { gt: existing.tanggalAmbil },
          },
        });

        if (conflict) {
          throw new AppError(
            "Tidak dapat mengaktifkan pesanan karena tanggalnya bentrok dengan pesanan aktif lain",
            409
          );
        }
      }

      return tx.booking.update({
        where: { id },
        data: { status },
        include: {
          vehicle: {
            select: {
              id: true,
              nama: true,
              jenis: true,
              hargaPerHari: true,
            },
          },
        },
      });
    });

    res.json({
      success: true,
      data: updated,
    });
  } catch (err) {
    next(err);
  }
});
