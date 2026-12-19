'use strict';

const advanced = require('../src/advanced.js');

let passed = 0;
let failed = 0;

function assert(condition, name) {
  if (condition) { passed++; console.log(`  ✓ ${name}`); }
  else { failed++; console.log(`  ✗ ${name}`); }
}

console.log('=== Queueing Theory ===');
{
  const mm1 = advanced.mm1Queue(10, 20);
  assert(mm1.stable === true, 'M/M/1 stable');
  assert(mm1.utilization === 50, 'M/M/1 utilization = 50%');
  assert(mm1.avgInSystem > 0, 'M/M/1 avg in system > 0');
  assert(mm1.avgInQueue >= 0, 'M/M/1 avg in queue >= 0');

  const mmc = advanced.mmcQueue(10, 5, 3);
  assert(mmc.stable === true, 'M/M/c stable');
  assert(mmc.servers === 3, 'M/M/c servers = 3');

  const mg1 = advanced.mg1Queue(10, 20, 0.5);
  assert(mg1.stable === true, 'M/G/1 stable');
  assert(mg1.model === 'M/G/1', 'M/G/1 model name');
}

console.log('\n=== Statistical Methods ===');
{
  const values = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
  const p = advanced.percentile(values, 50);
  assert(p === 55, 'median percentile = 55');
  const all = advanced.allPercentiles(values);
  assert(all.p50 === 55, 'p50 = 55');
  assert(all.p90 > 0, 'p90 > 0');
  assert(all.p99 > 0, 'p99 > 0');
  assert(all.min === 10, 'min = 10');
  assert(all.max === 100, 'max = 100');

  const corrected = advanced.coordinatedOmissionCorrection([100, 200], 50);
  assert(corrected.length > 2, 'coordinated omission adds entries');

  const knee = advanced.kneeDetection([1, 2, 3, 10, 11, 12]);
  assert(knee.knee >= 0, 'knee detected');

  const fit = advanced.distributionFit(values);
  assert(['normal', 'exponential', 'uniform'].includes(fit.bestFit), 'valid best fit');
}

console.log('\n=== Information Theory ===');
{
  const latencies = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
  const le = advanced.latencyEntropy(latencies);
  assert(le.entropy >= 0, 'latency entropy >= 0');
  assert(le.normalizedEntropy >= 0 && le.normalizedEntropy <= 1, 'normalized entropy in 0-1');
  assert(['high variability', 'moderate variability', 'low variability'].includes(le.interpretation), 'valid interpretation');

  const mi = advanced.mutualInformation(latencies, latencies.map(v => v * 2));
  assert(mi >= 0, 'mutual information >= 0');
}

console.log('\n=== Formal Methods ===');
{
  const latencies = [10, 20, 30, 40, 50];
  const sla = advanced.slaCompliance(latencies, 100, 99);
  assert(sla.compliant === true, 'SLA compliant');
  assert(sla.status === 'COMPLIANT', 'SLA status COMPLIANT');
  assert(sla.violations === 0, 'no SLA violations');

  const inv = advanced.checkInvariants({ p99: 50, mean: 30 }, { p99: { max: 100 }, mean: { max: 50 } });
  assert(inv.verified === true, 'invariants verified');
}

console.log('\n=== Predictive Analytics ===');
{
  const latencies = [10, 12, 15, 18, 22, 28, 35, 45, 58, 75];
  const pred = advanced.performancePrediction(latencies);
  assert(['degrading', 'improving', 'stable', 'insufficient_data'].includes(pred.prediction), 'valid prediction');

  const bn = advanced.bottleneckDetection(latencies, latencies.map(v => 100 / v));
  assert(bn.bottlenecks.length > 0, 'bottlenecks detected');
  assert(bn.total === latencies.length, 'bottleneck total matches');
}

console.log('\n=== Graph Theory ===');
{
  const graph = new Map([['api', ['db', 'cache']], ['db', ['storage']], ['cache', []], ['storage', []]]);
  const impact = advanced.dependencyImpact(graph, 10);
  assert(impact.has('api'), 'impact has api');
  assert(impact.get('api').impact > 0, 'api impact > 0');
}

console.log('\n=== Comprehensive Report ===');
{
  const latencies = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
  const throughputs = [100, 95, 90, 85, 80, 75, 70, 65, 60, 55];
  const report = advanced.generatePerformanceReport({ latencies, throughputs, arrivalRate: 10, serviceRate: 20, slaThreshold: 100 });
  assert(typeof report === 'object', 'report is object');
  assert(report.sampleCount === 10, 'sample count = 10');
  assert(report.queueing.mm1.stable === true, 'mm1 stable');
  assert(report.statistics.percentiles.p50 > 0, 'p50 > 0');
  assert(report.formal.sla.compliant === true, 'SLA compliant');
}

console.log(`\n=== Results: ${passed} passed, ${failed} failed ===`);
process.exit(failed > 0 ? 1 : 0);