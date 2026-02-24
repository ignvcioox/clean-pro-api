import { applyDecorators } from '@nestjs/common';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';

export function ApiSignInDocs() {
  return applyDecorators(
    ApiOperation({
      summary: 'Iniciar sesión',
      description: `
         Autentica a un usuario para generar un token de acceso (JWT)
         
         🔑 Proceso de Autenticación

         - Valida que el correo electrónico exista en la base de datos.
         - Compara la contraseña mediante un hash seguro (bcrypt).
         - Genera un JWT que contiene el ID del usuario y su sesión actual.

         ⚠️ Requisitos:

         - La cuenta debe estar activa (isEmailVerified: true).
         - El correo debe tener un formato válido.
      `,
    }),
    ApiResponse({
      status: 201,
      content: {
        'application/json': {
          example: [
            {
              success: true,
              message: 'Inicio de sesión exitoso.',
              user: {
                id: '630745ed-cae3-4bb3-8e00-4f7b5fbf9569',
                email: 'benjaminigna72@gmail.com',
                fullName: 'Benja',
                roles: ['user'],
                isActive: true,
                photo: null,
                phone: null,
                isEmailVerified: true,
                createdAt: '2026-02-23T19:05:22.698Z',
              },
            },
          ],
        },
      },
    }),
    ApiResponse({ status: 401, description: 'Unauthorized - Credenciales inválidas.' }),
  );
}
