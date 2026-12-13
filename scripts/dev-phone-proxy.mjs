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
      `\n❌ Port ${listenPort} ইতিমধ্যে ব্যবহার হচ্ছে (already in use).\n` +
        `   অন্য terminal-এ আগের proxy/server চললে সেটা Ctrl+C দিয়ে বন্ধ করুন,\n` +
        `   অথবা অন্য port দিন: PHONE_PROXY_PORT=3003 pnpm dev:phone\n`,
    );
  } else {
    console.error(`\n❌ Phone proxy error: ${error.message}\n`);
  }
  process.exit(1);
});

server.listen(listenPort, "0.0.0.0", () => {
  console.log(`
📱 Phone proxy চালু: port ${listenPort} -> ${targetHost}:${targetPort}

1. অন্য terminal-এ Next dev server চালু রাখুন:  pnpm dev
   (desktop: http://localhost:${targetPort})
2. ফোন আর PC একই Wi-Fi-তে রাখুন।
3. PC-র Wi-Fi IPv4 বের করুন: Windows-এ ipconfig চালিয়ে
   "Wireless LAN adapter Wi-Fi" অংশের "IPv4 Address" দেখুন
   (সাধারণত 192.168.x.x দিয়ে শুরু হয়)।
4. ফোনের browser-এ খুলুন:  http://<PC-Wi-Fi-IPv4>:${listenPort}
5. Windows Firewall অনুমতি চাইলে Private network-এ Allow করুন।

বন্ধ করতে Ctrl+C চাপুন। (Press Ctrl+C to stop.)
`);
});
