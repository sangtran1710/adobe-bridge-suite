import { inspectBridge, summarizeDoctorReport } from "../../../packages/bridge-core/src/index.js";
import { resolvePremiereBridgeRoot } from "./config.js";

function print(value) {
  console.log(JSON.stringify(value, null, 2));
}

const command = process.argv[2] ?? "status";
const rootPath = resolvePremiereBridgeRoot(process.argv[3]);

if (command === "init") {
  print(inspectBridge(rootPath));
  process.exit(0);
}

if (command === "doctor") {
  print(summarizeDoctorReport(rootPath));
  process.exit(0);
}

if (command === "status") {
  print(inspectBridge(rootPath));
  process.exit(0);
}

console.error(`Unknown command: ${command}`);
process.exit(1);
