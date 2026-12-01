@linobino1/nodemailer-zeptomail-transport
=========================================

# Intro
A custom transport plugin that allows to send email using Nodemailer v10+ via [Zeptomail](https://www.zoho.com/zeptomail/email-api.html) from [ZOHO](https://www.zoho.com/)
# Purpose
This project is a fork of [infinitizon/nodemailer-zeptomail-transport](https://github.com/infinitizon/nodemailer-zeptomail-transport). It requires Nodemailer v10 or newer as a peer dependency and does not support earlier Nodemailer versions. Nodemailer is not bundled with this package; install it separately.
# Support the project
Please support me by clicking the star button -- It helps the engine go on
# Documentation
Common fields in [Nodemailer](https://nodemailer.com/message/#commmon-fields) are supported...even replyTo
## Quick start
Start by installing via [npm](https://www.npmjs.com/)
``` bash
$ npm i nodemailer @linobino1/nodemailer-zeptomail-transport
```
This package requires Node.js 22.18 or newer.
Be sure to get your API Key. Click [here](https://www.zoho.com/zeptomail/help/smtp-home.html#alink2) to see how
## Examples
__Send a simple mail__
```js
   'use strict';
   const nodemailer = require('nodemailer');
   const { ZeptomailTransport } = require('@linobino1/nodemailer-zeptomail-transport');

   const zeptomail = new ZeptomailTransport({
      apiKey: 'test-2453644432757-key'
      region: 'eu', // for EU customers only
   })
   let transport = nodemailer.createTransport(zeptomail);

   transport.sendMail({
      from: 'sender@example.com',
      to: 'recipient@receiver.com',
      replyTo: 'reply-to@example.com',
      subject: 'Zeptomail Transport',
      text: 'Some text to send'
      client_reference: "some optional unique id"
   }).then((info) => {
      console.log('SUCCESS');
   }).catch((error) => {
      console.log('Something is wrong');
   });
```
__Send mail with attachments__
```js
   'use strict';
   const nodemailer = require('nodemailer');
   const { ZeptomailTransport } = require('@linobino1/nodemailer-zeptomail-transport');

   const zeptomail = new ZeptomailTransport({
      apiKey: 'test-2453644432757-key'
      region: 'eu', // for EU customers only
   })
   const transport = nodemailer.createTransport(zeptomail);

   transport.sendMail({
      from: 'sender@example.com',
      to: 'recipient@receiver.com',
      replyTo: 'reply-to@example.com',
      subject: 'Zeptomail Transport',
      html: '<!DOCTYPE html><html><body><img src="cid:attachment" alt="attachment"></body></html>',
      attachments: [{
         content: '/9j/4AAQSkZJRgABAQAAAQABAAD/2wCEAA...', // base64 content
         cid: 'attachment',
         contentType: 'image/jpeg',
         filename: 'attachment.jpg',
         encoding: 'base64'
      }]
   }).then((info) => {
      console.log('SUCCESS');
   }).catch((error) => {
      console.log('Something is wrong');
   });
```
Thanks to [leo](https://github.com/linobino1) for the PR to enable Region support
## License
[MIT](./LICENSE)
