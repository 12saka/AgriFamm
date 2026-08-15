import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { MarketplaceService } from './marketplace.service';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { CreateListingDto, CreateContractDto, CreateCustomerDto } from './dto/marketplace.dto';
import { PaginationQueryDto } from '../common/dto/pagination.dto';
import { ListingStatus } from '@prisma/client';

@UseGuards(JwtAuthGuard)
@Controller('marketplace')
export class MarketplaceController {
  constructor(private readonly marketplaceService: MarketplaceService) {}

  @Get('listings')
  findListings(
    @Query() query: PaginationQueryDto,
    @Query('category') category?: string,
    @Query('status') status?: ListingStatus,
  ) {
    return this.marketplaceService.findListings({ ...query, category, status });
  }

  @Post('listings')
  createListing(@Body() dto: CreateListingDto) {
    return this.marketplaceService.createListing(dto);
  }

  @Get('contracts')
  findContracts(@Query('farmId') farmId?: string) {
    return this.marketplaceService.findContracts(farmId);
  }

  @Post('contracts')
  createContract(@Body() dto: CreateContractDto) {
    return this.marketplaceService.createContract(dto);
  }

  @Get('customers')
  findCustomers(@Query('farmId') farmId?: string) {
    return this.marketplaceService.findCustomers(farmId);
  }

  @Post('customers')
  createCustomer(@Body() dto: CreateCustomerDto) {
    return this.marketplaceService.createCustomer(dto);
  }

  @Get('prices')
  getPrices() {
    return this.marketplaceService.getCommodityPrices();
  }
}
