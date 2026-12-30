import { MailerModule } from '@nestjs-modules/mailer';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/dist/adapters/handlebars.adapter';
import { Module } from '@nestjs/common';
import { MailService } from './mail.service';
import { MAIL_FROM } from './mailAddresses';
import { join } from 'path';

// Vrai nom du serveur LWS : mail.codevert.org n'est pas couvert par son certificat
const DEFAULT_MAIL_HOST = 'mail98.lwspanel.com';

@Module({
  imports: [
    // useFactory : les variables sont lues une fois le .env chargé
    MailerModule.forRootAsync({
      useFactory: () => ({
        transport: {
          host: process.env.MAILSERVICE_HOST || DEFAULT_MAIL_HOST,
          secure: false,
          auth: {
            user: process.env.MAILSERVICE_USER,
            pass: process.env.MAILSERVICE_PASSWORD,
          },
          // Un serveur muet ne doit pas faire attendre l'utilisateur
          connectionTimeout: 10_000,
          greetingTimeout: 10_000,
          socketTimeout: 20_000,
        },
        defaults: {
          from: MAIL_FROM,
        },
        template: {
          dir: join(__dirname, 'templates'),
          adapter: new HandlebarsAdapter(), // or new PugAdapter() or new EjsAdapter()
          options: {
            strict: true,
          },
        },
      }),
    }),
  ],
  providers: [MailService],
  exports: [MailService],
})
export class MailModule {}
