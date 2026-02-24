import { SetMetadata } from '@nestjs/common';
import { ValidRoles } from '@/src/common/enums/valid-roles.enum';

// Clave para almacenar los roles como metadatos en los endpoints protegidos
export const META_ROLES = 'roles';

/**
 * Decorador para adjuntar roles específicos como metadatos a un endpoint.
 * @param args - Lista de roles permitidos extraídos del enum ValidRoles.
 */
export const RoleProtected = (...args: ValidRoles[]) => {
  return SetMetadata(META_ROLES, args);
};
