'use strict';

// ====== QUEUEING THEORY ======

// M/M/1 queue model
function mm1Queue(arrivalRate, serviceRate) {
  if (serviceRate <= arrivalRate) return { stable: false, message: 'System unstable: arrival >= service' };
  const rho = arrivalRate / serviceRate;
  const L = rho / (1 - rho);
  const Lq = (rho * rho) / (1 - rho);
  const W = 1 / (serviceRate - arrivalRate);
  const Wq = rho / (serviceRate - arrivalRate);
  const p0 = 1 - rho;
  return {
    stable: true, model: 'M/M/1', utilization: Math.round(rho * 100),
    avgInSystem: Math.round(L * 100) / 100,
    avgInQueue: Math.round(Lq * 100) / 100,
    avgTimeInSystem: Math.round(W * 1000) / 1000,
    avgTimeInQueue: Math.round(Wq * 1000) / 1000,
    probZero: Math.round(p0 * 1000) / 1000,
    recommendation: rho > 0.8 ? 'High utilization - scale up' : rho > 0.5 ? 'Moderate - monitor' : 'Low - room to grow'
  };
}

// M/M/c queue model
function mmcQueue(arrivalRate, serviceRate, c) {
  const a = arrivalRate / serviceRate;
  const rho = a / c;
  if (rho >= 1) return { stable: false, message: 'System unstable' };

  function factorial(n) { if (n <= 1) return 1; let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; }
  function erlangC(a, c) {
    let sum = 0;
    for (let k = 0; k < c; k++) sum += Math.pow(a, k) / factorial(k);
    const last = Math.pow(a, c) / (factorial(c) * (1 - a / c));
    return last / (sum + last);
  }

  const Pq = erlangC(a, c);
  const Lq = (Pq * rho) / (1 - rho);
  const L = Lq + a;
  const W = L / arrivalRate;
  const Wq = Lq / arrivalRate;

  return {
    stable: true, model: 'M/M/c', servers: c, utilization: Math.round(rho * 100),
    avgInSystem: Math.round(L * 100) / 100,
    avgInQueue: Math.round(Lq * 100) / 100,
    avgTimeInSystem: Math.round(W * 1000) / 1000,
    avgTimeInQueue: Math.round(Wq * 1000) / 1000,
    erlangC: Math.round(Pq * 1000) / 1000,
    recommendation: rho > 0.8 ? 'High utilization - add servers' : rho > 0.5 ? 'Moderate' : 'Low'
  };
}

// M/G/1 queue (Pollaczek-Khinchine)
function mg1Queue(arrivalRate, serviceRate, serviceVariance) {
  if (serviceRate <= arrivalRate) return { stable: false };
  const rho = arrivalRate / serviceRate;
  const Lq = (rho * rho * (1 + serviceVariance * serviceRate * serviceRate)) / (2 * (1 - rho));
  const L = Lq + rho;
  const W = L / arrivalRate;
  const Wq = Lq / arrivalRate;
  return {
    stable: true, model: 'M/G/1', utilization: Math.round(rho * 100),
    avgInSystem: Math.round(L * 100) / 100,
    avgInQueue: Math.round(Lq * 100) / 100,
    avgTimeInSystem: Math.round(W * 1000) / 1000,
    avgTimeInQueue: Math.round(Wq * 1000) / 1000,
    serviceVariance: serviceVariance
  };
}

// ====== STATISTICAL METHODS ======

// Percentile calculation
function percentile(values, p) {
  const sorted = [...values].sort((a, b) => a - b);
  const idx = (p / 100) * (sorted.length - 1);
  const lower = Math.floor(idx);
  const upper = Math.ceil(idx);
  const weight = idx - lower;
  return sorted[lower] * (1 - weight) + sorted[upper] * weight;
}

// All percentiles p50, p90, p95, p99, p999
function allPercentiles(values) {
  return {
    p50: Math.round(percentile(values, 50) * 100) / 100,
    p90: Math.round(percentile(values, 90) * 100) / 100,
    p95: Math.round(percentile(values, 95) * 100) / 100,
    p99: Math.round(percentile(values, 99) * 100) / 100,
    p999: Math.round(percentile(values, 99.9) * 100) / 100,
    min: Math.min(...values),
    max: Math.max(...values),
    mean: Math.round(values.reduce((a, b) => a + b, 0) / values.length * 100) / 100,
    median: Math.round(percentile(values, 50) * 100) / 100
  };
}

// Coordinated omission correction
function coordinatedOmissionCorrection(latencies, interval) {
  const corrected = [];
  for (let i = 0; i < latencies.length; i++) {
    const latency = latencies[i];
    const missed = Math.floor(latency / interval) - 1;
    for (let j = 0; j <= missed; j++) {
      corrected.push(latency - j * interval);
    }
    corrected.push(latency);
  }
  return corrected;
}

