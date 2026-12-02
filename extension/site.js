(() => {
  // Bilibili can redirect the homepage to a locale path.
  const homepage = /^\/(?:zh-(?:Hans|Hant)\/?)?$/i;
  if (!homepage.test(location.pathname)) return;
  const { mount, node, button } = ChatUI;
  const host = node("div");
  host.id = "chatfeibili-home";
  host.style.cssText = "position:fixed;inset:0;z-index:2147483646;background:white";
  document.body.append(host);
  const reopen = button("打开 chatfeibili", "", () => {
    host.hidden = false;
    reopen.hidden = true;
    collect();
  });
  reopen.hidden = true;
  reopen.style.cssText = "position:fixed;right:24px;bottom:24px;z-index:2147483646;padding:10px 16px;border:0;border-radius:5px;background:#3370ff;color:white;cursor:pointer";
  document.body.append(reopen);

  const { stream, setCount, openVideo, showList } = mount(host, false, {
    showOriginal() {
      host.hidden = true;
      reopen.hidden = false;
      feed.stop();
      showList();
      reopen.focus();
    },
    openFeedWindow: () => openWindow(""),
    onSearch: openWindow
  });
  const feed = BiliFeed.mount(stream, setCount, "正在读取首页视频…", openVideo);

  async function openWindow(query) {
    const videos = collect();
    const result = await chrome.runtime.sendMessage({ type: "open-feed-window", videos, query }).catch(() => null);
    if (!result?.ok) feed.status.textContent = "独立窗口打开失败。请刷新 B 站首页后重试。";
    else feed.stop();
    return Boolean(result?.ok);
  }

  function collect() {
    const videos = BiliFeed.read();
    feed.update(videos);
    return videos;
  }
  collect();
  let timer;
  new MutationObserver(() => {
    if (timer || host.hidden) return;
    timer = setTimeout(() => { timer = null; collect(); }, 350);
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["href", "title"] });
  setTimeout(() => {
    if (feed.status.textContent === "正在读取首页视频…") {
      feed.status.textContent = "暂未读到推荐视频。可以返回 B 站原版，检查首页是否已加载。";
    }
  }, 5000);
})();
