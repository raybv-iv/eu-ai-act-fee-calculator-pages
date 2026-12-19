#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const errors = [];

for (const reqFile of ["llms.txt", ".well-known/ucp.json"]) {
  const p = path.join(root, reqFile);
  if (!fs.existsSync(p)) {
    errors.push(`Missing machine-readable agent discovery file: ${reqFile}`);
  }
}

if (fs.existsSync(path.join(root, ".well-known/ucp.json"))) {
  const ucp = JSON.parse(fs.readFileSync(path.join(root, ".well-known/ucp.json"), "utf8"));
  if (!Array.isArray(ucp.catalog) || ucp.catalog.length === 0) {
    errors.push("ucp.json catalog array is empty");
  }
}

const htmlFiles = fs.readdirSync(root).filter((f) => f.endsWith(".html"));
for (const hf of htmlFiles) {
  const html = fs.readFileSync(path.join(root, hf), "utf8");
  const badDivOnclick = html.match(/<(?:div|span)\b[^>]*\bonclick\s*=[^>]*>/gi) || [];
  for (const tag of badDivOnclick) {
    if (!/\brole\s*=\s*["']button["']/i.test(tag)) {
      errors.push(`${hf}: unlabeled non-semantic clickable element without role="button": ${tag.slice(0, 90)}`);
    }
  }
  const dialogs = html.match(/<dialog\b[^>]*>/gi) || [];
  for (const dlg of dialogs) {
    if (!/aria-modal\s*=\s*["']true["']/i.test(dlg)) {
      errors.push(`${hf}: <dialog> missing aria-modal="true": ${dlg}`);
    }
  }
}

if (errors.length > 0) {
  console.error("EAA & Agentic Checkout DOM Regression Gate FAILED:");
  for (const e of errors) console.error(" - " + e);
  process.exit(1);
}
console.log(`EAA & Agentic Checkout DOM Regression Gate PASSED (${htmlFiles.length} HTML files + llms.txt + ucp.json verified).`);
