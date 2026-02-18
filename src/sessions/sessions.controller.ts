import { type Request } from 'express';
import {
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import { SessionsService } from '@/src/sessions/sessions.service';
import { Auth } from '@/src/auth/decorators/auth.decorator';
import { User } from 'generated/prisma';

interface RequestWithUser extends Request {
  user: User & { sessionId: string };
}

@Controller('sessions')
export class SessionsController {
  constructor(private readonly sessionsService: SessionsService) {}

  @Get()
  @Auth()
  async getMySessions(@Req() req: RequestWithUser) {
    return this.sessionsService.findAllByUser(req.user.id);
  }

  @Delete(':id')
  @Auth()
  async removeSession(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: RequestWithUser,
  ) {
    const currentSessionId = req.user.sessionId;

    if (id === currentSessionId) {
      throw new UnauthorizedException(
        'No puedes cerrar la sesión actual desde aquí.',
      );
    }

    return this.sessionsService.terminateSessionById(id, req.user.id);
  }
}
