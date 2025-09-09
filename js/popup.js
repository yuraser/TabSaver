const $ = (s) => document.querySelector(s);
const listEl = $("#list");
const limitNotice = $("#limitNotice");
const saveBtn = $("#saveBtn");
const nameInput = $("#sessionName");

function li(session) {
    const li = document.createElement("li");
    li.innerHTML = `
    <div class="row">
      <div>
        <div class="title">${session.name ?? "(unnamed)"}</div>
        <div class="meta">${new Date(session.createdAt).toLocaleString()} • ${session.tabs.length} tabs</div>
      </div>
      <div class="buttons">
        <button data-act="restore" data-id="${session.id}">Restore</button>
        <button data-act="delete" data-id="${session.id}">Delete</button>
      </div>
    </div>`;
    return li;
}

async function refresh() {
    const { sessions = [], supporter, sessionsLimit } = await chrome.runtime.sendMessage({ type: "GET_DATA" });

    listEl.innerHTML = "";
    sessions.forEach(s => listEl.appendChild(li(s)));

    if (!supporter && sessions.length >= sessionsLimit) {
        limitNotice.hidden = false;
        limitNotice.textContent = `Limit reached (${sessionsLimit} sessions).`;
    } else {
        limitNotice.hidden = true;
    }
}

document.addEventListener("click", async (e) => {
    const el = e.target.closest("button");
    if (!el) return;
    const act = el.dataset.act;
    const id = el.dataset.id;

    if (act === "restore") {
        await chrome.runtime.sendMessage({ type: "RESTORE_SESSION", id });
        window.close();
    } else if (act === "delete") {
        await chrome.runtime.sendMessage({ type: "DELETE_SESSION", id });
        await refresh();
    } else if (el.id === "saveBtn") {
        const name = nameInput.value.trim();
        const res = await chrome.runtime.sendMessage({ type: "SAVE_SESSION", name: name || undefined });
        if (res.ok) nameInput.value = "";
        await refresh();
    }
});

document.addEventListener("DOMContentLoaded", refresh);
