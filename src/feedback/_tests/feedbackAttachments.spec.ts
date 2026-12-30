import { BadRequestException } from '@nestjs/common';
import { feedbackUploadOptions } from '../feedbackAttachments';

describe('feedbackUploadOptions', () => {
  const filter = (fieldname: string, mimetype: string) => {
    const callback = jest.fn();
    feedbackUploadOptions.fileFilter(
      null,
      { fieldname, mimetype } as Express.Multer.File,
      callback,
    );
    return callback;
  };

  it('should accept an allowed type', () => {
    expect(filter('dessin', 'image/png')).toHaveBeenCalledWith(null, true);
  });

  it.each([
    ['dessin', 'image/svg+xml'],
    ['dessin', 'audio/mpeg'],
    ['inconnu', 'image/png'],
  ])('should refuse %s with type %s', (fieldname, mimetype) => {
    expect(filter(fieldname, mimetype)).toHaveBeenCalledWith(
      expect.any(BadRequestException),
      false,
    );
  });
});
