import { MailerService } from '@nestjs-modules/mailer';
import { Injectable } from '@nestjs/common';
import { TEAM_RECIPIENTS } from './mailAddresses';

@Injectable()
export class MailService {
  constructor(private readonly mailerService: MailerService) {}

  async sendRegistrationRequest(userName: string, email: string) {
    await this.mailerService.sendMail({
      to: process.env.ADMIN_EMAILS.split(';').join(','),
      cc: TEAM_RECIPIENTS,
      subject: "Demande d'inscription StreamAccess",
      template: './registerRequest',
      context: {
        userName,
        email,
      },
    });
  }

  async sendAccountValidation(userName: string, email: string) {
    await this.mailerService.sendMail({
      to: email,
      // Copie cachée : l'utilisateur ne voit pas les adresses de l'équipe
      bcc: TEAM_RECIPIENTS,
      subject: 'Validation de votre compte StreamAccess',
      template: './accountValidation',
      context: {
        userName,
      },
    });
  }

  async sendAccountRejection(userName: string, email: string) {
    await this.mailerService.sendMail({
      to: email,
      // Copie cachée : l'utilisateur ne voit pas les adresses de l'équipe
      bcc: TEAM_RECIPIENTS,
      subject: "Votre demande d'inscription n'a pas été retenue",
      template: './accountRejection',
      context: {
        userName,
      },
    });
  }
}
