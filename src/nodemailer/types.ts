import type { Envelope } from 'nodemailer/lib/mime-node';
import type { ZeptomailResponse } from '../zeptomail/types.js';

export type Options = {
  apiKey: string;
  region?: "default" | "eu";
}

export type SentMessageInfo = {
  envelope: Envelope;
  messageId: string;
  message: any;
  response?: string;
  zeptomailResponse?: ZeptomailResponse[];
};
