import fs from "node:fs";
import path from "node:path";

export function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
  return dirPath;
}

export function resolveJson(filePath, fallback = null) {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch {
    return fallback;
  }
}

export function writeJsonAtomic(filePath, value) {
  ensureDir(path.dirname(filePath));
  const tempPath = `${filePath}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(value, null, 2), "utf8");
  fs.renameSync(tempPath, filePath);
  return filePath;
}

export function getBridgeLayout(rootPath) {
  return {
    rootPath,
    commandsRoot: path.join(rootPath, "commands"),
    resultsRoot: path.join(rootPath, "results"),
    heartbeatPath: path.join(rootPath, "heartbeat.json"),
    lastHeartbeatPath: path.join(rootPath, "heartbeat.last.json"),
    resultFallbackPath: path.join(rootPath, "result.json"),
    commandFallbackPath: path.join(rootPath, "command.json"),
  };
}

export function ensureBridgeLayout(rootPath) {
  const layout = getBridgeLayout(rootPath);
  ensureDir(layout.rootPath);
  ensureDir(layout.commandsRoot);
  ensureDir(layout.resultsRoot);
  for (const subdir of ["pending", "inflight", "archive", "dead-letter"]) {
    ensureDir(path.join(layout.commandsRoot, subdir));
  }
  return layout;
}

export function readHeartbeat(rootPath) {
  const layout = getBridgeLayout(rootPath);
  return resolveJson(layout.heartbeatPath) ?? resolveJson(layout.lastHeartbeatPath);
}

function getHeartbeatTimestamp(heartbeat) {
  return heartbeat?.updatedAt ?? heartbeat?.timestamp ?? heartbeat?.lastReloadAtIso ?? null;
}

export function getHeartbeatHealth(rootPath, staleAfterMs = 15_000) {
  const heartbeat = readHeartbeat(rootPath);
  const heartbeatTimestamp = getHeartbeatTimestamp(heartbeat);

  if (!heartbeat || !heartbeatTimestamp) {
    return { status: "offline", heartbeat, stale: true, ageMs: null };
  }

  const ageMs = Date.now() - new Date(heartbeatTimestamp).getTime();
  const stale = !Number.isFinite(ageMs) || ageMs > staleAfterMs;
  const rawStatus = heartbeat.state ?? heartbeat.status ?? heartbeat.healthState ?? "ready";

  return {
    status: stale ? "stale" : rawStatus,
    heartbeat,
    stale,
    ageMs,
  };
}

export function countJsonFiles(dirPath) {
  if (!fs.existsSync(dirPath)) {
    return 0;
  }
  return fs
    .readdirSync(dirPath, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".json")).length;
}

export function inspectBridge(rootPath, staleAfterMs = 15_000) {
  const layout = ensureBridgeLayout(rootPath);
  const health = getHeartbeatHealth(rootPath, staleAfterMs);

  return {
    rootPath,
    layout,
    health,
    counts: {
      pending: countJsonFiles(path.join(layout.commandsRoot, "pending")),
      inflight: countJsonFiles(path.join(layout.commandsRoot, "inflight")),
      archive: countJsonFiles(path.join(layout.commandsRoot, "archive")),
      deadLetter: countJsonFiles(path.join(layout.commandsRoot, "dead-letter")),
      results: countJsonFiles(layout.resultsRoot),
    },
    files: {
      heartbeat: fs.existsSync(layout.heartbeatPath),
      heartbeatLast: fs.existsSync(layout.lastHeartbeatPath),
      commandFallback: fs.existsSync(layout.commandFallbackPath),
      resultFallback: fs.existsSync(layout.resultFallbackPath),
    },
  };
}

export function summarizeDoctorReport(rootPath, requiredFiles = []) {
  const report = inspectBridge(rootPath);
  const missingFiles = requiredFiles.filter((filePath) => !fs.existsSync(filePath));
  const healthyEnough = !["offline", "stale", "modal_blocked"].includes(report.health.status);
  return {
    ...report,
    ok: missingFiles.length === 0 && healthyEnough,
    missingFiles,
  };
}

export {
  assertBridgeReady,
  buildBridgeCommand,
  enqueueBridgeCommand,
  extractResultPayload,
  formatCommandSummary,
  getPendingCommandPath,
  getResultPath,
  normalizeResultStatus,
  runBridgeCommand,
  waitForBridgeResult,
} from "./client.js";
