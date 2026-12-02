(() => {
  const { stream, setCount } = ChatUI.mount(document.querySelector("#app"), false, {
    sourceLink: "https://www.bilibili.com/"
  });
  const feed = BiliFeed.mount(stream, setCount, "在 B 站首页点击「独立窗口」，即可在这里查看推荐视频。");
  chrome.storage.session.get("feed").then(({ feed: videos }) => feed.update(videos ?? []));
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "session" && changes.feed) feed.update(changes.feed.newValue ?? []);
  });
})();
