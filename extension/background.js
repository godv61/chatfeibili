let windowRequests = Promise.resolve();

function openWindow(page, videos) {
  const operation = windowRequests.then(async () => {
    const key = "window:" + page;
    if (videos) await chrome.storage.session.set({ feed: videos });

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

chrome.action.onClicked.addListener(() => {
  openWindow("library").catch(console.error);
});

chrome.runtime.onMessage.addListener((message, sender, respond) => {
  if (sender.id !== chrome.runtime.id) return;
  const page = message === "open-library" ? "library" : message?.type === "open-feed-window" ? "feed" : null;
  if (!page) return;
  openWindow(page, page === "feed" ? message.videos : undefined).then(
    () => respond({ ok: true }),
    () => respond({ ok: false })
  );
  return true;
});
