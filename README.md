# perf-scope

> **Most performance tools show you charts. PerfScope shows you the math.**

Offline performance analysis workbench: queueing theory, statistical analysis, information theory, formal methods, and predictive analytics. Zero dependencies. Runs entirely offline.

**Who it's for:** performance engineers analyzing latency data, SREs validating SLAs and thresholds, and teams forecasting capacity and bottlenecks.

<p align="center">
  <a href="https://github.com/nikhilgiri047/perf-scope/actions/workflows/ci.yml"><img src="https://github.com/nikhilgiri047/perf-scope/actions/workflows/ci.yml/badge.svg" alt="CI status" /></a>
  <a href="https://github.com/nikhilgiri047/perf-scope/releases"><img src="https://img.shields.io/github/v/release/nikhilgiri047/perf-scope?color=7c3aed&label=release" alt="Latest release" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-22c55e.svg" alt="MIT license" /></a>
  <img src="https://img.shields.io/badge/runtime-Node.js%2018%2B-339933?logo=node.js&logoColor=white" alt="Node.js 18+" />
  <img src="https://img.shields.io/badge/dependencies-zero-0ea5e9" alt="Zero dependencies" />
</p>

<p align="center">
  <img src="docs/screenshots/overview.png" alt="PerfScope dashboard: queueing models, statistics, and predictions" width="100%" />
</p>

### The 5 analysis domains

Analyze your performance data and receive:

- **Queueing theory** — M/M/1, M/M/c, M/G/1 models with invariant checks
- **Statistics** — percentiles p50-p999, coordinated-omission correction, knee detection, distribution fitting
- **Information theory** — Shannon entropy of latency distributions and mutual information between metrics
- **Formal methods** — SLA compliance and threshold invariant verification
- **Predictive analytics** — trend prediction, bottleneck detection, degradation analysis

### What you'll get

Analyze your performance and receive:

- **Queueing models** — M/M/1, M/M/c, M/G/1 with invariant checks
- **Coordinated-omission-corrected percentiles** — p50 through p999
- **Knee detection** — automatic concurrency limit where latency degrades
- **Shannon entropy** — of latency distributions
- **Mutual information** — between metrics
- **SLA compliance** — and threshold invariant verification
- **Trend prediction** — and bottleneck detection
- **Degradation analysis** — over time
- **JSON and text output**
- **Interactive dashboard and CLI**
- **Zero runtime dependencies**

## Contents

