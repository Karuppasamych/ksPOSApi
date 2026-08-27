import { Controller, Post, Body, Get, UseGuards } from '@nestjs/common';
import { IsEmail, IsString, MinLength, IsOptional } from 'class-validator';
import { AuthService } from './auth.service.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { CurrentUser } from './tenant.decorator.js';

class RegisterDto {
  @IsString() tenantName: string;
  @IsString() tenantSlug: string;
  @IsString() name: string;
  @IsEmail() email: string;
  @IsString() @MinLength(8) password: string;
  @IsOptional() @IsString() phone?: string;
}

class LoginDto {
  @IsEmail() email: string;
  @IsString() password: string;
  @IsString() tenantSlug: string;
}

@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}

  @Post('register')
  register(@Body() dto: RegisterDto) { return this.auth.register(dto); }

  @Post('login')
  login(@Body() dto: LoginDto) { return this.auth.login(dto.email, dto.password, dto.tenantSlug); }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  me(@CurrentUser() user: any) { return user; }
}
