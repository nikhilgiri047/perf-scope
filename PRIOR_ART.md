# Prior Art and Gap Analysis: PerfScope

PerfScope sits next to established tools in this space. This page describes what common
alternatives cover and where PerfScope adds value.

## Capability comparison

| Capability | PerfScope | Typical alternative |
| --- | :---: | :---: |
| Queueing models built in | Yes | No |
| Coordinated-omission correction | Yes | Rarely |
| Runs offline with zero dependencies | Yes | Cloud APM |

## The gap this project closes

Most performance tools need cloud accounts, heavy agents, or language-specific setup. PerfScope runs offline, has zero runtime dependencies, and combines queueing theory, statistical methods, information theory, and formal methods to explain performance instead of just charting it.

## What is intentionally out of scope

- No hosted service, user accounts, or cloud sync.
- No telemetry: all analysis runs locally on your machine.
- Input formats and languages are limited to those listed in the README.

## Status

This gap analysis is reviewed with each release. Comments and corrections are welcome in
[Discussions](https://github.com/nikhilgiri047/perf-scope/discussions).
