import { applyDecorators } from '@nestjs/common';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';

export function ApiGetMySessionsDocs() {
  return applyDecorators(
    ApiOperation({
      summary: 'Obtener mis sesiones activas',
      description: ``,
    }),
    ApiResponse({
      status: 200,
      description: 'Lista de sesiones obtenida correctamente.',
      content: {
        'application/json': {
          example: [
            {
              id: '814d8a09-caba-4980-8b5b-e78aca41f1f2',
              userId: '630745ed-cae3-4bb3-8e00-4f7b5fbf9569',
              browser: 'Chrome',
              os: 'Windows 10',
              ip: '::1',
              isActive: true,
              createdAt: '2026-02-23T21:43:12.929Z',
              lastActivity: '2026-02-23T21:43:12.922Z',
            },
          ],
        },
      },
    }),
    ApiResponse({ status: 401, description: 'Unauthorized - No se proporcionó un token válido.' }),
  );
}

export function ApiRemoveSessionDocs() {
  return applyDecorators(
    ApiOperation({
      summary: 'Eliminar una sesión activa',
      description: ``,
    }),
  );
}
