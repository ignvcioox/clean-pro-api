import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';

import { SessionsService } from '@/src/sessions/sessions.service';
import { SessionsController } from '@/src/sessions/sessions.controller';

@Module({
    imports    : [PassportModule.register({ defaultStrategy: 'jwt' })],
    providers  : [SessionsService],
    controllers: [SessionsController],
    exports    : [SessionsService],
})
export class SessionModule {}
