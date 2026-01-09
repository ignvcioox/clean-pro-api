import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';

import { AuthController } from '@/src/auth/auth.controller';
import { AuthService } from '@/src/auth/auth.service';
import { UsersModule } from '@/src/users/users.module';

@Module({
   imports: [UsersModule, JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: '1h' },
   })],
   controllers: [AuthController],
   providers: [AuthService]
})
export class AuthModule { }
