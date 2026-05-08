import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

import { ensureBridgeLayout, getBridgeLayout, getHeartbeatHealth, resolveJson, writeJsonAtomic } from "./index.js";

const DEFAULT_TRANSPORT_VERSION = 2;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function buildBridgeCommand(command, args = {}, options = {}) {
  return {
    commandId: options.commandId ?? randomUUID(),
    command,
    args,
    createdAt: options.createdAt ?? new Date().toISOString(),
    attempt: options.attempt ?? 0,
    transportVersion: options.transportVersion ?? DEFAULT_TRANSPORT_VERSION,
  };
}

export function getPendingCommandPath(rootPath, commandId) {
  const layout = getBridgeLayout(rootPath);
  return path.join(layout.commandsRoot, "pending", `${commandId}.json`);
}

export function getResultPath(rootPath, commandId) {
  const layout = getBridgeLayout(rootPath);
  return path.join(layout.resultsRoot, `${commandId}.json`);
}

export function assertBridgeReady(rootPath, options = {}) {
  const health = getHeartbeatHealth(rootPath, options.staleAfterMs ?? 15_000);
  if (["offline", "stale", "modal_blocked"].includes(health.status)) {
    throw new Error(`Bridge not ready: ${health.status}`);
  }
  return health;
}

export function enqueueBridgeCommand(rootPath, command, args = {}, options = {}) {
  ensureBridgeLayout(rootPath);
  const envelope = buildBridgeCommand(command, args, options);
  const pendingPath = getPendingCommandPath(rootPath, envelope.commandId);
  writeJsonAtomic(pendingPath, envelope);
  return { envelope, pendingPath };
}

export async function waitForBridgeResult(rootPath, commandId, options = {}) {
  const timeoutMs = options.timeoutMs ?? 30_000;
  const pollMs = options.pollMs ?? 250;
  const startedAt = Date.now();
  const layout = getBridgeLayout(rootPath);
  const resultPath = getResultPath(rootPath, commandId);

  while (Date.now() - startedAt <= timeoutMs) {
    const result = resolveJson(resultPath);
    if (result) {
      return { result, resultPath };
    }

    const fallback = resolveJson(layout.resultFallbackPath);
    if (fallback && fallback.commandId === commandId) {
      return { result: fallback, resultPath: layout.resultFallbackPath };
    }

    await sleep(pollMs);
  }

  throw new Error(`Timed out waiting for result ${commandId}`);
}

export async function runBridgeCommand(rootPath, command, args = {}, options = {}) {
  const health = assertBridgeReady(rootPath, options);
  const { envelope, pendingPath } = enqueueBridgeCommand(rootPath, command, args, options);
  const { result, resultPath } = await waitForBridgeResult(rootPath, envelope.commandId, options);

  if (result.status === "error" || result.error) {
    const message = result.message ?? result.error ?? `Command failed: ${command}`;
    const error = new Error(message);
    error.result = result;
    error.command = envelope;
    error.pendingPath = pendingPath;
    error.resultPath = resultPath;
    throw error;
  }

  if (command === "exportCompFramePng") {
    const outputPath = result?.data?.outputPath ?? args?.outputPath ?? null;
    if (!outputPath || !fs.existsSync(outputPath)) {
      const error = new Error(`Export verification failed: output file was not created at ${outputPath ?? "<missing>"}`);
      error.result = result;
      error.command = envelope;
      error.pendingPath = pendingPath;
      error.resultPath = resultPath;
      throw error;
    }
  }

  return {
    health,
    command: envelope,
    pendingPath,
    result,
    resultPath,
  };
}

export function extractResultPayload(result = {}) {
  if (result?.data !== undefined) {
    return result.data;
  }

  const {
    status,
    error,
    message,
    commandId,
    command,
    startedAt,
    finishedAt,
    durationMs,
    runtimeVersion,
    transportVersion,
    _responseTimestamp,
    _commandExecuted,
    _commandId,
    ...payload
  } = result ?? {};

  return Object.keys(payload).length > 0 ? payload : null;
}

export function normalizeResultStatus(result = {}) {
  if (typeof result?.status === "string" && result.status.length > 0) {
    return result.status;
  }
  if (result?.error || result?.message?.toLowerCase?.().includes("error")) {
    return "error";
  }
  if (extractResultPayload(result) !== null) {
    return "success";
  }
  return "unknown";
}

export function formatCommandSummary(runResult) {
  return {
    commandId: runResult.command.commandId,
    command: runResult.command.command,
    pendingPath: runResult.pendingPath,
    resultPath: runResult.resultPath,
    status: normalizeResultStatus(runResult.result),
    startedAt: runResult.result.startedAt ?? null,
    finishedAt: runResult.result.finishedAt ?? null,
    durationMs: runResult.result.durationMs ?? null,
    data: extractResultPayload(runResult.result),
  };
}
