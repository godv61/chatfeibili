const ChatSessions = (() => {
  const { node, button, icon, avatar, decorateAvatar } = ChatUI;

  const base = [
    { id: "online", title: "推荐", author: "B 站首页推荐" },
    { id: "local", title: "本地" }
  ];
  const profileKey = id => "session-profile:" + id;
  const accountKey = "personal-profile";
  const defaultName = "小林";

  function showPicture(target, label, source) {
    if (source) {
      const image = node("img");
      image.alt = "";
      image.src = source;
      target.replaceChildren(image);
    } else {
      const initials = node("span", "feishu-only", [...label].slice(-2).join(""));
      const image = node("img", "wecom-only");
      image.alt = "";
      image.src = chrome.runtime.getURL("icons/profile.png");
      target.replaceChildren(initials, image);
    }
  }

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

  function mount({ list, shortcuts, shell, local, account, miniProfile, openLibrary, onHome, onSelect }) {
    const home = local ? "local" : "online";
    let activeId = home;
    let videos = [];
    const profiles = new Map();
    const previews = new Map();
    let personal;
    function displayAccount(data) {
      personal = data || {};
      const label = personal.name || defaultName;
      account.querySelector(".rail-caption").textContent = label;
      for (const trigger of [account, miniProfile]) {
        trigger.title = label + " · 编辑个人资料";
        trigger.setAttribute("aria-label", trigger.title);
      }
      showPicture(account.querySelector(".profile-picture"), label, personal.avatar);
      showPicture(miniProfile, label, personal.avatar);
    }
    displayAccount();
    chrome.storage.local.get(accountKey).then(data => displayAccount(data[accountKey])).catch(console.error);
    account.onclick = miniProfile.onclick = () => edit(true);

    const dialog = node("dialog", "session-dialog");
    const form = node("form", "session-form");
    const dialogTitle = node("h2", "", "编辑会话");
    dialogTitle.id = "session-dialog-title";
    dialog.setAttribute("aria-labelledby", dialogTitle.id);
    const name = node("input");
    name.type = "text";
    name.maxLength = 60;
    const nameLabel = node("label");
    const nameCaption = node("span");
    nameLabel.append(nameCaption, name);
    const file = node("input");
    file.type = "file";
    file.accept = "image/png,image/jpeg,image/webp,image/gif,image/avif";
    file.hidden = true;
    file.setAttribute("aria-label", "选择头像图片");
    const avatarRow = node("div", "avatar-row");
    const avatarPreview = button("", "session-avatar-preview", () => file.click());
    avatarPreview.title = "更换头像";
    avatarPreview.setAttribute("aria-label", avatarPreview.title);
    const choose = button("更换头像", "secondary", () => file.click());
    const reset = button("恢复默认头像", "secondary", () => {
      imageVersion++;
      avatarData = "";
      file.value = "";
      updatePreview();
      save.disabled = false;
      status.textContent = "";
    });
    const status = node("p", "status");
    status.setAttribute("role", "status");
    const save = button("保存", "primary");
    save.type = "submit";
    const controls = node("div", "session-dialog-actions");
    controls.append(button("取消", "secondary", () => dialog.close()), save);
    avatarRow.append(avatarPreview, choose, reset, file);
    form.append(dialogTitle, avatarRow, nameLabel, status, controls);
    dialog.append(form);
    shell.append(dialog);

    let editingKey;
    let avatarData;
    let imageVersion = 0;

    function updatePreview() {
      const isAccount = editingKey === accountKey;
      const label = name.value.trim() || name.placeholder;
      if (isAccount || avatarData) showPicture(avatarPreview, label, avatarData);
      else avatarPreview.textContent = [...label].slice(0, 2).join("");
      reset.disabled = !avatarData;
    }
    name.oninput = updatePreview;

    function edit(isAccount = false) {
      const entry = isAccount ? { title: defaultName } : entries().find(item => item.id === activeId);
      if (!entry) return;
      editingKey = isAccount ? accountKey : profileKey(entry.id);
      const profile = isAccount ? personal : profiles.get(entry.id);
      dialogTitle.textContent = isAccount ? "编辑个人资料" : "编辑会话";
      nameCaption.textContent = isAccount ? "昵称" : "会话名称";
      name.value = profile?.name || (isAccount ? defaultName : "");
      name.placeholder = entry.title.slice(0, 60);
      file.value = "";
      avatarData = profile?.avatar ?? "";
      updatePreview();
      status.textContent = "";
      save.disabled = false;
      dialog.showModal();
      name.focus();
      name.select();
    }

    file.onchange = async () => {
      const image = file.files[0];
      if (!image) return;
      file.value = "";
      const version = ++imageVersion;
      save.disabled = true;
      status.textContent = "";
      try {
        const data = await readImage(image);
        if (version !== imageVersion) return;
        avatarData = data;
        updatePreview();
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
        await chrome.storage.local.set({ [editingKey]: profile });
        dialog.close();
      } catch {
        status.textContent = "无法保存修改，请重试。";
      } finally {
        save.disabled = false;
      }
    };

    function entries() {
      return local ? base : [...base, ...videos];
    }

    function confirmRemoval(id, label) {
      const prompt = node("dialog", "session-dialog");
      const content = node("div", "session-form");
      const heading = node("h2", "", "删除会话？");
      heading.id = "remove-session-title";
      prompt.setAttribute("aria-labelledby", heading.id);
      const description = node("p", "remove-description", "将「" + label + "」从会话列表中移除。以后仍可重新打开这条视频。");
      const error = node("p", "status");
      error.setAttribute("role", "alert");
      const actions = node("div", "session-dialog-actions");
      const cancel = button("取消", "secondary", () => prompt.close());
      const remove = button("删除会话", "primary remove-confirm", async () => {
        remove.disabled = cancel.disabled = true;
        if (await closeVideo(id)) {
          prompt.close();
          list.querySelector("[aria-current]")?.focus({ preventScroll: true });
        } else {
          error.textContent = "删除失败，请重试。";
          remove.disabled = cancel.disabled = false;
        }
      });
      actions.append(cancel, remove);
      content.append(heading, description, error, actions);
      prompt.append(content);
      prompt.oncancel = event => { if (remove.disabled) event.preventDefault(); };
      prompt.onclose = () => prompt.remove();
      shell.append(prompt);
      prompt.showModal();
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
        if (entry.id === "local" || entry.id === "online") {
          nodes.push(item);
          continue;
        }
        const row = node("div", "video-session");
        const remove = button("", "icon-button session-remove", () => confirmRemoval(entry.id, label));
        remove.title = "删除会话";
        remove.setAttribute("aria-label", "删除会话 " + label);
        remove.setAttribute("aria-haspopup", "dialog");
        remove.dataset.sessionId = entry.id;
        remove.append(icon("trash"));
        row.append(item, remove);
        nodes.push(row);
        if (recent.length < 5) {
          const shortcut = button("", "shortcut", () => select(entry.id));
          shortcut.title = label;
          shortcut.dataset.sessionId = entry.id;
          const picture = avatar(kind);
          if (image) decorateAvatar(picture, kind, image);
          shortcut.append(picture, node("span", "shortcut-label", profile?.name || entry.author || label));
          recent.push(shortcut);
        }
      }
      const focus = list.getRootNode().activeElement;
      const focusedId = focus?.dataset.sessionId;
      const targets = shortcuts.contains(focus) ? shortcuts : list;
      shortcuts.replaceChildren(...recent);
      list.replaceChildren(...nodes);
      if (focusedId) {
        const selector = focus.classList.contains("session-remove") ? ".session-remove" : ".session, .shortcut";
        const replacement = Array.from(targets.querySelectorAll(selector)).find(item => item.dataset.sessionId === focusedId);
        (replacement || list.querySelector("[aria-current]"))?.focus({ preventScroll: true });
      }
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
      if (changes[accountKey]) displayAccount(changes[accountKey].newValue);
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

    async function closeVideo(id = activeId) {
      const result = await chrome.runtime.sendMessage({ type: "close-video", id }).catch(() => null);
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
