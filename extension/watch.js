(() => {
  const { node } = ChatUI;
  const params = new URLSearchParams(location.hash.slice(1));
  const id = params.get("id");
  const title = document.querySelector("#video-title");
  const status = document.querySelector("#status");
  if (!/^BV[a-zA-Z0-9]+$/.test(id ?? "")) {
    status.textContent = "缺少有效的视频编号。请从 chatfeibili 的视频卡片打开。";
    document.querySelector("#source").hidden = true;
    return;
  }

  function setTitle(text) {
    if (!text) return;
    title.textContent = text;
  }

  if (window.parent !== window) document.body.classList.add("embedded");

  const initialTitle = params.get("title");
  setTitle(initialTitle);
  const source = document.querySelector("#source");
  source.href = "https://www.bilibili.com/video/" + id + "/";
  const frame = node("iframe");
  frame.title = "B 站播放器";
  frame.src = "https://player.bilibili.com/player.html?bvid=" + id + "&page=1&autoplay=1";
  frame.allowFullscreen = true;
  frame.allow = "autoplay; fullscreen; picture-in-picture";
  document.querySelector("#player").append(frame);

  const commentPanel = document.querySelector("#comment-panel");
  const toggleComments = document.querySelector("#toggle-comments");
  function showComments(show) {
    commentPanel.hidden = !show;
    toggleComments.textContent = show ? "收起评论" : "显示评论";
    toggleComments.setAttribute("aria-expanded", String(show));
    commentPanel.parentElement.classList.toggle("comments-closed", !show);
  }
  toggleComments.onclick = () => showComments(commentPanel.hidden);
  document.querySelector("#close-comments").onclick = () => {
    showComments(false);
    toggleComments.focus({ preventScroll: true });
  };

  function applyTheme(theme) {
    document.body.dataset.theme = theme === "wecom" ? "wecom" : "feishu";
  }
  chrome.storage.local.get("theme").then(({ theme }) => applyTheme(theme));
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.theme) applyTheme(changes.theme.newValue);
  });

  const comments = document.querySelector("#comments");
  const more = document.querySelector("#more");
  const seen = new Set();
  const formatDate = new Intl.DateTimeFormat("zh-CN", { dateStyle: "medium" });
  let aid;
  let page = 1;

  function render(reply) {
    const author = reply.member?.uname || "B 站用户";
    const row = node("article", "comment");
    const avatar = node("span", "avatar", [...author][0]);
    avatar.setAttribute("aria-hidden", "true");
    const content = node("div", "comment-content");
    const heading = node("div", "comment-heading");
    heading.append(node("strong", "", author));
    if (Number.isFinite(reply.ctime)) {
      const time = new Date(reply.ctime * 1000);
      if (Number.isFinite(time.getTime())) heading.append(node("span", "", formatDate.format(time)));
    }
    const message = node("p", "bubble", reply.content?.message ?? "");
    content.append(heading, message);
    if (reply.replies?.length) {
      const nested = node("details", "replies");
      nested.append(node("summary", "", "展开 " + reply.replies.length + " 条回复预览"));
      for (const child of reply.replies) {
        nested.append(node("p", "", (child.member?.uname || "B 站用户") + " · " + (child.content?.message ?? "")));
      }
      content.append(nested);
    }
    row.append(avatar, content);
    return row;
  }

  async function loadComments() {
    more.disabled = true;
    status.textContent = page === 1 ? "正在加载评论…" : "正在加载更多评论…";
    try {
      if (!aid) {
        const video = await BiliDiscovery.readVideo(id);
        aid = video.aid;
        setTitle(video.title);
        if (initialTitle === id && video.title) {
          chrome.runtime.sendMessage({ type: "label-video", id, title: video.title }).catch(() => {});
        }
      }
      const batch = await BiliDiscovery.readComments(aid, page);
      if (batch.closed) {
        status.textContent = "这条视频的评论已关闭。";
        more.hidden = true;
        return;
      }
      const replies = batch.replies.filter(reply => {
        const key = String(reply.rpid_str ?? reply.rpid ?? "");
        if (!key) return true;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      comments.append(...replies.map(render));
      more.textContent = "加载更多评论";
      more.hidden = !batch.hasMore || !replies.length;
      status.textContent = page === 1 && !replies.length ? "当前没有可显示的评论。" : "";
      page++;
    } catch {
      status.textContent = "暂时无法读取评论。可以重试，或在 B 站原页查看。";
      more.textContent = "重试";
      more.hidden = false;
    } finally {
      more.disabled = false;
    }
  }

  more.onclick = loadComments;
  loadComments();
})();
