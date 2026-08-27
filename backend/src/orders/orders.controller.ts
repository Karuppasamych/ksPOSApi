import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CurrentUser } from '../auth/tenant.decorator.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { OrdersService } from './orders.service.js';
import { IsString, IsArray, IsNumber, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

class CartItemDto {
  @IsString() productId: string;
  @Type(() => Number) @IsNumber() quantity: number;
  @IsOptional() @Type(() => Number) @IsNumber() discount?: number;
}

class CreateOrderDto {
  @IsString() branchId: string;
  @IsOptional() @IsString() customerId?: string;
  @IsOptional() @IsString() cashRegisterId?: string;
  @IsArray() items: CartItemDto[];
  @IsString() paymentMethod: string;
  @Type(() => Number) @IsNumber() amountPaid: number;
  @IsOptional() @IsString() notes?: string;
  @IsOptional() @Type(() => Number) @IsNumber() discountAmount?: number;
}

@Controller('orders')
@UseGuards(JwtAuthGuard)
export class OrdersController {
  constructor(private prisma: PrismaService, private ordersService: OrdersService) {}

  @Get()
  list(@CurrentUser() user: any, @Query('branchId') branchId?: string, @Query('date') date?: string) {
    const where: any = { tenantId: user.tenantId };
    if (branchId) where.branchId = branchId;
    if (date) {
      const d = new Date(date);
      const next = new Date(d); next.setDate(next.getDate() + 1);
      where.createdAt = { gte: d, lt: next };
    }
    return this.prisma.order.findMany({ where, include: { items: true, customer: true, user: { select: { name: true } } }, orderBy: { createdAt: 'desc' }, take: 100 });
  }

  @Get(':id')
  findOne(@CurrentUser() user: any, @Param('id') id: string) {
    return this.prisma.order.findFirst({ where: { id, tenantId: user.tenantId }, include: { items: { include: { product: true } }, customer: true, user: { select: { name: true } } } });
  }

  @Post()
  create(@CurrentUser() user: any, @Body() dto: CreateOrderDto) {
    return this.ordersService.createOrder(user.id, user.tenantId, dto);
  }

  @Post(':id/refund')
  refund(@CurrentUser() user: any, @Param('id') id: string, @Body() body: { reason?: string }) {
    return this.ordersService.refundOrder(id, user.tenantId, body.reason);
  }
}
