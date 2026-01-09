import * as bcrypt from 'bcryptjs';

import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';

import { LoginUserDto } from '@/src/auth/dto/login-user.dto';
import { CreateUserDto } from '@/src/auth/dto/create-user.dto';

import { UsersService } from '@/src/users/users.service';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {

   constructor(
      private readonly usersService: UsersService,
      private readonly jwtService: JwtService) { }

   async signIn(loginUserDto: LoginUserDto) {

      const user = await this.usersService.findOneByEmail(loginUserDto.email);

      if (!user) {
         throw new UnauthorizedException('Credenciales inválidas.');
      }

      const isPasswordValid = await bcrypt.compare(loginUserDto.password, user.password);

      if (!isPasswordValid) {
         throw new UnauthorizedException('Credenciales inválidas.');
      }

      const payload = { sub: user.id, email: user.email };
      const token = await this.jwtService.signAsync(payload);

      return {
         user,
         token
      };
   }

   async signUp(createUserDto: CreateUserDto) {

      const user = await this.usersService.findOneByEmail(createUserDto.email);

      if (user) {
         throw new BadRequestException('El correo electrónico ya está en uso.');
      }

      const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

      return await this.usersService.create({
         ...createUserDto,
         password: hashedPassword,
      });
   }
}
