import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class GoogleAuthGuard extends AuthGuard('google') {
  // Configuración para las opciones de autenticación de Google, select_account para mostrar la selección de cuenta.
  public getAuthenticateOptions() {
    return {
      prompt: 'select_account consent',
    };
  }
}
