import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CurrentUser } from '../auth/tenant.decorator.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Controller('audit-logs')
@UseGuards(JwtAuthGuard)
export class AuditController {
  constructor(private prisma: PrismaService) {}

  @Get()
  list(@CurrentUser() user: any, @Query('entity') entity?: string) {
    return this.prisma.auditLog.findMany({
      where: { tenantId: user.tenantId, ...(entity && { entity }) },
      include: { user: { select: { name: true } } },
      orderBy: { createdAt: 'desc' }, take: 100,
    });
  }
}
