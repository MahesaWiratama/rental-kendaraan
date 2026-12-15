import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { AppError } from "../middleware/errorHandler";
import { requireAdmin } from "../middleware/auth";
import { parseDateOnlyUTC } from "../utils/dates";

export const vehiclesRouter = Router();

const vehicleInputSchema = z.object({
  nama: z.string().trim().min(2, "Nama kendaraan minimal 2 karakter").max(100),
  jenis: z.enum(["mobil", "motor"], {
    message: "Jenis kendaraan harus 'mobil' atau 'motor'",
  }),
  transmisi: z.enum(["Manual", "Otomatis"], {
    message: "Transmisi harus 'Manual' atau 'Otomatis'",
  }),
  kapasitas: z.coerce.number().int().min(1).max(20),
  hargaPerHari: z.coerce.number().int().min(50000).max(50000000),
  deskripsi: z.string().trim().min(10, "Deskripsi minimal 10 karakter").max(1000),
  foto: z
    .string()
    .trim()
    .min(1, "Path atau URL foto wajib diisi")
    .refine(
      (val) => val.startsWith("/") || val.startsWith("https://") || val.startsWith("http://"),
      "Foto harus berupa path lokal (/images/...) atau URL http(s)"
    ),
  tersedia: z.boolean().default(true),
});

const vehicleUpdateSchema = vehicleInputSchema.partial();

const querySchema = z.object({
  jenis: z.enum(["mobil", "motor"]).optional(),
  transmisi: z.enum(["Manual", "Otomatis"]).optional(),
  tersedia: z.enum(["true", "false"]).optional(),
  q: z.string().trim().optional(),
  tanggalAmbil: z.string().optional(),
  tanggalKembali: z.string().optional(),
});

vehiclesRouter.get("/", async (req, res, next) => {
  try {
    const query = querySchema.parse(req.query);

    let startDate: Date | null = null;
    let endDate: Date | null = null;

    if (query.tanggalAmbil || query.tanggalKembali) {
      if (!query.tanggalAmbil || !query.tanggalKembali) {
        throw new AppError(
          "Tanggal ambil dan tanggal kembali harus diisi keduanya untuk filter tanggal",
          400
        );
      }
      startDate = parseDateOnlyUTC(query.tanggalAmbil);
      endDate = parseDateOnlyUTC(query.tanggalKembali);
      if (!startDate || !endDate) {
        throw new AppError("Format tanggal tidak valid (gunakan YYYY-MM-DD)", 400);
      }
      if (endDate <= startDate) {
        throw new AppError("Tanggal kembali harus setelah tanggal ambil", 400);
      }
    }

    const vehicles = await prisma.vehicle.findMany({
      where: {
        ...(query.jenis ? { jenis: query.jenis } : {}),
        ...(query.transmisi ? { transmisi: query.transmisi } : {}),
        ...(query.tersedia !== undefined
          ? { tersedia: query.tersedia === "true" }
          : {}),
        ...(startDate && endDate
          ? {
              tersedia: true,
              bookings: {
                none: {
                  status: { in: ["menunggu", "dikonfirmasi"] },
                  tanggalAmbil: { lt: endDate },
                  tanggalKembali: { gt: startDate },
                },
              },
            }
          : {}),
      },
      orderBy: [{ jenis: "asc" }, { id: "asc" }],
    });

    const filtered = query.q
      ? vehicles.filter((v) => {
          const term = query.q!.toLowerCase();
          return (
            v.nama.toLowerCase().includes(term) ||
            v.deskripsi.toLowerCase().includes(term)
          );
        })
      : vehicles;

    res.json({
      success: true,
      data: filtered,
    });
  } catch (err) {
    next(err);
  }
});

vehiclesRouter.get("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError("ID kendaraan tidak valid", 400);
    }

    const vehicle = await prisma.vehicle.findUnique({
      where: { id },
      include: {
        bookings: {
          where: {
            status: { in: ["menunggu", "dikonfirmasi"] },
          },
          select: {
            tanggalAmbil: true,
            tanggalKembali: true,
          },
          orderBy: { tanggalAmbil: "asc" },
        },
      },
    });

    if (!vehicle) {
      throw new AppError("Kendaraan tidak ditemukan", 404);
    }

    const { bookings, ...vehicleData } = vehicle;
    res.json({
      success: true,
      data: {
        ...vehicleData,
        bookedRanges: bookings,
      },
    });
  } catch (err) {
    next(err);
  }
});

vehiclesRouter.post("/", requireAdmin, async (req, res, next) => {
  try {
    const data = vehicleInputSchema.parse(req.body);
    const created = await prisma.vehicle.create({ data });
    res.status(201).json({
      success: true,
      data: created,
    });
  } catch (err) {
    next(err);
  }
});

vehiclesRouter.put("/:id", requireAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError("ID kendaraan tidak valid", 400);
    }

    const data = vehicleUpdateSchema.parse(req.body);
    const updated = await prisma.vehicle.update({
      where: { id },
      data,
    });

    res.json({
      success: true,
      data: updated,
    });
  } catch (err) {
    next(err);
  }
});

vehiclesRouter.delete("/:id", requireAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError("ID kendaraan tidak valid", 400);
    }

    const activeBookingCount = await prisma.booking.count({
      where: {
        vehicleId: id,
        status: { in: ["menunggu", "dikonfirmasi"] },
      },
    });

    if (activeBookingCount > 0) {
      throw new AppError(
        "Kendaraan masih memiliki pesanan aktif (menunggu/dikonfirmasi) dan tidak dapat dihapus",
        409
      );
    }

    await prisma.vehicle.delete({ where: { id } });

    res.json({
      success: true,
      message: "Kendaraan berhasil dihapus",
    });
  } catch (err) {
    next(err);
  }
});
