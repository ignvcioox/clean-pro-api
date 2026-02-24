import { applyDecorators } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse } from '@nestjs/swagger';

export function ApiFindAllUsersDocs() {
  return applyDecorators(
    ApiOperation({
      summary: 'Obtener todos los usuarios',
      description: `
         Devuelve una lista de todos los usuarios registrados en el sistema.
         -> 🔒 Requiere autenticación
      `,
    }),
    ApiResponse({
      status: 200,
      description: 'Lista de usuarios obtenida correctamente.',
      content: {
        'application/json': {
          example: [
            {
              id: '8ba898ed-aab5-4676-b3ba-90acf4d8ada4',
              fullName: 'Benja',
              email: 'ignvcioweb@gmail.com',
              roles: ['user'],
              isActive: true,
              createdAt: '2026-02-23T20:54:19.251Z',
            },
          ],
        },
      },
    }),
    ApiResponse({ status: 401, description: 'Unauthorized - No se proporcionó un token válido.' }),
  );
}

export function ApiDeleteUsersDocs() {
  return applyDecorators(
    ApiOperation({
      summary: 'Eliminar un usuario',
      description: `
        Elimina un usuario permanentemente de la base de datos mediante su UUID.
        -> 🔒 Restricciones de Acceso
        -> ROL DE ADMIN: Acceso total para eliminar cualquier UUID.
        -> ROL DE USER: Solo puede eliminar su propio UUID.
      `,
    }),
    ApiParam({
      name: 'id',
      description: 'UUID del usuario a eliminar',
      example: '550e8400-e29b-41d4-a716-446655440000',
    }),
    ApiResponse({ status: 400, description: 'Bad Request - El ID proporcionado no es un UUID válido.' }),
    ApiResponse({ status: 401, description: 'Unauthorized - No se proporcionó un token válido.' }),
    ApiResponse({ status: 403, description: 'Forbidden - No tienes permisos para eliminar esta cuenta.' }),
    ApiResponse({ status: 404, description: 'Not Found - Usuario no encontrado.' }),
  );
}
