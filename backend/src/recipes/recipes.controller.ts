import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CurrentUser } from '../auth/tenant.decorator.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { IsString, IsOptional, IsArray, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';

class RecipeItemDto {
  @IsString() productId: string;
  @Type(() => Number) @IsNumber() quantity: number;
  @IsOptional() @IsString() unit?: string;
}

class RecipeDto {
  @IsString() name: string;
  @IsOptional() @IsString() description?: string;
  @Type(() => Number) @IsNumber() yieldQty: number;
  @IsOptional() @IsString() yieldUnit?: string;
  @IsArray() items: RecipeItemDto[];
}

class ProductionBatchDto {
  @IsString() branchId: string;
  @IsString() recipeId: string;
  @Type(() => Number) @IsNumber() quantity: number;
  @IsOptional() @IsString() batchNumber?: string;
  @IsOptional() @IsString() expiryDate?: string;
  @IsOptional() @IsString() notes?: string;
}

@Controller('recipes')
@UseGuards(JwtAuthGuard)
export class RecipesController {
  constructor(private prisma: PrismaService) {}

  @Get()
  list(@CurrentUser() user: any) {
    return this.prisma.recipe.findMany({
      where: { tenantId: user.tenantId, isActive: true },
      include: { items: { include: { product: { select: { name: true, unit: true } } } } },
    });
  }

  @Post()
  create(@CurrentUser() user: any, @Body() dto: RecipeDto) {
    const { items, ...rest } = dto;
    return this.prisma.recipe.create({
      data: { ...rest, tenantId: user.tenantId, items: { create: items } },
      include: { items: true },
    });
  }

  @Delete(':id')
  remove(@CurrentUser() user: any, @Param('id') id: string) {
    return this.prisma.recipe.update({ where: { id, tenantId: user.tenantId }, data: { isActive: false } });
  }

  @Post('batches')
  async createBatch(@CurrentUser() user: any, @Body() dto: ProductionBatchDto) {
    return this.prisma.$transaction(async (tx) => {
      const batch = await tx.productionBatch.create({
        data: { ...dto, tenantId: user.tenantId, expiryDate: dto.expiryDate ? new Date(dto.expiryDate) : undefined },
      });
      await tx.stockAdjustment.create({
        data: { tenantId: user.tenantId, branchId: dto.branchId, productId: dto.recipeId, type: 'PRODUCTION', quantity: dto.quantity, reason: `Batch: ${dto.batchNumber ?? batch.id}` },
      });
      return batch;
    });
  }

  @Get('batches')
  listBatches(@CurrentUser() user: any) {
    return this.prisma.productionBatch.findMany({
      where: { tenantId: user.tenantId },
      include: { recipe: { select: { name: true } }, branch: { select: { name: true } } },
      orderBy: { producedAt: 'desc' }, take: 50,
    });
  }
}
