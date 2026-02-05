import cookieParser from 'cookie-parser';

import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

import { AppModule } from '@/src/app.module';

async function bootstrap() {

   const app = await NestFactory.create(AppModule);

   app.use(cookieParser());

   // Aplica validaciones globales para DTOs
   app.useGlobalPipes(
      new ValidationPipe({
         whitelist: true,
         forbidNonWhitelisted: true,
         transform: true,
      }),
   );

   // Habilita CORS para permitir solicitudes desde el frontend en localhost:3001
   app.enableCors({
      origin: 'http://localhost:3001',
      methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
      credentials: true,
   });

   // Configuración de Swagger para la documentación de la API
   const config = new DocumentBuilder()
      .setTitle('Clean Pro API')
      .setDescription('Documentación de la API para Clean Pro')
      .setVersion('1.0')
      .addBearerAuth()
      .build();

   const document = SwaggerModule.createDocument(app, config);
   SwaggerModule.setup('api', app, document);

   await app.listen(process.env.PORT ?? 3000);
}

bootstrap();
