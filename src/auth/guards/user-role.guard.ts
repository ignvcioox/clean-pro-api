import { BadRequestException, CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';

import { META_ROLES } from '@/src/auth/decorators/role-protected.decorator';
import { User } from '@/src/common/interfaces/user.interface';

@Injectable()
export class UserRoleGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  // El método canActivate se encarga de verificar si el usuario tiene los roles necesarios para acceder a la ruta protegida.
  canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean> {
    // Obtiene los roles permitidos para el endpoint a través de los metadatos.
    const validRoles: string[] = this.reflector.get(META_ROLES, context.getHandler());

    if (!validRoles || validRoles.length === 0) return true;

    const req = context.switchToHttp().getRequest();
    const user = req.user as User;

    if (!user) {
      throw new BadRequestException('El usuario no se ha encontrado');
    }

    // Verifica si al menos uno de los roles del usuario coincide con los permitidos
    for (const role of user.roles) {
      if (validRoles.includes(role)) {
        return true;
      }
    }

    throw new ForbiddenException('No tienes los permisos necesarios para realizar esta acción.');
  }
}