// Knee detection (for concurrency limits)
function kneeDetection(values) {
  if (values.length < 3) return { knee: -1, message: 'Insufficient data' };
  let maxCurvature = 0;
  let kneeIndex = 0;
  for (let i = 1; i < values.length - 1; i++) {
    const prev = values[i - 1];
    const curr = values[i];
    const next = values[i + 1];
    const curvature = Math.abs((next - curr) - (curr - prev));
    if (curvature > maxCurvature) {
      maxCurvature = curvature;
      kneeIndex = i;
    }
  }
  return { knee: kneeIndex, value: values[kneeIndex], curvature: Math.round(maxCurvature * 100) / 100, message: `Knee at index ${kneeIndex} (value: ${values[kneeIndex]})` };
}

// Distribution fitting (normal, exponential, uniform)
function distributionFit(values) {
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance = values.reduce((s, v) => s + Math.pow(v - mean, 2), 0) / values.length;
  const std = Math.sqrt(variance);
  const min = Math.min(...values);
  const max = Math.max(...values);

  // Normal fit score (chi-square simplified)
  const normalScore = 1 - Math.abs(skewness(values));
  // Exponential fit (memoryless property)
  const expRate = 1 / mean;
  const expScore = Math.min(1, 1 / (1 + Math.abs(variance - mean * mean)));
  // Uniform fit
  const uniformScore = 1 - (std / (max - min + 1));

  const best = normalScore >= expScore && normalScore >= uniformScore ? 'normal' :
               expScore >= uniformScore ? 'exponential' : 'uniform';

  return {
    mean: Math.round(mean * 100) / 100,
    std: Math.round(std * 100) / 100,
    variance: Math.round(variance * 100) / 100,
    normalScore: Math.round(normalScore * 1000) / 1000,
    exponentialScore: Math.round(expScore * 1000) / 1000,
    uniformScore: Math.round(uniformScore * 1000) / 1000,
    bestFit: best
  };
}

function skewness(values) {
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const std = Math.sqrt(values.reduce((s, v) => s + Math.pow(v - mean, 2), 0) / values.length);
  const n = values.length;
  return values.reduce((s, v) => s + Math.pow((v - mean) / std, 3), 0) / n;
}

// ====== INFORMATION THEORY ======

// Shannon entropy of latency distribution
function latencyEntropy(latencies) {
  const bins = 10;
  const min = Math.min(...latencies);
  const max = Math.max(...latencies);
  const range = max - min || 1;
  const binSize = range / bins;
  const counts = Array(bins).fill(0);

  for (const l of latencies) {
    const bin = Math.min(bins - 1, Math.floor((l - min) / binSize));
    counts[bin]++;
  }

  const total = latencies.length;
  const probs = counts.map(c => c / total);
  let entropy = 0;
  for (const p of probs) if (p > 0) entropy -= p * Math.log2(p);
  const maxEntropy = Math.log2(bins);
  return {
    entropy: Math.round(entropy * 1000) / 1000,
    maxEntropy: Math.round(maxEntropy * 1000) / 1000,
    normalizedEntropy: maxEntropy > 0 ? Math.round((entropy / maxEntropy) * 1000) / 1000 : 0,
    interpretation: entropy / maxEntropy > 0.8 ? 'high variability' : entropy / maxEntropy > 0.5 ? 'moderate variability' : 'low variability'
  };
}

// Mutual information between two metrics
function mutualInformation(x, y) {
  const n = x.length;
  const xBins = 5, yBins = 5;
  const xMin = Math.min(...x), xMax = Math.max(...x);
  const yMin = Math.min(...y), yMax = Math.max(...y);
  const xRange = xMax - xMin || 1;
  const yRange = yMax - yMin || 1;

  const joint = Array.from({ length: xBins }, () => Array(yBins).fill(0));
  const marginalX = Array(xBins).fill(0);
  const marginalY = Array(yBins).fill(0);

  for (let i = 0; i < n; i++) {
    const xi = Math.min(xBins - 1, Math.floor((x[i] - xMin) / xRange * xBins));
    const yi = Math.min(yBins - 1, Math.floor((y[i] - yMin) / yRange * yBins));
    joint[xi][yi]++;
    marginalX[xi]++;
    marginalY[yi]++;
  }

  let mi = 0;
  for (let xi = 0; xi < xBins; xi++) {
    for (let yi = 0; yi < yBins; yi++) {
      const pxy = joint[xi][yi] / n;
      const px = marginalX[xi] / n;
      const py = marginalY[yi] / n;
      if (pxy > 0 && px > 0 && py > 0) {
        mi += pxy * Math.log2(pxy / (px * py));
      }
    }
  }
  return Math.round(mi * 1000) / 1000;
}

// ====== FORMAL METHODS ======

// SLA compliance checking
function slaCompliance(latencies, slaThreshold, pct = 99) {
  const p = pct === 99 ? 99 : pct;
  const pValue = percentile(latencies, p);
  const compliant = pValue <= slaThreshold;
  const violations = latencies.filter(l => l > slaThreshold).length;
  return {
    slaThreshold, percentile: p, percentileValue: Math.round(pValue * 100) / 100,
    compliant, violations, violationRate: Math.round((violations / latencies.length) * 10000) / 100,
    margin: Math.round((slaThreshold - pValue) * 100) / 100,
    status: compliant ? 'COMPLIANT' : 'VIOLATION'
  };
}

