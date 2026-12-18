// Minimal local mail catcher for E2E: SMTP on SMTP_PORT, latest message per
// recipient over HTTP on HTTP_PORT. Never point a real deployment at this.
import http from "node:http";
import net from "node:net";

const SMTP_PORT = Number(process.env.SMTP_PORT ?? 2525);
const HTTP_PORT = Number(process.env.HTTP_PORT ?? 2580);
const inbox = new Map();

net
  .createServer((socket) => {
    let buffer = "";
    let data = null;
    let recipient = "";
    let authSteps = 0;
    const send = (line) => socket.write(`${line}\r\n`);
    send("220 localhost sink");
    socket.on("error", () => {});
    socket.on("data", (chunk) => {
      buffer += chunk.toString("utf8");
      let end;
      while ((end = buffer.indexOf("\r\n")) >= 0) {
        const line = buffer.slice(0, end);
        buffer = buffer.slice(end + 2);
        if (data !== null) {
          if (line === ".") {
            inbox.set(recipient, data.join("\n"));
            data = null;
            send("250 queued");
          } else data.push(line);
          continue;
        }
        if (authSteps > 0) {
          authSteps -= 1;
          send(authSteps ? "334 UGFzc3dvcmQ6" : "235 ok");
          continue;
        }
        const verb = line.split(" ")[0].toUpperCase();
        if (verb === "EHLO" || verb === "HELO") send("250-localhost\r\n250 AUTH PLAIN LOGIN");
        else if (verb === "AUTH") {
          if (/^AUTH LOGIN$/i.test(line)) {
            authSteps = 2;
            send("334 VXNlcm5hbWU6");
          } else send("235 ok");
        } else if (verb === "RCPT") {
          recipient = /<(.*)>/.exec(line)?.[1].toLowerCase() ?? "";
          send("250 ok");
        } else if (verb === "DATA") {
          data = [];
          send("354 go ahead");
        } else if (verb === "QUIT") {
          send("221 bye");
          socket.end();
        } else send("250 ok");
      }
    });
  })
  .listen(SMTP_PORT, "127.0.0.1");

http
  .createServer((req, res) => {
    const to = new URL(req.url, "http://localhost").searchParams.get("to") ?? "";
    const message = inbox.get(to.toLowerCase());
    res.writeHead(message ? 200 : 404, { "content-type": "text/plain" }).end(message ?? "");
  })
  .listen(HTTP_PORT, "127.0.0.1", () => console.log(`smtp sink :${SMTP_PORT}, inbox http :${HTTP_PORT}`));
