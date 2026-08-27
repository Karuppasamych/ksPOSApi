import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CurrentUser } from '../auth/tenant.decorator.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { IsString, IsEmail, IsOptional, MinLength } from 'class-validator';
import * as bcrypt from 'bcryptjs';

class CreateUserDto {
  @IsString() name: string;
  @IsEmail() email: string;
  @IsString() @MinLength(8) password: string;
  @IsOptional() @IsString() phone?: string;
  @IsOptional() @IsString() role?: string;
  @IsOptional() @IsString() branchId?: string;
}

class UpdateUserDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsString() phone?: string;
  @IsOptional() @IsString() role?: string;
  @IsOptional() @IsString() branchId?: string;
}

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private prisma: PrismaService) {}

  @Get()
  list(@CurrentUser() user: any) {
    return this.prisma.user.findMany({
      where: { tenantId: user.tenantId, isActive: true },
      select: { id: true, name: true, email: true, phone: true, role: true, branchId: true, lastLoginAt: true, createdAt: true },
    });
  }

  @Post()
  async create(@CurrentUser() user: any, @Body() dto: CreateUserDto) {
    const passwordHash = await bcrypt.hash(dto.password, 12);
    return this.prisma.user.create({
      data: {
        name: dto.name,
        email: dto.email,
        phone: dto.phone,
        role: dto.role as any,
        branchId: dto.branchId,
        passwordHash,
        tenantId: user.tenantId,
      },
      select: { id: true, name: true, email: true, role: true },
    });
  }

  @Put(':id')
  update(@CurrentUser() user: any, @Param('id') id: string, @Body() dto: UpdateUserDto) {
    return this.prisma.user.update({
      where: { id, tenantId: user.tenantId },
      data: {
        name: dto.name,
        phone: dto.phone,
        role: dto.role as any,
        branchId: dto.branchId,
      },
      select: { id: true, name: true, email: true, role: true },
    });
  }

  @Delete(':id')
  remove(@CurrentUser() user: any, @Param('id') id: string) {
    return this.prisma.user.update({ where: { id, tenantId: user.tenantId }, data: { isActive: false } });
  }
}
