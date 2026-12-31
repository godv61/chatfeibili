<p align="center">
  <img src="docs/images/banner.webp" width="100%" alt="chatfeibili · 把 B 站首页变成聊天窗口">
</p>

<p align="center">
  <strong>像翻聊天记录一样刷推荐，像打开文件消息一样看本地视频。</strong><br>
  适用于桌面版 Chrome 和 Edge · Manifest V3 · 无需构建或自建服务
</p>

<p align="center">
  <a href="https://github.com/godv61/chatfeibili/releases/download/v1.0.0/chatfeibili-v1.0.0.zip"><strong>下载扩展 v1.0.0</strong></a>　·　
  <a href="#快速安装">快速安装</a>　·　
  <a href="#两套主题">两套主题</a>　·　
  <a href="#播放与全屏">播放与全屏</a>　·　
  <a href="https://github.com/godv61/chatfeibili/releases">版本记录</a>
</p>

[![飞书主题下的推荐列表，左侧为最近观看的会话，右侧按作者展示视频卡片](docs/images/feishu.webp)](docs/images/feishu.webp)

**chatfeibili** 把 B 站首页已加载的推荐排成一条条消息。点卡片右下角的小播放键，可以留在列表里看。想看评论时，点卡片主体打开视频会话，之后点「返回列表」就能接着往下翻。

## 快速安装

1. [下载扩展安装包](https://github.com/godv61/chatfeibili/releases/download/v1.0.0/chatfeibili-v1.0.0.zip)，解压到一个长期保留的文件夹。
2. 在地址栏打开 `edge://extensions` 或 `chrome://extensions`，开启「开发人员模式」或「开发者模式」。
3. 点击「加载解压缩的扩展」或「加载已解压的扩展程序」，选择直接包含 [manifest.json](extension/manifest.json) 的文件夹。使用安装包时选择解压目录，使用源码时选择仓库内的 `extension` 目录。
4. 打开或刷新 [B 站首页](https://www.bilibili.com/) 看推荐。要看本地视频，点击浏览器工具栏里的扩展图标即可。

> **已经安装过？** 用新文件覆盖原来的扩展目录，回到扩展管理页点击「重新加载」，再刷新 B 站首页、重新打开独立窗口。

## 两套主题

点击左下角的**滑杆图标**切换外观，已打开的窗口会同步更新。点击上方或下方的截图可查看原图，图中使用示例昵称与视频。

| 主题 | 找视频的方式 | 适合的场景 |
| --- | --- | --- |
| **飞书** | 消息列表上方显示最近打开的 5 个视频会话 | 在几条视频之间来回切换 |
| **企微** | 宽窗口默认展开右侧目录，点标题直接定位到对应消息 | 快速浏览一长串推荐或本地文件 |

[![企微主题下的四栏布局，从左到右为导航、会话、视频消息和视频目录](docs/images/wecom.webp)](docs/images/wecom.webp)

- **改个人资料**　点击左上角头像或昵称，选择图片、预览并保存。也可以随时恢复默认头像。
- **改会话资料**　点击右上角「…」→「编辑会话」，为推荐、本地或单条视频分别设置头像和名称。名称留空可恢复原标题。
- **回到原网页**　在 B 站首页点击左下角滑杆 →「返回原网页」。想切回来时，点右下角「返回会话」。

侧栏的办公应用、分组和顶部的云文档等标签仅作展示。扩展不接入飞书或企业微信账号。

## 播放与全屏

<table>
<tr>
<td width="56%" valign="top">
  <img src="docs/images/local.webp" width="100%" alt="本地视频播放器，左下角是调节宽度的手柄，右下角可以收起">
  <br><br><strong>拖入本地视频</strong><br>
  点击扩展图标，拖入一个或多个文件。用左侧搜索框按文件名筛选。关闭窗口后，再次添加同一文件即可接着看。
</td>
<td width="44%" valign="top">
  <img src="docs/images/fullscreen.webp" width="100%" alt="右上角更多操作菜单底部的隐藏标题栏（全屏）选项">
  <br><br><strong>隐藏系统标题栏</strong><br>
  打开右上角「…」→「隐藏标题栏（全屏）」。按 <kbd>Esc</kbd> 或在菜单中选「退出全屏」即可恢复。
</td>
</tr>
</table>

**独立窗口**　在 B 站首页点「…」→「独立窗口」，把当前推荐带到单独的窗口。普通窗口可以拖动和调整尺寸，会保留系统标题栏。全屏时标题栏隐藏。

**调节播放器**　拖动底边的「↔」手柄可等比例缩放。手柄在本地视频左下角、会话内播放的 B 站视频右下角。聚焦手柄后也能用方向键微调。

## 常用操作

| 想做什么 | 怎么操作 |
| --- | --- |
| 搜索 B 站视频 | 点击搜索框或按 <kbd>Ctrl</kbd> + <kbd>K</kbd>，输入关键词后按 <kbd>Enter</kbd> |
| 打开指定视频 | 在推荐或搜索结果底部粘贴完整的 B 站视频链接或 BV 号，按 <kbd>Enter</kbd> |
| 查看评论 | 点击视频卡片主体，可收起评论栏、展开楼中楼预览或加载更多评论 |
| 删除视频会话 | 鼠标移到左侧视频会话，点击右侧垃圾桶并确认。删除后仍可从推荐或搜索重新打开视频。「推荐」和「本地」是固定入口 |
| 跳到某条消息 | 点击「…」→「视频目录」，再点标题。窄窗口按 <kbd>Esc</kbd> 收起浮动目录 |
| 收起正在播放的视频 | 点击播放器下方的「收起」，恢复为视频卡片 |

## 常见问题

<details>
<summary><strong>为什么有些视频或评论打不开？</strong></summary>

部分视频需要登录或限制嵌入播放。点击视频会话右上角的外链图标，可到 B 站原页观看。评论仅显示公开内容，读取失败时可以重试。

</details>

<details>
<summary><strong>本地视频无法播放，或没有接着上次的进度播放？</strong></summary>

浏览器和系统需要支持文件的编码格式，推荐使用 H.264 视频和 AAC 音频的 MP4。续播进度按文件名、文件大小和最后修改时间匹配。重命名或重新导出后，文件可能会被当成新视频。

</details>

<details>
<summary><strong>扩展会读取或保存哪些内容？</strong></summary>

扩展读取 B 站首页已显示的视频信息，向 B 站请求搜索结果、视频信息和公开评论。在线封面及播放器由 B 站提供。

本地视频在浏览器中播放，文件不会上传。个人资料、会话设置、最近观看列表、主题和播放进度保存在当前浏览器的扩展存储中。推荐列表与搜索请求通过浏览器的会话存储传递给独立窗口。具体权限见 <a href="extension/manifest.json">manifest.json</a>。

</details>

---

<p align="center">
  <a href="LICENSE">MIT 许可证</a>　·　
  <a href="https://github.com/godv61/chatfeibili/issues">反馈问题</a>　·　
  <a href="https://github.com/godv61/chatfeibili/releases">查看发布版本</a>
</p>
