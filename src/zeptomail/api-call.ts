import https, { type RequestOptions } from "node:https";
import type { ClientRequest, IncomingMessage } from "node:http";

const send = (options: RequestOptions, params?: any): Promise<any> => {
  return new Promise((resolve, reject) => {
    let req: ClientRequest = https.request(options, (res: IncomingMessage) => {
      let chunks: Array<any> = [];

      res.on("data", (chunk) => chunks.push(chunk));

      res.on("end", () => {
        let response: any = JSON.parse(Buffer.concat(chunks).toString());

        if (res.statusCode === 200 || res.statusCode === 201) resolve(response);
        else reject(response);
      });
      res.on("error", (error) => reject(error));
    });
    req.on("error", (error) => reject(error));

    if (params) req.write(params);
    req.end();
  });
};

export const post = (options: RequestOptions, data: Object): Promise<any> => {
  let json: string = JSON.stringify(data);

  options.method = "POST";
  options.headers = {
    "Content-Type": "application/json",
    ...options.headers,
    "Content-Length": Buffer.byteLength(json),
  };
  return send(options, json);
};

export const apiCall = { post };
