import {
   createParamDecorator,
   ExecutionContext,
   InternalServerErrorException
} from '@nestjs/common';

export const GetUser = createParamDecorator((data: string, ctx: ExecutionContext) => {

   const req = ctx.switchToHttp().getRequest();
   const user = req.user;

   if (!user) throw new InternalServerErrorException('No se encontró el usuario en la petición (request)');

   return (!data)
      ? user
      : user[data];

});