class ExperimentStore {
  constructor() {
    this.experiments = [];
  }

  addExperiment(experiment) {
    this.experiments.unshift(experiment);
    
    // Keep only last 100 experiments
    if (this.experiments.length > 100) {
      this.experiments = this.experiments.slice(0, 100);
    }
  }

  getExperiments() {
    return this.experiments;
  }

  getExperiment(id) {
    return this.experiments.find(e => e.id === id);
  }

  updateExperiment(experiment) {
    const index = this.experiments.findIndex(e => e.id === experiment.id);
    if (index !== -1) {
      this.experiments[index] = experiment;
    }
  }

  removeExperiment(id) {
    this.experiments = this.experiments.filter(e => e.id !== id);
  }

  getRunningExperiments() {
    return this.experiments.filter(e => e.status === 'running');
  }
}

module.exports = ExperimentStore;
