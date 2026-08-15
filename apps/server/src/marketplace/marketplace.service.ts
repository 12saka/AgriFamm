import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { RedisService } from '../redis/redis.service';
import { ListingStatus, ContractStatus } from '@prisma/client';
import { CreateListingDto, CreateContractDto, CreateCustomerDto } from './dto/marketplace.dto';
import { PaginationQueryDto } from '../common/dto/pagination.dto';

@Injectable()
export class MarketplaceService {
  constructor(
    private prisma: PrismaService,
    private redisService: RedisService,
  ) {}

  // --- Listings ---

  async createListing(dto: CreateListingDto) {
    return this.prisma.marketListing.create({
      data: {
        title: dto.title,
        category: dto.category,
        quantity: dto.quantity,
        pricePerUnit: dto.pricePerUnit,
        location: dto.location,
        grade: dto.grade,
        status: dto.status || ListingStatus.ACTIVE,
        farmId: dto.farmId,
      },
    });
  }

  async findListings(query: PaginationQueryDto & { category?: string; status?: ListingStatus }) {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 20;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (query.farmId) where.farmId = query.farmId;
    if (query.category) where.category = query.category;
    if (query.status) where.status = query.status;

    if (query.search) {
      where.OR = [
        { title: { contains: query.search, mode: 'insensitive' } },
        { category: { contains: query.search, mode: 'insensitive' } },
        { grade: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.marketListing.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [query.sortBy || 'createdAt']: query.sortOrder || 'desc' },
      }),
      this.prisma.marketListing.count({ where }),
    ]);

    return {
      data,
      meta: { page, limit, total },
    };
  }

  // --- Contracts ---

  async createContract(dto: CreateContractDto) {
    return this.prisma.marketContract.create({
      data: {
        buyerName: dto.buyerName,
        produce: dto.produce,
        quantity: dto.quantity,
        agreedPrice: dto.agreedPrice,
        deliveryDate: dto.deliveryDate ? new Date(dto.deliveryDate) : null,
        paymentTerms: dto.paymentTerms,
        status: dto.status || ContractStatus.PENDING,
        farmId: dto.farmId,
      },
    });
  }

  async findContracts(farmId?: string) {
    const where = farmId ? { farmId } : {};
    return this.prisma.marketContract.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  // --- Customers ---

  async createCustomer(dto: CreateCustomerDto) {
    return this.prisma.marketCustomer.create({
      data: {
        name: dto.name,
        company: dto.company,
        phone: dto.phone,
        email: dto.email,
        type: dto.type || 'Wholesaler',
        status: dto.status || 'Active',
        farmId: dto.farmId,
      },
    });
  }

  async findCustomers(farmId?: string) {
    const where = farmId ? { farmId } : {};
    return this.prisma.marketCustomer.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  // --- Live Commodity Prices Index (Redis cached) ---

  async getCommodityPrices() {
    const cacheKey = 'agrifamm:marketplace:commodity_prices';
    const cached = await this.redisService.get(cacheKey);

    if (cached) {
      return JSON.parse(cached);
    }

    const prices = [
      { crop: 'Maize (Dry Grain)', marketName: 'Nairobi Commodity Exchange', currentPrice: 3800, unit: '90kg Bag', change: '+2.4%', isUp: true, trend7d: [3600, 3650, 3700, 3720, 3750, 3780, 3800] },
      { crop: 'Malting Barley', marketName: 'EABL Offtake Index', currentPrice: 4200, unit: '90kg Bag', change: '+1.8%', isUp: true, trend7d: [4100, 4120, 4150, 4180, 4200, 4200, 4200] },
      { crop: 'Fresh Raw Milk', marketName: 'KCC Dairy Index', currentPrice: 55, unit: 'Liter', change: '0.0%', isUp: true, trend7d: [55, 55, 55, 55, 55, 55, 55] },
      { crop: 'Irish Potatoes (Shangi)', marketName: 'Mwakirunge Fresh Index', currentPrice: 2800, unit: '50kg Bag', change: '-3.1%', isUp: false, trend7d: [3000, 2950, 2900, 2880, 2850, 2820, 2800] },
      { crop: 'Hass Avocados', marketName: 'Keitt Exporters Rate', currentPrice: 90, unit: 'Piece (Export)', change: '+5.2%', isUp: true, trend7d: [82, 84, 85, 87, 88, 89, 90] },
    ];

    await this.redisService.set(cacheKey, JSON.stringify(prices), 1800); // 30 mins TTL
    return prices;
  }
}
