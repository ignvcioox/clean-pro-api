import * as nodemailer from 'nodemailer';
import { Transporter } from 'nodemailer';
import { ConfigService } from '@nestjs/config';
import {
   Injectable,
   InternalServerErrorException,
   Logger,
   OnModuleInit,
} from '@nestjs/common';
import { getVerificationTemplate } from './templates/verification.template';

@Injectable()
export class MailService implements OnModuleInit {
   private transporter: Transporter;
   private readonly logger = new Logger(MailService.name);

   constructor(private readonly configService: ConfigService) {
      this.transporter = nodemailer.createTransport({
         service: 'gmail',
         auth: {
            user: this.configService.get<string>('EMAIL_USER'),
            pass: this.configService.get<string>('EMAIL_PASSWORD'),
         },
         pool: true,
      });
   }

   async onModuleInit() {
      try {
         await this.transporter.verify();
         this.logger.log('SMTP conectado correctamente.');
      } catch (error) {
         this.logger.error('Error al conectar con SMTP:', error);
      }
   }

   async sendEmail(to: string, subject: string, html: string): Promise<void> {
      try {
         await this.transporter.sendMail({
            from: `"CleanPro" <${this.configService.get('EMAIL_USER')}>`,
            to,
            subject,
            html,
         });
         this.logger.log(`Email enviado a ${to} con asunto "${subject}"`);
      } catch (error) {
         this.logger.error(`Error enviando email a ${to}:`, error);
         throw new InternalServerErrorException(
            'El correo no pudo ser enviado.',
         );
      }
   }

   async sendVerificationCode(to: string, code: string): Promise<void> {
      const html = getVerificationTemplate(code);
      await this.sendEmail(
         to,
         'Confirma tu cuenta - Clean Pro Detailing',
         html,
      );
   }
}
