import * as bcrypt from 'bcryptjs';

import { InjectQueue } from '@nestjs/bullmq';
import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Queue } from 'bullmq';
import { Request } from 'express';

import { MailService } from '@/src/mail/mail.service';
import { SessionsService } from '@/src/sessions/sessions.service';
import { UsersService } from '@/src/users/users.service';

import { CreateUserDto } from '@/src/auth/dto/create-user.dto';
import { LoginUserDto } from '@/src/auth/dto/login-user.dto';
import { VerifyEmailDto } from '@/src/auth/dto/verify-email.dto';

import { GoogleUser } from '@/src/auth/interfaces/google-user.interface';
import { ValidRoles } from '@/src/common/enums/valid-roles.enum';
import { User } from '@/src/common/interfaces/user.interface';

import { mapPrismaUserToUser } from '@/src/common/utils/map.user';
import { AuthResponse } from '../common/interfaces/auth-response.interface';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly sessionsService: SessionsService,
    private readonly mailService: MailService,
    @InjectQueue('mail_queue') private readonly mailQueue: Queue,
  ) {}

  private async generateToken(user: User, sessionId?: string): Promise<string> {
    const isAdmin = user.roles?.includes(ValidRoles.ADMIN);
    const expiresIn = isAdmin ? '1h' : '24h';
    return this.jwtService.signAsync({ sub: user.id, email: user.email, sessionId }, { expiresIn });
  }

  // Method to sign in with email and password
  async signIn({ email, password }: LoginUserDto, request: Request): Promise<AuthResponse> {
    const user = await this.usersService.findOneByEmailWithPassword(email);

    if (!user || !user.password) throw new UnauthorizedException('Credenciales inválidas.');
    if (!user.isEmailVerified) throw new UnauthorizedException('El correo electrónico no ha sido verificado.');

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) throw new UnauthorizedException('Credenciales inválidas.');

    const userData = mapPrismaUserToUser(user);
    const session = await this.sessionsService.createSession(userData, request);
    const token = await this.generateToken(userData, session.id);

    return {
      token,
      user: userData,
      message: 'Inicio de sesión exitoso.',
    };
  }

  // Method to sign up a new user
  async signUp(createUserDto: CreateUserDto) {
    const { email, password } = createUserDto;
    const userExists = await this.usersService.findOneByEmail(email);

    if (userExists?.isEmailVerified) throw new BadRequestException('El correo electrónico ya está en uso.');

    const hashedPassword = await bcrypt.hash(password!, 10);
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = new Date();
    expires.setMinutes(expires.getMinutes() + 15);

    const userData = {
      ...createUserDto,
      password: hashedPassword,
      verificationCode,
      verificationCodeExpires: expires,
      isEmailVerified: false,
    };

    if (userExists) {
      await this.usersService.update(userExists.id, userData);
    } else {
      await this.usersService.create(userData);
    }

    await this.mailQueue.add(
      'send_verification',
      {
        to: createUserDto.email,
        code: verificationCode,
      },
      {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
        removeOnComplete: true,
      },
    );

    return {
      success: true,
      message: userExists
        ? 'Se ha reenviado un nuevo código de verificación.'
        : 'Revisa tu correo para verificar tu cuenta.',
    };
  }

  // Method to verify email with code
  async verifyEmail({ email, code }: VerifyEmailDto): Promise<AuthResponse> {
    const user = await this.usersService.findOneWithVerificationCode(email);

    if (!user) throw new BadRequestException('Usuario no encontrado.');
    if (user.isEmailVerified) throw new BadRequestException('El correo ya ha sido verificado.');

    const isCodeExpired = user.verificationCodeExpires && new Date() > user.verificationCodeExpires;

    if (isCodeExpired) throw new BadRequestException('El código de verificación ha expirado');
    if (user.verificationCode !== code) throw new BadRequestException('El código de verificación es inválido.');

    const updatedUser = await this.usersService.update(user.id, {
      isEmailVerified: true,
      verificationCode: null,
      verificationCodeExpires: null,
    });

    const userData = mapPrismaUserToUser(updatedUser);
    const token = await this.generateToken(userData);

    return {
      success: true,
      message: '¡Correo verificado con éxito!',
      token,
      user: userData,
    };
  }

  async signInWithGoogle(user: User) {
    const payload = { sub: user.id, email: user.email };
    const accessToken = await this.jwtService.signAsync(payload);

    return {
      accessToken,
      user,
      message: 'Inicio de sesión con Google exitoso.',
    };
  }

  async validateGoogleUser(googleUser: GoogleUser): Promise<User> {
    let userFromDb = await this.usersService.findOneByEmail(googleUser.email);

    if (userFromDb) {
      if (googleUser.photo && userFromDb.photo !== googleUser.photo) {
        userFromDb = await this.usersService.update(userFromDb.id, {
          photo: googleUser.photo,
        });
      }
      return userFromDb as unknown as User;
    }

    const newUser = await this.usersService.create({
      ...googleUser,
      isEmailVerified: true,
    });

    return newUser as unknown as User;
  }
}
