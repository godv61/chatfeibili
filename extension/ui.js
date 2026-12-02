const ChatUI = (() => {
  function node(tag, className, label) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (label !== undefined) element.textContent = label;
    return element;
  }

  function button(label, className, action) {
    const element = node("button", className, label);
    element.type = "button";
    element.onclick = action;
    return element;
  }

  function link(label, href, className) {
    const element = node("a", className, label);
    element.href = href;
    element.target = "_blank";
    element.rel = "noopener noreferrer";
    return element;
  }

  const paths = {
    message: "M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 3V6a2 2 0 0 1 1-2Zm3 5h9M8 13h6",
    folder: "M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10H3V7Zm0 4h18",
    video: "M4 5h16v14H4V5Zm6 4 5 3-5 3V9",
    search: "m16 16 5 5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0",
    plus: "M12 4v16M4 12h16",
    external: "M14 3h7v7m0-7L11 13M10 5H4v15h15v-6",
    window: "M4 5h16v14H4V5Zm0 4h16",
    play: "m9 5 11 7-11 7V5",
    file: "M6 3h8l5 5v13H6V3Zm8 0v6h5M9 13h7m-7 4h5",
    attachment: "m8 14 7-7a3 3 0 0 1 4 4l-9 9a5 5 0 0 1-7-7L13 3",
    edit: "m14 6 4 4M4 20l4-.5L20 7l-3-3L5 16l-1 4Z",
    settings: "M4 6h16M4 12h16M4 18h16M8 3v6m8 0v6m-6 0v6",
    close: "m6 6 12 12M6 18 18 6"
  };

  function icon(name, className = "") {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("class", "icon " + className);
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.65");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(svg.namespaceURI, "path");
    path.setAttribute("d", paths[name] || paths.video);
    svg.append(path);
    return svg;
  }

  function iconButton(name, label, className, action) {
    const element = button("", "icon-button " + className, action);
    element.title = label;
    element.setAttribute("aria-label", label);
    element.append(icon(name));
    return element;
  }

  function videoId(url) {
    if (!/^https?:$/.test(url.protocol) || !/^(www\.)?bilibili\.com$/.test(url.hostname)) return;
    return url.pathname.match(/^\/(?:zh-(?:Hans|Hant)\/)?video\/(BV[a-zA-Z0-9]{1,24})\/?$/)?.[1];
  }

  function avatar(kind, label = "") {
    const element = node("span", "avatar avatar-" + kind, label);
    element.setAttribute("aria-hidden", "true");
    if (!label) element.append(icon(kind === "local" ? "folder" : "video"));
    return element;
  }

  function decorateAvatar(element, kind, source) {
    element.className = "avatar avatar-" + kind;
    const fallback = () => element.replaceChildren(icon(kind === "local" ? "folder" : "video"));
    if (!source) {
      fallback();
      return;
    }
    const picture = node("img");
    picture.alt = "";
    picture.src = source;
    picture.onerror = fallback;
    element.replaceChildren(picture);
  }

  function message(sender, kind, mine = false) {
    const row = node("article", "message" + (mine ? " message-mine" : ""));
    const body = node("div", "message-body");
    body.append(node("div", "byline", sender));
    row.append(avatar(mine ? "me" : kind, mine ? "我" : ""), body);
    return { row, body };
  }

  function dateLabel() {
    return node("div", "date-divider", new Intl.DateTimeFormat("zh-CN", {
      month: "long", day: "numeric"
    }).format(new Date()));
  }

  function createPlayer(stream) {
    const player = node("section", "player");
    const grip = button("", "player-grip");
    grip.title = "拖动调节大小，也可使用方向键";
    grip.setAttribute("role", "slider");
    grip.setAttribute("aria-label", "视频窗口大小");
    let drag;

    function limits() {
      const padding = getComputedStyle(stream);
      const inset = parseFloat(getComputedStyle(player).getPropertyValue("--message-inset"));
      const width = stream.clientWidth - parseFloat(padding.paddingLeft) - parseFloat(padding.paddingRight) - inset;
      const height = stream.clientHeight - parseFloat(padding.paddingTop) - parseFloat(padding.paddingBottom);
      const max = Math.max(0, Math.floor(Math.min(width, Math.max(260, (height - 78) * 16 / 9))));
      return { min: Math.min(168, max), max };
    }

    function syncSize() {
      if (!player.getClientRects().length) return;
      const { min, max } = limits();
      player.style.setProperty("--player-limit", max + "px");
      grip.setAttribute("aria-valuemin", min);
      grip.setAttribute("aria-valuemax", max);
      const width = Math.round(player.getBoundingClientRect().width);
      grip.setAttribute("aria-valuenow", width);
      grip.setAttribute("aria-valuetext", width + " 像素宽");
    }

    const observer = new ResizeObserver(syncSize);
    observer.observe(stream);
    observer.observe(player);

    function resize(width) {
      const { min, max } = limits();
      player.style.setProperty("--player-width", Math.round(Math.max(min, Math.min(max, width))) + "px");
      syncSize();
      grip.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
    }

    grip.onpointerdown = event => {
      if (drag || event.button !== 0) return;
      event.preventDefault();
      grip.focus({ preventScroll: true });
      const left = getComputedStyle(grip).order === "-1";
      drag = { id: event.pointerId, x: event.clientX, width: player.getBoundingClientRect().width, direction: left ? -1 : 1 };
      grip.setPointerCapture(event.pointerId);
      player.dataset.resizing = "";
    };
    grip.onpointermove = event => {
      if (event.pointerId !== drag?.id) return;
      resize(drag.width + (event.clientX - drag.x) * drag.direction);
    };
    function finishDrag(event) {
      if (event.pointerId !== drag?.id) return;
      drag = undefined;
      delete player.dataset.resizing;
    }
    grip.onpointerup = grip.onpointercancel = grip.onlostpointercapture = finishDrag;

    grip.onkeydown = event => {
      const direction = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[event.key];
      const { min, max } = limits();
      const current = player.getBoundingClientRect().width;
      const width = direction ? current + direction * 24 : { Home: min, End: max }[event.key];
      if (!Number.isFinite(width)) return;
      event.preventDefault();
      resize(width);
    };
    return { player, grip };
  }

  function mount(host, local, { showOriginal, openFeedWindow, sourceLink, onSearch, onHome } = {}) {
    const shadow = host.attachShadow({ mode: "open" });
    const css = node("link");
    css.rel = "stylesheet";
    css.href = chrome.runtime.getURL("workbench.css");
    const shell = node("section", "shell");
    shell.lang = "zh-CN";
    shell.dataset.local = String(local);
    let pickFiles;
    function openLocalVideos() {
      if (local) pickFiles?.();
      else chrome.runtime.sendMessage("open-library");
    }

    const rail = node("nav", "app-rail");
    rail.setAttribute("aria-label", "功能");
    const settings = iconButton("settings", "外观设置", "rail-button appearance-trigger");
    settings.setAttribute("popovertarget", "appearance");
    const railMessages = iconButton("message", "消息", "rail-button rail-selected", () => {
      sessions.select(local ? "local" : "online");
    });
    const railLocal = iconButton("folder", "打开本地视频", "rail-button", openLocalVideos);
    const railSearch = iconButton("search", "打开搜索", "rail-button", () => search.focus());
    for (const [entry, label] of [[railMessages, "消息"], [railSearch, "搜索"], [railLocal, "本地"]]) {
      const caption = node("span", "rail-caption", label);
      caption.setAttribute("aria-hidden", "true");
      entry.append(caption);
    }
    rail.append(railMessages, railSearch, railLocal, settings);

    const panel = node("aside", "session-panel");
    const panelHeader = node("div", "panel-header");
    panelHeader.append(node("h2", "", "消息"));
    const searchBox = node("label", "search-box");
    const search = node("input");
    search.type = "search";
    search.placeholder = onSearch ? "搜索 B 站视频" : "搜索视频";
    search.setAttribute("aria-label", onSearch ? "搜索 B 站视频" : "搜索当前会话的视频");
    searchBox.append(icon("search"), search);
    const searchRow = node(onSearch ? "form" : "div", "search-row");
    searchRow.classList.toggle("site-search-row", Boolean(onSearch));
    const quickAdd = iconButton("plus", local ? "添加本地视频" : "打开本地播放器", "quick-add", openLocalVideos);
    searchRow.append(searchBox, quickAdd);
    if (onSearch) {
      const submit = iconButton("search", "提交 B 站搜索", "search-submit");
      submit.type = "submit";
      searchRow.insertBefore(submit, quickAdd);
      searchRow.onsubmit = event => {
        event.preventDefault();
        const query = search.value.trim();
        if (query) onSearch(query);
        else onHome?.();
      };
    }
    const list = node("nav", "session-list");
    list.setAttribute("aria-label", "会话");
    const themes = node("div", "appearance");
    themes.id = "appearance";
    themes.setAttribute("popover", "auto");
    themes.setAttribute("role", "group");
    themes.setAttribute("aria-label", "界面主题");
    const appearanceHeading = node("div", "appearance-heading");
    appearanceHeading.append(node("strong", "", "chatfeibili"), node("span", "", "界面主题"));
    const themeError = node("p", "status");
    themeError.setAttribute("role", "status");
    themes.append(appearanceHeading);
    const themeButtons = ["飞书", "企微"].map((label, index) => {
      const value = index ? "wecom" : "feishu";
      const element = button(label, "theme-option", async () => {
        try {
          await chrome.storage.local.set({ theme: value });
          themes.hidePopover();
          settings.focus({ preventScroll: true });
        } catch {
          themeError.textContent = "主题保存失败，请重试。";
        }
      });
      themes.append(element);
      return element;
    });
    themes.append(themeError);
    themes.addEventListener("beforetoggle", event => {
      if (event.newState === "open") themeError.textContent = "";
    });
    panel.append(panelHeader, searchRow, list);

    const main = node("main", "main");
    const header = node("header", "chat-header");
    const heading = node("div", "chat-heading");
    const identity = node("div", "chat-identity");
    const headingAvatar = avatar(local ? "local" : "online");
    const title = node("h1");
    const subtitle = node("p", "chat-subtitle");
    heading.append(title, subtitle);
    identity.append(headingAvatar, heading);
    const actions = node("div", "header-actions");
    actions.append(iconButton("search", "搜索视频", "", () => search.focus()));
    actions.append(iconButton("edit", "编辑会话", "", () => sessions.edit()));
    const videoActions = node("div", "video-actions");
    const back = button("返回列表", "secondary", () => {
      sessions.select("online");
      const focus = previousCard?.isConnected && !previousCard.hidden ? previousCard : list.querySelector("[aria-current]");
      focus?.focus({ preventScroll: true });
    });
    const originalVideo = link("", "https://www.bilibili.com/", "icon-button");
    originalVideo.title = "在 B 站打开";
    originalVideo.setAttribute("aria-label", originalVideo.title);
    originalVideo.append(icon("external"));
    const closeVideo = iconButton("close", "关闭视频会话", "", async () => {
      if (!await sessions.closeVideo()) closeVideo.title = "关闭失败，点击重试";
    });
    videoActions.append(back, originalVideo, closeVideo);
    if (openFeedWindow) {
      const desktop = button("独立窗口", "secondary desktop-button", openFeedWindow);
      desktop.prepend(icon("window"));
      desktop.title = "在独立窗口打开";
      actions.append(desktop);
    }
    if (showOriginal) {
      const original = button("返回 B 站原版", "original-button", showOriginal);
      original.append(icon("external"));
      actions.append(original);
    }
    if (sourceLink) {
      const original = link("打开 B 站首页", sourceLink, "original-button");
      original.append(icon("external"));
      actions.append(original);
    }
    header.append(identity, actions, videoActions);
    const stream = node("div", "stream");
    const viewer = node("section", "session-viewer");
    viewer.hidden = true;
    const noResults = node("p", "no-results", "没有找到匹配的视频");
    noResults.hidden = true;
    const composer = node("footer", "composer");
    const composerTools = node("div", "composer-tools");
    const composerText = node("p", "composer-text", "拖入视频到聊天窗口");
    const composerAction = node("div", "composer-action");
    if (local) {
      composer.append(composerTools, composerText, composerAction);
    } else {
      const lookup = node("form", "composer-lookup");
      const input = node("textarea", "composer-input");
      input.placeholder = "输入关键词，或粘贴视频链接";
      input.setAttribute("aria-label", "关键词或 B 站视频链接");
      input.rows = 2;
      input.maxLength = 2000;
      const open = button("查找", "primary");
      open.type = "submit";
      open.disabled = true;
      const note = node("p", "status composer-status");
      note.setAttribute("role", "status");
      let submitting = false;
      function readId(value) {
        if (/^BV[a-zA-Z0-9]{1,24}$/.test(value)) return value;
        if (URL.canParse(value)) return videoId(new URL(value));
      }
      input.oninput = () => {
        const value = input.value.trim();
        open.textContent = readId(value) ? "打开视频" : "查找";
        open.disabled = submitting || !value;
        note.textContent = "";
      };
      input.onkeydown = event => {
        if (event.key !== "Enter" || event.shiftKey || event.isComposing || event.keyCode === 229) return;
        event.preventDefault();
        if (!open.disabled) lookup.requestSubmit();
      };
      lookup.onsubmit = async event => {
        event.preventDefault();
        if (open.disabled) return;
        const value = input.value.trim();
        const id = readId(value);
        if (!id && URL.canParse(value)) {
          note.textContent = "请输入关键词，或粘贴完整的 B 站视频网址。";
          return;
        }
        submitting = open.disabled = true;
        try {
          if (id) {
            if (!await sessions.openVideo({ id, title: id })) throw new Error("Cannot open video");
          } else if (await onSearch(value) === false) {
            throw new Error("Cannot open search");
          }
          if (input.value.trim() === value) input.value = "";
        } catch {
          note.textContent = "暂时无法打开，请重试。";
        } finally {
          submitting = false;
          if (!note.textContent) input.oninput();
          else open.disabled = false;
        }
      };
      const controls = node("div", "composer-lookup-actions");
      controls.append(iconButton("folder", "打开本地视频", "", openLocalVideos), note, open);
      lookup.append(input, controls);
      composer.append(lookup);
    }
    main.append(header, stream, viewer, noResults, composer);
    shell.append(rail, panel, main, themes);
    shadow.append(css, shell);

    function applyTheme(value) {
      const wecom = value === "wecom";
      shell.dataset.theme = wecom ? "wecom" : "feishu";
      themeButtons.forEach((element, index) => {
        element.setAttribute("aria-pressed", String(wecom === (index === 1)));
      });
    }
    applyTheme("feishu");
    chrome.storage.local.get("theme").then(data => applyTheme(data.theme));
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === "local" && changes.theme) applyTheme(changes.theme.newValue);
    });

    function filter() {
      const query = search.value.trim().toLocaleLowerCase();
      const messages = stream.querySelectorAll("[data-search]");
      let matches = 0;
      for (const item of messages) {
        item.hidden = !item.dataset.search.toLocaleLowerCase().includes(query);
        if (!item.hidden) matches++;
      }
      noResults.hidden = !query || matches > 0;
    }
    let videoCount = 0;
    let previousScroll = 0;
    let previousCard;
    const sessions = ChatSessions.mount({
      list, shell, local, openLibrary: openLocalVideos,
      onHome: () => {
        search.value = "";
        onHome?.();
        stream.scrollTop = 0;
      },
      onSelect(entry, label, image) {
        const video = /^BV/.test(entry?.id ?? "");
        if (video && viewer.hidden) {
          previousScroll = stream.scrollTop;
          previousCard = stream.contains(shadow.activeElement) ? shadow.activeElement : null;
        }
        title.textContent = label;
        title.title = label;
        const avatarKey = [entry?.id, image].join(":");
        if (headingAvatar.dataset.key !== avatarKey) {
          decorateAvatar(headingAvatar, entry?.id === "local" ? "local" : "online", image);
          headingAvatar.dataset.key = avatarKey;
        }
        subtitle.textContent = video ? (entry.author ?? "") : (videoCount ? videoCount + " 个视频" : "");
        subtitle.hidden = !subtitle.textContent;
        stream.setAttribute("aria-label", label);
        viewer.hidden = !video;
        stream.hidden = composer.hidden = video;
        videoActions.hidden = !video;
        shell.classList.toggle("video-selected", video);
        if (video) {
          originalVideo.href = "https://www.bilibili.com/video/" + entry.id + "/";
          if (viewer.dataset.video !== entry.id) {
            const frame = node("iframe");
            frame.title = "视频与评论";
            frame.allow = "autoplay; fullscreen; picture-in-picture";
            frame.allowFullscreen = true;
            frame.src = chrome.runtime.getURL("watch.html") + "#" + new URLSearchParams({ id: entry.id, title: entry.title });
            viewer.replaceChildren(frame);
            viewer.dataset.video = entry.id;
          }
        } else if (viewer.dataset.video) {
          viewer.replaceChildren();
          delete viewer.dataset.video;
          stream.scrollTop = previousScroll;
        }
      }
    });

    if (!onSearch) search.oninput = filter;
    function setCount(count, preview) {
      videoCount = count;
      sessions.setPreview(local ? "local" : "online", preview);
      if (!onSearch) filter();
    }
    function setFilePicker(pick) {
      pickFiles = pick;
      composerTools.append(iconButton("attachment", "选择本地视频文件", "", pick));
      composerAction.append(button("添加视频", "primary", pick));
    }
    return { stream, header, shell, search, setCount, setFilePicker, openVideo: sessions.openVideo,
      showList: () => sessions.select("online") };
  }
  return { node, button, link, icon, avatar, decorateAvatar, message, dateLabel, mount, createPlayer, videoId };
})();
