import { Repository } from 'typeorm';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { InjectRepository } from '@nestjs/typeorm';
import { ExtractJwt, Strategy } from 'passport-jwt';

import { User } from '@/src/users/entities/user.entity';
import { JwtPayload } from '@/src/auth/interfaces/jwt-payload.interface';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {

   constructor(
      @InjectRepository(User)
      private readonly userRepository: Repository<User>,
      private readonly configService: ConfigService,
   ) {
      super({
         jwtFromRequest: ExtractJwt.fromExtractors([
            (request) => {
               return request?.cookies?.auth_token || null;
            },
         ]),
         secretOrKey: configService.get<string>('JWT_SECRET'),
      });
   }

   async validate(payload: JwtPayload): Promise<User> {
      console.log('JWT payload:', payload);
      const { sub } = payload;
      const user = await this.userRepository.findOneBy({ id: sub });
      console.log('User found:', user);
      if (!user) {
         console.log('No user found for sub:', sub);
         throw new UnauthorizedException('Token not valid');
      }
      return user;
   }
}