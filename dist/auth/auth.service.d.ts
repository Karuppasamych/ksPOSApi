import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../common/prisma/prisma.service';
export declare class AuthService {
    private readonly prisma;
    private readonly jwtService;
    constructor(prisma: PrismaService, jwtService: JwtService);
    validateUser(email: string, password: string): Promise<{
        id: string;
        tenantId: string;
        branchId: string;
        role: import(".prisma/client").$Enums.Role;
        email: string;
        name: string;
    }>;
    login(email: string, password: string): Promise<{
        accessToken: string;
        user: {
            id: string;
            tenantId: string;
            branchId: string;
            role: import(".prisma/client").$Enums.Role;
            email: string;
            name: string;
        };
    }>;
    seedOwner(): Promise<{
        id: string;
        email: string;
        tenantId: string;
        branchId: string | null;
        name: string;
        password: string;
        role: import(".prisma/client").$Enums.Role;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
