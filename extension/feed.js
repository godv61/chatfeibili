const BiliFeed = (() => {
  const { node, button, icon, link, message, dateLabel, createPlayer } = ChatUI;

  function read() {
    const videos = new Map();
    for (const anchor of document.querySelectorAll('a[href*="/video/BV"]')) {
      const url = new URL(anchor.href, location.href);
      const id = url.hostname === "www.bilibili.com"
        && url.pathname.match(/^\/(?:zh-(?:Hans|Hant)\/)?video\/(BV[a-zA-Z0-9]+)\/?$/i)?.[1];
      if (!id || videos.has(id)) continue;
      const group = anchor.closest(".bili-video-card,.feed-card,.video-card,.video-page-card-small,article") || anchor;
      const source = group.querySelector("img");
      const title = group.querySelector("h3,[class*='info--tit'],[class*='card__title']")?.textContent.trim()
        || anchor.title.trim() || anchor.textContent.trim() || source?.alt.trim();
      if (!title) continue;
      const author = group.querySelector("[class*='author'],[class*='up-name']")?.textContent.trim() || "首页推荐";
      const coverUrl = source?.getAttribute("data-src") || source?.currentSrc || source?.getAttribute("src");
      let cover;
      if (coverUrl && URL.canParse(coverUrl, location.href)) {
        const image = new URL(coverUrl, location.href);
        if (image.protocol === "https:" && /(^|\.)hdslb\.com$/.test(image.hostname)) cover = image.href;
      }
      videos.set(id, { id, title, author, cover, url: location.origin + url.pathname });
    }
    return [...videos.values()];
  }

  function mount(stream, setCount, initialStatus) {
    const content = node("div", "content");
    const status = node("p", "status", initialStatus);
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

    function play(video, card, row, body) {
      stop();
      active = { card };
      card.hidden = true;
      card.setAttribute("aria-pressed", "true");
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
      info.append(title, original, button("收起", "secondary", () => { stop(); card.focus(); }), grip);
      player.replaceChildren(embed, info);
      body.append(player);
      row.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }

    function update(videos) {
      let latest;
      for (const video of videos) {
        if (seen.has(video.id)) continue;
        seen.add(video.id);
        latest = video.title;
        const { row, body } = message(video.author, "online");
        row.dataset.search = video.title + " " + video.author;
        const card = button("", "card", () => play(video, card, row, body));
        card.setAttribute("aria-label", "播放 " + video.title);
        card.setAttribute("aria-pressed", "false");
        const cover = node("span", "cover");
        if (video.cover) {
          const image = node("img", "thumb");
          image.src = video.cover;
          image.alt = "";
          image.loading = "lazy";
          image.onerror = () => image.remove();
          cover.append(image);
        }
        const playOverlay = node("span", "play-overlay");
        playOverlay.append(icon("play"));
        cover.append(playOverlay);
        const copy = node("span", "card-copy");
        const meta = node("span", "card-meta");
        meta.append(node("span", "", "哔哩哔哩 · 视频"), icon("external"));
        copy.append(node("span", "title", video.title), meta);
        card.append(cover, copy);
        body.append(card);
        feed.append(row);
      }
      if (latest) {
        status.textContent = "";
        setCount(seen.size, latest);
      }
    }

    return { update, stop, status };
  }

  return { read, mount };
})();
