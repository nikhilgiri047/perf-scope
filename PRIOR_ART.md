# Prior Art & Gap Analysis

## Existing Tools

- **wrk** - Load testing only, no analysis
- **k6** - Requires cloud for full features
- **JMeter** - Heavy Java runtime, complex setup
- **Gatling** - Scala-based, steep learning curve
- **Apache Benchmark (ab)** - Limited metrics, no queueing theory

## Gaps Addressed

1. **Zero dependencies** - No external runtime dependencies, pure Node.js
2. **Offline-first** - Works without internet or cloud accounts
3. **Queueing theory** - M/M/1, M/M/c, M/G/1 models with formal analysis
4. **Statistical methods** - Percentiles (p50-p999), coordinated omission correction, knee detection
5. **Information theory** - Entropy-based variability, mutual information
6. **Formal methods** - SLA compliance, threshold invariant checking
7. **Predictive analytics** - Performance prediction, bottleneck detection

## Differentiation

perf-scope combines queueing theory, statistical methods, information theory, and formal methods into a unified performance analysis tool, all running offline with zero dependencies. Unlike load testers that only measure, perf-scope provides deep theoretical analysis of performance characteristics.