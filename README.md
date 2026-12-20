# local-jump-link
[![License: MITNC-1.0](https://img.shields.io/badge/License-MITNC--1.0-blue)](https://github.com/the-shop/mitnc/blob/main/LICENSE)


dsh-go 手机 App 的「去链接」小插件：按当前会话保存一组常用链接，在输入框上方一键打开。

## 功能

- **一个链接**：点胶囊直接打开。`https://` 走浏览器跳转；其他 scheme（如 `dsh://`、`amap://`）交给 AI 用手机工具打开。
- **多个链接**：弹出「选择链接」面板，点选后再打开。
- **状态条**：输入框上方显示当前会话链接的标签（最多 5 个字），每 4 秒刷新。
- **命令**：注册 `openjumper`，供 AI 在需要时用手机工具打开任意链接。

## 安装

把仓库放到手机上任意目录，用 dsh CLI 装进当前 profile：

```bash
dsh plugin --profile web add /path/to/local-jump-link
```

装完按 App 提示重载插件/重启引擎。

## 配置

链接存在插件目录下的 `links.json`。仓库里只有 `links.example.json` 示例，真实数据不会被提交：

```json
{
  "sessions": {
    "session-<会话ID>": [
      { "label": "B站", "url": "https://example.com/video/xxx", "type": "web" }
    ]
  }
}
```

- `sessions` 的 key 是当前会话 ID；只有匹配当前会话的链接才会显示。
- `label` 建议不超过 5 个字（状态条会截断到 5 字）。
- `url` 以 `https://` 开头时直接跳转，其他 scheme 交给手机工具打开。
- 修改后无需重启，状态条每 4 秒重新读取。

## 兼容性

`engines.dsh`: `>=0.2.1-rc.2 <0.4.0-0`（见 `package.json`）。

## 文件说明

| 文件 | 用途 |
| --- | --- |
| `package.json` | 插件清单与 dsh-go 贡献点（composer 动作 / 状态条 / 面板） |
| `cordis.patch.yml` | 把插件插入 profile |
| `lib/index.js` | 全部逻辑 |
| `links.example.json` | 链接配置示例 |

## License

MIT
