# Git-Workmate 🤖

智能 Git 助手，分析状态并提供操作建议。

## 功能特性

- ✅ **状态分析** - 查看分支、文件、同步状态
- 💡 **智能建议** - 根据状态给出操作建议
- 🏥 **健康检查** - 检测常见问题
- 📋 **待办事项** - 列出需要处理的事项
- 📱 **Telegram Bot** - Telegram 随时查询

## 安装

```bash
cd ~/workspace/git-workmate
npm install
```

## 使用

### 命令行

```bash
# 查看完整状态
npm run status

# 获取智能建议
npm run suggest

# 健康检查
npm run check

# 待办事项
npm run todo
```

### Telegram Bot

在 Telegram 中发送命令：

```
/git-status - 查看状态
/git-suggest - 获取建议
/git-check - 健康检查
/git-todo - 待办事项
/git-full - 完整报告
```

## 输出示例

```
📊 Git 状态报告

分支: main
状态: ✅ 干净

远程同步:
  - 领先: 0 个提交
  - 落后: 0 个提交

最近提交:
  abc1234 fix: 修复 bug
  def5678 feat: 添加新功能
```

## 技术栈

- Node.js
- simple-git - Git 操作
- chalk - 终端着色
- ora - 加载动画

## License

MIT
