import * as bcrypt from 'bcryptjs';

import { JwtService } from '@nestjs/jwt';
import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';

import { UsersService } from '@/src/users/users.service';

import { LoginUserDto } from '@/src/auth/dto/login-user.dto';
import { CreateUserDto } from '@/src/auth/dto/create-user.dto';

import { User } from '@/src/users/entities/user.entity';
import { createUserPayload } from '@/src/auth/helpers/create-user-payload';

@Injectable()
export class AuthService {

   constructor(
      private readonly usersService: UsersService,
      private readonly jwtService: JwtService,
   ) { }

   async signIn(loginUserDto: LoginUserDto) {
      const user = await this.usersService.findOneByEmailWithPassword(loginUserDto.email);

      if (!user || !user.password) {
         throw new UnauthorizedException('Credenciales inválidas.');
      }

      const isPasswordValid = await bcrypt.compare(loginUserDto.password, user.password);

      if (!isPasswordValid) {
         throw new UnauthorizedException('Credenciales inválidas.');
      }

      const { password, ...userData } = user;

      const payload = { sub: user.id, email: user.email };
      const token = await this.jwtService.signAsync(payload);

      return {
         success: true,
         message: 'Inicio de sesión exitoso.',
         user: userData,
         token
      };
   }

   async signUp(createUserDto: CreateUserDto) {
      const userExists = await this.usersService.findOneByEmail(createUserDto.email);

      if (userExists) {
         throw new BadRequestException('El correo electrónico ya está en uso.');
      }

      const { password, ...userData } = createUserDto;

      let hashedPassword: string | undefined;

      if (password) {
         hashedPassword = await bcrypt.hash(password, 10);
      }

      // Crea el usuario en la base de datos
      const user = await this.usersService.create({
         ...userData,
         password: hashedPassword,
      });

      // Genera el token
      const payload = { sub: user.id, email: user.email };
      const token = await this.jwtService.signAsync(payload);

      // Quita el password del usuario antes de devolverlo
      const { password: _, ...userWithoutPassword } = user;

      return {
         success: true,
         message: 'Registro exitoso.',
         user: userWithoutPassword,
         token,
      };
   }

   async signInWithGoogle(user: User) {
      const payload = { sub: user.id, email: user.email };
      const accessToken = await this.jwtService.signAsync(payload);
      const { password, ...userData } = user; 
      return {
         success: true,
         message: 'Inicio de sesión con Google exitoso.',
         user: userData,
         accessToken
      };
   }

   async validateGoogleUser(googleUser: CreateUserDto) {
      let user = await this.usersService.findOneByEmail(googleUser.email);

      if (user) {
         if (googleUser.photo && user.photo !== googleUser.photo) {
            user = await this.usersService.update(user.id, { photo: googleUser.photo });
         }
         return user;
      }

      return await this.usersService.create(googleUser);
   }
}