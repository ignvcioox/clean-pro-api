import { CookieOptions, Response } from 'express';
import { ValidRoles } from '@/src/common/enums/valid-roles.enum';

const COOKIE_NAME = 'access_token';

const cookieOptions: CookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
};

/**
 * Configura la cookie de autenticación en la respuesta.
 * @param res - Objeto de respuesta de Express para configurar las cookies.
 * @param token - El token JWT que se almacenará en la cookie.
 * @param roles - Los roles del usuario para determinar la duración de la cookie.
 */
export const setAuthCookies = (res: Response, token: string, roles: string[]) => {
  const isAdmin = roles?.includes(ValidRoles.ADMIN);
  const maxAge = isAdmin ? 60 * 60 * 1000 : 24 * 60 * 60 * 1000;

  res.cookie(COOKIE_NAME, token, {
    ...cookieOptions,
    maxAge,
  });
};

// Función para limpiar las cookies de autenticación
export const clearAuthCookies = (res: Response) => {
  const { ...clearOptions } = cookieOptions;
  res.clearCookie(COOKIE_NAME, clearOptions);
};
