import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';

import { AuthService } from '@/src/auth/auth.service';
import { AuthController } from '@/src/auth/auth.controller';

import { JwtStrategy } from '@/src/auth/strategies/jwt.strategy';
import { GoogleStrategy } from '@/src/auth/strategies/google.strategy';

import googleOauthConfig from '@/src/config/google-oauth.config';
import { AuthTokenConfig } from '@/src/config/auth-token.config';
import { SessionModule } from '@/src/sessions/sessions.module';
import { MailModule } from '../mail/mail.module';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [
    PrismaModule,
    SessionModule,
    MailModule,
    ConfigModule.forFeature(googleOauthConfig),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useClass: AuthTokenConfig,
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, GoogleStrategy],
  exports: [PassportModule, AuthService],
})
export class AuthModule {}
