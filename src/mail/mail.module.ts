import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { MailService } from '@/src/mail/mail.service';
import { MailProcessor } from '@/src/mail/mail.processor';

@Module({
   imports  : [BullModule.registerQueue({ name: 'mail_queue' })],
   providers: [MailService, MailProcessor],
   exports  : [MailService, BullModule],
})
export class MailModule {}
