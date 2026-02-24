import { type Request } from 'express';
import { Controller, Delete, Get, Param, ParseUUIDPipe, Req, UnauthorizedException } from '@nestjs/common';
import { SessionsService } from '@/src/sessions/sessions.service';
import { Auth } from '@/src/auth/decorators/auth.decorator';
import { User } from 'generated/prisma';
import { ApiTags } from '@nestjs/swagger';
import { ApiGetMySessionsDocs, ApiRemoveSessionDocs } from '@/src/sessions/docs/sessions.swagger';
import { GetUser } from '@/src/auth/decorators/get-user.decorator';
import { CustomUUIDPipe } from '@/src/common/pipes/id-validator.pipe';

interface RequestWithUser extends Request {
  user: User & { sessionId: string };
}

@ApiTags('Sesiones de Dispositivos')
@Controller('sessions')
export class SessionsController {
  constructor(private readonly sessionsService: SessionsService) {}

  @Get()
  @Auth()
  @ApiGetMySessionsDocs()
  async getMySessions(@GetUser('id') userId: string) {
    return this.sessionsService.findAllByUser(userId);
  }

  @Delete(':id')
  @Auth()
  @ApiRemoveSessionDocs()
  async removeSession(
    @Param('id', CustomUUIDPipe) id: string,
    @GetUser('id') userId: string,
    @GetUser('sessionId') currentSessionId: string,
  ) {
    if (id === currentSessionId) {
      throw new UnauthorizedException('No puedes cerrar la sesión actual desde aquí.');
    }

    return this.sessionsService.terminateSessionById(id, userId);
  }
}
