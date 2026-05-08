import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_LOCAL_ROOT = path.resolve(
  __dirname,
  "..",
  "..",
  "..",
  ".runtime",
  "premiere-cep-bridge"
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
  "premiere"
);

export const DEFAULT_PREMIERE_OUTPUT_ROOT =
  process.env.PREMIERE_OUTPUT_ROOT ||
  path.join(DEFAULT_AGENT_OUTPUT_ROOT, "exports");

export const DEFAULT_PREMIERE_BRIDGE_ROOT =
  process.env.PREMIERE_BRIDGE_ROOT || DEFAULT_LOCAL_ROOT;

export function resolvePremiereBridgeRoot(customRoot) {
  return customRoot || process.env.PREMIERE_BRIDGE_ROOT || DEFAULT_PREMIERE_BRIDGE_ROOT;
}

export function resolvePremiereOutputRoot(customRoot) {
  return customRoot || process.env.PREMIERE_OUTPUT_ROOT || DEFAULT_PREMIERE_OUTPUT_ROOT;
}
