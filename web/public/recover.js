(() => {
  "use strict";

  function initializeRecovery() {
    const statusEl = document.getElementById("status");
    const actionsEl = document.getElementById("actions");
    const previewEl = document.getElementById("preview");
    const downloadButton = document.getElementById("download-data");
    const copyButton = document.getElementById("copy-data");
    let recoveredData = null;

    const raw = localStorage.getItem("psyche-store");
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        const state = parsed.state ?? parsed;
        const sessions = state.sessions || {};
        const results = state.results || {};
        const sessionCount = Object.keys(sessions).length;
        const resultCount = Object.keys(results).length;

        if (sessionCount > 0 || resultCount > 0) {
          recoveredData = {
            sessions,
            results,
            recoveredFrom: window.location.origin,
            recoveredAt: Date.now(),
          };

          statusEl.textContent = "";
          const found = document.createElement("p");
          found.className = "success";
          found.textContent = `Found data at ${window.location.origin}!`;
          const counts = document.createElement("p");
          counts.textContent = `${sessionCount} sessions, ${resultCount} completed results`;
          const completed = document.createElement("p");
          completed.textContent = `Completed instruments: ${Object.keys(results).join(", ") || "none"}`;
          const inProgress = document.createElement("p");
          inProgress.textContent = `In-progress instruments: ${Object.keys(sessions).filter((key) => !results[key]).join(", ") || "none"}`;
          statusEl.append(found, counts, completed, inProgress);
          actionsEl.style.display = "block";
          previewEl.textContent = JSON.stringify(recoveredData, null, 2);
        } else {
          statusEl.textContent = "Store exists but has no test data.";
          statusEl.className = "error";
        }
      } catch (error) {
        statusEl.textContent = `Failed to parse store: ${error instanceof Error ? error.message : "unknown error"}`;
        statusEl.className = "error";
        const showButton = document.createElement("button");
        showButton.type = "button";
        showButton.textContent = "Show raw data";
        showButton.addEventListener("click", () => {
          previewEl.textContent = raw;
          showButton.remove();
        });
        statusEl.append(document.createElement("br"), showButton);
      }
    } else {
      statusEl.textContent = `No psyche-store found at ${window.location.origin}`;
      statusEl.className = "error";
    }

    downloadButton.addEventListener("click", () => {
      if (!recoveredData) return;
      const blob = new Blob([JSON.stringify(recoveredData, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `psyche-recovered-${window.location.port}.json`;
      anchor.click();
      URL.revokeObjectURL(url);
    });

    copyButton.addEventListener("click", () => {
      if (!recoveredData) return;
      const approved = confirm(
        "This copies your full test data (including any free-text answers) to the system clipboard, where other applications may read it. Continue?",
      );
      if (!approved) return;
      navigator.clipboard
        .writeText(JSON.stringify(recoveredData, null, 2))
        .then(() => alert("Copied to clipboard!"))
        .catch((error) =>
          alert(
            `Copy failed: ${error && error.message ? error.message : "clipboard permission denied"}. Use Download Data instead.`,
          ),
        );
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeRecovery, { once: true });
  } else {
    initializeRecovery();
  }
})();
