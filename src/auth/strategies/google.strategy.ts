import { Inject, Injectable } from '@nestjs/common';
import { Strategy, VerifyCallback } from 'passport-google-oauth20';
import { PassportStrategy } from '@nestjs/passport';

import googleOauthConfig from '@/src/auth/config/google-oauth.config';
import { type ConfigType } from '@nestjs/config';
import { AuthService } from '@/src/auth/auth.service';
import { getRegionIp } from '../helpers/get-region-ip';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {

   constructor(
      @Inject(googleOauthConfig.KEY) private googleConfiguration: ConfigType<typeof googleOauthConfig>,
      private readonly authService: AuthService,
   ) {
      super({
         clientID: googleConfiguration.clientID,
         clientSecret: googleConfiguration.clientSecret,
         callbackURL: googleConfiguration.callbackURL,
         scope: ["email", "profile"],
         prompt: 'select_account',
         passReqToCallback: true,
      });
   }

   async validate(
      req: any, // <-- ahora el primer parámetro es req
      accessToken: string,
      refreshToken: string,
      profile: any,
      done: VerifyCallback,
   ) {
      try {
         const ip = req.headers['x-forwarded-for']?.toString().split(',')[0] || req.connection?.remoteAddress || '';
         const region = await getRegionIp(ip);

         const user = await this.authService.validateGoogleUser({
            email: profile.emails?.[0]?.value,
            fullName: profile.displayName,
            photo: profile.photos?.[0]?.value,
            region, // <-- agrega la región aquí
         });

         if (!user || !user.id) {
            return done(new Error('User not created or found'), null);
         }

         done(null, user);
      } catch (error) {
         done(error, null);
      }
   }

}