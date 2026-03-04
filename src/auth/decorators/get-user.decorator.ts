import {
  createParamDecorator,
  ExecutionContext,
  InternalServerErrorException,
} from '@nestjs/common';

// Decorador para extraer el usuario o un campo específico de la request.
export const GetUser = createParamDecorator(
  (data: string | undefined, ctx: ExecutionContext) => {
    const req = ctx.switchToHttp().getRequest();
    const user = req.user;
    if (!user)
      throw new InternalServerErrorException(
        'No se pudo verificar la sesión del usuario',
      );
    return data ? user[data] : user;
  },
);
