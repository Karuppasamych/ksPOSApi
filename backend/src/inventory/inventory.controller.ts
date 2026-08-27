import { Controller, Get, Post, Body, Query, Param, UseGuards } from '@nestjs/common';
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
      include: { product: { select: { id: true, name: true, sku: true, unit: true } }, branch: { select: { id: true, name: true } } },
    });
  }

  @Get('low-stock')
  lowStock(@CurrentUser() user: any, @Query('branchId') branchId: string) {
    return this.prisma.$queryRaw`
      SELECT p.id, p.name, p.sku, p."minStockLevel", COALESCE(SUM(i.quantity), 0) as stock
      FROM "Product" p
      LEFT JOIN "Inventory" i ON i."productId" = p.id AND i."branchId" = ${branchId}
      WHERE p."tenantId" = ${user.tenantId} AND p."isActive" = true AND p."trackInventory" = true
      GROUP BY p.id, p.name, p.sku, p."minStockLevel"
      HAVING COALESCE(SUM(i.quantity), 0) <= COALESCE(p."minStockLevel", 0)
    `;
  }

  @Post('adjust')
  async adjust(@CurrentUser() user: any, @Body() dto: StockAdjustmentDto) {
    return this.prisma.$transaction(async (tx) => {
      await tx.stockAdjustment.create({
        data: { ...dto, tenantId: user.tenantId, type: dto.type as any },
      });
      const delta = dto.type === 'SUBTRACT' || dto.type === 'WRITE_OFF' ? -dto.quantity : dto.quantity;
      return tx.inventory.upsert({
        where: { productId_branchId_batchNumber: { productId: dto.productId, branchId: dto.branchId, batchNumber: null } },
        create: { productId: dto.productId, branchId: dto.branchId, quantity: delta },
        update: { quantity: { increment: delta } },
      });
    });
  }
}
