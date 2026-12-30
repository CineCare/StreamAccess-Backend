import { Injectable, Logger } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';
import { escapeExpression } from 'handlebars';
import { TEAM_RECIPIENTS } from '../mail/mailAddresses';
import { toAttachment } from './feedbackAttachments';

@Injectable()
export class FeedbackService {
  private readonly logger = new Logger(FeedbackService.name);

  constructor(private readonly mailerService: MailerService) {}

  async sendFeedbackMail(
    data: any,
    files?: {
      dessin?: Express.Multer.File[];
      audioFichier?: Express.Multer.File[];
    },
  ) {
    try {
      // La route est publique : le destinataire ne doit jamais venir de la requête
      const fields = Object.entries(data).filter(([key]) => key !== 'to');
      const subject = 'Nouveau feedback utilisateur StreamAccess';

      // Dictionnaire pour renommer les clés
      const keyLabels: Record<string, string> = {
        userName: 'Nom',
        userEmail: 'Email',
        message: 'Message',
        feedbackType: 'Type de retour',
        createdAt: "Date d'envoi",
        // Ajoutez ici d'autres correspondances si besoin
      };

      // Génère le HTML du tableau stylisé
      const formatDataAsTable = (entries: [string, unknown][]): string => {
        let rows = '';
        for (const [key, value] of entries) {
          const label = keyLabels[key] || key;
          rows += `<tr>
            <td style="padding:8px 12px;border:1px solid #ddd;font-weight:bold;background:#f7f7f7">${escapeExpression(label)}</td>
            <td style="padding:8px 12px;border:1px solid #ddd">${escapeExpression(typeof value === 'object' && value !== null ? JSON.stringify(value, null, 2) : String(value))}</td>
          </tr>`;
        }
        return `<table style="border-collapse:collapse;font-family:sans-serif;font-size:15px;min-width:350px;margin:10px 0">
          <tbody>${rows}</tbody>
        </table>`;
      };

      const html = `
        <div style="font-family:sans-serif">
          <h2 style="color:#007D7D">Nouveau feedback utilisateur StreamAccess</h2>
          ${formatDataAsTable(fields)}
        </div>
      `;

      // Fallback texte brut simple
      const text = fields
        .map(
          ([key, value]) =>
            `${keyLabels[key] || key} : ${typeof value === 'object' && value !== null ? JSON.stringify(value, null, 2) : value}`,
        )
        .join('\n');

      // Ajoute les pièces jointes si présentes
      const attachments = [];
      if (files?.dessin?.[0]) {
        attachments.push(toAttachment(files.dessin[0]));
      }
      if (files?.audioFichier?.[0]) {
        attachments.push(toAttachment(files.audioFichier[0]));
      }

      const info = await this.mailerService.sendMail({
        to: TEAM_RECIPIENTS,
        subject,
        text,
        html,
        attachments,
      });

      this.logger.log(`Email envoyé: ${info.messageId}`);
    } catch (error) {
      this.logger.error("Erreur lors de l'envoi du mail", error);
      throw error;
    }
  }
}
