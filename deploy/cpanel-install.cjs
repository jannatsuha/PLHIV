"use strict";

const { execSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const apiDir = path.join(root, "apps", "api");
const webDir = path.join(root, "apps", "web");

function run(cmd, cwd) {
  console.log(`\n> [${path.relative(root, cwd) || "."}] ${cmd}`);
  execSync(cmd, { cwd, stdio: "inherit", env: process.env });
}

if (fs.existsSync(path.join(apiDir, "package.json"))) {
  run("npm ci --omit=dev --no-audit --no-fund", apiDir);
  run("npx --yes prisma@6.19.3 generate --schema=prisma/schema.prisma", apiDir);
}

if (fs.existsSync(path.join(webDir, "package.json"))) {
  run("npm ci --omit=dev --no-audit --no-fund", webDir);
}

console.log("\n[HIV Care BD] Production dependencies and Prisma client ready.");
