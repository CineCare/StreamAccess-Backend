import { BadRequestException } from '@nestjs/common';
import { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 Mo par fichier

// Types acceptés par champ, avec l'extension donnée à la pièce jointe.
// Le SVG est exclu volontairement : il peut contenir du script.
const ALLOWED_TYPES: Record<string, Record<string, string>> = {
  dessin: {
    'image/png': 'png',
    'image/jpeg': 'jpg',
    'image/webp': 'webp',
    'image/gif': 'gif',
  },
  audioFichier: {
    'audio/webm': 'webm',
    'audio/ogg': 'ogg',
    'audio/mpeg': 'mp3',
    'audio/mp4': 'm4a',
    'audio/x-m4a': 'm4a',
    'audio/aac': 'aac',
    'audio/wav': 'wav',
    'audio/x-wav': 'wav',
    'audio/wave': 'wav',
  },
};

export const feedbackUploadOptions: MulterOptions = {
  limits: { fileSize: MAX_FILE_SIZE, files: 2 },
  fileFilter: (req, file, callback) => {
    if (!ALLOWED_TYPES[file.fieldname]?.[file.mimetype]) {
      return callback(
        new BadRequestException(
          `Type de fichier non autorisé pour ${file.fieldname}`,
        ),
        false,
      );
    }
    callback(null, true);
  },
};

// Le nom d'origine est ignoré : il pourrait masquer un exécutable.
export const toAttachment = (file: Express.Multer.File) => ({
  filename: `${file.fieldname}.${ALLOWED_TYPES[file.fieldname][file.mimetype]}`,
  content: file.buffer,
  contentType: file.mimetype,
});
