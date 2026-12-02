# @linobino1/nodemailer-zeptomail-transport

A Nodemailer transport for sending email through
[Zeptomail](https://www.zoho.com/zeptomail/email-api.html) by
[Zoho](https://www.zoho.com/).

This is a fork of
[infinitizon/nodemailer-zeptomail-transport](https://github.com/infinitizon/nodemailer-zeptomail-transport).
Compared to the parent package, this fork is ESM-only and requires Node.js 22.18
or newer and Nodemailer 10 or newer. Nodemailer is a peer dependency and must be
installed separately.

## Usage

Install the package and Nodemailer:

```bash
npm install nodemailer @linobino1/nodemailer-zeptomail-transport
```

Get an API key from
[Zeptomail](https://www.zoho.com/zeptomail/help/smtp-home.html#alink2). Set
`region` to `'eu'` for EU accounts; otherwise, it can be omitted.

Send a message:

```js
import nodemailer from "nodemailer";
import { ZeptomailTransport } from "@linobino1/nodemailer-zeptomail-transport";

const transport = nodemailer.createTransport(
  new ZeptomailTransport({
    apiKey: "your-api-key",
    region: "eu",
  }),
);

await transport.sendMail({
  from: "sender@example.com",
  to: "recipient@example.com",
  replyTo: "replies@example.com",
  subject: "A message from Zeptomail",
  text: "Hello!",
  client_reference: "optional unique id",
});
```

To include an attachment, add an `attachments` array to the message:

```js
await transport.sendMail({
  from: "sender@example.com",
  to: "recipient@example.com",
  subject: "A message with an attachment",
  html: '<p>See the <img src="cid:attachment" alt="attachment">.</p>',
  attachments: [
    {
      content: "base64-encoded-content",
      cid: "attachment",
      contentType: "image/jpeg",
      filename: "attachment.jpg",
      encoding: "base64",
    },
  ],
});
```

## Limitations

The transport maps `from`, `to`, `cc`, `bcc`, `replyTo`, `subject`, `text`,
`html`, `client_reference`, and attachments to the ZeptoMail API. Other
Nodemailer options, including `headers`, `priority`, `inReplyTo`, `references`,
and `icalEvent`, are not forwarded. Image attachments are currently omitted.

## License

[MIT](./LICENSE)
