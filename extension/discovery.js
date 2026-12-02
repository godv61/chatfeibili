const BiliDiscovery = (() => {
  function searchUrl(query, page = 1) {
    const url = new URL("https://search.bilibili.com/all");
    url.search = new URLSearchParams({ keyword: query, page });
    return url;
  }

  async function request(url, signal) {
    const response = await fetch(url, {
      credentials: "omit",
      signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(15000)]) : AbortSignal.timeout(15000)
    });
    if (!response.ok) throw new Error("B 站请求失败");
    return response;
  }

  async function readSearch(query, page, signal) {
    const response = await request(searchUrl(query, page), signal);
    const document = new DOMParser().parseFromString(await response.text(), "text/html");
    return BiliFeed.read(document, response.url || searchUrl(query, page).href);
  }

  async function readVideo(id) {
    const response = await request("https://www.bilibili.com/video/" + id + "/");
    const html = await response.text();
    const document = new DOMParser().parseFromString(html, "text/html");
    for (const script of document.scripts) {
      const data = script.textContent.trim().match(/^window\.__INITIAL_STATE__\s*=\s*(\{[\s\S]*\})(?:;\s*(?:\(function[\s\S]*)?)?$/);
      if (!data) continue;
      const state = JSON.parse(data[1]);
      const video = state.videoData ?? state;
      if (video.bvid === id && Number.isSafeInteger(video.aid)) {
        return { aid: video.aid, title: video.title };
      }
    }
    throw new Error("找不到视频的评论信息");
  }

  async function readComments(aid, page) {
    const url = new URL("https://api.bilibili.com/x/v2/reply");
    url.search = new URLSearchParams({ type: 1, oid: aid, pn: page, ps: 20, sort: 2 });
    const response = await request(url);
    const result = await response.json();
    if (result.code === 12002) return { closed: true };
    if (result.code !== 0 || !result.data) throw new Error("B 站未返回评论");
    return {
      replies: Array.isArray(result.data.replies) ? result.data.replies : [],
      hasMore: page * result.data.page?.size < result.data.page?.count
    };
  }

  return { searchUrl, readSearch, readVideo, readComments };
})();
