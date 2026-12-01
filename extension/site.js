(() => {
  if (location.pathname !== "/") return;
  const { mount, node, link, button } = ChatUI;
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
  reopen.style.cssText = "position:fixed;right:24px;bottom:24px;z-index:2147483646;padding:10px 16px;border:0;border-radius:10px;background:#345cd3;color:white;cursor:pointer";
  document.body.append(reopen);
  const { stream } = mount(host, false, () => {
    host.hidden = true;
    reopen.hidden = false;
    player.replaceChildren();
    reopen.focus();
  });
  const content = node("div", "content");
  const player = node("section", "player");
  const status = node("p", "status", "正在读取首页视频…");
  status.setAttribute("role", "status");
  const feed = node("div");
  content.append(player, status, feed);
  stream.append(content);
  const seen = new Set();

  function play(video) {
    const embed = node("iframe");
    embed.title = video.title;
    embed.src = "https://player.bilibili.com/player.html?bvid=" + video.id + "&page=1&autoplay=1";
    embed.allowFullscreen = true;
    embed.allow = "autoplay; fullscreen; picture-in-picture";
    player.replaceChildren(embed, node("h2", "", video.title),
      link("在 B 站打开视频 ↗", "https://www.bilibili.com/video/" + video.id + "/"));
    stream.scrollTop = 0;
  }

  function collect() {
    if (host.hidden) return;
    for (const a of document.querySelectorAll('a[href*="/video/BV"]')) {
      const url = new URL(a.href, location.href);
      const id = url.hostname === "www.bilibili.com" && url.pathname.match(/^\/video\/(BV[a-zA-Z0-9]+)\/?$/)?.[1];
      if (!id || seen.has(id)) continue;
      const group = a.closest(".bili-video-card,.feed-card,.video-card,.video-page-card-small,article") || a;
      const title = group.querySelector("h3,[class*='info--tit'],[class*='card__title']")?.textContent.trim()
        || a.title.trim() || a.textContent.trim() || group.querySelector("img[alt]")?.alt.trim();
      if (!title) continue;
      seen.add(id);
      const author = group.querySelector("[class*='author'],[class*='up-name']")?.textContent.trim();
      const card = button("", "card", () => play({ id, title }));
      const source = group.querySelector("img");
      const cover = source?.getAttribute("data-src") || source?.currentSrc || source?.getAttribute("src");
      if (cover) {
        const imageUrl = new URL(cover, location.href);
        if (imageUrl.protocol === "https:" && /(^|\.)hdslb\.com$/.test(imageUrl.hostname)) {
          const image = node("img", "thumb");
          image.src = imageUrl.href;
          image.alt = "";
          image.loading = "lazy";
          card.append(image);
        }
      }
      if (!card.childElementCount) card.append(node("i", "file-icon", "▷"));
      card.append(node("span", "title", title));
      feed.append(node("div", "byline", author || "首页推荐"), card);
    }
    if (seen.size) status.textContent = "";
  }
  collect();
  let timer;
  new MutationObserver(() => {
    if (timer || host.hidden) return;
    timer = setTimeout(() => { timer = null; collect(); }, 350);
  }).observe(document.body, { childList:true, subtree:true, attributes:true, attributeFilter:["href","title"] });
  setTimeout(() => {
    if (!seen.size) status.textContent = "暂未读到推荐视频。可以返回 B 站原版，检查首页是否已加载。";
  }, 5000);
})();