// Threshold invariant checking
function checkInvariants(metrics, thresholds) {
  const violations = [];
  for (const [key, threshold] of Object.entries(thresholds)) {
    const value = metrics[key];
    if (value !== undefined) {
      if (threshold.max !== undefined && value > threshold.max) {
        violations.push({ metric: key, value, threshold: threshold.max, type: 'MAX_EXCEEDED' });
      }
      if (threshold.min !== undefined && value < threshold.min) {
        violations.push({ metric: key, value, threshold: threshold.min, type: 'MIN_VIOLATED' });
      }
    }
  }
  return { violations, verified: violations.length === 0, violationCount: violations.length };
}

// ====== PREDICTIVE ANALYTICS ======

// Performance degradation prediction
function performancePrediction(latencies, windowSize = 10) {
  if (latencies.length < windowSize * 2) return { prediction: 'insufficient_data' };
  const windows = [];
  for (let i = 0; i < latencies.length - windowSize; i += windowSize) {
    const window = latencies.slice(i, i + windowSize);
    windows.push(window.reduce((a, b) => a + b, 0) / window.length);
  }
  const trend = windows.length >= 2 ? (windows[windows.length - 1] - windows[0]) / windows[0] : 0;
  const prediction = trend > 0.1 ? 'degrading' : trend < -0.1 ? 'improving' : 'stable';
  return {
    windows: windows.map(w => Math.round(w * 100) / 100),
    trend: Math.round(trend * 1000) / 1000,
    prediction,
    confidence: Math.min(1, windows.length / 10)
  };
}

// Bottleneck detection
function bottleneckDetection(latencies, throughputs) {
  const results = [];
  for (let i = 0; i < latencies.length; i++) {
    const latency = latencies[i];
    const throughput = throughputs[i] || 0;
    const efficiency = throughput > 0 ? latency / throughput : Infinity;
    results.push({ index: i, latency, throughput, efficiency: Math.round(efficiency * 100) / 100 });
  }
  results.sort((a, b) => b.efficiency - a.efficiency);
  return { bottlenecks: results.slice(0, 5), total: results.length };
}

// ====== GRAPH THEORY ======

// Dependency impact on performance
function dependencyImpact(graph, baseLatency) {
  const impact = new Map();
  const visited = new Set();

  function dfs(node, depth) {
    if (visited.has(node)) return;
    visited.add(node);
    const deps = graph.get(node) || [];
    let totalImpact = baseLatency;
    for (const dep of deps) {
      totalImpact += dfs(dep, depth + 1) * 0.5;
    }
    impact.set(node, { depth, impact: Math.round(totalImpact * 100) / 100 });
    return totalImpact;
  }

  for (const node of graph.keys()) {
    if (!visited.has(node)) dfs(node, 0);
  }
  return impact;
}

// ====== COMPREHENSIVE REPORT ======

function generatePerformanceReport(config) {
  const { latencies = [], throughputs = [], arrivalRate = 10, serviceRate = 20, slaThreshold = 100 } = config;

  const report = {
    timestamp: new Date().toISOString(),
    sampleCount: latencies.length,
    queueing: {},
    statistics: {},
    information: {},
    formal: {},
    predictive: {},
    graph: {}
  };

  // Queueing
  report.queueing = {
    mm1: mm1Queue(arrivalRate, serviceRate),
    mmc: mmcQueue(arrivalRate, serviceRate, Math.ceil(arrivalRate / serviceRate) + 1),
    mg1: mg1Queue(arrivalRate, serviceRate, 0.5)
  };

  // Statistics
  if (latencies.length > 0) {
    report.statistics = {
      percentiles: allPercentiles(latencies),
      distribution: distributionFit(latencies),
      knee: kneeDetection(latencies),
      coordinatedOmission: coordinatedOmissionCorrection(latencies, 100).length
    };
  }

  // Information theory
  if (latencies.length > 0) {
    report.information = {
      latencyEntropy: latencyEntropy(latencies),
      mutualInfo: throughputs.length > 0 ? mutualInformation(latencies, throughputs) : 0
    };
  }

  // Formal
  if (latencies.length > 0) {
    report.formal = {
      sla: slaCompliance(latencies, slaThreshold, 99),
      invariants: checkInvariants({ p99: allPercentiles(latencies).p99, mean: allPercentiles(latencies).mean }, { p99: { max: slaThreshold }, mean: { max: slaThreshold * 0.5 } })
    };
  }

  // Predictive
  if (latencies.length > 0) {
    report.predictive = {
      performance: performancePrediction(latencies),
      bottlenecks: bottleneckDetection(latencies, throughputs)
    };
  }

  return report;
}

module.exports = {
  mm1Queue, mmcQueue, mg1Queue,
  percentile, allPercentiles, coordinatedOmissionCorrection, kneeDetection, distributionFit,
  latencyEntropy, mutualInformation,
  slaCompliance, checkInvariants,
  performancePrediction, bottleneckDetection,
  dependencyImpact,
  generatePerformanceReport
};