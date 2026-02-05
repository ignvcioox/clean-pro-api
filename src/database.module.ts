import { join } from 'path';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';

/**
* Módulo de configuración de la base de datos.
* Utiliza TypeORM con PostgreSQL y carga variables de entorno usando ConfigModule.
* La opción 'synchronize: true' solo debe usarse en desarrollo.
*/
@Module({
   imports: [
      ConfigModule.forRoot({ isGlobal: true }),
      TypeOrmModule.forRootAsync({
         imports   : [ConfigModule],
         inject    : [ConfigService],
         useFactory: (configService: ConfigService) => ({
            type       : 'postgres',
            host       : configService.get('DB_HOST'),
            port       : configService.get('DB_PORT'),
            username   : configService.get('DB_USERNAME'),
            password   : configService.get('DB_PASSWORD'),
            database   : configService.get('DB_NAME'),
            entities   : [join(__dirname, '**', '*.entity.{ts,js}')],
            synchronize: true, // Solo para desarrollo, no usar en producción
         }),
      }),
   ],
})
export class DatabaseModule { }