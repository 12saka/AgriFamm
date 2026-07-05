import { PrismaClient, Role, FieldStatus, CropStatus, AnimalStatus, StorageType, InventoryCategory, TransactionType, FinanceCategory, EquipmentStatus, WorkforceRole, WorkforceStatus, NotificationType } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 1. Create Users
  const hashedPassword = await bcrypt.hash('password123', 10);
  
  const admin = await prisma.user.upsert({
    where: { email: 'admin@farmerp.com' },
    update: {},
    create: {
      email: 'admin@farmerp.com',
      password: hashedPassword,
      name: 'Admin Farmer',
      role: Role.ADMIN,
    },
  });

  const manager = await prisma.user.upsert({
    where: { email: 'manager@farmerp.com' },
    update: {},
    create: {
      email: 'manager@farmerp.com',
      password: hashedPassword,
      name: 'Jane Doe',
      role: Role.MANAGER,
    },
  });

  console.log(`Created users: ${admin.name} and ${manager.name}`);

  // 2. Create Farm
  const farm = await prisma.farm.create({
    data: {
      name: 'Green Valley Farm',
      location: 'California, USA',
      size: 150.5,
      description: 'Primary organic farming operation focused on grains and livestock.',
      ownerId: admin.id,
    },
  });

  console.log(`Created farm: ${farm.name}`);

  // 3. Create Fields
  const field1 = await prisma.field.create({
    data: {
      name: 'North Wheat Field',
      size: 45.0,
      cropType: 'Wheat',
      status: FieldStatus.ACTIVE,
      farmId: farm.id,
    },
  });

  const field2 = await prisma.field.create({
    data: {
      name: 'South Corn Field',
      size: 60.0,
      cropType: 'Corn',
      status: FieldStatus.ACTIVE,
      farmId: farm.id,
    },
  });

  const field3 = await prisma.field.create({
    data: {
      name: 'East Pasture',
      size: 45.5,
      cropType: 'Grass',
      status: FieldStatus.FALLOW,
      farmId: farm.id,
    },
  });

  console.log('Created fields');

  // 4. Create Crops
  await prisma.crop.create({
    data: {
      name: 'Hard Red Winter Wheat',
      variety: 'Red wheat',
      fieldId: field1.id,
      status: CropStatus.GROWING,
      plantedAt: new Date('2026-03-01'),
      expectedYield: 90000,
    },
  });

  await prisma.crop.create({
    data: {
      name: 'Sweet Corn',
      variety: 'Yellow Dent',
      fieldId: field2.id,
      status: CropStatus.PLANTED,
      plantedAt: new Date('2026-05-15'),
      expectedYield: 120000,
    },
  });

  console.log('Created crops');

  // 5. Create Livestock
  await prisma.livestock.createMany({
    data: [
      {
        tagId: 'COW-001',
        type: 'Cattle',
        breed: 'Angus',
        status: AnimalStatus.HEALTHY,
        farmId: farm.id,
        birthDate: new Date('2024-02-10'),
        weight: 650.0,
      },
      {
        tagId: 'COW-002',
        type: 'Cattle',
        breed: 'Hereford',
        status: AnimalStatus.HEALTHY,
        farmId: farm.id,
        birthDate: new Date('2024-04-12'),
        weight: 610.5,
      },
      {
        tagId: 'SHP-001',
        type: 'Sheep',
        breed: 'Merino',
        status: AnimalStatus.HEALTHY,
        farmId: farm.id,
        birthDate: new Date('2025-01-20'),
        weight: 55.0,
      },
    ],
  });

  console.log('Created livestock');

  // 6. Create Storage Locations
  const silo = await prisma.storage.create({
    data: {
      name: 'Grain Silo A',
      type: StorageType.SILO,
      capacity: 500.0,
      capacityUnit: 'tons',
      farmId: farm.id,
    },
  });

  const coldRoom = await prisma.storage.create({
    data: {
      name: 'Cold Storage Room B',
      type: StorageType.COLD_STORAGE,
      capacity: 10000.0,
      capacityUnit: 'liters',
      farmId: farm.id,
    },
  });

  console.log('Created storage locations');

  // 7. Create Inventory Items
  await prisma.inventory.createMany({
    data: [
      {
        name: 'Wheat Seeds',
        category: InventoryCategory.SEED,
        quantity: 2500,
        unit: 'kg',
        storageId: silo.id,
        farmId: farm.id,
      },
      {
        name: 'NPK Fertilizer',
        category: InventoryCategory.FERTILIZER,
        quantity: 5000,
        unit: 'kg',
        farmId: farm.id,
      },
      {
        name: 'Cattle Feed',
        category: InventoryCategory.FEED,
        quantity: 1200,
        unit: 'kg',
        farmId: farm.id,
      },
      {
        name: 'Diesel Fuel',
        category: InventoryCategory.FUEL,
        quantity: 800,
        unit: 'liters',
        farmId: farm.id,
      },
    ],
  });

  console.log('Created inventory items');

  // 8. Create Finance Records
  await prisma.finance.createMany({
    data: [
      {
        type: TransactionType.EXPENSE,
        category: FinanceCategory.EQUIPMENT_PURCHASE,
        amount: 25000.0,
        date: new Date('2026-04-10'),
        description: 'Down payment for John Deere Tractor',
        farmId: farm.id,
      },
      {
        type: TransactionType.EXPENSE,
        category: FinanceCategory.SUPPLIES,
        amount: 3500.0,
        date: new Date('2026-05-02'),
        description: 'Fertilizer and Seeds purchase',
        farmId: farm.id,
      },
      {
        type: TransactionType.INCOME,
        category: FinanceCategory.CROP_SALES,
        amount: 48000.0,
        date: new Date('2026-06-15'),
        description: 'Sold organic winter barley',
        farmId: farm.id,
      },
    ],
  });

  console.log('Created finance records');

  // 9. Create Equipment
  await prisma.equipment.createMany({
    data: [
      {
        name: 'John Deere 5075E',
        type: 'Tractor',
        status: EquipmentStatus.AVAILABLE,
        farmId: farm.id,
        lastServiceDate: new Date('2026-02-15'),
        nextServiceDate: new Date('2026-08-15'),
      },
      {
        name: 'Claars Lexion Combine',
        type: 'Harvester',
        status: EquipmentStatus.MAINTENANCE,
        farmId: farm.id,
        lastServiceDate: new Date('2026-05-10'),
        nextServiceDate: new Date('2026-11-10'),
      },
    ],
  });

  console.log('Created equipment');

  // 10. Create Workforce
  await prisma.workforce.createMany({
    data: [
      {
        name: 'Bobby Miller',
        role: WorkforceRole.FARM_HAND,
        status: WorkforceStatus.ACTIVE,
        phone: '+1-555-0199',
        farmId: farm.id,
      },
      {
        name: 'Dr. Sarah Jenkins',
        role: WorkforceRole.VETERINARIAN,
        status: WorkforceStatus.ACTIVE,
        phone: '+1-555-0143',
        farmId: farm.id,
      },
    ],
  });

  console.log('Created workforce');

  // 11. Create Notifications
  await prisma.notification.createMany({
    data: [
      {
        title: 'Combine Harvester Maintenance',
        message: 'The Claas Lexion Combine is currently in maintenance. ETA completion: tomorrow.',
        type: NotificationType.WARNING,
        userId: admin.id,
      },
      {
        title: 'Weather Warning: High Winds',
        message: 'High wind warnings forecasted for the Green Valley Farm region tomorrow morning.',
        type: NotificationType.ALERT,
        userId: admin.id,
      },
    ],
  });

  console.log('Created notifications');
  console.log('Seeding finished successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
