let windowRequests = Promise.resolve();

function openWindow(page, { videos, query, video } = {}) {
  const operation = windowRequests.then(async () => {
    const key = "window:" + page + (video ? ":" + video.id : "");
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

    const url = chrome.runtime.getURL(page + ".html");
    const params = video ? "#" + new URLSearchParams({ id: video.id, title: video.title }) : "";
    const window = await chrome.windows.create({
      url: url + params,
      type: "popup", width: 1120, height: 780, focused: true
    });
    await chrome.storage.session.set({ [key]: window.id });
    return window;
  });
  windowRequests = operation.catch(() => {});
  return operation;
}

chrome.action.onClicked.addListener(() => {
  openWindow("library").catch(console.error);
});

chrome.runtime.onMessage.addListener((message, sender, respond) => {
  if (sender.id !== chrome.runtime.id) return;
  let page;
  if (message === "open-library") page = "library";
  if (message?.type === "open-feed-window" && Array.isArray(message.videos)) page = "feed";
  if (message?.type === "open-watch" && /^BV[a-zA-Z0-9]+$/.test(message.video?.id ?? "")) page = "watch";
  if (!page) return;
  openWindow(page, message === "open-library" ? undefined : message).then(
    () => respond({ ok: true }),
    () => respond({ ok: false })
  );
  return true;
});
