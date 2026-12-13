// Phone check proxy for local development.
//
// Why: two `next dev` servers cannot run in the same folder at the same
// time (Next.js dev lock), even on different ports. So run ONE Next dev
// server for the desktop and forward the phone port to it:
//
//   Terminal 1:  pnpm dev          -> desktop  http://localhost:3000
//   Terminal 2:  pnpm dev:phone    -> phone    http://<PC-Wi-Fi-IPv4>:3002
//
// This script is a tiny TCP proxy (Node built-in `net` only, no packages):
// it listens on 0.0.0.0:3002 and forwards every connection to
// 127.0.0.1:3000. Desktop and phone see the same server, so hot reload /
// live updates work on both.
//
// Optional overrides (defaults are 3002 -> 3000):
//   PHONE_PROXY_PORT=3002 PHONE_PROXY_TARGET_PORT=3000 pnpm dev:phone

import net from "node:net";

const listenPort = Number(process.env.PHONE_PROXY_PORT) || 3002;
const targetPort = Number(process.env.PHONE_PROXY_TARGET_PORT) || 3000;
const targetHost = "127.0.0.1";

const server = net.createServer((client) => {
  const upstream = net.connect(targetPort, targetHost);

  // Never crash on a dropped phone connection or when the Next dev
  // server is not up yet; just close this one connection.
  client.on("error", () => upstream.destroy());
  upstream.on("error", () => client.destroy());

  client.pipe(upstream);
  upstream.pipe(client);
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(
      `\n❌ Port ${listenPort} is already in use.\n` +
        `   If a previous proxy/server is running in another terminal,\n` +
        `   stop it with Ctrl+C, or use another port:\n` +
        `   PHONE_PROXY_PORT=3003 pnpm dev:phone\n`,
    );
  } else {
    console.error(`\n❌ Phone proxy error: ${error.message}\n`);
  }
  process.exit(1);
});

server.listen(listenPort, "0.0.0.0", () => {
  console.log(`
📱 Phone proxy running: port ${listenPort} -> ${targetHost}:${targetPort}

1. Keep the Next dev server running in another terminal:  pnpm dev
   (desktop: http://localhost:${targetPort})
2. Keep the phone and the PC on the same Wi-Fi.
3. Find the PC's Wi-Fi IPv4: on Windows, run ipconfig and look at
   "IPv4 Address" under "Wireless LAN adapter Wi-Fi"
   (it usually starts with 192.168.x.x).
4. Open on the phone browser:  http://<PC-Wi-Fi-IPv4>:${listenPort}
5. If Windows Firewall asks, allow it on Private networks.

Press Ctrl+C to stop.
`);
});
