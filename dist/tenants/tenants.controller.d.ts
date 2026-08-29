import { PrismaService } from '../common/prisma/prisma.service';
declare class CreateTenantDto {
    name: string;
    slug: string;
}
declare class CreateBranchDto {
    name: string;
    code: string;
}
export declare class TenantsController {
    private readonly prisma;
    constructor(prisma: PrismaService);
    me(req: any): Promise<{
        tenant: {
            branches: {
                id: string;
                tenantId: string;
                name: string;
                isActive: boolean;
                createdAt: Date;
                updatedAt: Date;
                address: string | null;
                code: string;
            }[];
        } & {
            id: string;
            email: string | null;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
            phone: string | null;
            address: string | null;
        };
    }>;
    createBranch(req: any, dto: CreateBranchDto): Promise<{
        id: string;
        tenantId: string;
        name: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        address: string | null;
        code: string;
    }>;
    createTenant(dto: CreateTenantDto): Promise<{
        id: string;
        email: string | null;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        phone: string | null;
        address: string | null;
    }>;
}
export {};
