import { CookieOptions, Response } from 'express';
import { ValidRoles } from '@/src/common/enums/valid-roles.enum';

const AUTH_COOKIE = 'access_token';
const PENDING_VERIFY_COOKIE = 'pending_verify_email';

const baseOptions: CookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
};

const ONE_HOUR = 60 * 60 * 1000;
const ONE_DAY = 24 * 60 * 60 * 1000;
const FIFTEEN_MINUTES = 1000 * 60 * 15;

export const setAuthCookies = (
  res: Response,
  token: string,
  roles: string[],
) => {
  const isAdmin = roles?.includes(ValidRoles.ADMIN);
  res.cookie(AUTH_COOKIE, token, {
    ...baseOptions,
    maxAge: isAdmin ? ONE_HOUR : ONE_DAY,
  });
};

export const setPendingVerifyEmailCookie = (res: Response, email: string) => {
  res.cookie(PENDING_VERIFY_COOKIE, email, {
    ...baseOptions,
    httpOnly: false,
    maxAge: FIFTEEN_MINUTES,
  });
};

export const clearAuthCookies = (res: Response) => {
  res.clearCookie(AUTH_COOKIE, baseOptions);
};

export const clearPendingVerifyEmailCookie = (res: Response) => {
  res.clearCookie(PENDING_VERIFY_COOKIE, {
    ...baseOptions,
    httpOnly: false,
  });
};
