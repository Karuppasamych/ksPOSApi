import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CurrentUser } from '../auth/tenant.decorator.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { IsString, IsOptional, IsNumber, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';

class ProductDto {
  @IsString() name: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() sku?: string;
  @IsOptional() @IsString() barcode?: string;
  @IsOptional() @IsString() imageUrl?: string;
  @IsOptional() @IsString() categoryId?: string;
  @Type(() => Number) @IsNumber() price: number;
  @IsOptional() @Type(() => Number) @IsNumber() costPrice?: number;
  @IsOptional() @Type(() => Number) @IsNumber() taxRate?: number;
  @IsOptional() @IsString() unit?: string;
  @IsOptional() @IsBoolean() trackInventory?: boolean;
  @IsOptional() @Type(() => Number) @IsNumber() minStockLevel?: number;
}

@Controller('products')
@UseGuards(JwtAuthGuard)
export class ProductsController {
  constructor(private prisma: PrismaService) {}

  @Get()
  list(@CurrentUser() user: any, @Query('categoryId') categoryId?: string, @Query('search') search?: string) {
    return this.prisma.product.findMany({
      where: {
        tenantId: user.tenantId,
        isActive: true,
        ...(categoryId && { categoryId }),
        ...(search && { name: { contains: search } }),
      },
      include: { category: { select: { id: true, name: true } } },
      orderBy: { name: 'asc' },
    });
  }

  @Get(':id')
  findOne(@CurrentUser() user: any, @Param('id') id: string) {
    return this.prisma.product.findFirst({ where: { id, tenantId: user.tenantId }, include: { category: true } });
  }

  @Post()
  create(@CurrentUser() user: any, @Body() dto: ProductDto) {
    return this.prisma.product.create({ data: { ...dto, tenantId: user.tenantId } });
  }

  @Put(':id')
  update(@CurrentUser() user: any, @Param('id') id: string, @Body() dto: ProductDto) {
    return this.prisma.product.update({ where: { id, tenantId: user.tenantId }, data: dto });
  }

  @Delete(':id')
  remove(@CurrentUser() user: any, @Param('id') id: string) {
    return this.prisma.product.update({ where: { id, tenantId: user.tenantId }, data: { isActive: false } });
  }
}
