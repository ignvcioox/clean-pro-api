import { Injectable } from '@nestjs/common';
import { AuthGuard  } from '@nestjs/passport';

@Injectable()
export class GoogleAuthGuard extends AuthGuard('google') {
   public getAuthenticateOptions() {
      return {
         prompt: 'select_account consent',
      };
   };
};