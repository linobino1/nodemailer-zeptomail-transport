import packageJson from '../../package.json' with { type: 'json' };
import type { NodemailerError, Transport } from 'nodemailer';
import type MailMessage from 'nodemailer/lib/mailer/mail-message';
import type { Options, SentMessageInfo } from './types.js';
import { buildZeptomailPayload } from '../zeptomail/payload.js';
import { apiCall } from '../zeptomail/api-call.js';

const hostnames: Record<NonNullable<Options["region"]>, string> = {
  default: "zeptomail.zoho.com",
  eu: "api.zeptomail.eu",
};

export class ZeptomailTransport implements Transport {
  public name: string = packageJson.name;
  public version: string = packageJson.version;

  /**
   * @param options.apiKey {string} - The API key to use
   * @param options.region {string} - Make sure to pass in "eu" if your zeptomail account is in the EU region. A dedicated endpoint is used for EU accounts.
   */
  constructor(private options: Options) { }

  public send(mail: MailMessage, callback: (err: NodemailerError | null, info?: SentMessageInfo) => void): void {
    setImmediate(() => {
      mail.normalize((error, data) => {
        if (error) return callback(error);
        let zeptomailData: ReturnType<typeof buildZeptomailPayload>;
        try {
          zeptomailData = buildZeptomailPayload(data!);
        } catch (error) {
          return callback(error as NodemailerError);
        }

        apiCall.post({
          protocol: 'https:',
          hostname: hostnames[this.options.region ?? "default"],
          path: '/v1.1/email',
          headers: {
            Authorization: this.options.apiKey
          }
        }, zeptomailData.message)
          .then((zeptomailResponse) => {
            callback(null, {
              envelope: mail.message.getEnvelope(),
              messageId: mail.message.messageId(),
              message: zeptomailData.message,
              response: JSON.stringify(zeptomailResponse.data),
              zeptomailResponse: zeptomailResponse.data
            });
          }).catch(e => callback(e));
      });
    });
  }
}
