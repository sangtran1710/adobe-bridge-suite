export const BRIDGE_COMMAND_VERSION = 1;
export const BRIDGE_RESULT_VERSION = 1;

export const BRIDGE_QUEUE_DIRS = Object.freeze({
  commands: ["pending", "inflight", "archive", "dead-letter"],
  results: [],
});

export const HEARTBEAT_STATES = Object.freeze([
  "ready",
  "busy",
  "stale",
  "modal_blocked",
  "offline",
]);

export function makeCommandEnvelope({
  id,
  command,
  payload = {},
  createdAt = new Date().toISOString(),
}) {
  return {
    version: BRIDGE_COMMAND_VERSION,
    id,
    command,
    payload,
    createdAt,
  };
}

export function makeResultEnvelope({
  id,
  ok = true,
  data = null,
  error = null,
  createdAt = new Date().toISOString(),
}) {
  return {
    version: BRIDGE_RESULT_VERSION,
    id,
    ok,
    data,
    error,
    createdAt,
  };
}

export function isHeartbeatLike(value) {
  return !!value && typeof value === "object" && typeof value.updatedAt === "string";
}

export function isCommandEnvelope(value) {
  return !!value && typeof value === "object" && typeof value.id === "string" && typeof value.command === "string";
}

export function isResultEnvelope(value) {
  return !!value && typeof value === "object" && typeof value.id === "string" && typeof value.ok === "boolean";
}
