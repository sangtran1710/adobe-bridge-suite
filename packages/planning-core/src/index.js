export function createBeatChecklist(lines = []) {
  return lines.map((line, index) => ({
    id: index + 1,
    line,
    status: "pending",
  }));
}

export function summarizePlanningScope({ transcript = "", markers = [] } = {}) {
  return {
    transcriptLength: transcript.length,
    markerCount: markers.length,
    ready: transcript.length > 0 || markers.length > 0,
  };
}
