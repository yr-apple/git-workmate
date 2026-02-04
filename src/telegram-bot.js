/**
 * Git-Workmate - Telegram Bot 集成
 */

const GitAnalyzer = require('./analyzer');
const config = require('../config');

class TelegramBot {
  constructor() {
    this.analyzer = new GitAnalyzer();
    this.apiUrl = `https://api.telegram.org/bot${config.telegram.botToken}`;
    this.chatId = config.telegram.chatId;
  }

  /**
   * 发送消息
   */
  async sendMessage(text, parseMode = 'Markdown') {
    try {
      const res = await fetch(`${this.apiUrl}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: this.chatId, text, parse_mode: parseMode })
      });
      return res.ok;
    } catch (e) {
      console.error('❌ Telegram 错误:', e.message);
      return false;
    }
  }

  /**
   * 格式化状态报告
   */
  formatStatus(status) {
    let msg = `📊 **Git 状态报告**\n`;
    msg += `━━━━━━━━━━━━━━━━━━━━\n\n`;
    
    msg += `🌿 分支: \`${status.currentBranch}\`\n`;
    msg += `📁 状态: ${status.isClean ? '✅ 干净' : '⚠️ 有更改'}\n`;
    
    if (!status.isClean) {
      msg += `   - 已暂存: ${status.stagedFiles}\n`;
      msg += `   - 已修改: ${status.modifiedFiles}\n`;
      msg += `   - 未跟踪: ${status.untrackedFiles}\n`;
    }
    
    msg += `\n🔄 远程同步:\n`;
    msg += `   - 领先: ${status.ahead} 个\n`;
    msg += `   - 落后: ${status.behind} 个\n`;
    
    if (status.recentCommits.length > 0) {
      msg += `\n📝 最近提交:\n`;
      status.recentCommits.slice(0, 3).forEach(c => {
        msg += `   • \`${c.hash}\` ${c.message.substring(0, 30)}...\n`;
      });
    }
    
    return msg;
  }

  /**
   * 格式化建议
   */
  formatSuggestions(analysis) {
    let msg = `💡 **Git 建议**\n`;
    msg += `━━━━━━━━━━━━━━━━━━━━\n`;
    
    const emojiMap = {
      add: '📦',
      commit: '💾',
      push: '⬆️',
      pull: '⬇️',
      remind: '⏰',
      ready: '✅'
    };

    if (analysis.suggestions.length === 0) {
      msg += `\n✅ 工作区干净，无需操作`;
    } else {
      analysis.suggestions.forEach(s => {
        const emoji = emojiMap[s.type] || '📌';
        msg += `\n${emoji} ${s.message}`;
        if (s.command) {
          msg += `\n\`\`\`\n${s.command}\n\`\`\``;
        }
      });
    }
    
    return msg;
  }

  /**
   * 格式化健康检查
   */
  formatHealthCheck(health) {
    let msg = `🏥 **Git 健康检查**\n`;
    msg += `━━━━━━━━━━━━━━━━━━━━\n`;
    
    health.checks.forEach(check => {
      const icon = check.ok ? '✅' : '❌';
      msg += `${icon} ${check.name}: ${check.detail}\n`;
    });
    
    msg += `\n`;
    msg += health.healthy ? '✅ **Git 状态健康！**' : `⚠️ 发现 ${health.issues.length} 个问题`;
    
    return msg;
  }

  /**
   * 格式化待办事项
   */
  formatTodos(todos) {
    let msg = `📋 **Git 待办事项**\n`;
    msg += `━━━━━━━━━━━━━━━━━━━━\n`;
    
    if (todos.clean) {
      msg += `\n✅ 没有待办事项！`;
    } else {
      msg += `\n共 ${todos.count} 个待办事项\n`;
      
      todos.todos.forEach(todo => {
        const icon = todo.priority === 'warning' ? '🔴' : '🟡';
        msg += `\n${icon} ${todo.description}`;
        if (todo.command) {
          msg += `\n\`\`\`\n${todo.command}\n\`\`\``;
        }
      });
    }
    
    return msg;
  }

  /**
   * 处理命令
   */
  async handleCommand(command) {
    switch (command) {
      case 'status':
        const status = await this.analyzer.getStatus();
        if (status.success) {
          await this.sendMessage(this.formatStatus(status));
        } else {
          await this.sendMessage(`❌ 错误: ${status.error}`);
        }
        break;

      case 'suggest':
      case 'advice':
        const analysis = await this.analyzer.analyze();
        if (analysis.success) {
          await this.sendMessage(this.formatSuggestions(analysis));
        } else {
          await this.sendMessage(`❌ 错误: ${analysis.error}`);
        }
        break;

      case 'check':
      case 'health':
        const health = await this.analyzer.healthCheck();
        await this.sendMessage(this.formatHealthCheck(health));
        break;

      case 'todo':
      case 'todos':
        const todos = await this.analyzer.getTodos();
        if (todos.error) {
          await this.sendMessage(`❌ 错误: ${todos.error}`);
        } else {
          await this.sendMessage(this.formatTodos(todos));
        }
        break;

      case 'full':
        const fullStatus = await this.analyzer.getStatus();
        const fullAnalysis = await this.analyzer.analyze();
        const fullHealth = await this.analyzer.healthCheck();
        
        const fullMsg = 
          this.formatStatus(fullStatus) + 
          '\n\n' + 
          this.formatSuggestions(fullAnalysis) +
          '\n\n' + 
          this.formatHealthCheck(fullHealth);
        
        await this.sendMessage(fullMsg);
        break;

      default:
        await this.sendMessage(`
🤖 **Git-Workmate 命令**

/git-status - 查看状态
/git-suggest - 获取建议
/git-check - 健康检查
/git-todo - 待办事项
/git-full - 完整报告
        `);
    }
  }
}

module.exports = TelegramBot;
