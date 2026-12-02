(() => {
  const { node, button, icon, message, dateLabel, mount, createPlayer } = ChatUI;
  const { stream, header, shell, setCount, setFilePicker } = mount(document.querySelector("#app"), true);
  const input = node("input");
  input.type = "file";
  input.multiple = true;
  input.accept = "video/*,.mkv,.mov,.m4v,.avi,.ts,.webm";
  input.hidden = true;
  header.append(input);
  const pick = () => input.click();
  setFilePicker(pick);

  const content = node("div", "content");
  const welcome = message("文件传输助手", "local");
  const bubble = node("div", "bubble");
  const welcomeActions = node("div", "bubble-actions");
  welcomeActions.append(button("选择本地视频", "primary", pick));
  bubble.append(node("p", "", "把本地视频拖进来，就能在这里播放。"),
    node("p", "", "文件留在你的电脑里。下次重新添加同一个文件，可接着上次的进度看。"), welcomeActions);
  welcome.body.append(bubble);
  const status = node("p", "status");
  status.setAttribute("role", "status");
  const queue = node("div");
  content.append(dateLabel(), welcome.row, queue, status);
  stream.append(content);
  const files = new Map();
  const { player, grip } = createPlayer(stream);
  let active;

  function save() {
    if (!active || !active.ready || active.video.readyState < 1) return;
    const { video, key } = active;
    const seconds = video.ended ? 0 : video.currentTime;
    if (Number.isFinite(seconds)) {
      chrome.storage.local.set({ [key]: seconds }).catch(() => {
        status.textContent = "浏览器未能保存本次播放进度。";
      });
    }
  }

  function stop() {
    if (!active) return;
    save();
    active.video.pause();
    active.card.hidden = false;
    active.card.setAttribute("aria-pressed", "false");
    URL.revokeObjectURL(active.url);
    active = undefined;
    player.replaceChildren();
    player.remove();
  }

  function play(entry) {
    if (active?.key === entry.key) return;
    stop();
    const video = node("video");
    video.controls = true;
    video.playsInline = true;
    const session = { ...entry, video, url: URL.createObjectURL(entry.file), ready: false };
    active = session;
    entry.card.setAttribute("aria-pressed", "true");
    entry.card.hidden = true;
    const info = node("div", "player-info");
    const title = node("h2", "", entry.file.name);
    title.title = entry.file.name;
    const close = button("收起", "secondary", () => { stop(); entry.card.focus(); });
    info.append(title, close, grip);
    player.replaceChildren(video, info);
    entry.body.append(player);
    entry.row.scrollIntoView({ block: "nearest", behavior: "smooth" });
    status.textContent = "";
    let lastSaved = 0;
    video.onloadedmetadata = async () => {
      const data = await chrome.storage.local.get(entry.key).catch(() => ({}));
      if (active !== session) return;
      const resume = data[entry.key];
      if (Number.isFinite(resume) && resume > 0 && resume < video.duration - 0.5) video.currentTime = resume;
      session.ready = true;
      video.play().catch(() => {});
    };
    video.ontimeupdate = () => {
      if (active === session && Date.now() - lastSaved > 3000) {
        lastSaved = Date.now();
        save();
      }
    };
    video.onpause = video.onended = video.onseeked = () => { if (active === session) save(); };
    video.onerror = () => {
      if (active === session) status.textContent = "浏览器无法播放这个文件。请检查文件是否完整，或选择 H.264 编码的 MP4。";
    };
    video.src = session.url;
  }

  function importFiles(incoming) {
    let first;
    let skipped = 0;
    for (const file of incoming) {
      if (!file.type.startsWith("video/") && !/\.(mp4|webm|mkv|mov|m4v|avi|ts|ogv|mpeg|mpg)$/i.test(file.name)) {
        skipped++;
        continue;
      }
      const key = "progress:" + JSON.stringify([file.name, file.size, file.lastModified]);
      if (!files.has(key)) {
        const { row, body } = message("我", "local", true);
        row.dataset.search = file.name;
        const entry = { file, key, row, body };
        const card = button("", "card file-card", () => play(entry));
        card.setAttribute("aria-label", "播放 " + file.name);
        entry.card = card;
        card.setAttribute("aria-pressed", "false");
        const fileIcon = node("span", "file-icon");
        fileIcon.append(icon("file"));
        const copy = node("span", "file-copy");
        copy.append(node("span", "title", file.name),
          node("span", "card-meta", (file.size / 1048576).toFixed(1) + " MB · 点击播放"));
        card.append(fileIcon, copy);
        body.append(card);
        queue.append(row);
        files.set(key, entry);
      }
      first ??= files.get(key);
    }
    if (first) {
      setCount(files.size, first.file.name);
      if (!active) play(first);
    }
    if (skipped) status.textContent = "已跳过 " + skipped + " 个非视频文件。";
  }

  input.onchange = () => { importFiles(input.files); input.value = ""; };
  shell.ondragover = event => {
    if (event.dataTransfer.types.includes("Files")) {
      event.preventDefault();
      shell.classList.add("drag");
    }
  };
  shell.ondragleave = event => { if (!shell.contains(event.relatedTarget)) shell.classList.remove("drag"); };
  shell.ondrop = event => {
    event.preventDefault();
    shell.classList.remove("drag");
    importFiles(event.dataTransfer.files);
  };
  document.addEventListener("visibilitychange", () => { if (document.hidden) save(); });
  window.addEventListener("pagehide", save);
})();
