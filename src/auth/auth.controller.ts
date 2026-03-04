import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Request, Response } from 'express';

import { AuthService } from '@/src/auth/auth.service';
import { SessionsService } from '@/src/sessions/sessions.service';

import { Auth } from '@/src/auth/decorators/auth.decorator';
import { GetUser } from '@/src/auth/decorators/get-user.decorator';
import { GoogleAuthGuard } from '@/src/auth/guards/google-auth.guard';

import { CreateUserDto } from '@/src/auth/dto/create-user.dto';
import { LoginUserDto } from '@/src/auth/dto/login-user.dto';
import { RecoveryPasswordDto } from '@/src/auth/dto/recovery-password.dto';
import { ResetPasswordDto } from '@/src/auth/dto/reset-password.dto';
import { VerifyEmailDto } from '@/src/auth/dto/verify-email.dto';

import {
  clearAuthCookies,
  clearPendingVerifyEmailCookie,
  setAuthCookies,
  setPendingVerifyEmailCookie,
} from '@/src/auth/helpers/auth-cookies';

import type { UserPayload } from '@/src/auth/interfaces/user-payload.interface';
import type { User } from '@/src/common/interfaces/user.interface';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly sessionsService: SessionsService,
  ) {}

  @Post('sign-in')
  async signIn(
    @Body() loginUserDto: LoginUserDto,
    @Res({ passthrough: true }) res: Response,
    @Req() request: Request,
  ) {
    const { token, message, user } = await this.authService.signIn(
      loginUserDto,
      request,
    );
    setAuthCookies(res, token, user.roles);
    return {
      user: user,
      success: true,
      message,
    };
  }

  @Post('sign-up')
  async signUp(
    @Body() createUserDto: CreateUserDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.signUp(createUserDto);
    setPendingVerifyEmailCookie(res, createUserDto.email);
    return result;
  }

  @Post('verify-email')
  async verifyEmail(
    @Body() verifyEmailDto: VerifyEmailDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { token, user, message } =
      await this.authService.verifyEmail(verifyEmailDto);
    setAuthCookies(res, token, user.roles);
    clearPendingVerifyEmailCookie(res);
    return {
      user,
      success: true,
      message,
    };
  }

  @Post('resend-verification')
  async resendVerification(@Body('email') email: string) {
    return this.authService.resendVerificationCode(email);
  }

  @Post('forgot-password')
  async recoveryPassword(@Body() recoveryPasswordDto: RecoveryPasswordDto) {
    return this.authService.recoveryPassword(recoveryPasswordDto);
  }

  @Post('reset-password')
  async resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authService.resetPassword(dto);
  }

  @UseGuards(GoogleAuthGuard)
  @Get('google')
  googleLogin() {}

  @UseGuards(GoogleAuthGuard)
  @Get('google/callback')
  async googleCallback(
    @Req() req: Request & { user: User },
    @Res({ passthrough: true }) res: Response,
  ) {
    const { accessToken, user } = await this.authService.signInWithGoogle(
      req.user,
    );
    setAuthCookies(res, accessToken, user.roles);
    res.redirect(process.env.FRONTEND_URL || 'http://localhost:3000/');
  }

  @Post('sign-out')
  @Auth()
  async logout(
    @GetUser() user: UserPayload,
    @Res({ passthrough: true }) res: Response,
  ) {
    await this.sessionsService.terminateSessionById(user.sessionId, user.id);
    clearAuthCookies(res);
    return { success: true, message: 'Sesión cerrada correctamente' };
  }

  @Auth()
  @Get('check-status')
  async checkAuthStatus(@GetUser() user: UserPayload) {
    await this.sessionsService.updateBrowserActivity(
      user.id,
      user.browser,
      user.os,
      user.ip,
    );
    return { user };
  }
}
