(() => {
  // Bilibili can redirect the homepage to a locale path.
  const homepage = /^\/(?:zh-(?:Hans|Hant)\/?)?$/i;
  if (!homepage.test(location.pathname)) return;
  const { mount, node, link, button, icon, message, dateLabel, createPlayer } = ChatUI;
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
  const { stream, setCount } = mount(host, false, () => {
    host.hidden = true;
    reopen.hidden = false;
    stop();
    reopen.focus();
  });
  const content = node("div", "content");
  const status = node("p", "status", "正在读取首页视频…");
  status.setAttribute("role", "status");
  const feed = node("div");
  content.append(dateLabel(), status, feed);
  stream.append(content);
  const seen = new Set();
  const { player, grip } = createPlayer(stream);
  let active;

  function stop() {
    if (active) {
      active.card.hidden = false;
      active.card.setAttribute("aria-pressed", "false");
      active = undefined;
    }
    player.replaceChildren();
    player.remove();
  }

  function play(video) {
    stop();
    active = video;
    video.card.hidden = true;
    video.card.setAttribute("aria-pressed", "true");
    const embed = node("iframe");
    embed.title = video.title;
    embed.src = "https://player.bilibili.com/player.html?bvid=" + video.id + "&page=1&autoplay=1";
    embed.allowFullscreen = true;
    embed.allow = "autoplay; fullscreen; picture-in-picture";
    const info = node("div", "player-info");
    const title = node("h2", "", video.title);
    title.title = video.title;
    const original = link("", video.url, "icon-button");
    original.title = "在 B 站打开";
    original.setAttribute("aria-label", original.title);
    original.append(icon("external"));
    info.append(title, original,
      button("收起", "secondary", () => { stop(); video.card.focus(); }), grip);
    player.replaceChildren(embed, info);
    video.body.append(player);
    video.row.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  function collect() {
    if (host.hidden) return;
    let latest;
    for (const anchor of document.querySelectorAll('a[href*="/video/BV"]')) {
      const url = new URL(anchor.href, location.href);
      const id = url.hostname === "www.bilibili.com"
        && url.pathname.match(/^\/(?:zh-(?:Hans|Hant)\/)?video\/(BV[a-zA-Z0-9]+)\/?$/i)?.[1];
      if (!id || seen.has(id)) continue;
      const group = anchor.closest(".bili-video-card,.feed-card,.video-card,.video-page-card-small,article") || anchor;
      const title = group.querySelector("h3,[class*='info--tit'],[class*='card__title']")?.textContent.trim()
        || anchor.title.trim() || anchor.textContent.trim() || group.querySelector("img[alt]")?.alt.trim();
      if (!title) continue;
      seen.add(id);
      latest = title;
      const author = group.querySelector("[class*='author'],[class*='up-name']")?.textContent.trim() || "首页推荐";
      const { row, body } = message(author, "online");
      row.dataset.search = title + " " + author;
      const video = { id, title, row, body, url: location.origin + url.pathname };
      const card = button("", "card", () => play(video));
      card.setAttribute("aria-label", "播放 " + title);
      card.setAttribute("aria-pressed", "false");
      video.card = card;
      const cover = node("span", "cover");
      const source = group.querySelector("img");
      const coverUrl = source?.getAttribute("data-src") || source?.currentSrc || source?.getAttribute("src");
      if (coverUrl) {
        const imageUrl = new URL(coverUrl, location.href);
        if (imageUrl.protocol === "https:" && /(^|\.)hdslb\.com$/.test(imageUrl.hostname)) {
          const image = node("img", "thumb");
          image.src = imageUrl.href;
          image.alt = "";
          image.loading = "lazy";
          image.onerror = () => image.remove();
          cover.append(image);
        }
      }
      const playOverlay = node("span", "play-overlay");
      playOverlay.append(icon("play"));
      cover.append(playOverlay);
      const copy = node("span", "card-copy");
      const meta = node("span", "card-meta");
      meta.append(node("span", "", "哔哩哔哩 · 视频"), icon("external"));
      copy.append(node("span", "title", title), meta);
      card.append(cover, copy);
      body.append(card);
      feed.append(row);
    }
    if (seen.size) {
      status.textContent = "";
      setCount(seen.size, latest);
    }
  }
  collect();
  let timer;
  new MutationObserver(() => {
    if (timer || host.hidden) return;
    timer = setTimeout(() => { timer = null; collect(); }, 350);
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["href", "title"] });
  setTimeout(() => {
    if (!seen.size) status.textContent = "暂未读到推荐视频。可以返回 B 站原版，检查首页是否已加载。";
  }, 5000);
})();
