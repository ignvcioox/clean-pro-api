import * as nodemailer from 'nodemailer';
import { Transporter } from 'nodemailer';
import { ConfigService } from '@nestjs/config';
import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { getVerificationTemplate } from './templates/verification.template';
import { getRecoveryTemplate } from './templates/recovery.template';

@Injectable()
export class MailService {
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
      throw new InternalServerErrorException('El correo no pudo ser enviado.');
    }
  }

  async sendVerificationCode(to: string, code: string): Promise<void> {
    const html = getVerificationTemplate(code);
    await this.sendEmail(to, 'Confirma tu cuenta - Clean Pro Detailing', html);
  }

  // Añade este método debajo de sendVerificationCode
  async sendRecoveryCode(to: string, code: string): Promise<void> {
    const html = getRecoveryTemplate(to, code); // Importa la plantilla arriba
    await this.sendEmail(to, 'Recupera tu contraseña - Clean Pro Detailing', html);
  }
}
