import { Test, TestingModule } from '@nestjs/testing';
import { MailService } from '../mail.service';
import { MailerModule } from '@nestjs-modules/mailer';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/dist/adapters/handlebars.adapter';
import { join } from 'path';
import { MAIL_FROM } from '../mailAddresses';

describe('MailService', () => {
  let service: MailService;
  const adminEmails = process.env.ADMIN_EMAILS;

  beforeAll(() => {
    process.env.ADMIN_EMAILS = 'admin@example.com';
  });

  afterAll(() => {
    process.env.ADMIN_EMAILS = adminEmails;
  });

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        MailerModule.forRoot({
          // Aucun envoi réel : le message est seulement généré
          transport: { jsonTransport: true },
          defaults: {
            from: MAIL_FROM,
          },
          template: {
            dir: join(__dirname, '../templates'),
            adapter: new HandlebarsAdapter(), // or new PugAdapter() or new EjsAdapter()
            options: {
              strict: true,
            },
          },
        }),
      ],
      providers: [MailService],
      exports: [MailService],
    }).compile();

    service = module.get<MailService>(MailService);
  });

  it('should send every mail to the team, hidden from the user', async () => {
    const team = ['cinecare@codevert.org', 'cinecare6@gmail.com'];
    const sendMail = jest.spyOn(service['mailerService'], 'sendMail');
    await service.sendRegistrationRequest('test', 'user@example.com');
    await service.sendAccountValidation('test', 'user@example.com');
    await service.sendAccountRejection('test', 'user@example.com');
    const [request, validation, rejection] = sendMail.mock.calls.map(
      ([mail]) => mail,
    );
    expect(request).toMatchObject({ to: 'admin@example.com', cc: team });
    for (const mail of [validation, rejection]) {
      expect(mail).toMatchObject({ to: 'user@example.com', bcc: team });
      expect(mail.cc).toBeUndefined();
    }
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should send a registration mail', async () => {
    await expect(
      service.sendRegistrationRequest('backend unit tests', 'user@example.com'),
    ).resolves.toBeUndefined();
  });

  it('should send a validation mail', async () => {
    await expect(
      service.sendAccountValidation('backend unit tests', 'user@example.com'),
    ).resolves.toBeUndefined();
  });

  it('should send a rejection mail', async () => {
    await expect(
      service.sendAccountRejection('backend unit tests', 'user@example.com'),
    ).resolves.toBeUndefined();
  });
});
