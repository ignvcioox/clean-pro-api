import { Request } from 'express';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UsersService } from '@/src/users/users.service';
import { User } from 'generated/prisma';
import { PrismaService } from '@/src/prisma/prisma.service';

interface UserWithSession extends User {
  sessionId: string;
}

// Función para extraer el token de la Cookie 'access_token' en la solicitud.
const cookiesExtractor = (request: Request): string | null => {
  return request?.cookies?.access_token || null;
};

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    private readonly prisma: PrismaService,
    configService: ConfigService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([cookiesExtractor]),
      secretOrKey: configService.get<string>('JWT_SECRET'),
    });
  }

  async validate(payload: { sub: string; email: string; sessionId: string }): Promise<UserWithSession> {
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
    });
    if (!user) throw new UnauthorizedException('El usuario no tiene un token válido.');
    return {
      ...user,
      sessionId: payload.sessionId,
    };
  }
}
