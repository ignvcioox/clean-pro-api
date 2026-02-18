import { CookieOptions, Response } from 'express';

import { ValidRoles } from '@/src/common/enums/valid-roles.enum';

const COOKIE_NAME = 'access_token';

const cookieOptions: CookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
};

export const setAuthCookies = (res: Response, token: string, roles: string[]) => {
  const isAdmin = roles?.includes(ValidRoles.ADMIN);
  const maxAge = isAdmin ? 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
  res.cookie(COOKIE_NAME, token, {
    ...cookieOptions,
    maxAge,
  });
};

export const clearAuthCookies = (res: Response) => {
  res.clearCookie(COOKIE_NAME, cookieOptions);
};
