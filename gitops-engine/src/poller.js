const simpleGit = require('simple-git');
const fs = require('fs').promises;
const path = require('path');

class GitPoller {
  constructor(reconciler, stateStore) {
    this.reconciler = reconciler;
    this.stateStore = stateStore;
    this.repoPath = process.env.GIT_REPO_PATH || '../infra-repo-example';
    this.pollInterval = (process.env.POLL_INTERVAL || 30) * 1000; // seconds to ms
    this.intervalId = null;
    this.git = simpleGit(this.repoPath);
    this._demoModeShown = false;
    this._quietMode = false;
  }

  async initialize() {
    try {
      // Check if repo exists
      await fs.access(this.repoPath);
      console.log(`Monitoring Git repo at: ${this.repoPath}`);
      
      // Check if .git directory exists
      try {
        await fs.access(path.join(this.repoPath, '.git'));
      } catch (e) {
        console.log('Git repository not initialized. Run "git init" in infra-repo-example/');
      }
    } catch (error) {
      console.error(`Git repo not found at ${this.repoPath}`);
      console.log('Using example infra repo...');
    }
  }

  async getCurrentCommit() {
    try {
      const log = await this.git.log({ maxCount: 1 });
      return log.latest;
    } catch (error) {
      // Silently return null if git not initialized
      if (!error.message.includes('does not have any commits yet')) {
        console.error('Error getting current commit:', error.message);
      }
      return null;
    }
  }

  async poll() {
    try {
      // Check if we've shown the demo mode message
      if (!this._demoModeShown) {
        console.log(`[${new Date().toISOString()}] Polling Git repository...`);
      }
      
      // Get current commit
      const commit = await this.getCurrentCommit();
      if (!commit) {
        if (!this._demoModeShown) {
          console.log('⚠️  No Git commits found. Initialize repository with:');
          console.log('   cd infra-repo-example && git init && git add . && git commit -m "Initial commit"');
          console.log('📊 Running in DEMO MODE - simulating GitOps operations');
          this._demoModeShown = true;
        }
        return;
      }

      const lastDeployedCommit = this.stateStore.getLastCommit();
      
      // Check if there's a new commit
      if (commit.hash !== lastDeployedCommit) {
        console.log(`New commit detected: ${commit.hash.substring(0, 7)} - ${commit.message}`);
        await this.reconciler.reconcile(commit);
      } else {
        if (!this._quietMode) {
          console.log(`No changes. Current commit: ${commit.hash.substring(0, 7)}`);
          this._quietMode = true; // Only log once per session
        }
      }
    } catch (error) {
      if (!error.message.includes('spawn git ENOENT')) {
        console.error('Poll error:', error.message);
      }
    }
  }

  async syncNow() {
    console.log('Manual sync triggered');
    await this.poll();
  }

  start() {
    this.initialize().then(() => {
      console.log(`Starting GitOps poller (interval: ${this.pollInterval / 1000}s)`);
      this.poll(); // Initial poll
      this.intervalId = setInterval(() => this.poll(), this.pollInterval);
    });
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      console.log('GitOps poller stopped');
    }
  }
}

module.exports = GitPoller;
