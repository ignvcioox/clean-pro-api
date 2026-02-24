import redisConfig from '@/src/config/redis.config';

import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';

import { AuthModule } from '@/src/auth/auth.module';
import { PrismaModule } from '@/src/prisma/prisma.module';
import { SessionModule } from '@/src/sessions/sessions.module';
import { UsersModule } from '@/src/users/users.module';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    ConfigModule.forRoot({ isGlobal: true, load: [redisConfig] }),
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        connection: configService.get('redis')!,
      }),
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    SessionModule,
  ],
})
export class AppModule {}
