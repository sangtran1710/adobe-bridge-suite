import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_LOCAL_ROOT = path.resolve(
  __dirname,
  "..",
  "..",
  "..",
  ".runtime",
  "ae-mcp-bridge"
);

const DEFAULT_PROJECT_SLUG = process.env.ADOBE_BRIDGE_PROJECT_SLUG || "current-project";

export const DEFAULT_AGENT_OUTPUT_ROOT = path.resolve(
  __dirname,
  "..",
  "..",
  "..",
  "project-output",
  DEFAULT_PROJECT_SLUG,
  "apps",
  "after-effects"
);

export const DEFAULT_AE_EXPORT_ROOT =
  process.env.AE_EXPORT_ROOT ||
  path.join(DEFAULT_AGENT_OUTPUT_ROOT, "exports");

export const DEFAULT_AE_BRIDGE_ROOT =
  process.env.AE_BRIDGE_ROOT || DEFAULT_LOCAL_ROOT;

export function resolveAeBridgeRoot(customRoot) {
  return customRoot || process.env.AE_BRIDGE_ROOT || DEFAULT_AE_BRIDGE_ROOT;
}

export function resolveAeExportRoot(customRoot) {
  return customRoot || process.env.AE_EXPORT_ROOT || DEFAULT_AE_EXPORT_ROOT;
}

export function getAeRequiredFiles(rootPath) {
  return [
    path.join(rootPath, "after-effects-bridge-runtime.jsx"),
    path.join(rootPath, "mcp-bridge-auto.jsx"),
  ];
}
