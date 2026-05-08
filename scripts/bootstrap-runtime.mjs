import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const workspaceRoot = path.resolve(__dirname, "..");

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function copyWithReplace(sourcePath, destinationPath, replacements = []) {
  const sourceText = fs.readFileSync(sourcePath, "utf8");
  const outputText = replacements.reduce(
    (current, [searchValue, replaceValue]) => current.split(searchValue).join(replaceValue),
    sourceText
  );
  ensureDir(path.dirname(destinationPath));
  fs.writeFileSync(destinationPath, outputText, "utf8");
}

function toPosix(value) {
  return value.replace(/\\/g, "/");
}

function toEscapedWindows(value) {
  return value.replace(/\\/g, "\\\\");
}

const aeRuntimeRoot = path.join(workspaceRoot, ".runtime", "ae-mcp-bridge");
const premiereRuntimeRoot = path.join(workspaceRoot, ".runtime", "premiere-cep-bridge");

ensureDir(aeRuntimeRoot);
ensureDir(premiereRuntimeRoot);

copyWithReplace(
  path.join(workspaceRoot, "apps", "after-effects-bridge", "runtime", "after-effects-bridge-runtime.jsx"),
  path.join(aeRuntimeRoot, "after-effects-bridge-runtime.jsx"),
  [["__AE_BRIDGE_ROOT__", toPosix(aeRuntimeRoot)]]
);

copyWithReplace(
  path.join(workspaceRoot, "apps", "after-effects-bridge", "runtime", "mcp-bridge-auto.jsx"),
  path.join(aeRuntimeRoot, "mcp-bridge-auto.jsx"),
  [["__AE_BRIDGE_ROOT__", toPosix(aeRuntimeRoot)]]
);

copyWithReplace(
  path.join(workspaceRoot, "apps", "premiere-bridge", "runtime", "panel.js"),
  path.join(premiereRuntimeRoot, "panel.js"),
  [["__PREMIERE_BRIDGE_ROOT__", toEscapedWindows(premiereRuntimeRoot)]]
);

const premiereRuntimeReadme = path.join(workspaceRoot, "apps", "premiere-bridge", "runtime", "README.txt");
if (fs.existsSync(premiereRuntimeReadme)) {
  fs.copyFileSync(premiereRuntimeReadme, path.join(premiereRuntimeRoot, "README.txt"));
}

console.log(
  JSON.stringify(
    {
      ok: true,
      aeRuntimeRoot,
      premiereRuntimeRoot,
    },
    null,
    2
  )
);
