import { Controller, Get, Post, Put, Body, Param, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CurrentUser } from '../auth/tenant.decorator.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { IsString, IsOptional, IsArray, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';

class PurchaseItemDto {
  @IsString() productId: string;
  @Type(() => Number) @IsNumber() quantity: number;
  @Type(() => Number) @IsNumber() unitCost: number;
  @IsOptional() @IsString() batchNumber?: string;
  @IsOptional() @IsString() expiryDate?: string;
}

class CreatePurchaseDto {
  @IsString() branchId: string;
  @IsOptional() @IsString() supplierId?: string;
  @IsOptional() @IsString() invoiceNumber?: string;
  @IsArray() items: PurchaseItemDto[];
}

@Controller('purchases')
@UseGuards(JwtAuthGuard)
export class PurchasesController {
  constructor(private prisma: PrismaService) {}

  @Get()
  list(@CurrentUser() user: any) {
    return this.prisma.purchase.findMany({
      where: { tenantId: user.tenantId },
      include: { supplier: true, items: { include: { product: { select: { name: true } } } } },
      orderBy: { createdAt: 'desc' }, take: 50,
    });
  }

  @Post()
  async create(@CurrentUser() user: any, @Body() dto: CreatePurchaseDto) {
    const total = dto.items.reduce((s, i) => s + i.quantity * i.unitCost, 0);
    return this.prisma.$transaction(async (tx) => {
      const purchase = await tx.purchase.create({
        data: {
          tenantId: user.tenantId, branchId: dto.branchId, supplierId: dto.supplierId,
          invoiceNumber: dto.invoiceNumber, total, status: 'RECEIVED', receivedAt: new Date(),
          items: { create: dto.items.map(i => ({ ...i, total: i.quantity * i.unitCost, expiryDate: i.expiryDate ? new Date(i.expiryDate) : undefined })) },
        },
        include: { items: true },
      });
      // Update inventory for each item
      for (const item of dto.items) {
        await tx.inventory.upsert({
          where: { productId_branchId_batchNumber: { productId: item.productId, branchId: dto.branchId, batchNumber: item.batchNumber ?? null } },
          create: { productId: item.productId, branchId: dto.branchId, quantity: item.quantity, batchNumber: item.batchNumber, expiryDate: item.expiryDate ? new Date(item.expiryDate) : undefined },
          update: { quantity: { increment: item.quantity } },
        });
      }
      return purchase;
    });
  }
}
