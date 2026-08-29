import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class PosService {
  constructor(private readonly prisma: PrismaService) {}

  async checkout(tenantId: string, userId: string, branchId: string | null, payload: any) {
    const { items, paymentMethod, discount = 0, tax = 0 } = payload;

    const subtotal = items.reduce((sum: number, item: any) => sum + Number(item.price) * item.qty, 0);
    const total = subtotal - Number(discount) + Number(tax);

    const order = await this.prisma.order.create({
      data: {
        tenantId,
        branchId: branchId ?? undefined,
        userId,
        invoiceNumber: `INV-${Date.now()}`,
        subtotal: subtotal,
        discount: discount,
        tax: tax,
        total: total,
        paymentMethod: paymentMethod,
        status: 'PAID',
        items: {
          create: items.map((item: any) => ({
            productId: item.id,
            quantity: item.qty,
            unitPrice: item.price,
            discount: 0,
            tax: 0,
            total: Number(item.price) * item.qty,
          })),
        },
      },
      include: { items: true },
    });

    for (const item of items) {
      await this.prisma.product.update({
        where: { id: item.id },
        data: { stock: { decrement: item.qty } },
      });
    }

    return order;
  }
}
