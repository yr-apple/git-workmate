/**
 * Git-Workmate 配置文件
 */

const config = {
  // Telegram 配置
  telegram: {
    botToken: process.env.TELEGRAM_BOT_TOKEN || '8227853826:AAHdrzmNrWb7eZ7Bql2CfAmSuWMfhcpn4iU',
    chatId: process.env.TELEGRAM_CHAT_ID || '8566423476'
  },

  // Git 配置
  git: {
    // 默认仓库路径
    defaultPath: '.',
    // 最大显示的提交数
    maxCommits: 5,
    // 最大显示的标签数
    maxTags: 5
  },

  // 分析配置
  analysis: {
    // 超过这个小时数未推送给出提醒
    hoursUntilRemind: 24,
    // 落后超过这个数给出警告
    behindWarningThreshold: 5
  }
};

module.exports = config;
