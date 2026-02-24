import { applyDecorators, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

import { RoleProtected } from '@/src/auth/decorators/role-protected.decorator';
import { UserRoleGuard } from '@/src/auth/guards/user-role.guard';
import { ValidRoles } from '@/src/common/enums/valid-roles.enum';

/**
 * Decorador personalizado para proteger rutas con autenticación y autorización basada en roles.
 * 1 -> Verifica la validez del Token mediante AuthGuard
 * 2 -> Valida los roles mediante UserRoleGuard
 * @param roles - Lista de roles permitidos para acceder al recurso.
 */
export function Auth(...roles: ValidRoles[]) {
  return applyDecorators(RoleProtected(...roles), UseGuards(AuthGuard(), UserRoleGuard));
}