- [Why perf-scope?](#why-perf-scope)
- [Key features](#key-features)
- [Quick start](#quick-start)
- [Example output](#example-output)
- [The 5 analysis domains](#the-5-analysis-domains)
- [How it works](#how-it-works)
- [API](#api)
- [Dashboard](#dashboard)
- [Limitations](#limitations)
- [Documentation](#documentation)
- [FAQ](#faq)
- [Getting help](#getting-help)
- [Contributing](#contributing)
- [License](#license)
- [Roadmap](#roadmap)

## Why perf-scope?

Most performance tools need cloud accounts, heavy agents, or language-specific setup. PerfScope runs offline, has zero runtime dependencies, and combines queueing theory, statistical methods, information theory, and formal methods to explain performance instead of just charting it.

| | PerfScope | Typical alternative |
| --- | :---: | :---: |
| Queueing models built in | Yes | No |
| Coordinated-omission correction | Yes | Rarely |
| Runs offline with zero dependencies | Yes | Cloud APM |
| Shannon entropy and mutual information | Yes | No |

## Key features

- Queueing theory: M/M/1, M/M/c, and M/G/1 models with invariant checks
- Statistics: percentiles p50-p999, coordinated-omission correction, knee detection, distribution fitting
- Information theory: Shannon entropy of latency distributions and mutual information between metrics
- Formal methods: SLA compliance and threshold invariant verification
- Predictive analytics: trend prediction, bottleneck detection, degradation analysis
- Zero runtime dependencies, JSON and text output
- Interactive dashboard and CLI

## Quick start

**Requirements:** Node.js 18+. Zero runtime dependencies.

1. Install:

   ```bash
   npm install
   ```

2. Start the dashboard:

   ```bash
   npm start
   ```

   A local dashboard opens on port 3000 with queueing, statistics, and prediction sections.

3. Run analysis:

   ```bash
   node src/cli.js analyze --section queueing
   node src/cli.js analyze --section formal
   ```

## Example output

```
PerfScope v1.0.0
Data: 10,000 latency samples

Queueing analysis:
  Model: M/M/1
  Arrival rate (λ): 50 req/s
  Service rate (μ): 80 req/s
  Utilization (ρ): 0.625
  Expected wait: 25ms
  Expected queue length: 1.67

Statistics:
  p50: 12ms, p95: 45ms, p99: 89ms, p999: 234ms
  Knee at: 65 concurrent users
  Distribution: log-normal (μ=2.48, σ=0.8)

Information theory:
  Shannon entropy: 3.2 bits
  Mutual info (latency, CPU): 0.85 bits

Formal methods:
  SLA (p99 < 100ms): ✅ PASS (actual: 89ms)
  SLA (p999 < 500ms): ✅ PASS (actual: 234ms)

Prediction:
  Trend: +2ms/hour (increasing)
  Bottleneck: database (78% of latency)
  Degradation: stable
```

## The 5 analysis domains

**Queueing theory** — M/M/1, M/M/c, M/G/1 models with invariant checks. Predict wait times and queue lengths from arrival and service rates.

**Statistics** — percentiles p50-p999, coordinated-omission correction, knee detection, distribution fitting. Get honest percentile data.

**Information theory** — Shannon entropy of latency distributions and mutual information between metrics. Measure uncertainty and correlation.

**Formal methods** — SLA compliance and threshold invariant verification. Check if your system meets its SLA commitments.

**Predictive analytics** — trend prediction, bottleneck detection, degradation analysis. Forecast future performance.

## How it works

The analysis is deterministic and explainable. Core building blocks:

- M/M/1, M/M/c, M/G/1 queue models
- Percentiles and coordinated-omission correction
- Entropy and mutual information of latency
- SLA compliance and threshold verification

Every result is computed locally. No cloud calls, no telemetry, no hidden heuristics.

## API

```js
import { analyzeQueueing, getPercentiles, getEntropy, checkSLA, predict } from 'perf-scope';

const queue = analyzeQueueing({ arrivalRate: 50, serviceRate: 80 });
console.log(queue.utilization, queue.expectedWait, queue.expectedQueueLength);

const percentiles = getPercentiles(latencies);
console.log(percentiles.p50, percentiles.p95, percentiles.p99, percentiles.p999);

const entropy = getEntropy(latencies);
console.log(entropy.shannon, entropy.mutualInfo);

const sla = checkSLA(percentiles, { p99: 100, p999: 500 });
console.log(sla.passed, sla.failed);

const prediction = predict(latencies);
console.log(prediction.trend, prediction.bottleneck, prediction.degradation);
```

Advanced helpers are available on the same instance: `getKnee, getDistribution, getMutualInfo, getTrend, getBottleneck`.

## Dashboard

The local dashboard (`ui/dashboard.html`) shows queueing, statistics, and prediction sections. It supports light and dark themes. It runs fully offline: no CDNs, no network calls.

## Limitations

- Input must be latency samples or arrival/service rates.
- Queueing models assume steady-state; transient behavior is not modeled.
- Coordinated-omission correction assumes constant request rate.
- The dashboard shows sample data; load your own data to see real numbers.

## Documentation

- [PRIOR_ART.md](PRIOR_ART.md) — prior art and where this project adds value
- [SECURITY.md](SECURITY.md) — how to report a vulnerability
- [CONTRIBUTING.md](CONTRIBUTING.md) — development setup and pull request rules
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) — community standards

## FAQ

**Does it run in a browser?** The dashboard is plain HTML/CSS/JS and works offline. The perf-scope engine runs on Node.js.

**Can I use it in CI?** Yes. Call the API functions in a Node script and fail the build on SLA violations.

**Does it send data anywhere?** No. All computation runs on your machine.

**Why not just use a cloud APM?** Cloud APM needs an account and sends data externally. PerfScope runs offline with zero dependencies.

## Getting help

- Open an [issue](https://github.com/nikhilgiri047/perf-scope/issues) for bugs or feature requests.
- Start a [discussion](https://github.com/nikhilgiri047/perf-scope/discussions) for questions.
- See [SECURITY.md](SECURITY.md) to report a vulnerability privately.

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first, run the test suite, and keep changes focused.

```bash
npm install
npm test
```

## License

MIT &copy; [nikhilgiri047](https://github.com/nikhilgiri047/perf-scope). See [LICENSE](LICENSE). This project is free to use, modify, and distribute.

## Roadmap

- [ ] GitHub Action for CI performance checking
- [ ] More queueing models (M/M/c/K, M/G/1/N)
- [ ] VS Code extension with inline analysis
- [ ] More prediction algorithms

## Star this repo

If perf-scope helps you understand your performance, please star the repo. It helps others discover the project.

## Star history

<p align="center">
  <a href="https://star-history.com/#nikhilgiri047/perf-scope&Date"><img src="https://api.star-history.com/svg?repos=nikhilgiri047/perf-scope&type=Date" alt="Star history chart" width="600" /></a>
</p>
