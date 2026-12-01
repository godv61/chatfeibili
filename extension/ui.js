const ChatUI = (() => {
  function node(tag, className, label) {
    const e = document.createElement(tag);
    if (className) e.className = className;
    if (label !== undefined) e.textContent = label;
    return e;
  }

  function button(label, cls, action) {
    const b = node("button", cls, label);
    b.type = "button";
    b.onclick = action;
    return b;
  }

  function link(label, href, cls) {
    const a = node("a", cls, label);
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    return a;
  }

  function mount(host, local, showOriginal) {
    const shadow = host.attachShadow({ mode: "open" });
    const css = node("link");
    css.rel = "stylesheet";
    css.href = chrome.runtime.getURL("workbench.css");
    const shell = node("section", "shell");
    shell.lang = "zh-CN";
    const sidebar = node("aside");
    const brand = node("strong", "brand", "chatfeibili");
    const mark = node("i", "mark");
    mark.ariaHidden = "true";
    brand.prepend(mark);
    const nav = node("nav");
    nav.ariaLabel = "会话";
    nav.append(node("small", "caption", "会话"));
    const online = link("B 站推荐", "https://www.bilibili.com/", "nav-item");
    const files = button("我的视频", "nav-item", () => {
      if (!local) chrome.runtime.sendMessage("open-library");
    });
    for (const [item, glyph, active] of [[online, "▦", !local], [files, "▷", local]]) {
      item.prepend(node("i", "nav-icon", glyph));
      if (active) item.setAttribute("aria-current", "page");
      nav.append(item);
    }
    if (!local) online.onclick = event => { event.preventDefault(); stream.scrollTop = 0; };
    const themeArea = node("div", "theme-area");
    const themes = node("div", "switch");
    const themeButtons = ["企微", "飞书"].map((label, i) => {
      const value = i ? "feishu" : "wecom";
      const b = button(label, "", () => chrome.storage.local.set({ theme: value }));
      themes.append(b);
      return b;
    });
    function applyTheme(value) {
      shell.dataset.theme = value === "wecom" ? "wecom" : "feishu";
      themeButtons.forEach((b, i) => b.setAttribute("aria-pressed", String((shell.dataset.theme === "wecom") === (i === 0))));
    }
    applyTheme("feishu");
    chrome.storage.local.get("theme").then(data => applyTheme(data.theme));
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === "local" && changes.theme) applyTheme(changes.theme.newValue);
    });
    themeArea.append(node("small", "caption", "界面风格"), themes);
    sidebar.append(brand, nav, themeArea);
    const main = node("div", "main");
    const header = node("header");
    header.append(node("h1", "", local ? "我的视频" : "B 站推荐"));
    if (!local) header.append(button("返回 B 站原版", "secondary", showOriginal));
    const stream = node("div", "stream");
    main.append(header, stream);
    shell.append(sidebar, main);
    shadow.append(css, shell);
    return { stream, header, shell };
  }
  return { node, button, link, mount };
})();
