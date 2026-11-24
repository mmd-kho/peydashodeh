/**
 * Deploy Peydashodeh to Vercel production via the REST API
 * (bypasses the CLI, which cannot handle team-scoped `vcp_` tokens).
 *
 * Usage:
 *   VERCEL_TOKEN=... node scripts/api-deploy.mjs
 *
 * Flow (https://vercel.com/docs/rest-api/deployments):
 *   1. Build a manifest of source files (sha1 + size).
 *   2. POST /v13/deployments  -> returns deployment id + missing files.
 *   3. Upload each missing file to /v2/deployments/{id}/files?build=1.
 *   4. Poll the deployment until READY / ERROR.
 */
import fs from "fs";
import path from "path";
import crypto from "crypto";

const TOKEN = process.env.VERCEL_TOKEN;
if (!TOKEN) {
  console.error("ERROR: VERCEL_TOKEN env var is required.");
  process.exit(1);
}
const TEAM = "team_mEA7M53IqwsEMvX9IXnIty6P";
const PROJECT = "peydashodeh";
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const API = `https://api.vercel.com`;

const INCLUDE_DIRS = ["src", "public", "prisma"];
const INCLUDE_FILES = [
  "package.json",
  "bun.lock",
  "tsconfig.json",
  "next.config.ts",
  "tailwind.config.ts",
  "postcss.config.mjs",
  "components.json",
  "vercel.json",
  "eslint.config.mjs",
];
const SKIP = new Set([".env", ".DS_Store", "schema.sqlite.bak"]);

function collect(relDir) {
  const abs = path.join(ROOT, relDir);
  const out = [];
  for (const entry of fs.readdirSync(abs, { withFileTypes: true })) {
    if (SKIP.has(entry.name)) continue;
    const rel = path.posix.join(relDir, entry.name);
    if (entry.isDirectory()) out.push(...collect(rel));
    else out.push(rel);
  }
  return out;
}

const relFiles = [
  ...INCLUDE_DIRS.flatMap(collect),
  ...INCLUDE_FILES.filter((f) => fs.existsSync(path.join(ROOT, f))),
];

const sha1ByFile = new Map();
let totalBytes = 0;
for (const rel of relFiles) {
  const buf = fs.readFileSync(path.join(ROOT, rel));
  sha1ByFile.set(
    rel,
    crypto.createHash("sha1").update(buf).digest("hex"),
  );
  totalBytes += buf.length;
}

// Temporarily flip the Prisma provider to postgresql so the server build
// compiles the client for the Supabase database (restored right after the
// manifest is built — file contents are already in memory as base64).
const schemaPath = path.join(ROOT, "prisma", "schema.prisma");
const schemaOriginal = fs.readFileSync(schemaPath, "utf8");
const flipped = /provider\s*=\s*"sqlite"/.test(schemaOriginal);
try {
  if (flipped) {
    fs.writeFileSync(
      schemaPath,
      schemaOriginal.replace(/provider\s*=\s*"sqlite"/, 'provider = "postgresql"'),
    );
    console.log("prisma provider flipped to postgresql for the build");
  }
  // The v13 API requires inline file content: { file, data, encoding }.
  // Binary safety matters (jpg/png/woff2), so everything is sent as base64.
  var manifest = relFiles.map((rel) => {
    const buf = fs.readFileSync(path.join(ROOT, rel));
    return {
      file: rel,
      data: buf.toString("base64"),
      encoding: "base64",
    };
  });
} finally {
  if (flipped) fs.writeFileSync(schemaPath, schemaOriginal);
}
console.log(`manifest: ${manifest.length} files, ${(totalBytes / 1048576).toFixed(1)} MB (base64 inline)`);

// 1. create deployment
const createRes = await fetch(`${API}/v13/deployments?teamId=${TEAM}&skipAutoDetectionConfirmation=1`, {
  method: "POST",
  headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
  body: JSON.stringify({
    name: PROJECT,
    target: "production",
    files: manifest,
    projectSettings: {
      framework: "nextjs",
      installCommand: "bun install",
      buildCommand: "prisma generate && next build",
    },
  }),
});
const dep = await createRes.json();
if (!createRes.ok) {
  console.error("CREATE FAILED:", JSON.stringify(dep));
  process.exit(1);
}
console.log(`deployment: ${dep.id} state=${dep.readyState} missing=${(dep.missing || []).length}`);

// 2. upload missing files
for (const m of dep.missing || []) {
  const buf = fs.readFileSync(path.join(ROOT, m.file));
  const up = await fetch(`${API}/v2/deployments/${dep.id}/files?teamId=${TEAM}&build=1`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      "Content-Type": "application/octet-stream",
      "x-vercel-digest": sha1ByFile.get(m.file) || crypto.createHash("sha1").update(buf).digest("hex"),
    },
    body: new Uint8Array(buf),
  });
  if (!up.ok) {
    console.error(`UPLOAD FAILED (${m.file}):`, up.status, await up.text());
    process.exit(1);
  }
}
console.log(`uploaded ${dep.missing?.length || 0} files`);

// 3. poll until ready
for (let i = 0; i < 60; i++) {
  await new Promise((r) => setTimeout(r, 8000));
  const st = await fetch(`${API}/v13/deployments/${dep.id}?teamId=${TEAM}`, {
    headers: { Authorization: `Bearer ${TOKEN}` },
  });
  const sd = await st.json();
  const rs = sd.readyState;
  console.log(`[${new Date().toLocaleTimeString()}] ${rs}${sd.readySubstate ? " / " + sd.readySubstate : ""}`);
  if (rs === "READY" || rs === "ERROR" || rs === "CANCELED") {
    console.log("url:  ", sd.url);
    console.log("alias:", JSON.stringify(sd.alias));
    if (sd.errorMessage) console.log("error:", JSON.stringify(sd.errorMessage));
    process.exit(rs === "READY" ? 0 : 2);
  }
}
console.error("TIMEOUT waiting for build");
process.exit(3);
