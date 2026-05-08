(function () {
  const BRIDGE_NAME = "PremiereBridge";
  const BRIDGE_VERSION = "0.3.0";
  const TRANSPORT_VERSION = 2;
  const PROTOCOL_VERSION = 2;
  const POLL_INTERVAL_MS = 1500;
  const WATCHDOG_INTERVAL_MS = 5000;
  const PROJECT_BRIDGE_DIR = "__PREMIERE_BRIDGE_ROOT__";

  const statusBadge = document.getElementById("status-badge");
  const bridgePathEl = document.getElementById("bridge-path");
  const autoRunCheckbox = document.getElementById("auto-run");
  const checkNowButton = document.getElementById("check-now");
  const openFolderButton = document.getElementById("open-folder");
  const clearLogButton = document.getElementById("clear-log");
  const logOutput = document.getElementById("log-output");
  const runtimeVersionEl = document.getElementById("runtime-version");
  const healthStateEl = document.getElementById("health-state");
  const lastCommandEl = document.getElementById("last-command");
  const lastUpdateEl = document.getElementById("last-update");
  const transportVersionEl = document.getElementById("transport-version");
  const pendingCountEl = document.getElementById("pending-count");
  const inflightCountEl = document.getElementById("inflight-count");

  const sessionBody = document.getElementById("session-body");
  const advancedBody = document.getElementById("advanced-body");
  const logBody = document.getElementById("log-body");
  const toggleSessionButton = document.getElementById("toggle-session");
  const toggleAdvancedButton = document.getElementById("toggle-advanced");
  const toggleLogButton = document.getElementById("toggle-log");

  const path = window.require ? window.require("path") : null;
  const os = window.require ? window.require("os") : null;
  const fs = window.require ? window.require("fs") : null;
  const childProcess = window.require ? window.require("child_process") : null;

  let isChecking = false;
  let lastCommandExecuted = null;
  let healthState = "healthy";

  function setStatus(label, tone) {
    statusBadge.textContent = label;
    statusBadge.style.background = tone;
  }

  function setHealthState(nextState) {
    healthState = nextState;
    healthStateEl.textContent = nextState;
    if (nextState === "healthy") {
      setStatus("Ready", "#2f855a");
    } else if (nextState === "degraded") {
      setStatus("Degraded", "#b7791f");
    } else if (nextState === "modal_blocked") {
      setStatus("Modal", "#c05621");
    } else {
      setStatus("Stale", "#c53030");
    }
  }

  function log(message) {
    const timestamp = new Date().toLocaleTimeString();
    logOutput.value = `${timestamp} ${message}\n${logOutput.value}`;
  }

  function getBridgeDir() {
    return PROJECT_BRIDGE_DIR;
  }

  function getCommandsDir(bucket) {
    return path.join(getBridgeDir(), "commands", bucket);
  }

  function getResultsDir() {
    return path.join(getBridgeDir(), "results");
  }

  function getHeartbeatPath() {
    return path.join(getBridgeDir(), "heartbeat.json");
  }

  function getHeartbeatBackupPath() {
    return path.join(getBridgeDir(), "heartbeat.last.json");
  }

  function ensureBridgeDir() {
    const dir = getBridgeDir();
    [
      dir,
      path.join(dir, "commands"),
      getCommandsDir("pending"),
      getCommandsDir("inflight"),
      getCommandsDir("archive"),
      getCommandsDir("dead-letter"),
      getResultsDir()
    ].forEach((target) => {
      if (!fs.existsSync(target)) {
        fs.mkdirSync(target, { recursive: true });
      }
    });
    bridgePathEl.textContent = dir;
    return dir;
  }

  function safeParseJson(text) {
    if (typeof text === "string" && text.charCodeAt(0) === 0xfeff) {
      text = text.slice(1);
    }

    try {
      return JSON.parse(text);
    } catch (error) {
      return {
        status: "error",
        message: `Failed to parse JSON: ${String(error)}`,
        raw: text
      };
    }
  }

  function writeJsonAtomic(filePath, payload) {
    const tempPath = `${filePath}.tmp.${Date.now()}`;
    fs.writeFileSync(tempPath, JSON.stringify(payload, null, 2), "utf8");
    fs.renameSync(tempPath, filePath);
  }

  function updateSummaryUi() {
    runtimeVersionEl.textContent = `R ${BRIDGE_VERSION} / T ${TRANSPORT_VERSION}`;
    transportVersionEl.textContent = `Queue v${TRANSPORT_VERSION}`;
    lastCommandEl.textContent = lastCommandExecuted || "-";
    lastUpdateEl.textContent = new Date().toLocaleTimeString();
    pendingCountEl.textContent = String(listJsonFiles(getCommandsDir("pending")).length);
    inflightCountEl.textContent = String(listJsonFiles(getCommandsDir("inflight")).length);
  }

  function writeHeartbeat(extra) {
    const payload = {
      bridgeName: BRIDGE_NAME,
      bridgeVersion: BRIDGE_VERSION,
      appName: "Adobe Premiere Pro",
      transportVersion: TRANSPORT_VERSION,
      runtimeProtocolVersion: PROTOCOL_VERSION,
      autoRunEnabled: !!autoRunCheckbox.checked,
      isChecking: !!isChecking,
      healthState: healthState,
      lastCommandExecuted: lastCommandExecuted,
      commandsDir: path.join(getBridgeDir(), "commands"),
      resultsDir: getResultsDir(),
      pendingCount: listJsonFiles(getCommandsDir("pending")).length,
      inflightCount: listJsonFiles(getCommandsDir("inflight")).length,
      timestamp: new Date().toISOString()
    };

    if (extra) {
      for (const key in extra) {
        payload[key] = extra[key];
      }
    }

    writeJsonAtomic(getHeartbeatPath(), payload);
    writeJsonAtomic(getHeartbeatBackupPath(), payload);
    updateSummaryUi();
  }

  function escapeForEval(value) {
    return String(value)
      .replace(/\\/g, "\\\\")
      .replace(/'/g, "\\'")
      .replace(/\r/g, "\\r")
      .replace(/\n/g, "\\n");
  }

  function evalScript(script) {
    return new Promise((resolve) => {
      if (!window.__adobe_cep__ || typeof window.__adobe_cep__.evalScript !== "function") {
        resolve(JSON.stringify({
          status: "error",
          message: "CEP runtime is not available."
        }));
        return;
      }

      window.__adobe_cep__.evalScript(script, (result) => {
        resolve(result);
      });
    });
  }

  function buildHostCall(command, args) {
    const argsJson = JSON.stringify(args || {});
    return `PremiereBridgeHost.dispatch('${escapeForEval(command)}', '${escapeForEval(argsJson)}')`;
  }

  function listJsonFiles(dirPath) {
    try {
      if (!fs.existsSync(dirPath)) {
        return [];
      }
      return fs.readdirSync(dirPath).filter((fileName) => fileName.toLowerCase().endsWith(".json"));
    } catch (error) {
      log(`Failed to read ${dirPath}: ${String(error)}`);
      return [];
    }
  }

  function readJson(filePath) {
    if (!fs.existsSync(filePath)) {
      return null;
    }
    return safeParseJson(fs.readFileSync(filePath, "utf8"));
  }

  function countPending() {
    return listJsonFiles(getCommandsDir("pending")).length;
  }

  function countInflight() {
    return listJsonFiles(getCommandsDir("inflight")).length;
  }

  function getLatestResultFile() {
    const files = listJsonFiles(getResultsDir());
    if (files.length === 0) {
      return null;
    }

    const resolved = files
      .map((name) => path.join(getResultsDir(), name))
      .map((filePath) => ({
        filePath,
        stat: fs.statSync(filePath)
      }))
      .sort((a, b) => b.stat.mtimeMs - a.stat.mtimeMs);

    return resolved[0].filePath;
  }

  async function runCommand(commandName, args) {
    ensureBridgeDir();
    isChecking = true;
    updateSummaryUi();

    const envelope = {
      commandId: `${Date.now()}__${crypto.randomUUID()}__${commandName}`,
      command: commandName,
      args: args || {},
      createdAt: new Date().toISOString(),
      transportVersion: TRANSPORT_VERSION,
      protocolVersion: PROTOCOL_VERSION
    };

    const commandPath = path.join(getCommandsDir("pending"), `${envelope.commandId}.json`);
    writeJsonAtomic(commandPath, envelope);
    log(`Queued ${commandName}`);

    let attempts = 0;
    const maxAttempts = 40;
    let finalResult = null;

    while (attempts < maxAttempts) {
      attempts += 1;
      const resultPath = path.join(getResultsDir(), `${envelope.commandId}.json`);
      if (fs.existsSync(resultPath)) {
        finalResult = readJson(resultPath);
        break;
      }
      await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
    }

    isChecking = false;
    lastCommandExecuted = commandName;
    updateSummaryUi();

    if (!finalResult) {
      writeHeartbeat({ healthState: "degraded", lastCommandExecuted: commandName });
      log(`Timed out waiting for ${commandName}`);
      return null;
    }

    if (finalResult.status === "error") {
      setHealthState("degraded");
      log(`${commandName} failed: ${finalResult.message}`);
    } else {
      setHealthState("healthy");
      log(`${commandName} completed`);
    }

    writeHeartbeat({
      healthState: healthState,
      lastCommandExecuted: commandName
    });

    return finalResult;
  }

  async function checkBridge() {
    if (!autoRunCheckbox.checked || isChecking) {
      return;
    }

    ensureBridgeDir();

    const heartbeat = readJson(getHeartbeatPath()) || readJson(getHeartbeatBackupPath());
    if (heartbeat && heartbeat.timestamp) {
      const ageMs = Date.now() - new Date(heartbeat.timestamp).getTime();
      if (Number.isFinite(ageMs) && ageMs > WATCHDOG_INTERVAL_MS * 4) {
        setHealthState("degraded");
        log(`Heartbeat stale (${Math.round(ageMs / 1000)}s old)`);
      }
    }

    writeHeartbeat();
  }

  function bindToggle(button, body) {
    if (!button || !body) {
      return;
    }
    button.addEventListener("click", () => {
      const nextHidden = !body.hidden;
      body.hidden = nextHidden;
      button.textContent = nextHidden ? "Show" : "Hide";
    });
  }

  function openBridgeFolder() {
    const dir = ensureBridgeDir();
    if (childProcess) {
      childProcess.exec(`start "" "${dir}"`);
    }
  }

  function bootstrap() {
    ensureBridgeDir();
    bindToggle(toggleSessionButton, sessionBody);
    bindToggle(toggleAdvancedButton, advancedBody);
    bindToggle(toggleLogButton, logBody);

    setHealthState("healthy");
    writeHeartbeat();

    if (checkNowButton) {
      checkNowButton.addEventListener("click", () => {
        checkBridge();
      });
    }

    if (openFolderButton) {
      openFolderButton.addEventListener("click", openBridgeFolder);
    }

    if (clearLogButton) {
      clearLogButton.addEventListener("click", () => {
        logOutput.value = "";
      });
    }

    setInterval(checkBridge, WATCHDOG_INTERVAL_MS);
  }

  window.PremiereBridgePanel = {
    runCommand,
    checkBridge,
    bootstrap
  };

  bootstrap();
})();
