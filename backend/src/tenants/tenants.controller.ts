import { Controller, Get, Put, Body, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CurrentUser } from '../auth/tenant.decorator.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { IsString, IsOptional } from 'class-validator';

class UpdateTenantDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsString() phone?: string;
  @IsOptional() @IsString() address?: string;
  @IsOptional() @IsString() logoUrl?: string;
}

@Controller('tenants')
@UseGuards(JwtAuthGuard)
export class TenantsController {
  constructor(private prisma: PrismaService) {}

  @Get('me')
  async getMyTenant(@CurrentUser() user: any) {
    return this.prisma.tenant.findUnique({ where: { id: user.tenantId } });
  }

  @Put('me')
  async updateTenant(@CurrentUser() user: any, @Body() dto: UpdateTenantDto) {
    return this.prisma.tenant.update({ where: { id: user.tenantId }, data: dto });
  }
}
