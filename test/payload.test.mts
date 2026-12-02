import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildZeptomailPayload } from '../dist/src/zeptomail/payload.js';

test('builds a Zeptomail message from Nodemailer fields', () => {
  const payload = buildZeptomailPayload({
    from: { address: 'sender@example.com', name: 'Sender' },
    to: [
      { address: 'to@example.com', name: 'To' },
      {
        group: [
          { address: 'group-one@example.com' },
          { address: 'group-two@example.com', name: 'Group Two' }
        ]
      }
    ],
    cc: [{ address: 'cc@example.com' }],
    bcc: [{ address: 'bcc@example.com' }],
    replyTo: [
      { address: 'reply@example.com', name: 'Reply' },
      { address: 'another-reply@example.com' }
    ],
    subject: 'Hello',
    text: 'Plain text',
    html: '<p>Hello</p>',
    client_reference: 'ref-123'
  });

  assert.deepEqual(payload, {
    message: {
      from: { address: 'sender@example.com', name: 'Sender' },
      to: [
        { email_address: { address: 'to@example.com', name: 'To' } },
        { email_address: { address: 'group-one@example.com' } },
        { email_address: { address: 'group-two@example.com', name: 'Group Two' } }
      ],
      cc: [{ email_address: { address: 'cc@example.com' } }],
      bcc: [{ email_address: { address: 'bcc@example.com' } }],
      reply_to: [
        { address: 'reply@example.com', name: 'Reply' },
        { address: 'another-reply@example.com' }
      ],
      subject: 'Hello',
      textbody: 'Plain text',
      htmlbody: '<p>Hello</p>',
      client_reference: 'ref-123',
      attachments: []
    }
  });
});

test('maps non-image attachments and omits image attachments', () => {
  const payload = buildZeptomailPayload({
    from: { address: 'sender@example.com' },
    attachments: [
      {
        filename: 'report.pdf',
        contentType: 'application/pdf',
        content: 'pdf-content'
      },
      {
        cid: 'inline-image',
        filename: 'image.png',
        contentType: 'image/png',
        content: 'image-content'
      }
    ]
  });

  assert.deepEqual(payload.message.attachments, [{
    name: 'report.pdf',
    mime_type: 'application/pdf',
    content: 'pdf-content'
  }]);
});

test('uses a content ID as the attachment name when no filename is provided', () => {
  const payload = buildZeptomailPayload({
    from: { address: 'sender@example.com' },
    attachments: [{
      cid: 'document',
      contentType: 'text/plain',
      content: 'content'
    }]
  });

  assert.deepEqual(payload.message.attachments, [{
    name: 'document',
    mime_type: 'text/plain',
    content: 'content'
  }]);
});

test('requires a sender address', () => {
  assert.throws(
    () => buildZeptomailPayload({ to: [{ address: 'to@example.com' }] }),
    { message: 'A sender address is required.' }
  );
  assert.throws(
    () => buildZeptomailPayload({ from: {} }),
    { message: 'The sender must have an email address.' }
  );
});

test('requires each recipient to have an email address', () => {
  assert.throws(
    () => buildZeptomailPayload({
      from: { address: 'sender@example.com' },
      to: [{ name: 'No address' }]
    }),
    { message: 'Each recipient must have an email address.' }
  );
});

test('requires an attachment name and content type', () => {
  assert.throws(
    () => buildZeptomailPayload({
      from: { address: 'sender@example.com' },
      attachments: [{ contentType: 'text/plain', content: 'content' }]
    }),
    { message: 'Each attachment must have a filename or content ID.' }
  );
  assert.throws(
    () => buildZeptomailPayload({
      from: { address: 'sender@example.com' },
      attachments: [{ filename: 'file.txt', content: 'content' }]
    }),
    { message: 'Attachment "file.txt" must have a content type.' }
  );
});
