/**
 * Git-Workmate - 智能 Git 助手
 * 
 * 使用方法：
 * - node src/index.js status    # 查看状态
 * - node src/index.js suggest   # 获取建议
 * - node src/index.js check    # 健康检查
 * - node src/index.js todo     # 待办事项
 */

const GitAnalyzer = require('./analyzer');
const chalk = require('chalk');

class CLI {
  constructor() {
    this.analyzer = new GitAnalyzer();
  }

  /**
   * 打印彩色状态报告
   */
  printStatus(status) {
    console.log('\n📊 Git 状态报告\n');
    console.log(`分支: ${chalk.cyan(status.currentBranch)}`);
    console.log(`状态: ${status.isClean ? chalk.green('✅ 干净') : chalk.yellow('⚠️ 有更改')}`);
    
    if (!status.isClean) {
      console.log(`  - 已暂存: ${status.stagedFiles}`);
      console.log(`  - 已修改: ${status.modifiedFiles}`);
      console.log(`  - 未跟踪: ${status.untrackedFiles}`);
    }

    console.log(`\n远程同步:`);
    console.log(`  - 领先: ${status.ahead} 个提交`);
    console.log(`  - 落后: ${status.behind} 个提交`);

    if (status.recentCommits.length > 0) {
      console.log(`\n最近提交:`);
      status.recentCommits.forEach(c => {
        const date = new Date(c.date).toLocaleString('zh-CN');
        console.log(`  ${chalk.gray(c.hash)} ${c.message} (${date})`);
      });
    }

    if (status.tags.length > 0) {
      console.log(`\n标签: ${status.tags.map(t => chalk.cyan(t)).join(', ')}`);
    }
  }

  /**
   * 打印建议
   */
  printSuggestions(analysis) {
    console.log('\n💡 智能建议\n');
    
    if (analysis.suggestions.length === 0) {
      console.log(chalk.green('✅ 工作区干净，分支已同步，无需操作'));
      return;
    }

    const emojiMap = {
      add: '📦',
      commit: '💾',
      push: '⬆️',
      pull: '⬇️',
      remind: '⏰',
      ready: '✅'
    };

    analysis.suggestions.forEach(s => {
      const emoji = emojiMap[s.type] || '📌';
      console.log(`${emoji} ${s.message}`);
      if (s.command) {
        console.log(`   ${chalk.gray('→')} ${chalk.cyan(s.command)}`);
      }
      console.log();
    });

    // 优先级提示
    if (analysis.priority === 'warning') {
      console.log(chalk.yellow('⚠️ 建议尽快处理以上事项'));
    }
  }

  /**
   * 打印健康检查
   */
  printHealthCheck(health) {
    console.log('\n🏥 Git 健康检查\n');

    health.checks.forEach(check => {
      const icon = check.ok ? chalk.green('✅') : chalk.red('❌');
      console.log(`${icon} ${check.name}: ${check.detail}`);
    });

    console.log();
    if (health.healthy) {
      console.log(chalk.green('✅ Git 状态健康！'));
    } else {
      console.log(chalk.yellow(`⚠️ 发现 ${health.issues.length} 个问题需要处理`));
    }
  }

  /**
   * 打印待办事项
   */
  printTodos(todos) {
    console.log('\n📋 Git 待办事项\n');
    
    if (todos.clean) {
      console.log(chalk.green('✅ 没有待办事项！'));
      return;
    }

    console.log(`共 ${todos.count} 个待办事项\n`);
    
    todos.todos.forEach((todo, i) => {
      const icon = todo.priority === 'warning' ? '🔴' : '🟡';
      console.log(`${icon} ${todo.description}`);
      if (todo.command) {
        console.log(`   ${chalk.cyan(todo.command)}`);
      }
      console.log();
    });
  }

  /**
   * 运行命令
   */
  async run() {
    const args = process.argv.slice(2);
    const command = args[0] || 'status';

    try {
      switch (command) {
        case 'status':
          const status = await this.analyzer.getStatus();
          if (status.success) {
            this.printStatus(status);
          } else {
            console.log(chalk.red(`❌ 错误: ${status.error}`));
          }
          break;

        case 'suggest':
        case 'advice':
          const analysis = await this.analyzer.analyze();
          if (analysis.success) {
            this.printSuggestions(analysis);
          } else {
            console.log(chalk.red(`❌ 错误: ${analysis.error}`));
          }
          break;

        case 'check':
        case 'health':
          const health = await this.analyzer.healthCheck();
          this.printHealthCheck(health);
          break;

        case 'todo':
        case 'todos':
          const todos = await this.analyzer.getTodos();
          if (todos.error) {
            console.log(chalk.red(`❌ 错误: ${todos.error}`));
          } else {
            this.printTodos(todos);
          }
          break;

        default:
          console.log(`
${chalk.cyan('Git-Workmate')} - 智能 Git 助手

${chalk.yellow('使用方式:')}
  node src/index.js <命令>

${chalk.yellow('命令:')}
  status    - 查看完整状态
  suggest   - 获取智能建议
  check     - 健康检查
  todo      - 待办事项
`);
      }
    } catch (error) {
      console.log(chalk.red(`❌ 执行错误: ${error.message}`));
    }
  }
}

const cli = new CLI();
cli.run();
