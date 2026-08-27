import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CurrentUser } from '../auth/tenant.decorator.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Controller('reports')
@UseGuards(JwtAuthGuard)
export class ReportsController {
  constructor(private prisma: PrismaService) {}

  @Get('sales-summary')
  async salesSummary(@CurrentUser() user: any, @Query('branchId') branchId?: string, @Query('from') from?: string, @Query('to') to?: string) {
    const where: any = { tenantId: user.tenantId, status: 'COMPLETED' };
    if (branchId) where.branchId = branchId;
    if (from || to) where.createdAt = { ...(from && { gte: new Date(from) }), ...(to && { lte: new Date(to) }) };

    const [orders, count] = await Promise.all([
      this.prisma.order.aggregate({ where, _sum: { total: true, subtotal: true, taxAmount: true, discountAmount: true }, _count: true }),
      this.prisma.order.groupBy({ by: ['paymentMethod'], where, _sum: { total: true }, _count: true }),
    ]);

    return { totalRevenue: orders._sum.total, totalOrders: orders._count, taxCollected: orders._sum.taxAmount, discountsGiven: orders._sum.discountAmount, byPaymentMethod: count };
  }

  @Get('top-products')
  async topProducts(@CurrentUser() user: any, @Query('branchId') branchId?: string, @Query('from') from?: string) {
    const where: any = { order: { tenantId: user.tenantId, status: 'COMPLETED' } };
    if (branchId) where.order = { ...where.order, branchId };
    if (from) where.order = { ...where.order, createdAt: { gte: new Date(from) } };

    return this.prisma.orderItem.groupBy({
      by: ['productId', 'productName'],
      where,
      _sum: { quantity: true, total: true },
      orderBy: { _sum: { total: 'desc' } },
      take: 10,
    });
  }

  @Get('daily-sales')
  async dailySales(@CurrentUser() user: any, @Query('branchId') branchId?: string, @Query('days') days = '30') {
    const from = new Date(); from.setDate(from.getDate() - Number(days));
    const where: any = { tenantId: user.tenantId, status: 'COMPLETED', createdAt: { gte: from } };
    if (branchId) where.branchId = branchId;

    const orders = await this.prisma.order.findMany({ where, select: { createdAt: true, total: true } });
    const dailyMap = new Map<string, number>();
    for (const o of orders) {
      const date = o.createdAt.toISOString().split('T')[0];
      dailyMap.set(date, (dailyMap.get(date) ?? 0) + Number(o.total));
    }
    return Array.from(dailyMap.entries()).map(([date, total]) => ({ date, total })).sort((a, b) => a.date.localeCompare(b.date));
  }
}
