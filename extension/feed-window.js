(() => {
  const { node, button, link } = ChatUI;
  const { stream, search, setCount, openVideo, showList } = ChatUI.mount(document.querySelector("#app"), false, {
    sourceLink: "https://www.bilibili.com/",
    onSearch: startSearch,
    onHome: showRecommendations
  });
  const feed = BiliFeed.mount(stream, setCount, "", openVideo);
  const heading = node("h2", "search-heading");
  heading.hidden = true;
  stream.prepend(heading);
  const more = button("加载更多视频", "secondary search-more", () => loadPage(activeSearch));
  more.hidden = true;
  stream.append(more);
  let recommendations = [];
  let activeSearch;
  let lastRequest;

  function showRecommendations() {
    showList();
    activeSearch?.controller.abort();
    activeSearch = undefined;
    feed.clear();
    stream.classList.remove("search-results");
    heading.hidden = more.hidden = true;
    search.value = "";
    feed.status.textContent = "从 B 站首页打开推荐，或在左侧搜索视频。";
    feed.update(recommendations);
    stream.scrollTop = 0;
  }

  function startSearch(query) {
    showList();
    activeSearch?.controller.abort();
    feed.clear();
    stream.classList.add("search-results");
    search.value = query;
    heading.textContent = "搜索结果 · " + query;
    heading.hidden = false;
    more.hidden = true;
    stream.scrollTop = 0;
    activeSearch = { query, page: 1, controller: new AbortController(), seen: new Set() };
    loadPage(activeSearch);
  }

  async function loadPage(state) {
    if (!state) return;
    more.disabled = true;
    feed.status.textContent = "正在搜索 B 站视频…";
    try {
      const videos = await BiliDiscovery.readSearch(state.query, state.page, state.controller.signal);
      if (activeSearch !== state) return;
      const fresh = videos.filter(video => !state.seen.has(video.id));
      for (const video of fresh) state.seen.add(video.id);
      feed.update(fresh);
      feed.status.textContent = fresh.length ? "" : (state.page === 1 ? "没有找到相关视频。" : "已显示全部可读取的结果。");
      more.textContent = "加载更多视频";
      more.hidden = !fresh.length;
      state.page++;
    } catch {
      if (activeSearch !== state) return;
      feed.status.textContent = "暂时无法读取 B 站搜索结果。";
      feed.status.append(link("去 B 站搜索 ↗", BiliDiscovery.searchUrl(state.query, state.page).href));
      more.textContent = "重试";
      more.hidden = false;
    } finally {
      if (activeSearch === state) more.disabled = false;
    }
  }

  function applyState(videos, request) {
    if (request?.request === lastRequest) return;
    lastRequest = request?.request;
    recommendations = videos ?? [];
    if (request?.query) startSearch(request.query);
    else showRecommendations();
  }

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "session" && changes.feedSearch) {
      if (changes.feed) applyState(changes.feed.newValue, changes.feedSearch.newValue);
      else applyState(recommendations, changes.feedSearch.newValue);
    }
  });
  chrome.storage.session.get(["feed", "feedSearch"]).then(({ feed: videos, feedSearch }) => {
    if (!lastRequest) applyState(videos, feedSearch ?? { request: "" });
  });
})();
