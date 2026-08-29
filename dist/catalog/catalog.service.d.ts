import { PrismaService } from '../common/prisma/prisma.service';
export declare class CatalogService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    listCategories(tenantId: string): Promise<{
        id: string;
        tenantId: string;
        name: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        imageUrl: string | null;
    }[]>;
    createCategory(tenantId: string, data: {
        name: string;
        slug: string;
        imageUrl?: string;
    }): Promise<{
        id: string;
        tenantId: string;
        name: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        imageUrl: string | null;
    }>;
    listProducts(tenantId: string, categoryId?: string): Promise<({
        category: {
            id: string;
            tenantId: string;
            name: string;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
            imageUrl: string | null;
        };
    } & {
        id: string;
        tenantId: string;
        name: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        imageUrl: string | null;
        categoryId: string;
        sku: string;
        barcode: string | null;
        description: string | null;
        price: import("@prisma/client/runtime/library").Decimal;
        costPrice: import("@prisma/client/runtime/library").Decimal | null;
        stock: number;
        unit: string;
    })[]>;
    createProduct(tenantId: string, data: {
        categoryId: string;
        name: string;
        sku: string;
        description?: string;
        price: number;
        costPrice?: number;
        stock: number;
        imageUrl?: string;
    }): Promise<{
        id: string;
        tenantId: string;
        name: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        imageUrl: string | null;
        categoryId: string;
        sku: string;
        barcode: string | null;
        description: string | null;
        price: import("@prisma/client/runtime/library").Decimal;
        costPrice: import("@prisma/client/runtime/library").Decimal | null;
        stock: number;
        unit: string;
    }>;
}
