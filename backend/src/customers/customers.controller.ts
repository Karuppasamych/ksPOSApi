import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CurrentUser } from '../auth/tenant.decorator.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { IsString, IsOptional, IsEmail } from 'class-validator';

class CustomerDto {
  @IsString() name: string;
  @IsOptional() @IsString() phone?: string;
  @IsOptional() @IsEmail() email?: string;
  @IsOptional() @IsString() address?: string;
}

@Controller('customers')
@UseGuards(JwtAuthGuard)
export class CustomersController {
  constructor(private prisma: PrismaService) {}

  @Get()
  list(@CurrentUser() user: any, @Query('search') search?: string) {
    return this.prisma.customer.findMany({
      where: { tenantId: user.tenantId, isActive: true, ...(search && { OR: [{ name: { contains: search } }, { phone: { contains: search } }] }) },
      orderBy: { name: 'asc' },
    });
  }

  @Post()
  create(@CurrentUser() user: any, @Body() dto: CustomerDto) {
    return this.prisma.customer.create({ data: { ...dto, tenantId: user.tenantId } });
  }

  @Put(':id')
  update(@CurrentUser() user: any, @Param('id') id: string, @Body() dto: CustomerDto) {
    return this.prisma.customer.update({ where: { id, tenantId: user.tenantId }, data: dto });
  }

  @Delete(':id')
  remove(@CurrentUser() user: any, @Param('id') id: string) {
    return this.prisma.customer.update({ where: { id, tenantId: user.tenantId }, data: { isActive: false } });
  }
}
