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
    play: "m9 5 11 7-11 7V5",
    file: "M6 3h8l5 5v13H6V3Zm8 0v6h5M9 13h7m-7 4h5",
    attachment: "m8 14 7-7a3 3 0 0 1 4 4l-9 9a5 5 0 0 1-7-7L13 3",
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

  function avatar(kind, label = "") {
    const element = node("span", "avatar avatar-" + kind, label);
    element.setAttribute("aria-hidden", "true");
    if (!label) element.append(icon(kind === "local" ? "folder" : "video"));
    return element;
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

  function mount(host, local, showOriginal) {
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
    const profile = node("div", "profile", "C");
    profile.title = "chatfeibili";
    profile.append(node("span", "online-dot"));
    const railMessages = iconButton("message", "消息", "rail-button rail-selected", () => search.focus());
    const railLocal = iconButton("folder", "打开本地视频", "rail-button", openLocalVideos);
    const railOnline = link("", "https://www.bilibili.com/", "icon-button rail-button");
    railOnline.title = "打开 B 站";
    railOnline.setAttribute("aria-label", "打开 B 站");
    railOnline.append(icon("video"));
    for (const [entry, label] of [[railMessages, "消息"], [railLocal, "本地"], [railOnline, "B 站"]]) {
      const caption = node("span", "rail-caption", label);
      caption.setAttribute("aria-hidden", "true");
      entry.append(caption);
    }
    if (!local) railOnline.onclick = event => { event.preventDefault(); stream.scrollTop = 0; };
    const railBottom = node("span", "rail-brand", "C");
    railBottom.title = "chatfeibili";
    rail.append(profile, railMessages, railLocal, railOnline, railBottom);

    const panel = node("aside", "session-panel");
    const panelHeader = node("div", "panel-header");
    const platform = node("span", "platform-name");
    panelHeader.append(node("h2", "", "消息"), platform);
    const searchBox = node("label", "search-box");
    const search = node("input");
    search.type = "search";
    search.placeholder = "搜索视频";
    search.setAttribute("aria-label", "搜索当前会话的视频");
    searchBox.append(icon("search"), search);
    const searchRow = node("div", "search-row");
    const quickAdd = iconButton("plus", local ? "添加本地视频" : "打开本地播放器", "quick-add", openLocalVideos);
    searchRow.append(searchBox, quickAdd);
    const list = node("nav", "session-list");
    list.setAttribute("aria-label", "会话");
    const online = link("", "https://www.bilibili.com/", "session");
    online.setAttribute("aria-label", "B 站推荐");
    const files = button("", "session", () => {
      if (!local) chrome.runtime.sendMessage("open-library");
      else search.focus();
    });
    files.setAttribute("aria-label", "我的视频");
    const previews = {};
    for (const [item, kind, title, preview, selected] of [
      [online, "online", "视频推荐群", "B 站首页推荐", !local],
      [files, "local", "文件传输助手", "点击添加本地视频", local]
    ]) {
      const info = node("span", "session-info");
      const line = node("span", "session-title-line");
      line.append(node("span", "session-title", title), node("span", "session-time", selected ? "当前" : ""));
      const summary = node("span", "session-preview", preview);
      previews[kind] = summary;
      info.append(line, summary);
      item.append(avatar(kind), info);
      if (selected) item.setAttribute("aria-current", "page");
      list.append(item);
    }
    if (!local) online.onclick = event => {
      event.preventDefault();
      search.value = "";
      search.dispatchEvent(new Event("input"));
      stream.scrollTop = 0;
    };
    const panelFooter = node("div", "panel-footer");
    const themes = node("div", "theme-switch");
    themes.setAttribute("aria-label", "界面风格");
    const themeButtons = ["飞书", "企微"].map((label, index) => {
      const value = index ? "wecom" : "feishu";
      const element = button(label, "", () => chrome.storage.local.set({ theme: value }));
      themes.append(element);
      return element;
    });
    panelFooter.append(node("span", "app-name", "chatfeibili"), themes);
    panel.append(panelHeader, searchRow, list, panelFooter);

    const main = node("main", "main");
    const header = node("header", "chat-header");
    const heading = node("div", "chat-heading");
    const title = local ? "文件传输助手" : "视频推荐群";
    const subtitle = node("p", "chat-subtitle", local ? "本地视频" : "B 站首页推荐");
    heading.append(node("h1", "", title), subtitle);
    const actions = node("div", "header-actions");
    actions.append(iconButton("search", "搜索视频", "", () => search.focus()));
    if (!local) {
      const original = button("返回 B 站原版", "original-button", showOriginal);
      original.append(icon("external"));
      actions.append(original);
    }
    header.append(heading, actions);
    const stream = node("div", "stream");
    stream.setAttribute("aria-label", title + "消息");
    const noResults = node("p", "no-results", "没有找到匹配的视频");
    noResults.hidden = true;
    const composer = node("footer", "composer");
    const composerTools = node("div", "composer-tools");
    const composerText = node("p", "composer-text", local ? "拖入视频到聊天窗口" : "点击上方的视频卡片即可播放");
    const composerAction = node("div", "composer-action");
    if (!local) {
      const localEntry = button("打开本地视频", "secondary", openLocalVideos);
      localEntry.prepend(icon("folder"));
      composerAction.append(localEntry);
      composerTools.append(iconButton("search", "在会话中搜索", "", () => search.focus()));
    }
    composer.append(composerTools, composerText, composerAction);
    main.append(header, stream, noResults, composer);
    shell.append(rail, panel, main);
    shadow.append(css, shell);

    function applyTheme(value) {
      const wecom = value === "wecom";
      shell.dataset.theme = wecom ? "wecom" : "feishu";
      platform.textContent = wecom ? "企业微信" : "飞书";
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
    search.oninput = filter;
    function setCount(count, preview) {
      subtitle.textContent = (local ? "本地视频" : "B 站首页推荐") + (count ? " · " + count + " 个视频" : "");
      if (preview) previews[local ? "local" : "online"].textContent = preview;
      filter();
    }
    function setFilePicker(pick) {
      pickFiles = pick;
      composerTools.append(iconButton("attachment", "选择本地视频文件", "", pick));
      composerAction.append(button("添加视频", "primary", pick));
    }
    return { stream, header, shell, setCount, setFilePicker, filter };
  }
  return { node, button, link, icon, avatar, message, dateLabel, mount };
})();
