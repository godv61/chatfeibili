const BiliFeed = (() => {
  const { node, button, icon, link, message, dateLabel, createPlayer } = ChatUI;

  function read(sourceDocument = document, base = location.href) {
    const videos = new Map();
    for (const anchor of sourceDocument.querySelectorAll('a[href*="/video/BV"]')) {
      const href = anchor.getAttribute("href");
      if (!URL.canParse(href, base)) continue;
      const url = new URL(href, base);
      const id = ChatUI.videoId(url);
      if (!id || videos.has(id)) continue;
      const group = anchor.closest(".bili-video-card,.feed-card,.video-card,.video-page-card-small,article") || anchor;
      const source = group.querySelector("img");
      const title = group.querySelector("h3,[class*='info--tit'],[class*='card__title']")?.textContent.trim()
        || anchor.title.trim() || anchor.textContent.trim() || source?.alt.trim();
      if (!title) continue;
      const owner = group.querySelector(".bili-video-card__info--owner");
      const author = group.querySelector("[class*='author'],[class*='up-name'],[class*='upname']")?.textContent.trim()
        || owner?.textContent.split(/\s+·\s+/)[0].trim() || "";
      const coverUrl = source?.getAttribute("data-src") || source?.currentSrc || source?.getAttribute("src");
      let cover;
      if (coverUrl && URL.canParse(coverUrl, base)) {
        const image = new URL(coverUrl, base);
        if (image.protocol === "https:" && /(^|\.)hdslb\.com$/.test(image.hostname)) cover = image.href;
      }
      videos.set(id, { id, title, author, cover, url: "https://www.bilibili.com" + url.pathname });
    }
    return [...videos.values()];
  }

  function mount(stream, setCount, initialStatus, openSession) {
    const content = node("div", "content");
    const status = node("p", "status", initialStatus);
    status.setAttribute("role", "status");
    const feed = node("div");
    content.append(dateLabel(), status, feed);
    stream.append(content);
    const seen = new Set();
    const { player, grip } = createPlayer(stream);
    let active;

    async function openVideo(video) {
      if (!await openSession(video)) {
        status.textContent = "无法打开视频会话，请重试。";
        return;
      }
      stop();
    }

    function stop() {
      if (active) {
        active.card.hidden = false;
        active.inline.hidden = false;
        active = undefined;
      }
      player.replaceChildren();
      player.remove();
    }

    function play(video, card, row, body) {
      stop();
      const inline = body.querySelector(".inline-play");
      active = { card, inline };
      card.hidden = true;
      inline.hidden = true;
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
      info.append(title, original, button("收起", "secondary", () => { stop(); inline.focus(); }), grip);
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
        row.classList.add("video-message");
        if (video.author) {
          const badge = row.querySelector(".avatar");
          badge.textContent = [...video.author][0].toLocaleUpperCase();
          badge.dataset.tone = String(video.author.codePointAt(0) % 4);
        }
        row.dataset.search = video.title + " " + video.author;
        const card = button("", "card video-card", () => openVideo(video));
        card.setAttribute("aria-label", "打开视频与评论 " + video.title);
        card.title = "打开视频会话";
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
        copy.append(node("span", "title", video.title));
        card.append(cover, copy);
        const inline = button("", "icon-button inline-play", () => play(video, card, row, body));
        inline.append(icon("video"));
        inline.title = "会话内播放";
        inline.setAttribute("aria-label", "会话内播放 " + video.title);
        body.append(card, inline);
        feed.append(row);
      }
      if (latest) {
        status.textContent = "";
        setCount(seen.size, latest);
      }
    }

    function clear() {
      stop();
      seen.clear();
      feed.replaceChildren();
      setCount(0);
    }

    return { update, clear, stop, status };
  }

  return { read, mount };
})();
