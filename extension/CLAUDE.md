# 标签页管理插件 项目规范

## 项目信息

- **类型**：Chrome 浏览器插件
- **Manifest**：V3
- **核心功能**：Popup面板展示所有标签页，支持搜索过滤和快速跳转

## 文件结构

```
extension/
├── manifest.json     # 插件配置
├── popup.html   # Popup面板页面
├── popup.css    # 样式
├── popup.js     # 逻辑
└── icons/           # 图标资源
```

## 技术约束

- 使用 Popup Panel API（需 Chrome 114+）
- 不引入外部框架，保持轻量
- 所有 API 调用需处理异常情况
- 左键点击图标打开 Popup Panel：通过 `action.default_popup` 指定对应html文件
- 图标跳转：使用 `chrome.tabs.update(tabId, { active: true })` + `chrome.windows.update(windowId, { focused: true })`

## 开发命令

| 操作 | 说明 |
|------|------|
| 加载扩展 | Chrome → `chrome://extensions` → 开发者模式 → 加载已解压扩展程序 |
| 刷新 | 修改代码后在扩展程序页面点击刷新按钮 |
| 打包 | 扩展程序页面 → 打包扩展程序 |

## 注意事项

- `favIconUrl` 可能为空字符串或非 http 开头，需兜底显示标题首字母
- 搜索过滤需忽略大小写
- `chrome.tabs.highlight` 已被废弃，使用 `tabs.update` + `windows.update` 替代
- 点击跳转时 windowId 需从 allTabs 中查找对应 tab 获取，不能用外部变量
- Popup 有最大高度限制，列表需设置固定 max-height 确保可滚动
- 保持最小改动，无特殊需求不新增文件