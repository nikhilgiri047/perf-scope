<div align="center">
  <img src="docs/banner.svg" alt="PerfScope banner" width="100%" />
</div>

<p align="center">
  <a href="https://github.com/nikhilgiri047/perf-scope/actions/workflows/ci.yml"><img src="https://github.com/nikhilgiri047/perf-scope/actions/workflows/ci.yml/badge.svg" alt="CI status" /></a>
  <a href="https://github.com/nikhilgiri047/perf-scope/releases"><img src="https://img.shields.io/github/v/release/nikhilgiri047/perf-scope?color=7c3aed&label=release" alt="Latest release" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-22c55e.svg" alt="MIT license" /></a>
  <img src="https://img.shields.io/badge/runtime-Node.js%2018%2B-339933?logo=node.js&logoColor=white" alt="Node.js 18+" />
  <a href="https://github.com/nikhilgiri047/perf-scope/stargazers"><img src="https://img.shields.io/github/stars/nikhilgiri047/perf-scope?style=social" alt="GitHub stars" /></a>
</p>

<h3 align="center">A performance workbench built on queueing theory, statistics, and information theory.</h3>

<p align="center">Offline performance analysis workbench: queueing theory, statistical analysis, information theory, formal methods, and predictive analytics.</p>

<p align="center">
  <a href="#quick-start"><strong>Quick start</strong></a> &middot;
  <a href="#key-features"><strong>Features</strong></a> &middot;
  <a href="#how-it-works"><strong>How it works</strong></a> &middot;
  <a href="https://github.com/nikhilgiri047/perf-scope/discussions"><strong>Discussions</strong></a>
</p>

<p align="center">
  <img src="docs/screenshots/overview.png" alt="PerfScope dashboard" width="100%" />
</p>

## Why PerfScope?

Most performance tools need cloud accounts, heavy agents, or language-specific setup. PerfScope runs offline, has zero runtime dependencies, and combines queueing theory, statistical methods, information theory, and formal methods to explain performance instead of just charting it.

| | PerfScope | Typical alternative |
| --- | :---: | :---: |
| Queueing models built in | Yes | No |
| Coordinated-omission correction | Yes | Rarely |
| Runs offline with zero dependencies | Yes | Cloud APM |

## Who it's for

- Performance engineers analyzing latency data
- SREs validating SLAs and thresholds
- Teams forecasting capacity and bottlenecks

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

```bash
npm install
npm test
npm start
```

A local dashboard opens on port 3000 with queueing, statistics, and prediction sections.

## Usage

```bash
node src/cli.js analyze --section queueing
node src/cli.js analyze --section formal
```

## How it works

The analysis is deterministic and explainable. Core building blocks:

- M/M/1, M/M/c, M/G/1 queue models
- Percentiles and coordinated-omission correction
- Entropy and mutual information of latency

Every result is computed locally. No cloud calls, no telemetry, no hidden heuristics.

## Documentation

- [PRIOR_ART.md](PRIOR_ART.md) — prior art and where this project adds value
- [SECURITY.md](SECURITY.md) — how to report a vulnerability
- [CONTRIBUTING.md](CONTRIBUTING.md) — development setup and pull request rules
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) — community standards

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first, run the test suite, and keep changes focused.

## License

MIT &copy; [nikhilgiri047](https://github.com/nikhilgiri047/perf-scope). See [LICENSE](LICENSE).
