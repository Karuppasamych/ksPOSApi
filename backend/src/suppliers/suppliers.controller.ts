import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CurrentUser } from '../auth/tenant.decorator.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { IsString, IsOptional, IsEmail } from 'class-validator';

class SupplierDto {
  @IsString() name: string;
  @IsOptional() @IsString() phone?: string;
  @IsOptional() @IsEmail() email?: string;
  @IsOptional() @IsString() address?: string;
}

@Controller('suppliers')
@UseGuards(JwtAuthGuard)
export class SuppliersController {
  constructor(private prisma: PrismaService) {}

  @Get()
  list(@CurrentUser() user: any) {
    return this.prisma.supplier.findMany({ where: { tenantId: user.tenantId, isActive: true }, orderBy: { name: 'asc' } });
  }

  @Post()
  create(@CurrentUser() user: any, @Body() dto: SupplierDto) {
    return this.prisma.supplier.create({ data: { ...dto, tenantId: user.tenantId } });
  }

  @Put(':id')
  update(@CurrentUser() user: any, @Param('id') id: string, @Body() dto: SupplierDto) {
    return this.prisma.supplier.update({ where: { id, tenantId: user.tenantId }, data: dto });
  }

  @Delete(':id')
  remove(@CurrentUser() user: any, @Param('id') id: string) {
    return this.prisma.supplier.update({ where: { id, tenantId: user.tenantId }, data: { isActive: false } });
  }
}
