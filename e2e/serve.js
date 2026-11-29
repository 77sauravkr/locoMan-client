// Serves the built app like production: the headers from vercel.json and /api proxied.
// Testing with the real security headers catches blocked images, scripts and requests.
import { createReadStream, existsSync, readFileSync, statSync } from "node:fs";
import http from "node:http";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const dist = path.join(root, "dist");
const vercel = JSON.parse(readFileSync(path.join(root, "vercel.json"), "utf8"));
const headers = Object.fromEntries(vercel.headers[0].headers.map((h) => [h.key, h.value]));
const apiPort = Number(process.env.API_PORT) || 10100;
const TYPES = {
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".html": "text/html",
  ".png": "image/png",
  ".webmanifest": "application/manifest+json",
  ".jpg": "image/jpeg",
  ".mp4": "video/mp4",
};

http
  .createServer((req, res) => {
    if (req.url.startsWith("/api/")) {
      const upstream = http.request({ port: apiPort, path: req.url, method: req.method, headers: req.headers }, (reply) => {
        res.writeHead(reply.statusCode, reply.headers);
        reply.pipe(res);
      });
      upstream.on("error", () => res.writeHead(502).end());
      return req.pipe(upstream);
    }
    let file = path.join(dist, path.posix.normalize(req.url.split("?")[0]));
    if (!file.startsWith(dist) || !existsSync(file) || statSync(file).isDirectory()) file = path.join(dist, "index.html");
    res.writeHead(200, { ...headers, "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
    createReadStream(file).pipe(res);
  })
  .listen(Number(process.env.WEB_PORT) || 5190);
