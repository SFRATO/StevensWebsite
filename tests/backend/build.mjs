// Bundles every Netlify function (as Netlify does, with esbuild) plus the Deno
// handle-form-submission original, into tests/backend/.build/, for the suites.
import * as esbuild from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const out = path.join(here, ".build");
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, "fn"), { recursive: true });

const fnDir = path.join(root, "netlify/functions");
for (const f of fs.readdirSync(fnDir).filter((f) => /\.(ts|tsx)$/.test(f))) {
  await esbuild.build({ entryPoints: [path.join(fnDir, f)], bundle: true, platform: "node", format: "esm",
    outfile: path.join(out, "fn", f.replace(/\.tsx?$/, ".mjs")), jsx: "automatic", packages: "external", logLevel: "error" });
}

// The Deno original, with its remote imports mapped to the same npm packages,
// so the parity suite can run both implementations against the same fakes.
fs.writeFileSync(path.join(out, "deno-serve-stub.mjs"), "export const serve = (h) => { globalThis.__denoHandler = h; };");
const denoMap = { name: "deno-map", setup(b) {
  b.onResolve({ filter: /^https:\/\/deno\.land\/std/ }, () => ({ path: path.join(out, "deno-serve-stub.mjs") }));
  b.onResolve({ filter: /^https:\/\/esm\.sh\/@supabase\/supabase-js/ }, () => ({ path: "@supabase/supabase-js", external: true }));
  b.onResolve({ filter: /^npm:/ }, (a) => ({ path: a.path.slice(4).replace(/@[\d.^~]+$/, ""), external: true }));
} };
await esbuild.build({ entryPoints: [path.join(root, "supabase/functions/handle-form-submission/index.ts")], bundle: true,
  platform: "node", format: "esm", outfile: path.join(out, "deno-hfs.mjs"), plugins: [denoMap], packages: "external", logLevel: "error" });
await esbuild.build({ entryPoints: [path.join(root, "supabase/functions/send-behavior-triggers/index.ts")], bundle: true,
  platform: "node", format: "esm", outfile: path.join(out, "deno-sbt.mjs"), plugins: [denoMap], packages: "external", logLevel: "error" });
await esbuild.build({ entryPoints: [path.join(root, "netlify/functions/_shared/behavior.ts")], bundle: true,
  platform: "node", format: "esm", outfile: path.join(out, "node-behavior.mjs"), jsx: "automatic", packages: "external", logLevel: "error" });
await esbuild.build({ entryPoints: [path.join(root, "netlify/functions/_shared/intake/form-submission.ts")], bundle: true,
  platform: "node", format: "esm", outfile: path.join(out, "node-hfs.mjs"), jsx: "automatic", packages: "external", logLevel: "error" });
console.log("built into tests/backend/.build");
