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
});
