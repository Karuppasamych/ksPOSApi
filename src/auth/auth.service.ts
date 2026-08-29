import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../common/prisma/prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user || !user.isActive) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const passwordMatches = await bcrypt.compare(password, user.password);
    if (!passwordMatches) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return {
      id: user.id,
      tenantId: user.tenantId,
      branchId: user.branchId,
      role: user.role,
      email: user.email,
      name: user.name,
    };
  }

  async login(email: string, password: string) {
    const user = await this.validateUser(email, password);
    return {
      accessToken: this.jwtService.sign({
        sub: user.id,
        tenantId: user.tenantId,
        branchId: user.branchId,
        role: user.role,
      }),
      user,
    };
  }

  async seedOwner() {
    const existing = await this.prisma.user.findFirst({ where: { role: 'OWNER' } });
    if (existing) return existing;

    const hashed = await bcrypt.hash('admin123', 10);
    const tenant = await this.prisma.tenant.create({
      data: {
        name: 'Sunrise Bakery',
        slug: 'sunrise-bakery',
        email: 'admin@sunrisebakery.com',
      },
    });

    const branch = await this.prisma.branch.create({
      data: {
        tenantId: tenant.id,
        name: 'Main Branch',
        code: 'MAIN-01',
      },
    });

    const owner = await this.prisma.user.create({
      data: {
        tenantId: tenant.id,
        branchId: branch.id,
        name: 'Owner Admin',
        email: 'owner@sunrisebakery.com',
        password: hashed,
        role: 'OWNER',
      },
    });

    return owner;
  }
}
