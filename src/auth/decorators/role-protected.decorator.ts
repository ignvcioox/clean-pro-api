import { SetMetadata } from '@nestjs/common';
import { ValidRoles } from '@/src/common/enums/valid-roles.enum';

export const META_ROLES = 'roles';

// Decorador para proteger rutas con roles específicos y asignar los roles permitidos a través de metadata.
export const RoleProtected = (...args: ValidRoles[]) => {
  return SetMetadata(META_ROLES, args);
};
