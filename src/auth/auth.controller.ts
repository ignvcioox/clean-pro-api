import { Body, Controller, Get, Post } from '@nestjs/common';

import { AuthService } from '@/src/auth/auth.service';
import { LoginUserDto } from '@/src/auth/dto/login-user.dto';
import { CreateUserDto } from '@/src/auth/dto/create-user.dto';

@Controller('auth')
export class AuthController {

   constructor(private readonly authService: AuthService) { }

   @Get('hello')
   hello() {
      return 'Hello World!';
   }

   @Post('sign-in')
   signIn(@Body() loginUserDto: LoginUserDto) {
      return this.authService.signIn(loginUserDto);
   }

   @Post('sign-up')
   signUp(@Body() createUserDto: CreateUserDto) {
      return this.authService.signUp(createUserDto);
   }
}
