/**
 * Git-Workmate - 智能 Git 分析模块
 */

const simpleGit = require('simple-git');
const path = require('path');

class GitAnalyzer {
  constructor(repoPath = '.') {
    this.git = simpleGit(repoPath);
    this.repoPath = path.resolve(repoPath);
  }

  /**
   * 获取完整的 Git 状态
   */
  async getStatus() {
    try {
      const [status, branch, commits, tags, remote] = await Promise.all([
        this.git.status(),
        this.git.branch(),
        this.git.log({ maxCount: 5 }),
        this.git.tags(),
        this.git.getRemotes(true)
      ]);

      return {
        success: true,
        currentBranch: branch.current,
        isClean: status.files.length === 0,
        stagedFiles: status.staged.length,
        modifiedFiles: status.modified.length,
        untrackedFiles: status.not_added.length,
        ahead: status.ahead,
        behind: status.behind,
        recentCommits: commits.all.map(c => ({
          hash: c.hash.substring(0, 7),
          message: c.message,
          date: c.date
        })),
        tags: tags.all.slice(-5),
        remotes: remote.map(r => ({ name: r.name, url: r.refs.fetch }))
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * 分析并生成智能建议
   */
  async analyze() {
    const status = await this.getStatus();
    
    if (!status.success) {
      return { success: false, error: status.error };
    }

    const suggestions = [];
    let priority = 'normal';

    // 分析各种情况并生成建议
    if (!status.isClean) {
      if (status.stagedFiles > 0) {
        suggestions.push({
          type: 'commit',
          message: `有 ${status.stagedFiles} 个文件已暂存，建议提交`,
          command: `git commit -m "message"`
        });
      }

      if (status.modifiedFiles > 0 || status.untrackedFiles > 0) {
        suggestions.push({
          type: 'add',
          message: `有 ${status.modifiedFiles} 个修改 + ${status.untrackedFiles} 个未跟踪文件`,
          command: `git add .`
        });
      }
      priority = 'warning';
    }

    if (status.ahead > 0) {
      suggestions.push({
        type: 'push',
        message: `领先远程 ${status.ahead} 个提交，建议推送到远程`,
        command: `git push`
      });
    }

    if (status.behind > 0) {
      suggestions.push({
        type: 'pull',
        message: `落后远程 ${status.behind} 个提交，建议拉取`,
        command: `git pull`
      });
      priority = status.behind > 5 ? 'warning' : 'normal';
    }

    if (status.isClean && status.ahead === 0 && status.behind === 0) {
      suggestions.push({
        type: 'ready',
        message: '工作区干净，分支已同步',
        command: null
      });
    }

    // 检查是否有长时间未推送的提交
    if (status.recentCommits.length > 0) {
      const latest = status.recentCommits[0];
      const hoursSince = (Date.now() - new Date(latest.date).getTime()) / (1000 * 60 * 60);
      
      if (status.ahead > 0 && hoursSince > 24) {
        suggestions.push({
          type: 'remind',
          message: `最新提交已超过 ${Math.floor(hoursSince)} 小时未推送`,
          command: `git push`
        });
      }
    }

    return {
      success: true,
      priority,
      status,
      suggestions
    };
  }

  /**
   * 快速健康检查
   */
  async healthCheck() {
    const status = await this.getStatus();
    
    if (!status.success) {
      return { healthy: false, issues: ['无法获取 Git 状态'] };
    }

    const issues = [];
    const checks = [];

    // 检查 1：未提交的更改
    if (!status.isClean) {
      issues.push(`${status.modifiedFiles + status.untrackedFiles} 个未提交`);
      checks.push({ name: '未提交更改', ok: false, detail: `${status.stagedFiles} 已暂存` });
    } else {
      checks.push({ name: '工作区', ok: true, detail: '干净' });
    }

    // 检查 2：领先远程
    if (status.ahead > 0) {
      issues.push(`${status.ahead} 个提交未推送`);
      checks.push({ name: '待推送', ok: false, detail: `${status.ahead} 个提交` });
    } else {
      checks.push({ name: '待推送', ok: true, detail: '0 个' });
    }

    // 检查 3：落后远程
    if (status.behind > 0) {
      issues.push(`落后远程 ${status.behind} 个提交`);
      checks.push({ name: '待拉取', ok: false, detail: `${status.behind} 个提交` });
    } else {
      checks.push({ name: '待拉取', ok: true, detail: '已同步' });
    }

    return {
      healthy: issues.length === 0,
      issues,
      checks
    };
  }

  /**
   * 获取待办事项
   */
  async getTodos() {
    const analysis = await this.analyze();
    
    if (!analysis.success) {
      return { error: analysis.error };
    }

    const todos = analysis.suggestions
      .filter(s => s.type !== 'ready')
      .map(s => ({
        action: s.type,
        description: s.message,
        command: s.command,
        priority: analysis.priority
      }));

    return {
      count: todos.length,
      todos,
      clean: todos.length === 0
    };
  }
}

module.exports = GitAnalyzer;
