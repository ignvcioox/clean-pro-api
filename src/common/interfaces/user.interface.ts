import { ValidRoles } from '@/src/common/enums/valid-roles.enum';

export interface User {
  id: string;
  fullName: string;
  email: string;
  roles: ValidRoles[];
  isActive: boolean;
  photo?: string | null;
  phone?: string | null;
  isEmailVerified: boolean;
  createdAt: Date;
}
