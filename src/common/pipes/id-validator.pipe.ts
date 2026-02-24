import { BadRequestException, ParseUUIDPipe } from '@nestjs/common';

export const CustomUUIDPipe = new ParseUUIDPipe({
  exceptionFactory: () => new BadRequestException('El ID proporcionado no es un UUID válido'),
});
