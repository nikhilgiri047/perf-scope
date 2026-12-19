'use strict';

const http = require('node:http');
const advanced = require('./advanced.js');
const fs = require('node:fs');
const path = require('node:path');

function arg(name, args) {
  const i = args.indexOf(name);
  if (i === -1) return null;
  return args[i + 1] ?? null;
}

function hasFlag(name, args) { return args.includes(name); }

const args = process.argv.slice(2);
const cmd = args[0] || 'serve';

if (cmd === 'serve') {
  const port = parseInt(arg('--port', args) || '3000', 10);
  startServer(port).then(() => console.log(`PerfScope running on http://localhost:${port}`));
} else if (cmd === 'analyze') {
  const section = arg('--section', args) || 'all';
  let result;

  switch (section) {
    case 'queueing': result = analyzeQueueing(args); break;
    case 'statistics': result = analyzeStatistics(args); break;
    case 'information': result = analyzeInformation(args); break;
    case 'formal': result = analyzeFormal(args); break;
    case 'predictive': result = analyzePredictive(args); break;
    case 'all':
    default: result = analyzeAll(args); break;
  }

  console.log(result);
} else if (cmd === 'test') {
  console.log('Running tests...');
  const { execSync } = require('child_process');
  try {
    const output = execSync('node tests/run.js', { cwd: path.resolve(__dirname) });
    console.log(output.toString());
  } catch (e) {
    console.error(e.stdout?.toString() || e.message);
  }
} else {
  console.log('Usage: perf-scope [serve|analyze|test]');
  console.log('');
  console.log('Commands:');
  console.log('  serve --port 3000    Start HTTP server');
  console.log('  analyze --section queueing           Queueing theory metrics');
  console.log('  analyze --section statistics         Statistical analysis');
  console.log('  analyze --section information        Information theory');
  console.log('  analyze --section formal             Formal methods / SLA compliance');
  console.log('  analyze --section predictive           Predictive analytics');
  console.log('  analyze --section all                All metrics above');
  console.log('');
  console.log('Examples:');
  console.log('  perf-scope serve');
  console.log('  perf-scope analyze --section queueing');
  console.log('  perf-scope analyze --section all --latencies 10,20,30,40,50,60,70,80,90,100');
}

function analyzeQueueing(args) {
  const arrivalRate = parseInt(arg('--arrivalRate', args) || '10', 10);
  const serviceRate = parseInt(arg('--serviceRate', args) || '5', 10);
  const mm1 = advanced.mm1Queue(arrivalRate, serviceRate);
  const mmc = advanced.mmcQueue(arrivalRate, serviceRate, Math.ceil(arrivalRate / serviceRate) + 1);
  return `Queueing Analysis:
  Arrival Rate: ${arrivalRate}, Service Rate: ${serviceRate}
  M/M/1: stable=${mm1.stable}, utilization=${mm1.utilization}%
  M/M/c (c=${mmc.servers}): stable=${mmc.stable}, utilization=${mc.utilization}%
  `;
}

function analyzeStatistics(args) {
  const valuesStr = arg('--values', args) || '10,20,30,40,50,60,70,80,90,100';
  const values = valuesStr.split(',').map(v => parseFloat(v)).filter(v => !isNaN(v));
  if (values.length === 0) return 'No values';
  return `Statistics:
  Values: ${valuesStr}
  Percentiles: ${JSON.stringify(advanced.allPercentiles(values))}
  Distribution Fit: ${JSON.stringify(advanced.distributionFit(values))}
  `;
}

function analyzeInformation(args) {
  const latenciesStr = arg('--latencies', args) || '10,20,30,40,50,60,70,80,90,100';
  const latencies = latenciesStr.split(',').map(v => parseFloat(v)).filter(v => !isNaN(v));
  if (latencies.length === 0) return 'No latencies';
  const le = advanced.latencyEntropy(latencies);
  const mi = latencies.length > 1 ? advanced.mutualInformation(latencies, latencies) : 0;
  return `Information Theory:
  Latency Entropy: ${le.entropy} bits (${le.normalizedEntropy} normalized: ${le.interpretation})
  Mutual Information: ${mi}
  `;
}

