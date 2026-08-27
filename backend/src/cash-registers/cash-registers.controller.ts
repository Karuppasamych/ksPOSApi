import { Controller, Get, Post, Put, Body, Param, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CurrentUser } from '../auth/tenant.decorator.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { IsString, IsNumber, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

class OpenRegisterDto {
  @IsString() branchId: string;
  @Type(() => Number) @IsNumber() openingBalance: number;
  @IsOptional() @IsString() notes?: string;
}

class CloseRegisterDto {
  @Type(() => Number) @IsNumber() closingBalance: number;
  @IsOptional() @IsString() notes?: string;
}

@Controller('cash-registers')
@UseGuards(JwtAuthGuard)
export class CashRegistersController {
  constructor(private prisma: PrismaService) {}

  @Get()
  list(@CurrentUser() user: any, @Query('branchId') branchId?: string) {
    return this.prisma.cashRegister.findMany({
      where: { tenantId: user.tenantId, ...(branchId && { branchId }) },
      include: { user: { select: { name: true } }, branch: { select: { name: true } } },
      orderBy: { openedAt: 'desc' }, take: 20,
    });
  }

  @Get('current')
  current(@CurrentUser() user: any, @Query('branchId') branchId: string) {
    return this.prisma.cashRegister.findFirst({
      where: { tenantId: user.tenantId, branchId, userId: user.id, status: 'OPEN' },
    });
  }

  @Post('open')
  open(@CurrentUser() user: any, @Body() dto: OpenRegisterDto) {
    return this.prisma.cashRegister.create({
      data: { ...dto, tenantId: user.tenantId, userId: user.id, status: 'OPEN' },
    });
  }

  @Put(':id/close')
  close(@Param('id') id: string, @Body() dto: CloseRegisterDto) {
    return this.prisma.cashRegister.update({
      where: { id },
      data: { ...dto, status: 'CLOSED', closedAt: new Date() },
    });
  }
}
