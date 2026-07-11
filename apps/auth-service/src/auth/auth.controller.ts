import { Controller, Post, Body, UnauthorizedException } from '@nestjs/common';

interface ValidateTokenDto {
  token: string;
}

interface LoginDto {
  email: string;
  password: string;
}

@Controller('auth')
export class AuthController {
  @Post('login')
  login(@Body() dto: LoginDto) {
    if (!dto.email || !dto.password) {
      throw new UnauthorizedException('Email and password required');
    }
    return {
      accessToken: 'fake-jwt-token-for-testing',
      userId: 'user-stub-001',
    };
  }

  @Post('validate')
  validate(@Body() dto: ValidateTokenDto) {
    if (!dto.token || dto.token.trim() === '') {
      throw new UnauthorizedException('Token is missing or empty');
    }
    return {
      valid: true,
      userId: 'user-stub-001',
    };
  }
}