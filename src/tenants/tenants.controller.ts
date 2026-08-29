import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags } from '@nestjs/swagger';
import { IsString } from 'class-validator';
import { PrismaService } from '../common/prisma/prisma.service';

class CreateTenantDto {
  @IsString()
  name: string;

  @IsString()
  slug: string;
}

class CreateBranchDto {
  @IsString()
  name: string;

  @IsString()
  code: string;
}

@ApiTags('tenants')
@Controller('tenants')
export class TenantsController {
  constructor(private readonly prisma: PrismaService) {}

  @UseGuards(AuthGuard('jwt'))
  @Get('me')
  async me(@Req() req) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: req.user.tenantId },
      include: { branches: true },
    });
    return { tenant };
  }

  @UseGuards(AuthGuard('jwt'))
  @Post('branch')
  async createBranch(@Req() req, @Body() dto: CreateBranchDto) {
    return this.prisma.branch.create({
      data: {
        tenantId: req.user.tenantId,
        name: dto.name,
        code: dto.code,
      },
    });
  }

  @UseGuards(AuthGuard('jwt'))
  @Post()
  async createTenant(@Body() dto: CreateTenantDto) {
    return this.prisma.tenant.create({
      data: {
        name: dto.name,
        slug: dto.slug,
      },
    });
  }
}
