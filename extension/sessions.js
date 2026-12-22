const ChatSessions = (() => {
  const { node, button, avatar, decorateAvatar } = ChatUI;

  const base = [
    { id: "online", title: "推荐", author: "B 站首页推荐" },
    { id: "local", title: "本地", author: "添加或拖入本地视频" }
  ];
  const profileKey = id => "session-profile:" + id;

  async function readImage(file) {
    if (file.size > 10 * 1024 * 1024) throw new Error("请选择小于 10 MB 的图片");
    const image = await createImageBitmap(file);
    try {
      const canvas = node("canvas");
      canvas.width = canvas.height = 96;
      const size = Math.min(image.width, image.height);
      const context = canvas.getContext("2d");
      context.fillStyle = "#fff";
      context.fillRect(0, 0, 96, 96);
      context.drawImage(image, (image.width - size) / 2, (image.height - size) / 2, size, size, 0, 0, 96, 96);
      return canvas.toDataURL("image/webp", 0.85);
    } finally {
      image.close();
    }
  }

  function mount({ list, shortcuts, shell, local, openLibrary, onHome, onSelect }) {
    const home = local ? "local" : "online";
    let activeId = home;
    let videos = [];
    const profiles = new Map();
    const previews = new Map();

    const dialog = node("dialog", "session-dialog");
    const form = node("form", "session-form");
    const dialogTitle = node("h2", "", "编辑会话");
    dialogTitle.id = "session-dialog-title";
    dialog.setAttribute("aria-labelledby", dialogTitle.id);
    const name = node("input");
    name.type = "text";
    name.maxLength = 60;
    const nameLabel = node("label", "", "会话名称");
    nameLabel.append(name);
    const file = node("input");
    file.type = "file";
    file.accept = "image/png,image/jpeg,image/webp,image/gif,image/avif";
    const avatarLabel = node("label", "", "会话头像");
    const avatarPreview = node("img", "session-avatar-preview");
    avatarPreview.alt = "头像预览";
    avatarLabel.append(file);
    const reset = button("恢复默认头像", "secondary", () => {
      imageVersion++;
      avatarData = "";
      file.value = "";
      avatarPreview.hidden = true;
      save.disabled = false;
      status.textContent = "";
    });
    const status = node("p", "status");
    status.setAttribute("role", "status");
    const save = button("保存", "primary");
    save.type = "submit";
    const controls = node("div", "session-dialog-actions");
    controls.append(button("取消", "secondary", () => dialog.close()), save);
    form.append(dialogTitle, nameLabel, avatarLabel, avatarPreview, reset, status, controls);
    dialog.append(form);
    shell.append(dialog);

    let editingId;
    let avatarData;
    let imageVersion = 0;

    function edit() {
      const entry = entries().find(item => item.id === activeId);
      if (!entry) return;
      editingId = entry.id;
      const profile = profiles.get(editingId);
      name.value = profile?.name ?? "";
      name.placeholder = entry.title.slice(0, 60);
      file.value = "";
      avatarData = profile?.avatar ?? "";
      avatarPreview.hidden = !avatarData;
      if (avatarData) avatarPreview.src = avatarData;
      status.textContent = "";
      save.disabled = false;
      dialog.showModal();
      name.focus();
    }

    file.onchange = async () => {
      const image = file.files[0];
      if (!image) return;
      const version = ++imageVersion;
      save.disabled = true;
      status.textContent = "";
      try {
        const data = await readImage(image);
        if (version !== imageVersion) return;
        avatarData = data;
        avatarPreview.src = data;
        avatarPreview.hidden = false;
      } catch {
        if (version === imageVersion) status.textContent = "无法读取头像，请选择小于 10 MB 的图片。";
      } finally {
        if (version === imageVersion) save.disabled = false;
      }
    };
    dialog.onclose = () => { imageVersion++; };
    form.onsubmit = async event => {
      event.preventDefault();
      save.disabled = true;
      const profile = { name: name.value.trim(), avatar: avatarData };
      try {
        await chrome.storage.local.set({ [profileKey(editingId)]: profile });
        dialog.close();
      } catch {
        status.textContent = "无法保存会话，请重试。";
      } finally {
        save.disabled = false;
      }
    };

    function entries() {
      return local ? base : [...base, ...videos];
    }

    function render() {
      const nodes = [];
      const recent = [];
      const selected = entries().find(entry => entry.id === activeId);
      for (const entry of entries()) {
        const kind = entry.id === "local" ? "local" : "online";
        const profile = profiles.get(entry.id);
        const label = profile?.name || entry.title;
        const tile = avatar(kind);
        const image = profile?.avatar || entry.cover;
        if (image) decorateAvatar(tile, kind, image);
        const info = node("span", "session-info");
        const line = node("span", "session-line");
        line.append(node("span", "session-title", label));
        if (entry.openedAt) {
          const date = new Date(entry.openedAt);
          const today = date.toDateString() === new Date().toDateString();
          const format = today ? { hour: "2-digit", minute: "2-digit", hour12: false } : { month: "numeric", day: "numeric" };
          line.append(node("time", "", date.toLocaleString("zh-CN", format)));
        }
        info.append(line);
        const preview = previews.get(entry.id) || entry.author;
        if (preview) info.append(node("span", "session-preview", preview));
        const item = button("", "session", () => {
          if (entry.id === "local" && !local) return openLibrary();
          if (entry.id === "online" && local) return window.open("https://www.bilibili.com/", "_blank", "noopener");
          if (entry.id === "online") onHome();
          select(entry.id);
        });
        item.title = label;
        item.dataset.sessionId = entry.id;
        item.setAttribute("aria-label", label);
        if (entry.id === activeId) item.setAttribute("aria-current", "page");
        item.append(tile, info);
        if (!local && kind === "online" && entry.id !== "online" && recent.length < 5) {
          const shortcut = button("", "shortcut", () => select(entry.id));
          shortcut.title = label;
          shortcut.dataset.sessionId = entry.id;
          const picture = avatar(kind);
          if (image) decorateAvatar(picture, kind, image);
          shortcut.append(picture, node("span", "shortcut-label", profile?.name || entry.author || label));
          recent.push(shortcut);
        }
        if (entry === videos[0]) nodes.push(node("div", "session-group-label", "最近观看"));
        nodes.push(item);
      }
      const focus = list.getRootNode().activeElement;
      const focusedId = focus?.dataset.sessionId;
      const targets = shortcuts.contains(focus) ? recent : nodes;
      shortcuts.replaceChildren(...recent);
      list.replaceChildren(...nodes);
      if (focusedId) targets.find(item => item.dataset.sessionId === focusedId)?.focus({ preventScroll: true });
      const profile = profiles.get(activeId);
      onSelect(selected, profile?.name || selected?.title || "", profile?.avatar || selected?.cover);
    }

    function select(id) {
      activeId = id;
      render();
    }

    async function syncProfiles() {
      const values = await chrome.storage.local.get(entries().map(entry => profileKey(entry.id)));
      for (const [key, value] of Object.entries(values)) profiles.set(key.slice("session-profile:".length), value);
      render();
    }

    function syncVideos(next) {
      videos = next ?? [];
      if (!entries().some(entry => entry.id === activeId)) activeId = home;
      render();
      syncProfiles().catch(console.error);
    }

    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== "local") return;
      let changed = false;
      for (const [key, update] of Object.entries(changes)) {
        if (!key.startsWith("session-profile:")) continue;
        profiles.set(key.slice("session-profile:".length), update.newValue);
        changed = true;
      }
      if (changes.videoSessions && !local) syncVideos(changes.videoSessions.newValue);
      else if (changed) render();
    });
    render();
    chrome.storage.local.get("videoSessions").then(data => syncVideos(data.videoSessions)).catch(console.error);

    async function openVideo(video) {
      const result = await chrome.runtime.sendMessage({ type: "remember-video", video }).catch(() => null);
      if (!result?.sessions) return false;
      videos = result.sessions;
      select(video.id);
      syncProfiles().catch(console.error);
      return true;
    }

    async function closeVideo() {
      const result = await chrome.runtime.sendMessage({ type: "close-video", id: activeId }).catch(() => null);
      if (!result?.sessions) return false;
      syncVideos(result.sessions);
      return true;
    }

    function setPreview(id, value) {
      if (value) previews.set(id, value);
      else previews.delete(id);
      render();
    }

    return { edit, openVideo, closeVideo, select, setPreview };
  }

  return { mount };
})();
