import { User as PrismaUserModel } from 'generated/prisma';

import { ValidRoles } from '@/src/common/enums/valid-roles.enum';
import { User } from '@/src/common/interfaces/user.interface';

export const mapPrismaUserToUser = (prismaUser: PrismaUserModel): User => {
  return {
    id: prismaUser.id,
    email: prismaUser.email,
    fullName: prismaUser.fullName,
    roles: prismaUser.roles as ValidRoles[],
    isActive: prismaUser.isActive,
    photo: prismaUser.photo,
    phone: prismaUser.phone,
    isEmailVerified: prismaUser.isEmailVerified,
    createdAt: prismaUser.createdAt,
  };
};
