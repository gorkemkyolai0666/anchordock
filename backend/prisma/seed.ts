import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const demoEmail = 'demo@bodrummarina.com';

  const existingUser = await prisma.user.findUnique({
    where: { email: demoEmail },
  });

  if (existingUser) {
    console.log('Demo kullanıcı zaten mevcut.');
    return;
  }

  const marina = await prisma.marina.create({
    data: {
      name: 'Bodrum Marina',
      address: 'Neyzen Tevfik Caddesi No: 1, Bodrum Merkez',
      city: 'Muğla',
      region: 'Bodrum',
      phone: '0252 316 33 00',
      email: 'info@bodrummarina.com',
      berthCount: 48,
      season: 'summer',
    },
  });

  const passwordHash = await bcrypt.hash('demo123456', 12);

  await prisma.user.create({
    data: {
      email: demoEmail,
      passwordHash,
      firstName: 'Emre',
      lastName: 'Yıldız',
      role: 'admin',
      specialty: 'Marina Müdürü',
      marinaId: marina.id,
    },
  });

  const owner1 = await prisma.owner.create({
    data: {
      fullName: 'Ahmet Demir',
      phone: '0532 111 22 33',
      email: 'ahmet.demir@email.com',
      address: 'Bebek, İstanbul',
      taxId: '12345678901',
      notes: 'Yaz sezonu düzenli müşteri, 18m motor yat',
      marinaId: marina.id,
    },
  });

  const owner2 = await prisma.owner.create({
    data: {
      fullName: 'Zeynep Kaya',
      phone: '0533 444 55 66',
      email: 'zeynep.kaya@email.com',
      address: 'Alaçatı, İzmir',
      marinaId: marina.id,
    },
  });

  const owner3 = await prisma.owner.create({
    data: {
      fullName: 'Murat Öztürk',
      phone: '0535 777 88 99',
      email: 'murat.ozturk@email.com',
      address: 'Göcek, Muğla',
      notes: 'Katamaran sahibi, kış depolama talep ediyor',
      marinaId: marina.id,
    },
  });

  const berth1 = await prisma.berth.create({
    data: {
      code: 'A-01',
      pier: 'A İskelesi',
      lengthM: 20,
      widthM: 6,
      maxDraftM: 3.5,
      type: 'fixed',
      status: 'occupied',
      monthlyRate: 8500,
      powerAmps: 32,
      waterSupply: true,
      marinaId: marina.id,
    },
  });

  const berth2 = await prisma.berth.create({
    data: {
      code: 'A-02',
      pier: 'A İskelesi',
      lengthM: 15,
      widthM: 5,
      maxDraftM: 3,
      type: 'fixed',
      status: 'available',
      monthlyRate: 6500,
      powerAmps: 16,
      waterSupply: true,
      marinaId: marina.id,
    },
  });

  const berth3 = await prisma.berth.create({
    data: {
      code: 'B-01',
      pier: 'B İskelesi',
      lengthM: 25,
      widthM: 8,
      maxDraftM: 4,
      type: 'floating',
      status: 'occupied',
      monthlyRate: 12000,
      powerAmps: 63,
      waterSupply: true,
      marinaId: marina.id,
    },
  });

  await prisma.berth.createMany({
    data: [
      {
        code: 'B-02',
        pier: 'B İskelesi',
        lengthM: 12,
        widthM: 4,
        maxDraftM: 2.5,
        type: 'floating',
        status: 'maintenance',
        monthlyRate: 4500,
        notes: 'Elektrik tesisatı yenileniyor',
        marinaId: marina.id,
      },
      {
        code: 'C-01',
        pier: 'C İskelesi',
        lengthM: 10,
        widthM: 3.5,
        maxDraftM: 2,
        type: 'mooring_buoy',
        status: 'available',
        monthlyRate: 3500,
        marinaId: marina.id,
      },
    ],
  });

  const vessel1 = await prisma.vessel.create({
    data: {
      name: 'Ege Rüzgarı',
      registration: 'TR-BO-1234',
      type: 'motor_yacht',
      lengthM: 18.5,
      beamM: 5.2,
      draftM: 1.8,
      status: 'moored',
      flag: 'TR',
      ownerId: owner1.id,
      marinaId: marina.id,
    },
  });

  const vessel2 = await prisma.vessel.create({
    data: {
      name: 'Mavi Dalgalar',
      registration: 'TR-BO-5678',
      type: 'sailing_yacht',
      lengthM: 14,
      beamM: 4.5,
      draftM: 2.1,
      status: 'moored',
      ownerId: owner2.id,
      marinaId: marina.id,
    },
  });

  const vessel3 = await prisma.vessel.create({
    data: {
      name: 'Poseidon',
      registration: 'TR-GK-9012',
      type: 'catamaran',
      lengthM: 12,
      beamM: 7,
      draftM: 1.2,
      status: 'at_sea',
      ownerId: owner3.id,
      marinaId: marina.id,
      notes: 'Göcek rotasında seyir halinde',
    },
  });

  const now = new Date();
  const seasonEnd = new Date(now.getFullYear(), 9, 31);
  const nextMonth = new Date(now.getTime() + 30 * 86400000);

  await prisma.mooringContract.create({
    data: {
      startDate: now,
      endDate: seasonEnd,
      status: 'active',
      monthlyFee: 8500,
      depositPaid: 17000,
      autoRenew: true,
      ownerId: owner1.id,
      berthId: berth1.id,
      vesselId: vessel1.id,
      marinaId: marina.id,
      notes: 'Yaz sezonu tam marinalama sözleşmesi',
    },
  });

  await prisma.mooringContract.create({
    data: {
      startDate: now,
      endDate: seasonEnd,
      status: 'active',
      monthlyFee: 12000,
      depositPaid: 24000,
      ownerId: owner3.id,
      berthId: berth3.id,
      vesselId: vessel3.id,
      marinaId: marina.id,
    },
  });

  await prisma.maintenanceTask.create({
    data: {
      scheduledAt: nextMonth,
      type: 'hull_cleaning',
      status: 'scheduled',
      technician: 'Hasan Usta',
      cost: 2500,
      vesselId: vessel1.id,
      marinaId: marina.id,
      notes: 'Antifouling ve gövde temizliği',
    },
  });

  await prisma.maintenanceTask.create({
    data: {
      scheduledAt: now,
      type: 'engine_service',
      status: 'in_progress',
      technician: 'Mehmet Teknik',
      cost: 4500,
      vesselId: vessel2.id,
      marinaId: marina.id,
      notes: 'Yıllık motor bakımı',
    },
  });

  await prisma.fuelLog.create({
    data: {
      deliveredAt: now,
      fuelType: 'diesel',
      liters: 350,
      pricePerLiter: 42.5,
      totalCost: 14875,
      pumpNumber: 'P-1',
      vesselId: vessel1.id,
      marinaId: marina.id,
      notes: 'Tam depo doldurma',
    },
  });

  await prisma.fuelLog.create({
    data: {
      deliveredAt: new Date(now.getTime() - 3 * 86400000),
      fuelType: 'gasoline',
      liters: 80,
      pricePerLiter: 48,
      totalCost: 3840,
      pumpNumber: 'P-2',
      vesselId: vessel2.id,
      marinaId: marina.id,
    },
  });

  console.log('AnchorDock Bodrum demo verisi oluşturuldu.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
