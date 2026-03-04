import * as bcrypt from 'bcryptjs';

import { InjectQueue } from '@nestjs/bullmq';
import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Queue } from 'bullmq';
import { Request } from 'express';

import { MailService } from '@/src/mail/mail.service';
import { PrismaService } from '@/src/prisma/prisma.service';
import { SessionsService } from '@/src/sessions/sessions.service';

import { CreateUserDto } from '@/src/auth/dto/create-user.dto';
import { LoginUserDto } from '@/src/auth/dto/login-user.dto';
import { RecoveryPasswordDto } from '@/src/auth/dto/recovery-password.dto';
import { ResetPasswordDto } from '@/src/auth/dto/reset-password.dto';
import { VerifyEmailDto } from '@/src/auth/dto/verify-email.dto';

import { mapPrismaUserToUser } from '@/src/common/utils/map.user';

import { GoogleUser } from '@/src/auth/interfaces/google-user.interface';
import { ValidRoles } from '@/src/common/enums/valid-roles.enum';
import {
  AuthResponse,
  RegisterResponse,
} from '@/src/common/interfaces/auth-response.interface';
import { User } from '@/src/common/interfaces/user.interface';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly sessionsService: SessionsService,
    private readonly mailService: MailService,
    @InjectQueue('mail_queue') private readonly mailQueue: Queue,
  ) {}

  // Método para iniciar sesión con email y password
  async signIn(
    { email, password }: LoginUserDto,
    request: Request,
  ): Promise<AuthResponse> {
    const user = await this.prisma.user.findUnique({ where: { email } });

    if (!user || !user.password)
      throw new UnauthorizedException('Credenciales inválidas.');

    if (!user.isEmailVerified)
      throw new UnauthorizedException(
        'El correo electrónico no ha sido verificado.',
      );

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid)
      throw new UnauthorizedException('Credenciales inválidas.');

    const userData = mapPrismaUserToUser(user);
    const session = await this.sessionsService.createSession(userData, request);
    const token = await this.generateToken(userData, session.id);

    return {
      token,
      user: userData,
      message: 'Inicio de sesión exitoso.',
    };
  }

  // Método para registrar un nuevo usuario con fullName, email y password
  async signUp(createUserDto: CreateUserDto): Promise<RegisterResponse> {
    const { email, password } = createUserDto;

    const userExists = await this.prisma.user.findUnique({ where: { email } });

    if (userExists) {
      throw new BadRequestException(
        userExists.isEmailVerified
          ? 'El correo electrónico ya está en uso.'
          : 'Registro pendiente, debes verificar tu correo electrónico.',
      );
    }

    const hashedPassword = await bcrypt.hash(password!, 10);
    const verificationCode = this.generateVerificationCode();
    const expires = this.generateVerificationCodeExpiration();

    await this.prisma.user.create({
      data: {
        ...createUserDto,
        password: hashedPassword,
        verificationCode,
        verificationCodeExpires: expires,
        isEmailVerified: false,
      },
    });

    await this.enqueueVerificationEmail(email, verificationCode);

    return {
      success: true,
      message: 'Revisa tu correo para verificar tu cuenta.',
    };
  }

  // Método para verificar el correo electrónico usando el código de verificación
  async verifyEmail({ email, code }: VerifyEmailDto): Promise<AuthResponse> {
    const user = await this.prisma.user.findUnique({ where: { email } });

    if (!user) throw new BadRequestException('Usuario no encontrado.');

    if (user.isEmailVerified)
      throw new BadRequestException('El correo ya ha sido verificado.');

    const isCodeExpired =
      user.verificationCodeExpires && new Date() > user.verificationCodeExpires;

    if (isCodeExpired)
      throw new BadRequestException('El código de verificación ha expirado');

    if (user.verificationCode !== code)
      throw new BadRequestException('El código de verificación es inválido.');

    const updatedUser = await this.prisma.user.update({
      where: { id: user.id },
      data: {
        isEmailVerified: true,
        verificationCode: null,
        verificationCodeExpires: null,
      },
    });

    const userData = mapPrismaUserToUser(updatedUser);
    const token = await this.generateToken(userData);

    return {
      token,
      user: userData,
      success: true,
      message: '¡Correo verificado con éxito!',
    };
  }

  // Método para reenviar el código de verificación a un correo electrónico no verificado
  async resendVerificationCode(email: string): Promise<RegisterResponse> {
    const user = await this.prisma.user.findUnique({ where: { email } });

    if (!user) throw new BadRequestException('Usuario no encontrado.');

    if (user.isEmailVerified)
      throw new BadRequestException('El correo ya ha sido verificado.');

    const verificationCode = this.generateVerificationCode();
    const expires = this.generateVerificationCodeExpiration();

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        verificationCode,
        verificationCodeExpires: expires,
      },
    });

    await this.enqueueVerificationEmail(email, verificationCode);

    return {
      success: true,
      message: 'Se ha reenviado un nuevo código de verificación.',
    };
  }

  async recoveryPassword(dto: RecoveryPasswordDto) {
    const { email } = dto;
    //  const user = await this.usersService.findOneByEmail(email);
    const user = await this.prisma.user.findUnique({ where: { email } });

    if (user) {
      const code = this.generateVerificationCode();
      const expires = this.generateVerificationCodeExpiration();

      // await this.usersService.update(user.id, {
      await this.prisma.user.update({
        where: { id: user.id },
        data: {
          verificationCode: code,
          verificationCodeExpires: expires,
        },
      });

      // Ahora 'email' ya existe como variable
      await this.mailQueue.add('send_recovery_code', { to: email, code });
    }

    return {
      success: true,
      message: 'Si el correo existe, recibirás instrucciones.',
    };
  }

  async resetPassword({ email, code, newPassword }: ResetPasswordDto) {
    // Buscamos al usuario por su email
    //  const user = await this.usersService.findOneWithVerificationCode(email);
    console.log('📩 Recibido en Backend:', {
      email,
      code,
      length: newPassword?.length,
    });
    const user = await this.prisma.user.findUnique({ where: { email } });

    // 1. Validaciones (Guard Clauses)
    if (!user) throw new BadRequestException('Petición inválida.');

    console.log(
      '🔑 Código en DB:',
      user.verificationCode,
      ' | Código enviado:',
      code,
    );

    if (user.verificationCode !== code) {
      console.log('⚠️ Los códigos no coinciden');
      throw new BadRequestException(
        'El enlace es inválido o ya fue utilizado.',
      );
    }

    const isExpired =
      user.verificationCodeExpires && new Date() > user.verificationCodeExpires;
    if (isExpired) throw new BadRequestException('El enlace ha expirado.');

    // 2. Hashear y Guardar
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        verificationCode: null,
        verificationCodeExpires: null,
      },
    });

    return { success: true, message: 'Contraseña actualizada con éxito.' };
  }

  async signInWithGoogle(user: User) {
    const payload = { sub: user.id, email: user.email, roles: user.roles };
    const accessToken = await this.jwtService.signAsync(payload);

    return {
      accessToken,
      user,
      message: 'Inicio de sesión con Google exitoso.',
    };
  }

  async validateGoogleUser(googleUser: GoogleUser): Promise<User> {
    let userFromDb = await this.prisma.user.findUnique({
      where: { email: googleUser.email },
    });

    if (userFromDb) {
      if (googleUser.photo && userFromDb.photo !== googleUser.photo) {
        userFromDb = await this.prisma.user.update({
          where: { id: userFromDb.id },
          data: { photo: googleUser.photo },
        });
      }
      return userFromDb as unknown as User;
    }

    const newUser = await this.prisma.user.create({
      data: {
        ...googleUser,
        isEmailVerified: true,
        roles: [ValidRoles.USER],
      },
    });

    return newUser as unknown as User;
  }

  // Métodos auxiliares para generación de tokens, códigos de verificación y encolado de emails.

  private async generateToken(user: User, sessionId?: string): Promise<string> {
    const isAdmin = user.roles?.includes(ValidRoles.ADMIN);
    const expiresIn = isAdmin ? '1h' : '24h';
    return this.jwtService.signAsync(
      { sub: user.id, email: user.email, roles: user.roles, sessionId },
      { expiresIn },
    );
  }

  private generateVerificationCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  private generateVerificationCodeExpiration(): Date {
    const expires = new Date();
    expires.setMinutes(expires.getMinutes() + 15);
    return expires;
  }

  private async enqueueVerificationEmail(email: string, code: string) {
    await this.mailQueue.add(
      'send_verification',
      { to: email, code },
      {
        attempts: 3,
        backoff: { type: 'exponential', delay: 2000 },
        removeOnComplete: true,
      },
    );
  }
}
