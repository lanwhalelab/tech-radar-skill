# 信源分层与扩展源

## 信源分层（一手优先）

- **T1 一手 / 官方**：官方博客、release notes / changelog、仓库 README / Release、论文原文 / 作者主页、官方文档、官方定价页。
- **T2 社区 / 发现**：GitHub Trending、GitHub Search、Hacker News（Algolia）、Product Hunt、Dev.to、Lobsters、Hugging Face、npm registry、awesome 列表。
- **T3 二手 / 转述**：科技媒体、聚合博客、newsletter 编译——只当线索，引用时尽量回到 T1 核对。

日报里每条尽量链到 T1；元数据（许可证 / 更新时间 / 体积 / 依赖）以仓库或官方页为准；核不到的写「未核对」。

## 数据时间

- 日报开头标注「数据截至：YYYY-MM-DD HH:MM（用户时区）」。
- 抓不到 / 数据过期就直说，不装新鲜；工具失败在「工具与来源情况」里写明原因。

## 相关度打分（先筛后写）

每个候选按三项各打 1–5 分：

| 维度 | 看什么 |
|---|---|
| 相关 | 贴不贴合今天的方面 / 用户的方向 |
| 新鲜 | 近 1 年有更新，或刚发布 |
| 料实 | 有 README / 文档 / 演示，能上手或能读 |

按总分排序取前几条；打分明细写进日报附录（候选 / 三项分 / 总分 / 结论一句话）。低分不硬塞，宁缺毋滥。

## 扩展来源

- **GitHub Trending**：随附脚本 `scripts/fetch-sources.mjs trending`（Node 18+，零依赖）。需要指定语言加 `--lang javascript`，时间窗 `--since daily|weekly|monthly`。
- **Hacker News**：随附脚本 `scripts/fetch-sources.mjs hn --query "three.js" --min-points 50 --hours 48`（走 HN Algolia API）。
- **GitHub 搜索**：`https://api.github.com/search/repositories?q=<关键词>&sort=stars&order=desc&per_page=10`（无 token 会限流；限流就换来源，别刷）。
- **npm registry 搜索**：`https://registry.npmmirror.com/-/v1/search?text=<关键词>&size=20`。
- **其他**：Product Hunt GraphQL、ArXiv API、Hugging Face Hub API、Dev.to Forem API、Lobsters RSS（需要时按官方端点调用）。

## 四象限视图

记录攒到一定数量后，把 `记录.md` 内容粘贴 / 上传到 `radar-view.html`（单文件离线，不联网）：

- 象限 = 插件 / 仓库 / 文章 / 圈外；圈层 = 采纳 / 试用 / 评估 / 暂缓；
- 状态映射：已安装 → 采纳；值得看 / 值得读 → 试用；先记着 → 评估；已放弃 / 暂缓 → 暂缓；读不懂默认评估，可在页面上逐条改；
- 用来看看「积累下来的推荐」分布，或做汇报。
