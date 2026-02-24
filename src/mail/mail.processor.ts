import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';

import { MailService } from '@/src/mail/mail.service';
import { SendVerificationPayload } from '@/src/mail/interfaces/mail-job.interface';

@Processor('mail_queue')
export class MailProcessor extends WorkerHost {
  constructor(private readonly mailService: MailService) {
    super();
  }

  async process(job: Job<SendVerificationPayload, void, string>): Promise<any> {
    const { to, code } = job.data;

    switch (job.name) {
      case 'send_verification':
        return await this.mailService.sendVerificationCode(to, code);

      case 'send_recovery_code':
        return await this.mailService.sendRecoveryCode(to, code);

      default:
        throw new Error(`Acción no soportada: ${job.name}`);
    }
  }
}