function analyzeFormal(args) {
  const latenciesStr = arg('--latencies', args) || '10,20,30,40,50';
  const latencies = latenciesStr.split(',').map(v => parseFloat(v)).filter(v => !isNaN(v));
  const slaThreshold = parseFloat(arg('--sla', args) || '100');
  const sla = advanced.slaCompliance(latencies, slaThreshold, 99);
  const inv = advanced.checkInvariants({ p99: allPercentiles(latencies).p99, mean: allPercentiles(latencies).mean }, { p99: { max: slaThreshold }, mean: { max: slaThreshold * 0.5 } });
  return `Formal Methods:
  SLA Compliance (threshold=${slaThreshold}, p99=${sla.percentileValue}): ${sla.status}
  Violations: ${sla.violationRate}%
  Invariants: ${inv.verified ? 'verified' : 'violated'}
  `;
}

function analyzePredictive(args) {
  const latenciesStr = arg('--latencies', args) || '10,20,30,40,50,60,70,80,90,100';
  const latencies = latenciesStr.split(',').map(v => parseFloat(v)).filter(v => !isNaN(v));
  const throughputsStr = arg('--throughputs', args) || '100,95,90,85,80,75,70,65,60,55';
  const throughputs = throughputsStr.split(',').map(v => parseFloat(v)).filter(v => !isNaN(v));
  const pred = advanced.performancePrediction(latencies);
  const bn = advanced.bottleneckDetection(latencies, throughputs);
  return `Predictive Analytics:
  Performance: ${pred.prediction} (trend: ${pred.trend})
  Confidence: ${Math.round(pred.confidence * 100)}%
  Top Bottlenecks: ${JSON.stringify(bn.bottlenecks.slice(0, 3).map(b => ({ index: b.index, latency: b.latency, throughput: b.throughput })))}
  `;
}

function analyzeAll(args) {
  const latenciesStr = arg('--latencies', args) || '10,20,30,40,50,60,70,80,90,100';
  const latencies = latenciesStr.split(',').map(v => parseFloat(v)).filter(v => !isNaN(v));
  const throughputsStr = arg('--throughputs', args) || '100,95,90,85,80,75,70,65,60,55';
  const throughputs = throughputsStr.split(',').map(v => parseFloat(v)).filter(v => !isNaN(v));

  let output = '=== PerfScope Comprehensive Report ===\n\n';

  // Queueing
  output += '--- Queueing Theory ---\n';
  output += `M/M/1: ${JSON.stringify(advanced.mm1Queue(10, 20))}\n`;
  output += `M/M/c: ${JSON.stringify(advanced.mmcQueue(10, 20, 3))}\n\n`;

  // Statistics
  output += '--- Statistics ---\n';
  output += `Percentiles: ${JSON.stringify(advanced.allPercentiles(latencies))}\n`;
  output += `Distribution Fit: ${JSON.stringify(advanced.distributionFit(latencies))}\n`;
  output += `Knee Detection: ${JSON.stringify(advanced.kneeDetection(latencies))}\n\n`;

  // Information
  output += '--- Information Theory ---\n';
  output += `Latency Entropy: ${JSON.stringify(advanced.latencyEntropy(latencies))}\n`;
  output += `Mutual Information: ${advanced.mutualInformation(latencies, throughputs)}\n\n`;

  // Formal
  output += '--- Formal Methods ---\n';
  output += `SLA Compliance: ${JSON.stringify(advanced.slaCompliance(latencies, 100, 99))}\n`;
  output += `Invariants: ${JSON.stringify(advanced.checkInvariants({p99: 50, mean: 30}, {p99: {max: 100}, mean: {max: 50}}))}\n\n`;

  // Predictive
  output += '--- Predictive Analytics ---\n';
  output += `Performance: ${JSON.stringify(advanced.performancePrediction(latencies))}\n`;
  output += `Bottlenecks: ${JSON.stringify(advanced.bottleneckDetection(latencies, throughputs))}\n\n`;

  output += '=== End ===';

  return output;
}