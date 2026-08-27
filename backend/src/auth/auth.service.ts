import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwt: JwtService) {}

  async register(dto: { tenantName: string; tenantSlug: string; name: string; email: string; password: string; phone?: string }) {
    const existingTenant = await this.prisma.tenant.findUnique({ where: { slug: dto.tenantSlug } });
    if (existingTenant) throw new ConflictException('Tenant slug already taken');

    const passwordHash = await bcrypt.hash(dto.password, 12);

    const tenant = await this.prisma.tenant.create({
      data: {
        name: dto.tenantName,
        slug: dto.tenantSlug,
        email: dto.email,
        users: {
          create: {
            name: dto.name,
            email: dto.email,
            phone: dto.phone,
            passwordHash,
            role: 'TENANT_ADMIN',
          },
        },
        branches: {
          create: { name: 'Main Branch' },
        },
      },
      include: { users: true },
    });

    const user = tenant.users[0];
    return this.signToken(user);
  }

  async login(email: string, password: string, tenantSlug: string) {
    const tenant = await this.prisma.tenant.findUnique({ where: { slug: tenantSlug } });
    if (!tenant || !tenant.isActive) throw new UnauthorizedException('Tenant not found');

    const user = await this.prisma.user.findUnique({ where: { tenantId_email: { tenantId: tenant.id, email } } });
    if (!user || !user.isActive) throw new UnauthorizedException('Invalid credentials');

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) throw new UnauthorizedException('Invalid credentials');

    await this.prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    return this.signToken(user);
  }

  private signToken(user: { id: string; tenantId: string; role: string; name: string; email: string }) {
    const payload = { sub: user.id, tenantId: user.tenantId, role: user.role };
    return {
      access_token: this.jwt.sign(payload),
      user: { id: user.id, name: user.name, email: user.email, role: user.role, tenantId: user.tenantId },
    };
  }
}
