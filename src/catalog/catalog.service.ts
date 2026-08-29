import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class CatalogService {
  constructor(private readonly prisma: PrismaService) {}

  async listCategories(tenantId: string) {
    return this.prisma.category.findMany({
      where: { tenantId, isActive: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createCategory(tenantId: string, data: { name: string; slug: string; imageUrl?: string }) {
    return this.prisma.category.create({
      data: { tenantId, ...data },
    });
  }

  async listProducts(tenantId: string, categoryId?: string) {
    return this.prisma.product.findMany({
      where: {
        tenantId,
        isActive: true,
        ...(categoryId ? { categoryId } : {}),
      },
      include: { category: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createProduct(
    tenantId: string,
    data: {
      categoryId: string;
      name: string;
      sku: string;
      description?: string;
      price: number;
      costPrice?: number;
      stock: number;
      imageUrl?: string;
    },
  ) {
    return this.prisma.product.create({
      data: {
        tenantId,
        categoryId: data.categoryId,
        name: data.name,
        sku: data.sku,
        description: data.description,
        price: data.price,
        costPrice: data.costPrice ?? data.price,
        stock: data.stock,
        imageUrl: data.imageUrl,
      },
    });
  }
}
