# perf-scope

**Offline performance analysis workbench: queueing theory, statistical analysis, information theory, formal methods, and predictive analytics.**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero-blue.svg)](https://www.npmjs.com/)

## Quick Start

```bash
git clone https://github.com/nikhilgiri047/perf-scope.git
cd perf-scope
npm install && npm test
```

## Why It Exists

Most performance analysis tools require cloud accounts, heavy agents, or language-specific setup. **perf-scope** runs entirely offline, has zero runtime dependencies, and works on any Node.js 18+ environment. It combines queueing theory, statistical methods, information theory, and formal methods to provide comprehensive performance analysis without external services.

## Key Features

- **Queueing Theory**: M/M/1, M/M/c, M/G/1 queue models with invariant checking
- **Statistical Analysis**: Percentile calculation (p50-p999), coordinated omission correction, knee detection, distribution fitting (normal/exponential/uniform)
- **Information Theory**: Shannon entropy of latency distributions, mutual information between metrics
- **Formal Methods**: SLA compliance checking, threshold invariant verification
- **Predictive Analytics**: Performance trend prediction, bottleneck detection, degradation analysis
- **Zero Dependencies**: Pure Node.js, no external packages
- **Multi-format Output**: JSON, plain text, API responses
- **Offline-First**: No internet required, no cloud accounts

## Advanced Theoretical Features

- Queueing theory models with formal invariant checking
- Statistical distribution fitting and goodness assessment
- Entropy-based variability quantification
- SLA compliance with formal threshold checking
- Trend prediction using moving window analysis
- Coordinate omission correction for accurate latency measurement

## License

MIT © nikhilgiri047