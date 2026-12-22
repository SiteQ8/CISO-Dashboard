"""The figures behind the API.

They are samples of a fictional organization, read from website/data. To show your own figures, replace the
body of a function with a query to your source and keep the shape of what it returns.
"""
import json
import os
from pathlib import Path

DATA = Path(os.environ.get("DATA_DIR") or Path(__file__).resolve().parent.parent / "website" / "data")


def read(name):
    return json.loads((DATA / f"{name}.json").read_text(encoding="utf-8"))


def executive_kpis():
    # "sample": True keeps the sample note on the page. Return False once the figures are yours.
    return read("kpis")


def incident_trend(days=90):
    return read("incidents")[-days:]


def top_vulnerabilities(limit=12):
    return sorted(read("vulns_top"), key=lambda v: (v["exploited"], v["cvss"]), reverse=True)[:limit]


def compliance_scores():
    return read("compliance")


def patch_coverage():
    return read("patch_coverage")


def vendors():
    return read("thirdparty")


def top_alerts():
    return read("alerts_top")


def risk_register():
    return sorted(read("risk_register"), key=lambda r: r["score"], reverse=True)


def controls_coverage():
    csf = {c["domain"]: c["score"] for c in read("compliance") if c["framework"] == "NIST CSF 2.0"}
    return {"CIS Controls v8.1": {"Implemented": 12, "In Progress": 4, "Not Started": 2}, "NIST CSF 2.0": csf}
