import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { AuthService } from '@/src/auth/auth.service';
import { AuthController } from '@/src/auth/auth.controller';
import { JwtStrategy } from '@/src/auth/strategies/jwt.strategy';
import { User } from '@/src/users/entities/user.entity';
import { UsersModule } from '@/src/users/users.module';

import googleOauthConfig from '@/src/auth/config/google-oauth.config';
import { GoogleStrategy } from '@/src/auth/strategies/google.strategy';

@Module({
   imports: [
      UsersModule,
      TypeOrmModule.forFeature([User]),
      ConfigModule.forFeature(googleOauthConfig),
      PassportModule.register({ defaultStrategy: 'jwt' }),
      JwtModule.registerAsync({
         useFactory: async (configService: ConfigService) => ({
            global: true,
            secret: configService.get<string>('JWT_SECRET'),
            signOptions: { expiresIn: '1h' },
         }),
         inject: [ConfigService],
      })
   ],
   controllers: [AuthController],
   providers: [
      AuthService,
      JwtStrategy,
      GoogleStrategy,
   ]
})
export class AuthModule { }
