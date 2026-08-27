import { Module } from '@nestjs/common';
import { CashRegistersController } from './cash-registers.controller.js';

@Module({ controllers: [CashRegistersController] })
export class CashRegistersModule {}
