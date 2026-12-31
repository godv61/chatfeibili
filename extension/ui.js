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
    assistant: "M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20zm0 5a5 5 0 1 1 0 10 5 5 0 1 1 0-10z",
    chat: "M12 3C6 3 2 7 2 12c0 2.7 1 4.7 3 6.4L4 22l5-2c8 1 13-3 13-9 0-4.5-4-8-10-8Z",
    channel: "M6 9h12M5 15h12M10 5 7 19M17 5l-3 14",
    mail: "m5 8 7 4 7-4",
    document: "M8 18V6l9 7H8",
    calendar: "M5 8h14M8 12h.1M12 12h.1M16 12h.1M8 16h.1M12 16h.1M16 16h.1",
    done: "m6 12 4 4 8-8",
    meeting: "m5 15 5-6 4 4 2-2 3 4",
    robot: "M6 10h12v8H6zM12 6v4M9 14h.1M15 14h.1",
    apps: "M2 5q0-3 3-3h3q3 0 3 3v3q0 3-3 3H5q-3 0-3-3zm11 0q0-3 3-3h3q3 0 3 3v3q0 3-3 3h-3q-3 0-3-3zM2 16q0-3 3-3h3q3 0 3 3v3q0 3-3 3H5q-3 0-3-3zm11 0q0-3 3-3h3q3 0 3 3v3q0 3-3 3h-3q-3 0-3-3z",
    contacts: "M9 3h6v5H9zM11 8h2v3h7v4h-2v-2h-5v2h-2v-2H6v2H4v-4h7zM2 15h5v5H2zm7.5 0h5v5h-5zm7.5 0h5v5h-5z",
    drive: "m12 1 9 5-5 3-9-5zm-9 5 8 5v12l-8-5zm10 6 8-5v10l-8 5z",
    advanced: "M2 4h7l7 12-4 6zm10 0h10l-5 9z",
    unread: "M14 4H5q-2 0-2 2v13q0 2 2 2h13q2 0 2-2V10M21 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
    at: "M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0zm0-4v6a3 3 0 0 0 6 0v-2a10 10 0 1 0-6 9",
    person: "M3 21c0-2 6-4 6-6 0-1-2-3-2-7a5 5 0 0 1 10 0c0 4-2 6-2 7 0 2 6 4 6 6z",
    people: "M2 20c0-8 13-8 13 0zm10-12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M16 5a3 3 0 0 1 0 6m1 3q5 0 5 6h-4",
    inside: "M12 3a10 9 0 0 0-8 14l-1 4 5-2C24 24 27 3 12 3zM8 12h.1m4 0h.1m4 0h.1",
    outside: "M9 17 5 19l.5-3A8 7 0 1 1 17 9m-1 0a6 6 0 1 0 2 11l4 2-1-4a6 6 0 0 0-5-9z",
    star: "m12 2 3 6.5 7 1-5 5 1.2 7L12 18l-6.2 3.5 1.2-7-5-5 7-1z",
    company: "M2 21V7l9-6v20zm11 0V7l8 5v9z",
    more: "M5 12h.1M12 12h.1M19 12h.1",
    camera: "M2 5h14v14H2zM16 10l6-4v12l-6-4M6 9h.5",
    invite: "M16 20H3q0-7 8-7M15 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0m3 6v8m-4-4h8",
    date: "M4 3h16v18H4zM4 7h16m-6 5a2 2 0 1 1-4 0 2 2 0 1 1 4 0m0 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
    pin: "M5 2h14v2h-2v6l4 5v1h-8v7h-2v-7H3v-1l4-5V4H5z",
    notice: "M2 8h5v8H2zm7 0 11-5v18L9 16zm-4 9h3l2 5H7z",
    sheet: "M5 5h14v14H5zM5 12h14M12 5v14",
    history: "M3 12a9 9 0 1 1 3 7m-5-9 2 3 3-3m6-3v6h4",
    minimize: "M4 12h16",
    restore: "M4 7h13v13H4zM8 7V3h13v13h-4",
    message: "M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 3V6a2 2 0 0 1 1-2Zm3 5h9M8 13h6",
    folder: "M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10H3V7Zm0 4h18",
    video: "M4 5h16v14H4V5Zm6 4 5 3-5 3V9",
    search: "m16 16 5 5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0",
    plus: "M12 4v16M4 12h16",
    list: "M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1",
    top: "M5 4h14M12 20V8m-6 6 6-6 6 6",
    bottom: "M5 20h14M12 4v12m-6-6 6 6 6-6",
    send: "M3 3l19 9-19 9 3-9-3-9Zm3 9h16",
    external: "M14 3h7v7m0-7L11 13M10 5H4v15h15v-6",
    window: "M4 5h16v14H4V5Zm0 4h16",
    expand: "M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6",
    shrink: "M3 9h6V3m6 0v6h6M9 21v-6H3m12 6v-6h6",
    play: "m9 5 11 7-11 7V5",
    file: "M6 3h8l5 5v13H6V3Zm8 0v6h5M9 13h7m-7 4h5",
    attachment: "m8 14 7-7a3 3 0 0 1 4 4l-9 9a5 5 0 0 1-7-7L13 3",
    edit: "m14 6 4 4M4 20l4-.5L20 7l-3-3L5 16l-1 4Z",
    trash: "M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7",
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
      const row = player.closest(".message");
      const picture = row.querySelector(".avatar");
      const inset = picture.offsetWidth ? picture.offsetWidth + parseFloat(getComputedStyle(row).columnGap) : 0;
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

  function navigation(messages, settings) {
    const rail = node("nav", "app-rail");
    rail.setAttribute("aria-label", "功能");
    const profile = node("div", "profile");
    const account = button("", "profile-button");
    account.setAttribute("aria-haspopup", "dialog");
    account.append(node("span", "profile-picture"), node("span", "rail-caption"));
    profile.append(account);
    const menu = node("div", "rail-menu");
    function entry(name, label, style = "") {
      const item = node("div", "rail-button rail-static");
      item.title = label;
      item.append(icon(name, style), node("span", "rail-caption", label));
      return item;
    }
    const apps = node("div", "wecom-only");
    apps.append(
      entry("channel", "频道", "tile"), entry("mail", "邮件", "tile"),
      entry("document", "文档", "tile"), entry("calendar", "日程", "tile"),
      entry("done", "待办", "tile round"), entry("meeting", "会议", "tile"),
      entry("robot", "智能机器人", "tile"), entry("apps", "工作台", "solid"),
      entry("contacts", "通讯录", "solid"), entry("drive", "微盘", "solid"),
      entry("advanced", "高级功能", "solid"), node("div", "rail-group", "分组"),
      entry("unread", "未读"), entry("at", "@我"), entry("person", "单聊"),
      entry("people", "群聊"), entry("inside", "内部聊天"), entry("outside", "外部聊天"),
      entry("star", "标记")
    );
    const feishuApps = node("div", "feishu-only");
    feishuApps.append(
      entry("assistant", "豆包工作", "solid"), entry("camera", "视频会议"),
      entry("calendar", "日历", "tile"), entry("sheet", "多维表格", "tile"),
      entry("document", "云文档", "tile"), entry("apps", "工作台", "solid"),
      entry("done", "任务", "tile round"), entry("people", "联系人"), entry("mail", "邮箱", "tile")
    );
    const assistant = entry("assistant", "智能助理", "solid");
    assistant.classList.add("wecom-only");
    messages.append(node("span", "rail-caption", "消息"));
    menu.append(assistant, messages, apps, feishuApps);
    const footer = node("div", "rail-footer");
    const company = entry("company", "我的企业", "solid");
    company.classList.add("wecom-only");
    footer.append(company, settings);
    rail.append(profile, menu, footer);
    return { rail, profile, account };
  }

  function mount(host, local, { showOriginal, openFeedWindow, onSearch, onHome } = {}) {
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

    const settings = iconButton("settings", "外观设置", "appearance-trigger");
    settings.setAttribute("popovertarget", "appearance");
    const railMessages = iconButton("chat", "消息", "rail-button rail-selected", () => {
      sessions.select(local ? "local" : "online");
    });
    const { rail, profile, account } = navigation(railMessages, settings);

    const panel = node("aside", "session-panel");
    const panelHeader = node("div", "panel-header");
    const panelTitle = node("h2", "", "消息");
    panelTitle.prepend(icon("list"));
    panelHeader.append(panelTitle);
    const searchBox = node("div", "search-box");
    const search = node("input");
    search.type = "search";
    search.setAttribute("aria-keyshortcuts", "Control+k Meta+k");
    search.setAttribute("aria-label", onSearch ? "搜索 B 站视频" : "搜索当前会话的视频");
    searchBox.append(search);
    const searchRow = node(onSearch ? "form" : "div", "search-row");
    const quickAdd = iconButton("plus", local ? "添加本地视频" : "打开本地播放器", "quick-add", openLocalVideos);
    panelHeader.append(quickAdd);
    searchRow.append(searchBox);
    if (onSearch) {
      const submit = iconButton("search", "提交 B 站搜索", "search-submit");
      submit.type = "submit";
      searchBox.prepend(submit);
      searchRow.onsubmit = event => {
        event.preventDefault();
        const query = search.value.trim();
        if (query) onSearch(query);
        else onHome?.();
      };
    } else {
      searchBox.prepend(icon("search"));
      searchBox.onclick = () => search.focus();
    }
    document.addEventListener("keydown", event => {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "k" ||
          event.isComposing || host.hidden || shell.querySelector("dialog[open]")) return;
      event.preventDefault();
      search.focus();
      search.select();
    });
    const shortcuts = node("nav", "shortcuts");
    shortcuts.setAttribute("aria-label", "最近观看快捷入口");
    const list = node("nav", "session-list");
    list.setAttribute("aria-label", "会话");
    const themes = node("div", "appearance");
    themes.id = "appearance";
    themes.setAttribute("popover", "auto");
    themes.setAttribute("role", "group");
    themes.setAttribute("aria-label", "界面主题");
    const appearanceHeading = node("div", "appearance-heading");
    appearanceHeading.append(node("strong", "", "界面主题"));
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
    if (showOriginal) {
      themes.append(button("返回原网页", "theme-option", () => {
        themes.hidePopover();
        showOriginal();
      }));
    }
    themes.addEventListener("beforetoggle", event => {
      if (event.newState === "open") themeError.textContent = "";
    });
    panel.append(panelHeader, shortcuts, list);

    const main = node("main", "main");
    const header = node("header", "chat-header");
    const heading = node("div", "chat-heading");
    const identity = node("div", "chat-identity");
    const headingAvatar = avatar(local ? "local" : "online");
    const title = node("h1");
    const subtitle = node("p", "chat-subtitle");
    const participants = node("span", "participants feishu-only");
    participants.hidden = true;
    heading.append(title, subtitle, participants);
    identity.append(headingAvatar, heading);
    const actions = node("div", "header-actions");
    const more = iconButton("more", "更多操作", "more-trigger");
    const options = node("div", "action-menu");
    options.id = "chat-options";
    options.setAttribute("popover", "auto");
    more.setAttribute("popovertarget", options.id);
    function option(name, label, action) {
      const item = button(label, "action-option", () => {
        options.hidePopover();
        more.focus({ preventScroll: true });
        action();
      });
      item.prepend(icon(name));
      options.append(item);
      return item;
    }
    option("edit", "编辑会话", () => sessions.edit());
    option("search", "搜索", () => search.focus());
    const directoryOption = option("list", "视频目录", toggleDirectory);
    option("folder", "本地视频", openLocalVideos);
    if (openFeedWindow) option("window", "独立窗口", openFeedWindow);
    if (document.fullscreenEnabled) {
      const hint = node("p", "status");
      hint.setAttribute("role", "status");
      const fullscreen = option("expand", "隐藏标题栏（全屏）", async () => {
        hint.textContent = "";
        try {
          if (document.fullscreenElement === host) await document.exitFullscreen();
          else await host.requestFullscreen();
        } catch {
          hint.textContent = "无法切换全屏，请尝试按 F11。";
          options.showPopover();
        }
      });
      document.addEventListener("fullscreenchange", () => {
        const active = document.fullscreenElement === host;
        fullscreen.replaceChildren(icon(active ? "shrink" : "expand"), active ? "退出全屏" : "隐藏标题栏（全屏）");
      });
      options.append(hint);
    }
    const miniProfile = button("", "mini-profile feishu-only");
    miniProfile.setAttribute("aria-haspopup", "dialog");
    actions.append(
      miniProfile,
      iconButton("search", "搜索", "feishu-only", () => search.focus()),
      icon("camera", "feishu-only"), icon("invite"), icon("date", "feishu-only"),
      more, icon("assistant", "wecom-only")
    );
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
    const tabs = node("div", "chat-tabs");
    const messagesTab = button("消息", "chat-tab", () => setDirectory(false));
    const filesTab = button("文件", "chat-tab", openLocalVideos);
    messagesTab.prepend(icon("chat", "solid"));
    filesTab.prepend(icon("folder", "solid"));
    tabs.append(messagesTab, filesTab);
    for (const [name, label, style] of [
      ["document", "云文档", "tile"], ["pin", "Pin", "solid"],
      ["notice", "群公告", "solid"], ["sheet", "项目管理组值班表", "tile"]
    ]) {
      const tab = node("span", "chat-tab", label);
      tab.prepend(icon(name, style));
      tabs.append(tab);
    }
    tabs.append(icon("plus"));
    header.append(identity, actions, videoActions, tabs);
    const stream = node("div", "stream");
    const viewer = node("section", "session-viewer");
    viewer.hidden = true;
    const noResults = node("p", "no-results", "没有找到匹配的视频");
    noResults.hidden = true;
    const composer = node("footer", "composer");
    const toolbar = node("div", "composer-tools");
    const directoryTool = iconButton("list", "视频目录", "", toggleDirectory);
    toolbar.append(
      iconButton("folder", local ? "选择本地视频" : "打开本地视频", "", openLocalVideos),
      iconButton("search", "搜索视频", "", () => search.focus()),
      directoryTool,
      iconButton("top", "回到顶部", "", () => { stream.scrollTop = 0; }),
      iconButton("bottom", "跳到底部", "", () => { stream.scrollTop = stream.scrollHeight; })
    );
    composer.append(toolbar);
    const composerText = node("p", "composer-text", "拖入视频到聊天窗口");
    if (local) {
      composer.append(composerText);
    } else {
      const lookup = node("form", "composer-lookup");
      const input = node("textarea", "composer-input");
      input.placeholder = "输入关键词，或粘贴视频链接";
      input.setAttribute("aria-label", "关键词或 B 站视频链接");
      input.rows = 1;
      input.maxLength = 2000;
      const open = button("", "primary");
      const openLabel = node("span");
      open.append(openLabel, icon("send"));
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
        open.title = openLabel.textContent = readId(value) ? "打开视频" : "查找";
        open.disabled = submitting || !value;
        note.textContent = "";
      };
      input.oninput();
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
      lookup.append(input, open, note);
      composer.append(lookup);
    }
    const directory = node("aside", "directory");
    directory.id = "video-directory";
    directory.setAttribute("aria-label", "视频目录");
    const directoryHeader = node("div", "directory-header");
    const closeDirectory = iconButton("close", "收起视频目录", "", () => {
      setDirectory(false);
      more.focus({ preventScroll: true });
    });
    directoryHeader.append(node("h2", "", "会话信息"), closeDirectory);
    const description = node("p", "directory-about", local
      ? "本地文件仅在此窗口播放。再次添加同一文件可继续上次的进度。"
      : "点击视频卡片查看播放页和评论，或使用卡片右侧的按钮在会话内播放。");
    const indexTitle = node("h2", "directory-title", "视频目录 · 0");
    const indexList = node("div", "directory-list");
    directory.append(directoryHeader, description, indexTitle, indexList);
    const conversation = node("div", "conversation");
    conversation.append(stream, noResults, composer);
    main.append(header, conversation, directory, viewer);
    const windowBar = node("div", "window-bar");
    windowBar.append(icon("history"), icon("minimize"), icon("restore"), icon("close"));
    shell.append(rail, panel, main, themes, options, windowBar);
    shadow.append(css, shell);

    const compact = matchMedia("(max-width: 980px)");
    const wide = matchMedia("(min-width: 1080px)");
    function positionSearch() {
      const inRail = shell.dataset.theme === "feishu" && !compact.matches;
      search.placeholder = inRail && !wide.matches ? "搜索 Ctrl+K" : "搜索 (Ctrl + K)";
      if (inRail && searchRow.parentElement !== rail) {
        profile.append(quickAdd);
        profile.after(searchRow);
      } else if (!inRail && searchRow.parentElement !== panel) {
        panelHeader.append(quickAdd);
        panelHeader.after(searchRow);
      }
    }
    function setDirectory(open) {
      directory.hidden = !open;
      for (const control of [directoryOption, directoryTool]) {
        control.setAttribute("aria-controls", directory.id);
        control.setAttribute("aria-expanded", String(open));
      }
    }
    function toggleDirectory() {
      if (!viewer.hidden) {
        sessions.select(local ? "local" : "online");
        setDirectory(true);
      } else setDirectory(directory.hidden);
    }
    shell.addEventListener("keydown", event => {
      if (event.key === "Escape" && !directory.hidden && !wide.matches &&
          viewer.hidden && !shell.querySelector("dialog[open], :popover-open")) closeDirectory.click();
    });
    function defaultDirectory() {
      setDirectory(wide.matches && shell.dataset.theme === "wecom");
    }
    compact.addEventListener("change", positionSearch);
    wide.addEventListener("change", () => {
      positionSearch();
      defaultDirectory();
    });
    function applyTheme(value) {
      const wecom = value === "wecom";
      shell.dataset.theme = wecom ? "wecom" : "feishu";
      positionSearch();
      defaultDirectory();
      themeButtons.forEach((element, index) => {
        element.setAttribute("aria-pressed", String(wecom === (index === 1)));
      });
    }
    applyTheme("feishu");
    chrome.storage.local.get("theme").then(data => applyTheme(data.theme));
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === "local" && changes.theme) applyTheme(changes.theme.newValue);
    });

    function updateDirectory() {
      const items = [];
      const authors = new Set();
      for (const row of stream.querySelectorAll("[data-search]:not([hidden])")) {
        const author = row.querySelector(".byline").textContent;
        if (author) authors.add(author);
        const label = row.querySelector(".title").textContent;
        const item = button("", "directory-item", () => {
          if (!wide.matches) setDirectory(false);
          row.scrollIntoView({ block: "center" });
          row.querySelector(".card:not([hidden]), .player-grip")?.focus({ preventScroll: true });
        });
        item.title = label;
        item.append(icon(local ? "file" : "video"), node("span", "", label));
        items.push(item);
      }
      indexTitle.textContent = "视频目录 · " + items.length;
      participants.hidden = !authors.size;
      participants.title = authors.size + " 位发送者";
      participants.replaceChildren(icon("people"), String(authors.size));
      indexList.replaceChildren(...items);
    }
    function filter() {
      const query = search.value.trim().toLocaleLowerCase();
      const messages = stream.querySelectorAll("[data-search]");
      let matches = 0;
      for (const item of messages) {
        item.hidden = !item.dataset.search.toLocaleLowerCase().includes(query);
        if (!item.hidden) matches++;
      }
      noResults.hidden = !query || matches > 0;
      updateDirectory();
    }
    let previousScroll = 0;
    let previousCard;
    const sessions = ChatSessions.mount({
      list, shortcuts, shell, local, account, miniProfile, openLibrary: openLocalVideos,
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
        const avatarKey = [entry?.id, image || label].join(":");
        if (headingAvatar.dataset.key !== avatarKey) {
          decorateAvatar(headingAvatar, entry?.id === "local" ? "local" : "online", image);
          if (!video && !image) {
            headingAvatar.classList.add("group-picture");
            headingAvatar.replaceChildren(node("span", "", [...label].slice(0, 4).join("")));
          }
          headingAvatar.dataset.key = avatarKey;
        }
        subtitle.textContent = video ? (entry.author ?? "") : "";
        subtitle.hidden = !subtitle.textContent;
        stream.setAttribute("aria-label", label);
        viewer.hidden = !video;
        conversation.hidden = video;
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
      sessions.setPreview(local ? "local" : "online", preview);
      if (!onSearch) filter();
      else updateDirectory();
    }
    function setFilePicker(pick) {
      pickFiles = pick;
      const add = button("添加视频", "primary", pick);
      add.prepend(icon("attachment"));
      composer.append(add);
    }
    return { stream, header, shell, search, setCount, setFilePicker, openVideo: sessions.openVideo,
      showList: () => sessions.select("online") };
  }
  return { node, button, link, icon, avatar, decorateAvatar, message, dateLabel, mount, createPlayer, videoId };
})();
