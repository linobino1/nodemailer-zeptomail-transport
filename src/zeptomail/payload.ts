import type { SendMailOptions as NodemailerSendMailOptions } from 'nodemailer';
import type { Address } from 'nodemailer/lib/mailer';

type To = {
  address: string;
  name?: string;
  type?: 'to' | 'cc' | 'bcc';
}

type Attachments = {
  mime_type: string;
  name: string;
  content: string;
}

type SendMailOptions = NodemailerSendMailOptions & {
  client_reference?: string;
}

const getFromAddress = (data: SendMailOptions): { address: string; name?: string } => {
  if (!data.from) {
    throw new Error('A sender address is required.');
  }

  const from = data.from as Address;
  if (!from.address) {
    throw new Error('The sender must have an email address.');
  }

  return {
    address: from.address,
    ...(from.name ? { name: from.name } : {})
  };
};

const mapAddress = (address: Address): { email_address: To }[] => {
  if (address.group) {
    return address.group.flatMap(mapAddress);
  }
  if (!address.address) {
    throw new Error('Each recipient must have an email address.');
  }

  return [{
    email_address: {
      address: address.address,
      ...(address.name ? { name: address.name } : {})
    }
  }];
};

const appendAddresses = (data: SendMailOptions, type: To['type']): { email_address: To }[] => {
  if (!type || !data[type]) return [];
  return (data[type] as Address[]).flatMap(mapAddress);
};

const appendReplyTo = (data: SendMailOptions): { address: string; name?: string }[] => {
  if (!data.replyTo) return [];
  return (data.replyTo as Address[]).flatMap(mapAddress).map(({ email_address }) => email_address);
};

const appendAttachments = (data: SendMailOptions): Attachments[] => {
  if (!Array.isArray(data.attachments)) return [];

  return data.attachments.reduce((accumulator, attachment) => {
    if (!attachment.contentType?.startsWith('image/')) {
      const name = attachment.filename || attachment.cid;
      if (!name) {
        throw new Error('Each attachment must have a filename or content ID.');
      }
      if (!attachment.contentType) {
        throw new Error(`Attachment "${name}" must have a content type.`);
      }

      accumulator.push({
        name,
        mime_type: attachment.contentType,
        content: attachment.content as string
      });
    }

    return accumulator;
  }, [] as Attachments[]);
};

export const buildZeptomailPayload = (data: SendMailOptions) => {
  return {
    message: {
      from: getFromAddress(data),
      to: appendAddresses(data, 'to'),
      cc: appendAddresses(data, 'cc'),
      bcc: appendAddresses(data, 'bcc'),
      reply_to: appendReplyTo(data),
      subject: data.subject,
      textbody: data.text,
      htmlbody: data.html,
      client_reference: data.client_reference,
      attachments: appendAttachments(data)
    }
  };
};
