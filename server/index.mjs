import { createServer } from "node:http";
import { extname, join, resolve } from "node:path";
import { readFile, stat } from "node:fs/promises";
import { verifyFreeFireUid, createRateLimiter } from "./freeFireVerification.mjs";

const PORT = Number(process.env.PORT || 3000);
const ROOT_DIR = resolve(process.cwd());
const DIST_DIR = resolve(ROOT_DIR, "dist");
const STATIC_DIR = DIST_DIR;
const allowRequest = createRateLimiter();

const contentTypes = new Map([
  [".html", "text/html; charset=utf-8"],
  [".js", "application/javascript; charset=utf-8"],
  [".mjs", "application/javascript; charset=utf-8"],
  [".css", "text/css; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".svg", "image/svg+xml"],
  [".png", "image/png"],
  [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"],
  [".ico", "image/x-icon"],
  [".webp", "image/webp"],
  [".woff2", "font/woff2"],
]);

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify(payload));
}

function getClientId(req) {
  const forwardedFor = req.headers["x-forwarded-for"];
  if (typeof forwardedFor === "string" && forwardedFor.trim()) {
    return forwardedFor.split(",")[0].trim();
  }

  return req.socket.remoteAddress || "unknown";
}

function isProbablyAsset(pathname) {
  return Boolean(extname(pathname));
}

async function readRequestBody(req) {
  const chunks = [];

  for await (const chunk of req) {
    chunks.push(chunk);
  }

  const raw = Buffer.concat(chunks).toString("utf8");
  if (!raw) {
    return {};
  }

  return JSON.parse(raw);
}

async function serveStatic(req, res, pathname) {
  const relativePath = pathname === "/" ? "/index.html" : pathname;
  const filePath = join(STATIC_DIR, relativePath);

  try {
    const fileStats = await stat(filePath);
    if (fileStats.isDirectory()) {
      throw new Error("directory");
    }

    const contentType = contentTypes.get(extname(filePath)) || "application/octet-stream";
    const file = await readFile(filePath);

    res.writeHead(200, {
      "Content-Type": contentType,
      "Cache-Control": pathname === "/index.html" ? "no-store" : "public, max-age=31536000, immutable",
    });
    res.end(file);
    return true;
  } catch {
    if (pathname === "/index.html") {
      return false;
    }

    if (!isProbablyAsset(pathname)) {
      return serveStatic(req, res, "/index.html");
    }

    return false;
  }
}

const server = createServer(async (req, res) => {
  if (!req.url) {
    sendJson(res, 400, { success: false, error: "Bad request." });
    return;
  }

  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const { pathname } = url;

  if (pathname === "/health") {
    sendJson(res, 200, { ok: true });
    return;
  }

  if (pathname === "/api/free-fire/verify-uid") {
    if (req.method !== "POST") {
      sendJson(res, 405, { success: false, error: "Method not allowed." });
      return;
    }

    const clientId = getClientId(req);
    if (!allowRequest(clientId)) {
      sendJson(res, 429, { success: false, error: "Too many requests. Please wait and try again." });
      return;
    }

    try {
      const body = await readRequestBody(req);
      const uid = typeof body.uid === "string" || typeof body.uid === "number" ? String(body.uid) : "";
      const result = await verifyFreeFireUid(uid);
      sendJson(res, result.success ? 200 : 400, result);
    } catch {
      sendJson(res, 400, { success: false, error: "Invalid UID or verification service unavailable." });
    }

    return;
  }

  if (req.method === "GET" || req.method === "HEAD") {
    const served = await serveStatic(req, res, pathname);
    if (served) {
      return;
    }
  }

  sendJson(res, 404, { success: false, error: "Not found." });
});

server.listen(PORT, () => {
  console.log(`NRX API server listening on http://localhost:${PORT}`);
});
