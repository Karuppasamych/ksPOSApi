import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CurrentUser } from '../auth/tenant.decorator.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { IsString, IsNumber, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

class StockAdjustmentDto {
  @IsString() productId: string;
  @IsString() branchId: string;
  @IsString() type: string;
  @Type(() => Number) @IsNumber() quantity: number;
  @IsOptional() @IsString() reason?: string;
}

@Controller('inventory')
@UseGuards(JwtAuthGuard)
export class InventoryController {
  constructor(private prisma: PrismaService) {}

  @Get()
  list(@CurrentUser() user: any, @Query('branchId') branchId?: string) {
    return this.prisma.inventory.findMany({
      where: { branch: { tenantId: user.tenantId }, ...(branchId && { branchId }) },
      include: {
        product: { select: { id: true, name: true, sku: true, unit: true } },
        branch: { select: { id: true, name: true } },
      },
    });
  }

  @Post('adjust')
  async adjust(@CurrentUser() user: any, @Body() dto: StockAdjustmentDto) {
    return this.prisma.$transaction(async (tx) => {
      await tx.stockAdjustment.create({
        data: { ...dto, tenantId: user.tenantId, type: dto.type as any },
      });
      const delta = dto.type === 'SUBTRACT' || dto.type === 'WRITE_OFF' ? -dto.quantity : dto.quantity;
      const existing = await tx.inventory.findFirst({
        where: { productId: dto.productId, branchId: dto.branchId, batchNumber: null },
      });
      if (existing) {
        return tx.inventory.update({
          where: { id: existing.id },
          data: { quantity: { increment: delta } },
        });
      }
      return tx.inventory.create({
        data: { productId: dto.productId, branchId: dto.branchId, quantity: delta },
      });
    });
  }
}
