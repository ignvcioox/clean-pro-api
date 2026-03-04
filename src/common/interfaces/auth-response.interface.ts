import { User } from '@/src/common/interfaces/user.interface';

export interface AuthResponse {
  message: string;
  success?: boolean;
  token: string;
  user: User;
}

export interface RegisterResponse {
  success: boolean;
  message: string;
}
