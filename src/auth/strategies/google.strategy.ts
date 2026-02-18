import { Inject, Injectable } from '@nestjs/common';
import { type ConfigType } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Profile, Strategy, VerifyCallback } from 'passport-google-oauth20';

import { AuthService } from '@/src/auth/auth.service';

import googleOauthConfig from '@/src/config/google-oauth.config';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(
    private readonly authService: AuthService,
    @Inject(googleOauthConfig.KEY)
    googleConfiguration: ConfigType<typeof googleOauthConfig>,
  ) {
    super({
      clientID: googleConfiguration.clientID,
      clientSecret: googleConfiguration.clientSecret,
      callbackURL: googleConfiguration.callbackURL,
      scope: ['email', 'profile'],
    });
  }

  async validate(
    accessToken: string,
    refreshToken: string,
    profile: Profile,
    done: VerifyCallback,
  ) {
    try {
      console.log('Google profile:', profile);
      const user = await this.authService.validateGoogleUser({
        email: profile.emails?.[0]?.value,
        fullName: profile.displayName,
        photo: profile.photos?.[0]?.value,
      });
      if (!user || !user.id) {
        return done(new Error('Usuario no creado o encontrado'), null);
      }

      done(null, user);
    } catch (error) {
      done(error, null);
    }
  }
}
