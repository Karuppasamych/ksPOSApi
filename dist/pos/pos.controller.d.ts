import { PosService } from './pos.service';
declare class CheckoutItemDto {
    id: string;
    name: string;
    price: number;
    qty: number;
}
declare class CheckoutDto {
    items: CheckoutItemDto[];
    paymentMethod?: 'CASH' | 'CARD' | 'UPI';
    discount?: number;
    tax?: number;
}
export declare class PosController {
    private readonly posService;
    constructor(posService: PosService);
    ping(): {
        ok: boolean;
        message: string;
    };
    checkout(req: any, dto: CheckoutDto): Promise<{
        items: {
            id: string;
            createdAt: Date;
            discount: import("@prisma/client/runtime/library").Decimal;
            tax: import("@prisma/client/runtime/library").Decimal;
            total: import("@prisma/client/runtime/library").Decimal;
            quantity: number;
            unitPrice: import("@prisma/client/runtime/library").Decimal;
            productId: string;
            orderId: string;
        }[];
    } & {
        id: string;
        tenantId: string;
        branchId: string | null;
        createdAt: Date;
        updatedAt: Date;
        paymentMethod: import(".prisma/client").$Enums.PaymentMethod;
        discount: import("@prisma/client/runtime/library").Decimal;
        tax: import("@prisma/client/runtime/library").Decimal;
        customerId: string | null;
        invoiceNumber: string;
        status: import(".prisma/client").$Enums.OrderStatus;
        subtotal: import("@prisma/client/runtime/library").Decimal;
        total: import("@prisma/client/runtime/library").Decimal;
        userId: string | null;
    }>;
}
export {};
