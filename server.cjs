"use strict";

/**
 * HIV Care BD — Unified cPanel (Phusion Passenger) Production Server
 * Runs both NestJS API (/gateway/* and /v1/*) and Next.js Web App in a single
 * Node.js 20/22 process to stay well within shared hosting RAM & port limits.
 */

const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { createRequire } = require("node:module");

// Load apps/api/.env locally if present (cPanel injects env vars directly via UI)
const localEnvPath = path.join(__dirname, "apps", "api", ".env");
if (fs.existsSync(localEnvPath)) {
  const lines = fs.readFileSync(localEnvPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^['"]|['"]$/g, "");
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

process.env.NODE_ENV = "production";

const apiDir = path.join(__dirname, "apps", "api");
const webDir = path.join(__dirname, "apps", "web");

const apiRequire = createRequire(path.join(apiDir, "package.json"));
const webRequire = createRequire(path.join(webDir, "package.json"));

let nestHandler = null;
let nextHandler = null;
let bootError = null;

async function boot() {
  // 0. Ensure latest database columns & tables exist (safe idempotent startup guard)
  try {
    const { ensureSchemaAndBackfill } = apiRequire("./scripts/ensure-schema.cjs");
    await ensureSchemaAndBackfill();
  } catch (err) {
    console.warn(
      "[HIV Care BD] Startup schema guard skipped:",
      err && err.message ? err.message : err,
    );
  }

  // 1. Boot NestJS API (no second port; mounted directly on this HTTP server)
  apiRequire("reflect-metadata");
  const { NestFactory } = apiRequire("@nestjs/core");
  const helmet = apiRequire("helmet");
  const { AppModule } = apiRequire("./dist/app.module.js");

  const nestApp = await NestFactory.create(AppModule, { logger: ["error", "warn"] });
  if (typeof nestApp.useBodyParser === "function") {
    nestApp.useBodyParser("json", { limit: "6mb" });
  }
  nestApp.enableShutdownHooks();
  nestApp.set("trust proxy", 1);
  const helmetFn = typeof helmet === "function" ? helmet : helmet.default;
  nestApp.use(helmetFn({ crossOriginResourcePolicy: { policy: "same-origin" } }));

  const expressApp = nestApp.getHttpAdapter().getInstance();
  expressApp.use("/v1", (req, res, next) => {
    if (!req.path || !req.path.startsWith("/media/")) {
      res.setHeader("Cache-Control", "no-store");
    }
    next();
  });

  await nestApp.init();
  nestHandler = expressApp;

  // Bind a private ephemeral loopback on 127.0.0.1 so Next.js SSR calls
  // hit NestJS in-process with zero DNS/TLS/NAT issues on shared cPanel hosts.
  if (!process.env.API_INTERNAL_URL) {
    try {
      const internalServer = http.createServer(nestHandler);
      await new Promise((resolve, reject) => {
        internalServer.once("error", reject);
        internalServer.listen(0, "127.0.0.1", () => resolve());
      });
      const addr = internalServer.address();
      if (addr && typeof addr === "object" && addr.port) {
        process.env.API_INTERNAL_URL = `http://127.0.0.1:${addr.port}`;
      }
    } catch (err) {
      console.warn(
        "[HIV Care BD] Internal loopback bind skipped:",
        err && err.message ? err.message : err,
      );
    }
  }

  // 2. Boot Next.js Web App (production build from apps/web/.next)
  const next = webRequire("next");
  const nextApp = next({
    dev: false,
    dir: webDir,
  });
  await nextApp.prepare();
  nextHandler = nextApp.getRequestHandler();
}

const bootPromise = boot().catch((err) => {
  bootError = err;
  console.error("[HIV Care BD] Startup error:", err && err.message ? err.message : err);
});

const server = http.createServer(async (req, res) => {
  try {
    if (!nestHandler || !nextHandler) {
      await bootPromise;
    }
    if (bootError || !nestHandler || !nextHandler) {
      res.statusCode = 503;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.end(
        JSON.stringify({
          status: "starting_or_misconfigured",
          message: "Service unavailable. Check cPanel Node.js stderr log and environment variables.",
        }),
      );
      return;
    }

    const url = req.url || "/";
    if (url === "/gateway" || url.startsWith("/gateway/") || url.startsWith("/gateway?")) {
      req.url = url.replace(/^\/gateway/, "/v1");
      nestHandler(req, res);
      return;
    }

    if (url === "/v1" || url.startsWith("/v1/") || url.startsWith("/v1?")) {
      nestHandler(req, res);
      return;
    }

    await nextHandler(req, res);
  } catch (err) {
    console.error("[HIV Care BD] Request error:", err && err.message ? err.message : err);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      res.end("Internal Server Error");
    }
  }
});

// Phusion Passenger automatically binds via process.env.PORT (or 'passenger' socket)
const port = process.env.PORT || 3000;
server.listen(port, () => {
  console.log(`[HIV Care BD] Unified server listening on port ${port}`);
});
