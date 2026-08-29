import { CatalogService } from './catalog.service';
declare class CreateCategoryDto {
    name: string;
    slug: string;
    imageUrl?: string;
}
declare class CreateProductDto {
    categoryId: string;
    name: string;
    sku: string;
    description?: string;
    price: number;
    costPrice?: number;
    stock: number;
    imageUrl?: string;
}
export declare class CatalogController {
    private readonly catalogService;
    constructor(catalogService: CatalogService);
    categories(req: any): Promise<{
        id: string;
        tenantId: string;
        name: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        imageUrl: string | null;
    }[]>;
    createCategory(req: any, dto: CreateCategoryDto): Promise<{
        id: string;
        tenantId: string;
        name: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        slug: string;
        imageUrl: string | null;
    }>;
    products(req: any, categoryId?: string): Promise<({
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
    createProduct(req: any, dto: CreateProductDto): Promise<{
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
export {};
