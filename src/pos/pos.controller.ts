import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { IsArray, IsNumber, IsOptional, IsString } from 'class-validator';
import { PosService } from './pos.service';

class CheckoutItemDto {
  @IsString()
  id: string;

  @IsString()
  name: string;

  @IsNumber()
  price: number;

  @IsNumber()
  qty: number;
}

class CheckoutDto {
  @IsArray()
  items: CheckoutItemDto[];

  @IsOptional()
  @IsString()
  paymentMethod?: 'CASH' | 'CARD' | 'UPI';

  @IsOptional()
  @IsNumber()
  discount?: number;

  @IsOptional()
  @IsNumber()
  tax?: number;
}

@UseGuards(AuthGuard('jwt'))
@Controller('pos')
export class PosController {
  constructor(private readonly posService: PosService) {}

  @Get('health')
  ping() {
    return { ok: true, message: 'POS API ready' };
  }

  @Post('checkout')
  async checkout(@Req() req, @Body() dto: CheckoutDto) {
    return this.posService.checkout(req.user.tenantId, req.user.userId, req.user.branchId, {
      ...dto,
      paymentMethod: dto.paymentMethod ?? 'CASH',
    });
  }
}
