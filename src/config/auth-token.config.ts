import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModuleOptions, JwtOptionsFactory } from '@nestjs/jwt';

@Injectable()
export class AuthTokenConfig implements JwtOptionsFactory {
  constructor(private readonly config: ConfigService) {}

  // JWT module setup with environment variables
  createJwtOptions(): Promise<JwtModuleOptions> | JwtModuleOptions {
    return {
      global: true,
      secret: this.config.get<string>('JWT_SECRET'),
    };
  }
}
