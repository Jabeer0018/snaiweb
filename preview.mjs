import { homedir } from "node:os";
import { mkdir, readFile, writeFile, rename, unlink } from "node:fs/promises";
import { randomUUID } from "node:crypto";
// Serve the exported site on loopback only. No package installation required.
import { gradePaper } from "./lib/check-paper.mjs";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { createReadStream, existsSync, statSync, realpathSync } from "node:fs";
import { join, extname, sep, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { execFile } from "node:child_process";
const base = fileURLToPath(new URL("./out/", import.meta.url));
if (!existsSync(join(base, "index.html"))) {
  console.error(
    "Preview files are missing. Run npm ci and npm run build:preview to rebuild them.",
  );
  process.exit(1);
}
const root = realpathSync(base);
const types = {
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json",
  ".html": "text/html",
  ".txt": "text/plain",
  ".woff2": "font/woff2",
  ".wasm": "application/wasm",
  ".mjs": "text/javascript",
  ".ttf": "font/ttf",
  ".woff": "font/woff",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
};
const hosted = process.env.SNAI_HOSTED === "1" && !!process.env.SNAI_ORIGIN;
const host = hosted ? "0.0.0.0" : "127.0.0.1";
const bank = JSON.parse(
  readFileSync(
    new URL("./content/practice-bank.json", import.meta.url),
    "utf8",
  ),
);
const server = createServer(async (req, res) => {
  try {
    if (req.url === "/api/health" && req.method === "GET") {
      res.writeHead(200, {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      });
      res.end(
        JSON.stringify({
          service: "SNAI",
          status: "ready",
          practiceItems: bank.length,
        }),
      );
      return;
    }
    const profile = req.url?.match(/^\/api\/profile\/([a-f0-9]{64})$/);
    if (profile && hosted) { res.writeHead(404); res.end(); return; }
    if (profile) {
      if (
        req.headers.host !== "127.0.0.1:" + port &&
        req.headers.host !== "localhost:" + port
      ) {
        res.writeHead(403);
        res.end();
        return;
      }
      const dir = join(homedir(), ".snai-study"),
        path = join(dir, profile[1]);
      res.setHeader("Cache-Control", "no-store");
      if (req.method === "GET") {
        try {
          const data = await readFile(path);
          res.writeHead(200, { "Content-Type": "application/octet-stream" });
          res.end(data);
        } catch {
          res.writeHead(404);
          res.end();
        }
        return;
      }
      if (
        req.method !== "POST" ||
        req.headers.origin !== "http://" + req.headers.host ||
        req.headers["content-type"] !== "application/octet-stream"
      ) {
        res.writeHead(403);
        res.end();
        return;
      }
      let value = "";
      req.setEncoding("utf8");
      for await (const chunk of req) {
        value += chunk;
        if (value.length > 12000000) {
          res.writeHead(413);
          res.end();
          return;
        }
      }
      if (value.length % 2 || value.length < 56 || !/^[0-9a-f]+$/.test(value))
        throw Error();
      await mkdir(dir, { recursive: true, mode: 0o700 });
      const tmp = path + "-" + randomUUID();
      try {
        await writeFile(tmp, value, { mode: 0o600, flag: "wx", flush: true });
        await rename(tmp, path);
      } catch {
        await unlink(tmp).catch(() => {});
        res.writeHead(500);
        res.end("Profile could not be saved.");
        return;
      }
      res.writeHead(204);
      res.end();
      return;
    }
    if (req.url === "/api/paper" && req.method === "POST") {
      if (!req.headers["content-type"]?.startsWith("application/json")) {
        res.writeHead(415);
        res.end();
        return;
      }
      let body = "";
      req.setEncoding("utf8");
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 24000) {
          res.writeHead(413);
          res.end();
          return;
        }
      }
      const score = gradePaper(bank, JSON.parse(body));
      res.writeHead(200, {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      });
      res.end(JSON.stringify(score));
      return;
    }
    if (!["GET", "HEAD"].includes(req.method)) {
      res.writeHead(405);
      res.end();
      return;
    }
    const name = decodeURIComponent(
      new URL(req.url, "http://localhost").pathname,
    ).replace(/^\/+|\/+$/g, "");
    const path = resolve(root, name || "index.html");
    const file = [path, path + ".html", join(path, "index.html")].find(
      (candidate) =>
        candidate.startsWith(root + sep) &&
        existsSync(candidate) &&
        statSync(candidate).isFile() &&
        realpathSync(candidate).startsWith(root + sep),
    );
    if (!file) {
      res.writeHead(404);
      res.end("Page not found");
      return;
    }
    res.writeHead(200, {
      "Content-Type":
        types[extname(file)] ??
        (name.startsWith("api/")
          ? "application/json"
          : "application/octet-stream"),
      "Cache-Control": name.startsWith("linux/") ? "private, max-age=3600" : "no-cache",
    });
    if (req.method === "HEAD") {
      res.end();
      return;
    }
    createReadStream(file)
      .on("error", () => res.destroy())
      .pipe(res);
  } catch {
    res.writeHead(400);
    res.end("Bad request");
  }
});
let port = Number(process.env.PORT || 3000);
const limit = port + 15;
server.on("error", (error) => {
  if (!hosted && error.code === "EADDRINUSE" && port < limit) {
    console.warn(
      "Port " +
        port +
        " is busy. The next address has separate browser progress. Return to the original port to access earlier work.",
    );
    server.listen(++port, host);
    return;
  }
  console.error("Could not start the preview.", error.message);
  process.exitCode = 1;
});
server.on("listening", () => {
  if (hosted) { console.log("Serving SNAI on", process.env.SNAI_ORIGIN); return; }
  const url = "http://" + host + ":" + port + "/";
  console.log(
    "SNAI is ready at " +
      url +
      "\nKeep this window open. Press Control + C to stop.",
  );
  if (process.platform === "darwin" && !process.env.NO_OPEN)
    execFile("open", [url], (err) => {
      if (err) console.log("Paste the address above into Safari.");
    });
});
server.listen(port, host);
