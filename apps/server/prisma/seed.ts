import {
  PrismaClient,
  Role,
  FieldStatus,
  CropStatus,
  AnimalStatus,
  StorageType,
  InventoryCategory,
  TransactionType,
  FinanceCategory,
  EquipmentStatus,
  WorkforceRole,
  WorkforceStatus,
  NotificationType,
  TaskStatus,
  TaskPriority,
  TaskCategory,
  AlertSeverity,
  AlertStatus,
  ListingStatus,
  ContractStatus,
} from '@prisma/client';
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
      name: 'Timothy Kipsorem',
      phone: '+254-712-345678',
      title: 'Chief Agronomist & Farm Director',
      bio: 'Managing high-yield cereal crops and dairy cattle herds in Nakuru Highlands.',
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
      phone: '+254-722-987654',
      title: 'Operations Director',
      role: Role.MANAGER,
    },
  });

  console.log(`Created users: ${admin.name} and ${manager.name}`);

  // 2. Create Farm
  const farm = await prisma.farm.create({
    data: {
      name: 'Nakuru Highlands Estate',
      location: 'Rift Valley, Nakuru, Kenya',
      size: 250.0,
      description: 'Primary commercial farm operating precision agriculture for Maize, Barley, and Jersey Dairy Cattle.',
      ownerId: admin.id,
    },
  });

  console.log(`Created farm: ${farm.name}`);

  // 3. Create Fields
  const field1 = await prisma.field.create({
    data: {
      name: 'North Field Alpha',
      size: 85.0,
      cropType: 'Hybrid Maize',
      status: FieldStatus.ACTIVE,
      soil: 'Deep Volcanic Loam',
      drainage: 'Good',
      irrigationStatus: 'Drip Active',
      farmId: farm.id,
    },
  });

  const field2 = await prisma.field.create({
    data: {
      name: 'East Valley Sector B',
      size: 65.0,
      cropType: 'Malting Barley',
      status: FieldStatus.ACTIVE,
      soil: 'Acidic High Altitude Red Silt',
      drainage: 'Moderate',
      irrigationStatus: 'Rainfed',
      farmId: farm.id,
    },
  });

  const field3 = await prisma.field.create({
    data: {
      name: 'Silo Hill Pasture',
      size: 100.0,
      cropType: 'Rhodes Grass',
      status: FieldStatus.FALLOW,
      soil: 'Sandy Loam',
      drainage: 'Excellent',
      irrigationStatus: 'Sprinkler System',
      farmId: farm.id,
    },
  });

  console.log('Created fields');

  // 4. Create Crops
  const crop1 = await prisma.crop.create({
    data: {
      name: 'Hybrid Maize H6214',
      variety: 'H6214 Highland Hybrid',
      fieldId: field1.id,
      status: CropStatus.GROWING,
      season: 'Long Rains 2026',
      acreage: 85.0,
      agronomist: 'Dr. Sarah Jenkins',
      plantedAt: new Date('2026-03-15'),
      expectedYield: 180000,
    },
  });

  const crop2 = await prisma.crop.create({
    data: {
      name: 'Malting Barley — Silo Hill Gamma',
      variety: 'Planet Barley',
      fieldId: field2.id,
      status: CropStatus.PLANTED,
      season: 'Long Rains 2026',
      acreage: 65.0,
      agronomist: 'Dr. Sarah Jenkins',
      plantedAt: new Date('2026-04-10'),
      expectedYield: 110000,
    },
  });

  console.log('Created crops');

  // 5. Create Livestock
  const cow1 = await prisma.livestock.create({
    data: {
      tagId: 'JER-KE-F-001',
      type: 'Cattle',
      species: 'Cattle',
      breed: 'Purebred Jersey',
      sex: 'Female',
      earTag: 'TAG-001',
      registryNumber: 'JER-2024-001',
      status: AnimalStatus.HEALTHY,
      bcs: 3.5,
      farmId: farm.id,
      birthDate: new Date('2023-04-12'),
      weight: 480.0,
      location: 'Dairy Barn 1',
      notes: 'High yield milker averaging 28L/day.',
    },
  });

  await prisma.livestock.create({
    data: {
      tagId: 'HOL-KE-F-002',
      type: 'Cattle',
      species: 'Cattle',
      breed: 'Holstein Friesian',
      sex: 'Female',
      earTag: 'TAG-002',
      registryNumber: 'HOL-2024-002',
      status: AnimalStatus.HEALTHY,
      bcs: 4.0,
      farmId: farm.id,
      birthDate: new Date('2023-08-20'),
      weight: 620.0,
      location: 'Dairy Barn 2',
      notes: 'Lactation 2, pregnant.',
    },
  });

  console.log('Created livestock');

  // 6. Create Storage Locations
  const silo = await prisma.storage.create({
    data: {
      name: 'Silo Sector 2 (Grain Vault)',
      type: StorageType.SILO,
      capacity: 500.0,
      capacityUnit: 'tons',
      currentQty: 320.0,
      moisture: 12.5,
      grade: 'Grade A Premium',
      storageStatus: 'Active',
      farmId: farm.id,
    },
  });

  const coldRoom = await prisma.storage.create({
    data: {
      name: 'Cold Storage Vault Alpha',
      type: StorageType.COLD_STORAGE,
      capacity: 15000.0,
      capacityUnit: 'liters',
      currentQty: 8500.0,
      moisture: 85.0,
      grade: 'Chilled 4°C',
      storageStatus: 'Active',
      farmId: farm.id,
    },
  });

  console.log('Created storage locations');

  // 7. Create Inventory Items
  const inventory1 = await prisma.inventory.create({
    data: {
      name: 'CAN 26% Nitrogen Fertilizer',
      category: InventoryCategory.FERTILIZERS,
      quantity: 120,
      unit: 'bags (50kg)',
      reorderLevel: 20,
      cost: 3200,
      supplier: 'Yara East Africa',
      batchNo: 'BATCH-2026-YARA',
      storageId: silo.id,
      farmId: farm.id,
    },
  });

  await prisma.inventory.create({
    data: {
      name: 'Hybrid Maize Seed H6214',
      category: InventoryCategory.SEEDS,
      quantity: 50,
      unit: 'bags (25kg)',
      reorderLevel: 10,
      cost: 4500,
      supplier: 'Kenya Seed Company',
      batchNo: 'KSC-2026-M6',
      storageId: silo.id,
      farmId: farm.id,
    },
  });

  console.log('Created inventory items');

  // 8. Create Finance Records
  await prisma.finance.createMany({
    data: [
      {
        type: TransactionType.EXPENSE,
        category: FinanceCategory.SUPPLIES,
        amount: 384000.0,
        date: new Date('2026-04-10'),
        description: 'Bulk CAN 26% Fertilizer purchase from Yara Kenya',
        farmId: farm.id,
      },
      {
        type: TransactionType.INCOME,
        category: FinanceCategory.CROP_SALES,
        amount: 1450000.0,
        date: new Date('2026-05-20'),
        description: 'Offtake contract payment from East African Breweries for Malting Barley',
        farmId: farm.id,
      },
    ],
  });

  console.log('Created finance records');

  // 9. Create Equipment
  await prisma.equipment.createMany({
    data: [
      {
        name: 'John Deere 6155M Heavy Duty Tractor',
        type: 'Heavy Tractor',
        status: EquipmentStatus.AVAILABLE,
        serialNumber: 'JD-6155M-2024-88',
        modelYear: 2024,
        currentHours: 1450,
        fuelLevel: 85,
        assignedOperator: 'Bobby Miller',
        farmId: farm.id,
        lastServiceDate: new Date('2026-02-15'),
        nextServiceDate: new Date('2026-08-15'),
      },
      {
        name: 'Claas Lexion 760 Combine Harvester',
        type: 'Harvester',
        status: EquipmentStatus.MAINTENANCE,
        serialNumber: 'CLAAS-760-2023',
        modelYear: 2023,
        currentHours: 2100,
        fuelLevel: 45,
        assignedOperator: 'Peter Kamau',
        farmId: farm.id,
        lastServiceDate: new Date('2026-05-10'),
        nextServiceDate: new Date('2026-11-10'),
      },
    ],
  });

  console.log('Created equipment');

  // 10. Create Workforce
  const worker1 = await prisma.workforce.create({
    data: {
      name: 'Bobby Miller',
      role: WorkforceRole.TRACTOR_DRIVER,
      status: WorkforceStatus.ACTIVE,
      phone: '+254-700-112233',
      email: 'bobby.miller@agrifamm.com',
      department: 'Fleet & Machinery',
      contractType: 'Full-Time',
      hourlyRate: 450,
      farmId: farm.id,
    },
  });

  await prisma.workforce.create({
    data: {
      name: 'Dr. Sarah Jenkins',
      role: WorkforceRole.VETERINARIAN,
      status: WorkforceStatus.ACTIVE,
      phone: '+254-711-445566',
      email: 'sarah.jenkins@agrifamm.com',
      department: 'Livestock Health',
      contractType: 'Consultant',
      hourlyRate: 1200,
      farmId: farm.id,
    },
  });

  console.log('Created workforce');

  // 11. Create Tasks
  await prisma.task.create({
    data: {
      title: 'Top-Dress Nitrogen Booster on North Field Alpha',
      category: TaskCategory.CROPS,
      priority: TaskPriority.HIGH,
      status: TaskStatus.IN_PROGRESS,
      assignedToId: worker1.id,
      fieldSector: 'North Field Alpha',
      dueDate: new Date('2026-08-10'),
      recurring: false,
      notes: 'Apply 50kg/ha CAN fertilizer during early morning drip irrigation window.',
      farmId: farm.id,
      checklists: {
        create: [
          { label: 'Calibrate tractor boom sprayer', completed: true },
          { label: 'Verify CAN fertilizer stock in Silo Vault', completed: true },
          { label: 'Apply 50kg/ha over 85 hectares', completed: false },
        ],
      },
    },
  });

  console.log('Created tasks');

  // 12. Create Alerts
  await prisma.alert.createMany({
    data: [
      {
        title: 'Fall Armyworm Threat Advisory — Sector B',
        severity: AlertSeverity.CRITICAL,
        category: 'Pest Outbreak',
        status: AlertStatus.ACTIVE,
        source: 'AgriCoPilot AI Surveillance',
        affectedAsset: 'East Valley Sector B',
        recommendedAction: 'Apply Emamectin Benzoate 5% SG within 24 hours.',
        farmId: farm.id,
      },
      {
        title: 'Combine Harvester Maintenance Required',
        severity: AlertSeverity.HIGH,
        category: 'Fleet Maintenance',
        status: AlertStatus.ACTIVE,
        source: 'Telemetry Sensor #CLAAS-760',
        affectedAsset: 'Claas Lexion 760',
        recommendedAction: 'Replace hydraulic fluid and primary air filter.',
        farmId: farm.id,
      },
    ],
  });

  console.log('Created alerts');

  // 13. Create Market Listings
  await prisma.marketListing.createMany({
    data: [
      {
        title: 'Grade A Hybrid Yellow Corn — 50 Ton Batch',
        category: 'Grains',
        quantity: '50 Tons',
        pricePerUnit: 34000,
        location: 'Nakuru Silo Vault',
        grade: 'Grade A Export Quality',
        status: ListingStatus.ACTIVE,
        farmId: farm.id,
      },
      {
        title: 'Chilled Raw Jersey Whole Milk',
        category: 'Dairy',
        quantity: '5,000 Liters',
        pricePerUnit: 65,
        location: 'Cold Storage Vault Alpha',
        grade: 'Pasteurized Grade A',
        status: ListingStatus.ACTIVE,
        farmId: farm.id,
      },
    ],
  });

  console.log('Created market listings');

  // 14. Create Notifications
  await prisma.notification.createMany({
    data: [
      {
        title: 'Fall Armyworm Outbreak Alert',
        message: 'AgriCoPilot flagged 88% confidence pest infestation on East Valley Sector B.',
        type: NotificationType.ALERT,
        userId: admin.id,
      },
      {
        title: 'Offtake Payment Received',
        message: 'KSh 1,450,000 processed via PayHero from East African Breweries.',
        type: NotificationType.INFO,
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
