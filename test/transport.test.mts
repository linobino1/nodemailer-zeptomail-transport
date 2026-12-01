import assert from 'node:assert/strict';
import nodemailer from 'nodemailer';
import { test } from 'node:test';
import { apiCall } from '../dist/src/zeptomail/api-call.js';
import { ZeptomailTransport } from '../dist/src/nodemailer/transport.js';

const endpoints: Array<{ region: 'default' | 'eu' | undefined; hostname: string }> = [
  { region: undefined, hostname: 'zeptomail.zoho.com' },
  { region: 'default', hostname: 'zeptomail.zoho.com' },
  { region: 'eu', hostname: 'api.zeptomail.eu' }
];

for (const { region, hostname } of endpoints) {
  test(`sends mail using the ${region ?? 'default'} endpoint and returns message info`, async (t: import('node:test').TestContext) => {
    const zeptomailResponse = [{ _id: 'message-1', email: 'to@example.com', status: 'sent', reject_reason: null }];
    let request;
    t.mock.method(apiCall, 'post', (options, message) => {
      request = { options, message };
      return Promise.resolve({ data: zeptomailResponse });
    });

    const transport = nodemailer.createTransport(new ZeptomailTransport({
      apiKey: 'test-api-key',
      ...(region ? { region } : {})
    }));
    const info = await transport.sendMail({
      from: { name: 'Sender', address: 'sender@example.com' },
      to: { name: 'Recipient', address: 'to@example.com' },
      subject: 'Hello',
      text: 'Plain text'
    });

    assert.equal(request.options.protocol, 'https:');
    assert.equal(request.options.hostname, hostname);
    assert.equal(request.options.path, '/v1.1/email');
    assert.equal(request.options.headers.Authorization, 'test-api-key');
    assert.equal(request.message.subject, 'Hello');
    assert.equal(request.message.textbody, 'Plain text');
    assert.equal(typeof info.messageId, 'string');
    assert.deepEqual(info.message, request.message);
    assert.deepEqual(info.envelope.to, ['to@example.com']);
    assert.deepEqual(info.zeptomailResponse, zeptomailResponse);
    assert.equal(info.response, JSON.stringify(zeptomailResponse));
  });
}

test('does not call the API when payload validation fails', async (t: import('node:test').TestContext) => {
  let apiCalled = false;
  t.mock.method(apiCall, 'post', () => {
    apiCalled = true;
    return Promise.resolve({ data: [] });
  });

  const transport = nodemailer.createTransport(new ZeptomailTransport({ apiKey: 'test-api-key' }));

  await assert.rejects(
    transport.sendMail({ to: 'to@example.com', subject: 'Missing sender' }),
    { message: 'A sender address is required.' }
  );
  assert.equal(apiCalled, false);
});

test('propagates API errors to Nodemailer callers', async (t: import('node:test').TestContext) => {
  const apiError = { error: 'unauthorized' };
  t.mock.method(apiCall, 'post', () => Promise.reject(apiError));

  const transport = nodemailer.createTransport(new ZeptomailTransport({ apiKey: 'invalid-key' }));

  await assert.rejects(
    transport.sendMail({
      from: 'sender@example.com',
      to: 'to@example.com',
      subject: 'Hello'
    }),
    (error) => {
      assert.deepEqual(error, apiError);
      return true;
    }
  );
});
