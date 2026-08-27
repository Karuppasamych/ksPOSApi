import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

export interface CartItem {
  productId: string;
  quantity: number;
  discount?: number;
}

export interface CreateOrderDto {
  branchId: string;
  customerId?: string;
  cashRegisterId?: string;
  items: CartItem[];
  paymentMethod: string;
  amountPaid: number;
  notes?: string;
  discountAmount?: number;
}

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  async createOrder(userId: string, tenantId: string, dto: CreateOrderDto) {
    const products = await this.prisma.product.findMany({
      where: { id: { in: dto.items.map(i => i.productId) }, tenantId, isActive: true },
    });

    if (products.length !== dto.items.length) throw new NotFoundException('Some products not found');

    const productMap = new Map(products.map(p => [p.id, p]));
    let subtotal = 0;
    let taxAmount = 0;

    const orderItems = dto.items.map(item => {
      const product = productMap.get(item.productId)!;
      const unitPrice = Number(product.price);
      const qty = item.quantity;
      const discount = item.discount ?? 0;
      const lineTotal = unitPrice * qty - discount;
      const tax = lineTotal * Number(product.taxRate) / 100;
      subtotal += lineTotal;
      taxAmount += tax;
      return {
        productId: item.productId,
        productName: product.name,
        quantity: qty,
        unitPrice,
        discount,
        taxRate: Number(product.taxRate),
        taxAmount: tax,
        total: lineTotal + tax,
      };
    });

    const globalDiscount = dto.discountAmount ?? 0;
    const total = subtotal + taxAmount - globalDiscount;
    const change = dto.amountPaid - total;
    if (change < 0) throw new BadRequestException('Insufficient payment amount');

    const orderCount = await this.prisma.order.count({ where: { tenantId } });
    const orderNumber = `ORD-${Date.now()}-${orderCount + 1}`;

    return this.prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          tenantId, branchId: dto.branchId, userId, createdById: userId,
          customerId: dto.customerId, cashRegisterId: dto.cashRegisterId,
          orderNumber, subtotal, discountAmount: globalDiscount, taxAmount, total,
          amountPaid: dto.amountPaid, changeAmount: change,
          paymentMethod: dto.paymentMethod as any, paymentStatus: 'PAID', status: 'COMPLETED',
          notes: dto.notes,
          items: { create: orderItems },
        },
        include: { items: true, customer: true },
      });

      // Update inventory
      for (const item of dto.items) {
        const product = productMap.get(item.productId)!;
        if (product.trackInventory) {
          const existing = await tx.inventory.findFirst({
            where: { productId: item.productId, branchId: dto.branchId, batchNumber: null },
          });
          if (existing) {
            await tx.inventory.update({ where: { id: existing.id }, data: { quantity: { decrement: item.quantity } } });
          } else {
            await tx.inventory.create({ data: { productId: item.productId, branchId: dto.branchId, quantity: -item.quantity } });
          }
        }
      }

      // Update customer spend
      if (dto.customerId) {
        await tx.customer.update({ where: { id: dto.customerId }, data: { totalSpent: { increment: total } } });
      }

      return order;
    });
  }

  async refundOrder(orderId: string, tenantId: string, reason?: string) {
    const order = await this.prisma.order.findFirst({ where: { id: orderId, tenantId }, include: { items: true } });
    if (!order) throw new NotFoundException('Order not found');
    if (order.isRefunded) throw new BadRequestException('Order already refunded');

    return this.prisma.$transaction(async (tx) => {
      await tx.order.update({ where: { id: orderId }, data: { isRefunded: true, refundedAt: new Date(), status: 'REFUNDED', paymentStatus: 'REFUNDED' } });
      await tx.refund.create({ data: { orderId, amount: order.total, reason } });

      // Restore inventory
      for (const item of order.items) {
        const product = await tx.product.findUnique({ where: { id: item.productId } });
        if (product?.trackInventory) {
          const existing = await tx.inventory.findFirst({
            where: { productId: item.productId, branchId: order.branchId, batchNumber: null },
          });
          if (existing) {
            await tx.inventory.update({ where: { id: existing.id }, data: { quantity: { increment: Number(item.quantity) } } });
          } else {
            await tx.inventory.create({ data: { productId: item.productId, branchId: order.branchId, quantity: Number(item.quantity) } });
          }
        }
      }

      if (order.customerId) {
        await tx.customer.update({ where: { id: order.customerId }, data: { totalSpent: { decrement: Number(order.total) } } });
      }
      return { success: true };
    });
  }
}
