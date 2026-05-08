import fs from "node:fs";
import path from "node:path";

import {
  formatCommandSummary,
  inspectBridge,
  runBridgeCommand,
  summarizeDoctorReport,
} from "../../../packages/bridge-core/src/index.js";
import {
  getAeRequiredFiles,
  resolveAeBridgeRoot,
  resolveAeExportRoot,
} from "./config.js";

function print(value) {
  console.log(JSON.stringify(value, null, 2));
}

function readJsonInput(raw) {
  if (!raw) {
    return {};
  }
  if (fs.existsSync(raw)) {
    return JSON.parse(fs.readFileSync(raw, "utf8"));
  }
  return JSON.parse(raw);
}

function toBoolean(raw) {
  return ["1", "true", "yes", "on"].includes(String(raw).toLowerCase());
}

function toNumber(raw, fallback = 0) {
  const value = Number(raw);
  return Number.isFinite(value) ? value : fallback;
}

function getFlagValue(args, flagName, fallback = undefined) {
  const prefix = `${flagName}=`;
  const exact = args.find((arg) => arg === flagName || arg.startsWith(prefix));
  if (!exact) {
    return fallback;
  }
  if (exact === flagName) {
    const index = args.indexOf(exact);
    return args[index + 1] ?? fallback;
  }
  return exact.slice(prefix.length);
}

function slugify(value) {
  return String(value || "untitled")
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80) || "untitled";
}

function getDateStamp() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function getDefaultExportPath(compName, timeInSeconds, customRoot) {
  const exportRoot = resolveAeExportRoot(customRoot);
  const datedRoot = path.join(exportRoot, getDateStamp());
  const safeComp = slugify(compName);
  const safeTime = String(Number(timeInSeconds || 0).toFixed(3)).replace(/\./g, "_");
  const outputPath = path.join(datedRoot, `${safeComp}_t${safeTime}.png`);
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  return outputPath;
}

async function main() {
  const argv = process.argv.slice(2);
  const command = argv[0] ?? "status";
  const rootPath = resolveAeBridgeRoot(getFlagValue(argv, "--root"));
  const exportRoot = resolveAeExportRoot(getFlagValue(argv, "--output-root"));
  const timeoutMs = toNumber(getFlagValue(argv, "--timeout", "30000"), 30_000);
  const staleAfterMs = toNumber(getFlagValue(argv, "--stale-after", "15000"), 15_000);

  if (command === "init") {
    print(inspectBridge(rootPath, staleAfterMs));
    return;
  }

  if (command === "doctor") {
    print(summarizeDoctorReport(rootPath, getAeRequiredFiles(rootPath)));
    return;
  }

  if (command === "status") {
    print(inspectBridge(rootPath, staleAfterMs));
    return;
  }

  if (command === "run") {
    const bridgeCommand = argv[1];
    if (!bridgeCommand) {
      throw new Error("Missing bridge command name.");
    }
    const args = readJsonInput(argv[2]);
    const result = await runBridgeCommand(rootPath, bridgeCommand, args, { timeoutMs, staleAfterMs });
    print(formatCommandSummary(result));
    return;
  }

  const aliases = {
    "list-comps": () => ["listCompositions", {}],
    "comp-details": () => ["getCompositionDetails", { compName: argv[1] }],
    "list-markers": () => ["listCompMarkers", { compName: argv[1] }],
    "probe-active-shot": () => ["probeActiveShot", { timeInSeconds: toNumber(argv[1], 0) }],
    "text-props": () => [
      "getTextLayerProperties",
      { compName: argv[1], layerName: argv[2], timeInSeconds: toNumber(argv[3], 0) },
    ],
    "layer-geometry": () => [
      "sampleLayerGeometry",
      { compName: argv[1], layerName: argv[2], timeInSeconds: toNumber(argv[3], 0) },
    ],
    "export-frame": () => [
      "exportCompFramePng",
      (() => {
        const compName = argv[1];
        const timeInSeconds = toNumber(argv[2], 0);
        const outputPath = argv[3] || getDefaultExportPath(compName, timeInSeconds, exportRoot);
        fs.mkdirSync(path.dirname(outputPath), { recursive: true });
        return { compName, timeInSeconds, outputPath };
      })(),
    ],
    "validate-layout": () => [
      "validateCompLayout",
      (() => {
        const compName = argv[1];
        const profile = readJsonInput(argv[2]);
        const timeInSeconds = toNumber(argv[3], 0);
        return {
          compName,
          templateName: profile.templateName || compName,
          profile,
          timeInSeconds,
          includeStyleChecks: toBoolean(getFlagValue(argv, "--style-checks", "true")),
          includePlacementChecks: toBoolean(getFlagValue(argv, "--placement-checks", "true")),
          includeTrackMatteChecks: toBoolean(getFlagValue(argv, "--track-matte-checks", "true")),
        };
      })(),
    ],
    "qa-preflight": () => aliases["validate-layout"](),
    "set-enabled": () => [
      "setLayerEnabled",
      { compName: argv[1], layerName: argv[2], enabled: toBoolean(argv[3]) },
    ],
    "remove-layer": () => ["removeLayer", { compName: argv[1], layerName: argv[2] }],
    "apply-patch": () => {
      const patch = readJsonInput(argv[3]);
      return ["applyLayerDeltaPatch", { compName: argv[1], layerName: argv[2], ...patch }];
    },
    "set-keyframes": () => {
      const payload = readJsonInput(argv[4]);
      return [
        "setLayerKeyframesByName",
        {
          compName: argv[1],
          layerName: argv[2],
          propertyName: argv[3],
          ...payload,
        },
      ];
    },
    "create-text": () => ["createTextLayer", readJsonInput(argv[1])],
    "create-shape": () => ["createShapeLayer", readJsonInput(argv[1])],
    "add-comp-layer": () => ["addCompositionLayer", readJsonInput(argv[1])],
  };

  const alias = aliases[command];
  if (!alias) {
    throw new Error(`Unknown command: ${command}`);
  }

  const [bridgeCommand, args] = alias();
  const result = await runBridgeCommand(rootPath, bridgeCommand, args, { timeoutMs, staleAfterMs });
  print(formatCommandSummary(result));
}

main().catch((error) => {
  const payload = {
    status: "error",
    message: error?.message ?? String(error),
    result: error?.result ?? null,
    command: error?.command ?? null,
    pendingPath: error?.pendingPath ?? null,
    resultPath: error?.resultPath ?? null,
  };
  console.error(JSON.stringify(payload, null, 2));
  process.exit(1);
});
