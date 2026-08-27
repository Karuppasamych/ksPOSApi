import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CurrentUser } from '../auth/tenant.decorator.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { IsString, IsOptional } from 'class-validator';

class BranchDto {
  @IsString() name: string;
  @IsOptional() @IsString() address?: string;
  @IsOptional() @IsString() phone?: string;
}

@Controller('branches')
@UseGuards(JwtAuthGuard)
export class BranchesController {
  constructor(private prisma: PrismaService) {}

  @Get()
  list(@CurrentUser() user: any) {
    return this.prisma.branch.findMany({ where: { tenantId: user.tenantId, isActive: true } });
  }

  @Post()
  create(@CurrentUser() user: any, @Body() dto: BranchDto) {
    return this.prisma.branch.create({ data: { ...dto, tenantId: user.tenantId } });
  }

  @Put(':id')
  update(@CurrentUser() user: any, @Param('id') id: string, @Body() dto: BranchDto) {
    return this.prisma.branch.update({ where: { id, tenantId: user.tenantId }, data: dto });
  }

  @Delete(':id')
  remove(@CurrentUser() user: any, @Param('id') id: string) {
    return this.prisma.branch.update({ where: { id, tenantId: user.tenantId }, data: { isActive: false } });
  }
}
