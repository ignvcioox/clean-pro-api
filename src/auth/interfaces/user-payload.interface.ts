import { ValidRoles } from '@/src/common/enums/valid-roles.enum';

export interface UserPayload {
  id: string;
  email: string;
  fullName: string;
  roles: ValidRoles[];
  sessionId: string;
  isActive: boolean;
  browser: string;
  os: string;
  ip: string;
}
