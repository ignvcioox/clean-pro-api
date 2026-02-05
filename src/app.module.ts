import { Module } from '@nestjs/common';

import { AuthModule } from '@/src/auth/auth.module';
import { UsersModule } from '@/src/users/users.module';
import { DatabaseModule } from '@/src/database.module';

@Module({
   imports    : [AuthModule, UsersModule, DatabaseModule],
   controllers: [],
   providers  : [],
})
export class AppModule { }
      