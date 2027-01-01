# 数据恢复 Demo

`workpi-subapp-data-demo` 是一个独立 WorkPi SubApp。应用通过 WorkPi SDK 管理自己的笔记，不使用浏览器 localStorage，也不包含预置数据。

| Release | Schema | 用途 |
| --- | --- | --- |
| `v1.0.0` | 1 | 首次安装 |
| `v1.1.0` | 1 | 程序版本不同、同 Schema 直接恢复（最新版本） |
| `v2.0.0` | 2 | 声明式迁移 `body` → `content` |
| `v3.0.0` | 3 | 无迁移链，故意拒绝旧数据恢复的版本 |

用 Node.js 22+ 执行 `npm run build -- 1.0.0`，在 `dist/` 生成 `.workpi-subapp` 资产；无第三方构建依赖。GitHub Actions 在标签推送时构建并发布。发布资产未签名，用于允许未签名包的开发版宿主；严格签名策略的宿主不会接受。

在 WorkPi 的「子应用 → 从 GitHub 安装」中填写仓库或指定 Release 的 URL。首装验证请使用 `https://github.com/coderPanz/workpi-subapp-data-demo/releases/tag/v1.0.0`。
