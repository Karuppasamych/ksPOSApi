import { AuthService } from './auth.service';
declare class LoginDto {
    email: string;
    password: string;
}
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    login(dto: LoginDto): Promise<{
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
    seed(): Promise<{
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
export {};
