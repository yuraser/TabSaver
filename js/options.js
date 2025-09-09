// options.js

function $$(sel) { return document.querySelector(sel); }

async function loadSettings() {
    const { settings = {} } = await chrome.storage.local.get("settings");
    const restoreInNewWindow = settings.restoreInNewWindow ?? true;

    const radios = document.querySelectorAll("input[name='restoreMode']");
    radios.forEach(r => {
        if (restoreInNewWindow && r.value === "new") r.checked = true;
        if (!restoreInNewWindow && r.value === "current") r.checked = true;
    });
}

async function saveSettings() {
    const val = document.querySelector("input[name='restoreMode']:checked").value;
    await chrome.runtime.sendMessage({
        type: "SET_SETTINGS",
        settings: { restoreInNewWindow: val === "new" }
    });
}

document.addEventListener("DOMContentLoaded", () => {
    loadSettings();

    // Restore behavior
    document.querySelectorAll("input[name='restoreMode']").forEach(radio => {
        radio.addEventListener("change", saveSettings);
    });

    // Export
    $$("#exportBtn").addEventListener("click", async () => {
        try {
            const data = await chrome.storage.local.get("sessions");
            const sessions = data.sessions ?? []; // fallback if missing

            if (sessions.length === 0) {
                alert("No sessions saved to export.");
                return;
            }

            const blob = new Blob([JSON.stringify(sessions, null, 2)], { type: "application/json" });
            const url = URL.createObjectURL(blob);

            const a = document.createElement("a");
            a.href = url;
            a.download = "tab-sessions.json";
            a.click();

            URL.revokeObjectURL(url);
        } catch (err) {
            console.error("Failed to export sessions:", err);
        }
    });

    // Import
    const importFile = document.getElementById('importFile');
    const importBtn = document.getElementById('importBtn');
    importBtn.addEventListener("click", () =>importFile.click());
    importFile.addEventListener("change", async (e) => {
        importFile.click()
        const file = e.target.files[0];
        if (!file) return;

        const text = await file.text();
        try {
            const importedSessions = JSON.parse(text);

            if (!Array.isArray(importedSessions)) {
                alert("Invalid file format.");
                return;
            }

            // Merge with existing sessions
            const data = await chrome.storage.local.get("sessions");
            const existing = data.sessions ?? [];
            const merged = [...existing, ...importedSessions];

            await chrome.storage.local.set({ sessions: merged });
            alert("Sessions imported successfully!");
        } catch (err) {
            console.error("Failed to import sessions:", err);
            alert("Error: could not import sessions.");
        }
    });

    // Clear all
    $$("#clearBtn").addEventListener("click", async () => {
        if (confirm("Are you sure you want to delete ALL saved sessions?")) {
            await chrome.runtime.sendMessage({ type: "CLEAR_SESSIONS" });
            alert("All sessions cleared.");
        }
    });
});