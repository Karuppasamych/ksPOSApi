"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PosService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../common/prisma/prisma.service");
let PosService = class PosService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async checkout(tenantId, userId, branchId, payload) {
        const { items, paymentMethod, discount = 0, tax = 0 } = payload;
        const subtotal = items.reduce((sum, item) => sum + Number(item.price) * item.qty, 0);
        const total = subtotal - Number(discount) + Number(tax);
        const order = await this.prisma.order.create({
            data: {
                tenantId,
                branchId: branchId ?? undefined,
                userId,
                invoiceNumber: `INV-${Date.now()}`,
                subtotal: subtotal,
                discount: discount,
                tax: tax,
                total: total,
                paymentMethod: paymentMethod,
                status: 'PAID',
                items: {
                    create: items.map((item) => ({
                        productId: item.id,
                        quantity: item.qty,
                        unitPrice: item.price,
                        discount: 0,
                        tax: 0,
                        total: Number(item.price) * item.qty,
                    })),
                },
            },
            include: { items: true },
        });
        for (const item of items) {
            await this.prisma.product.update({
                where: { id: item.id },
                data: { stock: { decrement: item.qty } },
            });
        }
        return order;
    }
};
exports.PosService = PosService;
exports.PosService = PosService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PosService);
//# sourceMappingURL=pos.service.js.map