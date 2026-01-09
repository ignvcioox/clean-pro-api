import { Module } from '@nestjs/common';

import { DatabaseModule } from '@/src/database.module';
import { UsersModule } from '@/src/users/users.module';
import { AuthModule } from '@/src/auth/auth.module';

@Module({
   imports    : [DatabaseModule, UsersModule, AuthModule],
   controllers: [],
   providers  : [],
})
export class AppModule { }
      