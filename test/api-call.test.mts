import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import https from 'node:https';
import { test } from 'node:test';
import { post } from '../dist/src/zeptomail/api-call.js';

type ResponseMockOptions = {
  statusCode?: number;
  body?: unknown;
  requestError?: Error;
  responseError?: Error;
};

const mockResponse = (
  t: import('node:test').TestContext,
  { statusCode, body, requestError, responseError }: ResponseMockOptions
) => {
  let requestOptions;
  let requestBody;

  t.mock.method(https, 'request', (options, callback) => {
    requestOptions = options;
    const request = new EventEmitter();
    request.write = (data) => { requestBody = data; };
    request.end = () => {
      if (requestError) {
        request.emit('error', requestError);
        return;
      }

      const response = new EventEmitter();
      response.statusCode = statusCode;
      callback(response);
      if (responseError) {
        response.emit('error', responseError);
        return;
      }
      response.emit('data', Buffer.from(JSON.stringify(body)));
      response.emit('end');
    };
    return request;
  });

  return {
    get requestOptions() { return requestOptions; },
    get requestBody() { return requestBody; }
  };
};

test('posts JSON and resolves successful responses', async (t) => {
  const responseBody = { data: [{ _id: 'message-1' }] };
  const mock = mockResponse(t, { statusCode: 201, body: responseBody });
  const options = { hostname: 'api.example.com', headers: { Authorization: 'key' } };

  const response = await post(options, { message: 'hello' });

  assert.deepEqual(response, responseBody);
  assert.deepEqual(mock.requestOptions, {
    hostname: 'api.example.com',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'key',
      'Content-Length': Buffer.byteLength('{"message":"hello"}')
    }
  });
  assert.equal(mock.requestBody, '{"message":"hello"}');
});

test('rejects non-success responses with the parsed response body', async (t) => {
  const responseBody = { error: 'unauthorized' };
  mockResponse(t, { statusCode: 401, body: responseBody });

  await assert.rejects(post({}, {}), (error) => {
    assert.deepEqual(error, responseBody);
    return true;
  });
});

test('rejects request and response errors', async (t) => {
  const requestError = new Error('connection failed');
  mockResponse(t, { requestError });
  await assert.rejects(post({}, {}), requestError);

  const responseError = new Error('response failed');
  mockResponse(t, { statusCode: 200, responseError });
  await assert.rejects(post({}, {}), responseError);
});
