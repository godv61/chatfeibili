let windowRequests = Promise.resolve();

function openWindow(page, { videos, query } = {}) {
  const operation = windowRequests.then(async () => {
    const key = "window:" + page;
    if (videos) await chrome.storage.session.set({
      feed: videos, feedSearch: { query: query ?? "", request: crypto.randomUUID() }
    });

    const state = await chrome.storage.session.get(key);
    if (Number.isInteger(state[key])) {
      const existing = await chrome.windows.get(state[key]).catch(() => null);
      if (existing) {
        const options = { focused: true };
        if (existing.state === "minimized") options.state = "normal";
        try {
          return await chrome.windows.update(existing.id, options);
        } catch {
          // The user may have closed the window since it was looked up.
        }
      }
    }

    const window = await chrome.windows.create({
      url: chrome.runtime.getURL(page + ".html"),
      type: "popup", width: 1120, height: 780, focused: true
    });
    await chrome.storage.session.set({ [key]: window.id });
    return window;
  });
  windowRequests = operation.catch(() => {});
  return operation;
}

let sessionRequests = Promise.resolve();

function updateSessions(id, change) {
  const operation = sessionRequests.then(async () => {
    const { videoSessions = [] } = await chrome.storage.local.get("videoSessions");
    const index = videoSessions.findIndex(entry => entry.id === id);
    const sessions = change(videoSessions, index);
    if (sessions === videoSessions) return sessions;
    await chrome.storage.local.set({ videoSessions: sessions });
    return sessions;
  });
  sessionRequests = operation.catch(() => {});
  return operation;
}

chrome.action.onClicked.addListener(() => {
  openWindow("library").catch(console.error);
});

chrome.runtime.onMessage.addListener((message, sender, respond) => {
  if (sender.id !== chrome.runtime.id) return;
  if (message?.type === "label-video") {
    const { id, title } = message;
    if (sender.url?.split("#")[0] !== chrome.runtime.getURL("watch.html")) return;
    if (!/^BV[a-zA-Z0-9]{1,24}$/.test(id ?? "") || typeof title !== "string" || !title.trim()) return;
    updateSessions(id, (entries, index) => {
      if (entries[index]?.title !== id) return entries;
      return entries.map((entry, i) => i === index ? { ...entry, title } : entry);
    }).then(() => respond({ ok: true }), () => respond({ ok: false }));
    return true;
  }
  if (message?.type === "remember-video" || message?.type === "close-video") {
    const video = message.type === "remember-video" ? message.video : null;
    const id = video?.id ?? message.id;
    if (!/^BV[a-zA-Z0-9]{1,24}$/.test(id ?? "")) return;
    if (video && typeof video.title !== "string") return;
    updateSessions(id, (entries, index) => {
      const others = entries.filter(entry => entry.id !== id);
      if (!video) return others;
      const entry = video.title === id ? entries[index] ?? video : video;
      return [{ ...entry, openedAt: Date.now() }, ...others].slice(0, 30);
    }).then(
      sessions => respond({ sessions }),
      () => respond({ ok: false })
    );
    return true;
  }
  let page;
  if (message === "open-library") page = "library";
  if (message?.type === "open-feed-window" && Array.isArray(message.videos)) page = "feed";
  if (!page) return;
  openWindow(page, message === "open-library" ? undefined : message).then(
    () => respond({ ok: true }),
    () => respond({ ok: false })
  );
  return true;
});
