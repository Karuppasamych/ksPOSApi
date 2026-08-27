import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CurrentUser } from '../auth/tenant.decorator.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { IsString, IsOptional, IsNumber } from 'class-validator';

class CategoryDto {
  @IsString() name: string;
  @IsOptional() @IsString() imageUrl?: string;
  @IsOptional() @IsNumber() sortOrder?: number;
}

@Controller('categories')
@UseGuards(JwtAuthGuard)
export class CategoriesController {
  constructor(private prisma: PrismaService) {}

  @Get()
  list(@CurrentUser() user: any) {
    return this.prisma.category.findMany({
      where: { tenantId: user.tenantId, isActive: true },
      orderBy: { sortOrder: 'asc' },
    });
  }

  @Post()
  create(@CurrentUser() user: any, @Body() dto: CategoryDto) {
    return this.prisma.category.create({ data: { ...dto, tenantId: user.tenantId } });
  }

  @Put(':id')
  update(@CurrentUser() user: any, @Param('id') id: string, @Body() dto: CategoryDto) {
    return this.prisma.category.update({ where: { id, tenantId: user.tenantId }, data: dto });
  }

  @Delete(':id')
  remove(@CurrentUser() user: any, @Param('id') id: string) {
    return this.prisma.category.update({ where: { id, tenantId: user.tenantId }, data: { isActive: false } });
  }
}
