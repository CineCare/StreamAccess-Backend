import { Test, TestingModule } from '@nestjs/testing';
import { MailService } from '../mail.service';
import { MailerModule } from '@nestjs-modules/mailer';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/dist/adapters/handlebars.adapter';
import { join } from 'path';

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
            from: '"No Reply - CineCare" <cinecare@codevert.org>',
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

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should send a registration mail', async () => {
    await expect(
      service.sendRegistrationRequest(
        'backend unit tests',
        'cinecare@codevert.org',
      ),
    ).resolves.toBeUndefined();
  });

  it('should send a validation mail', async () => {
    await expect(
      service.sendAccountValidation(
        'backend unit tests',
        'cinecare@codevert.org',
      ),
    ).resolves.toBeUndefined();
  });

  it('should send a rejection mail', async () => {
    await expect(
      service.sendAccountRejection(
        'backend unit tests',
        'cinecare@codevert.org',
      ),
    ).resolves.toBeUndefined();
  });
});
