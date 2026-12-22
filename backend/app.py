"""The API behind the dashboard. Every figure it serves comes from sample_metrics.py."""
import logging
import sys
from pathlib import Path

from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

try:
    import sample_metrics as source
except ModuleNotFoundError:  # started from another folder
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    import sample_metrics as source

log = logging.getLogger("ciso-dashboard")
app = FastAPI(title="CISO Dashboard API", version="0.2.0")

# the page is served on port 8080, so the browser asks for permission to read this port
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8080", "http://127.0.0.1:8080"],
    allow_methods=["GET"],
)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/metrics")
def metrics():
    return {
        "kpis": source.executive_kpis(),
        "incidents": source.incident_trend(),
        "controls": source.controls_coverage(),
    }


@app.get("/kpis")
def kpis():
    return source.executive_kpis()


@app.get("/incidents")
def incidents(days: int = Query(90, ge=1, le=366)):
    return source.incident_trend(days)


@app.get("/vulns/top")
def vulnerabilities(limit: int = Query(12, ge=1, le=100)):
    return source.top_vulnerabilities(limit)


@app.get("/compliance")
def compliance():
    return source.compliance_scores()


@app.get("/patch/coverage")
def patches():
    return source.patch_coverage()


@app.get("/thirdparty")
def thirdparty():
    return source.vendors()


@app.get("/alerts/top")
def alerts():
    return source.top_alerts()


@app.get("/risk/register")
def risks():
    return source.risk_register()


@app.get("/controls")
def controls():
    return source.controls_coverage()


@app.exception_handler(Exception)
def failed(request, exc):
    # the details go to the log, not to whoever asked
    log.exception("%s failed", request.url.path, exc_info=exc)
    return JSONResponse(status_code=500, content={"error": "The figures could not be read."})
