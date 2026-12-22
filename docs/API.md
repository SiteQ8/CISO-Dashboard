# API

Every endpoint answers `GET` with JSON. The dates are ISO dates and the shares are numbers from 0 to 1.

| Endpoint | Returns |
| --- | --- |
| `/health` | `{"status": "ok"}`. The page asks it first to know whether the API is there |
| `/kpis` | The figures of the first tile, see below |
| `/incidents?days=90` | One row a day: `date`, `incidents`, `critical`, `high`, `medium`, `low`, `mttr_hours`. From 1 to 366 days |
| `/vulns/top?limit=12` | `asset`, `cve`, `cvss`, `exploited`, `age_days`, `owner`, `status`. From 1 to 100 rows |
| `/alerts/top` | `rule`, `last_24h`, `last_7d`, `criticality` |
| `/patch/coverage` | One row a month: `month`, `coverage` |
| `/thirdparty` | `vendor`, `tier`, `risk_score`, `issues_open`, `sla_breaches`, `last_assessed` |
| `/compliance` | One row for each part of a framework: `framework`, `domain`, `score` |
| `/risk/register` | `risk_id`, `title`, `owner`, `likelihood`, `impact`, `score`, `status`, `target_date` |
| `/controls` | The CIS Controls counted by state and the score of each NIST CSF 2.0 function. The page does not use it |
| `/metrics` | `/kpis`, `/incidents` and `/controls` in one answer |

`/kpis` returns:

```json
{
  "sample": true,
  "overall_risk": 0.32,
  "open_findings": 124,
  "critical_open": 7,
  "patch_sla_compliance": 0.91,
  "mean_time_to_detect_hours": 4.8,
  "mean_time_to_respond_hours": 7.4,
  "last_updated": "2026-12-20T06:00:00Z"
}
```

FastAPI also serves a page for trying each endpoint, at http://localhost:8000/docs.
