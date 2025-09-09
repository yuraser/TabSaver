// background.js (relevant parts)
const STORAGE_KEY = "sessions";
const SUPPORTER_KEY = "supporter";
const SESSIONS_LIMIT = 2;

const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

function isBlockedUrl(url) {
    return /^chrome:|^edge:|^chrome-extension:|^https:\/\/chromewebstore\.google\.com/i.test(url);
}

async function getSessions() {
    const { [STORAGE_KEY]: sessions = [] } = await chrome.storage.local.get(STORAGE_KEY);
    return sessions;
}
async function setSessions(sessions) {
    await chrome.storage.local.set({ [STORAGE_KEY]: sessions });
}
async function isSupporter() {
    const { [SUPPORTER_KEY]: supporter = false } = await chrome.storage.local.get(SUPPORTER_KEY);
    return !!supporter;
}
async function saveCurrentWindowSession(nameHint) {
    const supporter = await isSupporter();
    const sessions = await getSessions();
    if (!supporter && sessions.length >= SESSIONS_LIMIT) return { ok: false, reason: "limit" };

    const tabs = await chrome.tabs.query({ currentWindow: true });
    const sanitized = tabs.filter(t => t.url && !isBlockedUrl(t.url))
        .map(t => ({ url: t.url, title: t.title || t.url, pinned: !!t.pinned }));

    if (sanitized.length === 0) return { ok: false, reason: "empty" };

    const session = { id: uid(), name: nameHint || new Date().toLocaleString(), createdAt: Date.now(), tabs: sanitized };
    const next = [session, ...sessions].slice(0, supporter ? 9999 : SESSIONS_LIMIT);
    await setSessions(next);
    return { ok: true, session };
}

async function restoreSession(sessionId) {
    const sessions = await getSessions();
    const s = sessions.find(x => x.id === sessionId);
    if (!s || s.tabs.length === 0) return { ok: false, reason: "notfound" };

    const first = s.tabs[0];
    const win = await chrome.windows.create({ url: first.url });
    for (let i = 1; i < s.tabs.length; i++) {
        const t = s.tabs[i];
        try { await chrome.tabs.create({ windowId: win.id, url: t.url, pinned: t.pinned, active: false }); } catch {}
    }
    return { ok: true };
}

async function deleteSession(sessionId) {
    const sessions = await getSessions();
    const next = sessions.filter(s => s.id !== sessionId);
    await setSessions(next);
    return { ok: true };
}

/**
 * Message handler with explicit sendResponse usage.
 * @param {any} msg
 * @param {chrome.runtime.MessageSender} _sender
 * @param {(response?: any) => void} sendResponse
 * @returns {boolean} true if responding asynchronously
 */
function handleMessage(msg, _sender, sendResponse) {
    if (msg.type === "SAVE_SESSION") {
        saveCurrentWindowSession(msg.name)
            .then(res => sendResponse(res))
            .catch(err => sendResponse({ ok: false, error: String(err) }));
        return true;
    }

    if (msg.type === "RESTORE_SESSION") {
        restoreSession(msg.id)
            .then(res => sendResponse(res))
            .catch(err => sendResponse({ ok: false, error: String(err) }));
        return true;
    }

    if (msg.type === "DELETE_SESSION") {
        deleteSession(msg.id)
            .then(res => sendResponse(res))
            .catch(err => sendResponse({ ok: false, error: String(err) }));
        return true;
    }

    if (msg.type === "GET_DATA") {
        Promise.all([getSessions(), isSupporter()])
            .then(([sessions, supporter]) => sendResponse({ sessions, supporter, sessionsLimit: SESSIONS_LIMIT }))
            .catch(err => sendResponse({ ok: false, error: String(err) }));
        return true;
    }

    if (msg.type === "SET_SUPPORTER") {
        chrome.storage.local.set({ [SUPPORTER_KEY]: !!msg.value }, () => sendResponse({ ok: true }));
        return true;
    }

    // not handled
    return false;
}

chrome.runtime.onMessage.addListener(handleMessage);

// Keep your chrome.commands listener as-is
chrome.commands.onCommand.addListener(async (command) => {
    if (command === "save-session") await saveCurrentWindowSession();
    else if (command === "restore-last-session") {
        const sessions = await getSessions();
        if (sessions[0]) await restoreSession(sessions[0].id);
    }
});
