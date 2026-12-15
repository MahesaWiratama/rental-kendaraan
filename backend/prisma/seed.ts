import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const initialVehicles = [
  {
    nama: "Toyota Avanza 1.5 G",
    jenis: "mobil",
    transmisi: "Otomatis",
    kapasitas: 7,
    hargaPerHari: 350000,
    deskripsi:
      "MPV 7-penumpang yang nyaman dan irit untuk perjalanan keluarga maupun rombongan di area Denpasar, Ubud, hingga Bali Utara. Dilengkapi AC double blower, kabin lega, dan bagasi fleksibel.",
    foto: "/images/toyota-avanza.jpg",
    tersedia: true,
  },
  {
    nama: "Honda Brio RS",
    jenis: "mobil",
    transmisi: "Otomatis",
    kapasitas: 5,
    hargaPerHari: 300000,
    deskripsi:
      "City car ringkas dan lincah untuk menembus jalanan perkotaan Denpasar, Seminyak, dan Canggu. Mudah diparkir serta hemat bahan bakar untuk mobilitas harian.",
    foto: "/images/honda-brio.jpg",
    tersedia: true,
  },
  {
    nama: "Toyota Kijang Innova Venturer",
    jenis: "mobil",
    transmisi: "Otomatis",
    kapasitas: 7,
    hargaPerHari: 600000,
    deskripsi:
      "MPV premium dengan suspensi empuk, ruang kaki lega, dan performa bertenaga untuk perjalanan jarak jauh keliling Bali bersama keluarga atau tamu bisnis.",
    foto: "/images/toyota-innova.jpg",
    tersedia: true,
  },
  {
    nama: "Mitsubishi Xpander Ultimate",
    jenis: "mobil",
    transmisi: "Otomatis",
    kapasitas: 7,
    hargaPerHari: 420000,
    deskripsi:
      "MPV modern dengan ground clearance tinggi dan kabin senyap. Cocok untuk rute wisata pantai di Bali Selatan maupun jalur perbukitan menuju Kintamani.",
    foto: "/images/mitsubishi-xpander.jpg",
    tersedia: true,
  },
  {
    nama: "Kawasaki Ninja ZX-6R (636cc)",
    jenis: "motor",
    transmisi: "Manual",
    kapasitas: 2,
    hargaPerHari: 1650000,
    deskripsi:
      "Moge supersport 4-silinder 636cc dengan akselerasi responsif, traction control, dan quick shifter. Wajib memiliki SIM C aktif serta pengalaman berkendara moge 600cc ke atas.",
    foto: "/images/kawasaki-zx6r.jpg",
    tersedia: true,
  },
  {
    nama: "Kawasaki Z900 (948cc)",
    jenis: "motor",
    transmisi: "Manual",
    kapasitas: 2,
    hargaPerHari: 1850000,
    deskripsi:
      "Moge naked 4-silinder 948cc dengan posisi berkendara tegak yang nyaman untuk touring Bali. Bertenaga besar, stabil di kecepatan tinggi, khusus pengendara berpengalaman (SIM C wajib).",
    foto: "/images/kawasaki-z900.jpg",
    tersedia: true,
  },
  {
    nama: "Porsche 911 Carrera (992)",
    jenis: "mobil",
    transmisi: "Otomatis",
    kapasitas: 2,
    hargaPerHari: 6500000,
    deskripsi:
      "Mobil sport mewah coupe 2-pintu dengan mesin flat-six twin-turbo dan transmisi PDK responsif. Pilihan premium untuk perjalanan spesial, wedding, atau menikmati pesisir Bali Selatan.",
    foto: "/images/porsche-911.jpg",
    tersedia: true,
  },
  {
    nama: "BMW M4 Competition Coupé",
    jenis: "mobil",
    transmisi: "Otomatis",
    kapasitas: 4,
    hargaPerHari: 4800000,
    deskripsi:
      "Sport coupe mewah 4-penumpang bertenaga tinggi dengan kabin kulit sport dan handling presisi. Nyaman dikendarai di rute perkotaan maupun jalur pantai Bali.",
    foto: "/images/bmw-m4.jpg",
    tersedia: true,
  },
  {
    nama: "Yamaha YZF-R1 (998cc)",
    jenis: "motor",
    transmisi: "Manual",
    kapasitas: 2,
    hargaPerHari: 2200000,
    deskripsi:
      "Motor sport superbike 998cc dengan karakter mesin bertenaga dan handling tajam. Khusus pengendara berpengalaman dengan SIM C aktif dan perlengkapan berkendara lengkap.",
    foto: "/images/yamaha-r1.jpg",
    tersedia: true,
  },
  {
    nama: "Ducati Panigale V4 (1103cc)",
    jenis: "motor",
    transmisi: "Manual",
    kapasitas: 2,
    hargaPerHari: 3200000,
    deskripsi:
      "Moge sport Italia bermesin V4 1103cc dengan performa tinggi dan desain aerodinamis. Khusus pengendara berpengalaman di kelas superbike 1000cc (SIM C aktif wajib).",
    foto: "/images/ducati-panigale-v4.jpg",
    tersedia: true,
  },
];

async function main() {
  const username = process.env.ADMIN_USERNAME || "admin";
  const password = process.env.ADMIN_PASSWORD || "TamaRentBali2026!";

  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.admin.upsert({
    where: { username },
    update: { passwordHash },
    create: { username, passwordHash },
  });

  let addedCount = 0;
  for (const vehicle of initialVehicles) {
    const exists = await prisma.vehicle.findFirst({
      where: { nama: vehicle.nama },
    });
    if (!exists) {
      await prisma.vehicle.create({ data: vehicle });
      addedCount += 1;
    }
  }

  const totalVehicles = await prisma.vehicle.count();
  console.log(
    `Admin (${username}) siap. Ditambahkan ${addedCount} unit baru (total ${totalVehicles} kendaraan).`
  );
}

main()
  .catch((err) => {
    console.error("Gagal menjalankan seed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
