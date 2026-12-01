(() => {
  const { node, button, mount } = ChatUI;
  const { stream, header, shell } = mount(document.querySelector("#app"), true);
  const input = node("input");
  input.type = "file";
  input.multiple = true;
  input.accept = "video/*,.mkv,.mov,.m4v,.avi,.ts,.webm";
  input.hidden = true;

  const pick = () => input.click();
  const add = button("添加视频", "secondary", pick);
  add.hidden = true;
  header.append(input, add);
  const content = node("div", "content");
  const empty = node("section", "drop");
  empty.append(node("i", "drop-icon"), node("h2", "", "把视频拖到这里"),
    node("p", "hint", "可一次添加多个文件，离线播放，进度保存在这台设备上。"),
    button("选择本地视频", "primary", pick));
  const player = node("section", "player");
  const status = node("p", "status");
  status.setAttribute("role", "status");
  const queue = node("div");
  content.append(empty, player, status, queue);
  stream.append(content);
  const files = new Map();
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

  async function play(entry) {
    if (active?.key === entry.key) return;
    if (active) {
      save();
      active.card.setAttribute("aria-pressed", "false");
      active.video.pause();
      URL.revokeObjectURL(active.url);
    }
    const video = node("video");
    video.controls = true;
    video.playsInline = true;
    const session = { ...entry, video, url: URL.createObjectURL(entry.file), ready: false };
    active = session;
    entry.card.setAttribute("aria-pressed", "true");
    player.replaceChildren(video, node("h2", "", entry.file.name));
    status.textContent = "";
    let lastSaved = 0;
    video.onloadedmetadata = async () => {
      const data = await chrome.storage.local.get(entry.key).catch(() => ({}));
      if (active !== session) return;
      const resume = data[entry.key];
      if (resume > 0 && resume < video.duration - 0.5) video.currentTime = resume;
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
        const entry = { file, key };
        const card = button("", "card", () => play(entry));
        entry.card = card;
        card.setAttribute("aria-pressed", "false");
        card.append(node("span", "file-icon", "▷"), node("span", "title", file.name));
        queue.append(node("div", "byline", "本地视频 · " + (file.size / 1048576).toFixed(1) + " MB"), card);
        files.set(key, entry);
      }
      first ??= files.get(key);
    }
    if (first) {
      empty.hidden = true;
      add.hidden = false;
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
