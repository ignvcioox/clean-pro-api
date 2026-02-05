import { User } from '@/src/users/entities/user.entity';

export const createUserPayload = (user: User) => ({
   sub  : user.id,
   email: user.email,
   rol  : user.rol,
});