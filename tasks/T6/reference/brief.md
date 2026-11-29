# Logging library recommendation

**Recommendation: Logly (logly.md).** It is the closest fit but does not meet every requirement.

- Offline, MIT, structured JSON (logly.md); meets the offline and zero-cost needs (requirements.md).
- Throughput 120,000 lines/s (benchmarks.md), above the 50,000 target (requirements.md).
- Latest release 4.2.0 on 2026-02-10, so it is within 12 months (logly.md).
- Gap: Logly has no built-in rotation; the maintainers suggest logrotate (logly.md), which the team said it wants to avoid (requirements.md).

**Why not the others**

- Tracewell has built-in rotation (tracewell.md) but needs a cloud account and a paid licence, and contacts a licence server every 24 hours, stopping after 72 hours without contact (tracewell.md). That conflicts with the offline requirement (requirements.md).
- Plainlog is offline with rotation (plainlog.md), but its README advertises async writes while the changelog says async was removed in 3.0 (plainlog.md). Its last release was 2024-02-02 (plainlog.md) and its 30,000 lines/s was measured on an older version, 2.9.0 (benchmarks.md).

**Bottom line:** no library meets all five requirements. Logly fails only on rotation, so accept logrotate or revisit the requirement.
