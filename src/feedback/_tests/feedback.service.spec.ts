import { MailerService } from '@nestjs-modules/mailer';
import { FeedbackService } from '../feedback.service';

describe('FeedbackService', () => {
  const sendMail = jest.fn();
  const service = new FeedbackService({
    sendMail,
  } as unknown as MailerService);

  beforeEach(() => {
    sendMail.mockReset();
    jest.spyOn(service['logger'], 'error').mockImplementation(() => null);
    jest.spyOn(service['logger'], 'log').mockImplementation(() => null);
  });

  it('should ignore the recipient given by the request and escape HTML', async () => {
    sendMail.mockResolvedValue({ messageId: '1' });
    await service.sendFeedbackMail({
      to: 'other@example.com',
      message: '<script>x</script>',
    });
    const mail = sendMail.mock.calls[0][0];
    expect(mail.to).toEqual(['cinecare@codevert.org', 'cinecare6@gmail.com']);
    expect(JSON.stringify(mail)).not.toContain('other@example.com');
    expect(mail.html).not.toContain('<script>');
  });

  it('should report a failed sending', async () => {
    sendMail.mockRejectedValue(new Error('mail server down'));
    await expect(service.sendFeedbackMail({ message: 'test' })).rejects.toThrow(
      'mail server down',
    );
  });

  it('should attach the files under a safe name', async () => {
    sendMail.mockResolvedValue({ messageId: '1' });
    const file = (fieldname: string, mimetype: string) =>
      ({
        fieldname,
        mimetype,
        originalname: 'virus.exe',
        buffer: Buffer.from('content'),
      }) as Express.Multer.File;
    await service.sendFeedbackMail(
      { message: 'test' },
      {
        dessin: [file('dessin', 'image/png')],
        audioFichier: [file('audioFichier', 'audio/mpeg')],
      },
    );
    const { attachments } = sendMail.mock.calls[0][0];
    expect(attachments.map((a) => a.filename)).toEqual([
      'dessin.png',
      'audioFichier.mp3',
    ]);
  });

  it('should render known labels, unknown keys and nested values', async () => {
    sendMail.mockResolvedValue({ messageId: '1' });
    await service.sendFeedbackMail({
      userName: 'Zoé',
      page: { id: 3 },
      note: null,
    });
    const { text, html } = sendMail.mock.calls[0][0];
    expect(text).toContain('Nom : Zoé');
    expect(text).toContain('"id": 3');
    expect(text).toContain('note : null');
    expect(html).toContain('&quot;id&quot;');
  });
});
