import { Body, Controller, Get, Post, Query, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { IsNumber, IsOptional, IsString } from 'class-validator';
import { CatalogService } from './catalog.service';

class CreateCategoryDto {
  @IsString()
  name: string;

  @IsString()
  slug: string;

  @IsOptional()
  @IsString()
  imageUrl?: string;
}

class CreateProductDto {
  @IsString()
  categoryId: string;

  @IsString()
  name: string;

  @IsString()
  sku: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsNumber()
  price: number;

  @IsOptional()
  @IsNumber()
  costPrice?: number;

  @IsNumber()
  stock: number;

  @IsOptional()
  @IsString()
  imageUrl?: string;
}

@UseGuards(AuthGuard('jwt'))
@Controller('catalog')
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  @Get('categories')
  async categories(@Req() req) {
    return this.catalogService.listCategories(req.user.tenantId);
  }

  @Post('categories')
  async createCategory(@Req() req, @Body() dto: CreateCategoryDto) {
    return this.catalogService.createCategory(req.user.tenantId, dto);
  }

  @Get('products')
  async products(@Req() req, @Query('categoryId') categoryId?: string) {
    return this.catalogService.listProducts(req.user.tenantId, categoryId);
  }

  @Post('products')
  async createProduct(@Req() req, @Body() dto: CreateProductDto) {
    return this.catalogService.createProduct(req.user.tenantId, dto);
  }
}
