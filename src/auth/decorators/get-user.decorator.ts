import { createParamDecorator, ExecutionContext, InternalServerErrorException } from '@nestjs/common';

/**
 * Decorador personalizado para obtener el usuario autenticado de la solicitud.
 * @GetUser user: User -> Devuelve el objeto completo del usuario autenticado.
 * @GetUser (parametro) - Devuelve un campo específico del usuario autenticado, por ejemplo: @GetUser('email') -> Devuelve el email del usuario.
 */
export const GetUser = createParamDecorator((data: string | undefined, ctx: ExecutionContext) => {
  const req = ctx.switchToHttp().getRequest();
  const user = req.user;
  if (!user) throw new InternalServerErrorException('No se pudo verificar la sesión del usuario');
  return data ? user[data] : user;
});
