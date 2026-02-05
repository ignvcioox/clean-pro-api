import {
   Body,
   Controller,
   Delete,
   Get,
   Post,
   Req,
   Res,
   UseGuards
} from '@nestjs/common';

import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { type Response } from 'express';

import { AuthService } from '@/src/auth/auth.service';
import { LoginUserDto } from '@/src/auth/dto/login-user.dto';
import { CreateUserDto } from '@/src/auth/dto/create-user.dto';
import { User } from '@/src/users/entities/user.entity';

import { Auth } from '@/src/auth/decorators/auth.decorator';
import { GetUser } from '@/src/auth/decorators/get-user.decorator';
import { GoogleAuthGuard } from './guards/google-auth.guard';
import { getRegionIp } from './helpers/get-region-ip';


@ApiTags('Authentication')
@Controller('auth')
export class AuthController {

   constructor(
      private readonly authService: AuthService,
   ) { }

   // Controlador de Login de usuario, retorna token en cookie httpOnly
   @Post('sign-in')
   @ApiOperation({ summary: 'User login' })
   @ApiBody({ type: LoginUserDto })
   @ApiResponse({ status: 200, description: 'Successful login.' })
   @ApiResponse({ status: 401, description: 'Invalid credentials.' })
   async signIn(@Body() loginUserDto: LoginUserDto, @Res({ passthrough: true }) res: Response) {

      const result = await this.authService.signIn(loginUserDto);

      res.cookie('auth_token', result.token, {
         httpOnly: true,
         secure: false,
         maxAge: 24 * 60 * 60 * 1000,
         sameSite: 'lax',
      });

      return {
         success: true,
         message: result.message,
         user: result.user,
      };
   }

   // Controlador de Registro de usuario, retorna token en cookie httpOnly
   @Post('sign-up')
   @ApiOperation({ summary: 'User registration' })
   @ApiBody({ type: CreateUserDto })
   @ApiResponse({ status: 201, description: 'User successfully registered.' })
   @ApiResponse({ status: 400, description: 'Bad Request.' })
   async signUp(
      @Body() createUserDto: CreateUserDto,
      @Req() req: any,
      @Res({ passthrough: true }) res: Response
   ) {

      const ip =
         req.headers['x-forwarded-for']?.toString().split(',')[0] ||
         req.connection?.remoteAddress ||
         '';

      createUserDto.region = await getRegionIp(ip);

      const result = await this.authService.signUp(createUserDto);

      res.cookie('auth_token', result.token, {
         httpOnly: true,
         secure: false,
         maxAge: 24 * 60 * 60 * 1000,
         sameSite: 'lax',
      });

      return {
         success: true,
         message: result.message,
         user: result.user,
         token: result.token
      };
   }

   @UseGuards(GoogleAuthGuard)
   @Get('google')
   googleLogin() { }


   @UseGuards(GoogleAuthGuard)
   @Get('google/callback')
   async googleCallback(@Req() req, @Res({ passthrough: true }) res: Response) {

      const response = await this.authService.signInWithGoogle(req.user);

      res.cookie('auth_token', response.accessToken, {
         httpOnly: true,
         secure: false,
         maxAge: 24 * 60 * 60 * 1000,
         sameSite: 'lax',
      });

      res.redirect(`http://localhost:3001/`);
   }

   @Auth()
   @Get('check-status')
   async checkAuthStatus(@GetUser() user: User) {
      return { user }
   }

   @Auth()
   @Delete('sign-out')
   async logout(@Res({ passthrough: true }) res: Response) {
      res.clearCookie('auth_token');
   }
}

// TODO: Revisar y considerar las siguientes secciones comentadas

/* 
   @UseGuards(GoogleAuthGuard)
   @Get('google/callback')
   async googleCallback(@Req() req, @Res({ passthrough: true }) res) {
      const response = await this.authService.signInWithGoogle(req.user);
      res.redirect(`http://localhost:3001/?token=${response.accessToken}`);
   } 
*/

/* 
   const result = await this.authService.checkAuthStatus(user);
   console.log('Resultado de checkAuthStatus:', result);

   res.cookie('auth_token', result.token, {
      httpOnly: true,
      secure: false,
      maxAge: 24 * 60 * 60 * 1000,
      sameSite: 'lax',
   });

   return {
      user: result.user,
      token: result.token
   }; 
*/