"""Holt Garmin-Daten und schreibt sie im Format der Tri-Planer-App (GarminSnapshot).

Nutzung:
    python sync.py              # schreibt garmin.json
    python sync.py --days 21    # Aktivitäten der letzten 21 Tage

Beim ersten Lauf fragt das Skript ggf. nach dem MFA-Code. Danach werden
die Tokens in .tokens/ gespeichert und das Passwort wird nicht mehr gebraucht.
"""
from __future__ import annotations

import argparse
import json
import os
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Any

from garminconnect import Garmin

HERE = Path(__file__).resolve().parent
TOKEN_DIR = HERE / ".tokens"


def load_env() -> None:
    env = HERE / ".env"
    if not env.exists():
        return
    for line in env.read_text().splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip())


def connect() -> Garmin:
    load_env()
    TOKEN_DIR.mkdir(mode=0o700, exist_ok=True)
    client = Garmin(
        os.getenv("GARMIN_EMAIL"),
        os.getenv("GARMIN_PASSWORD"),
        prompt_mfa=lambda: input("Garmin MFA-Code: ").strip(),
    )
    client.login(str(TOKEN_DIR))
    return client


def safe(fn, *args, default=None):
    try:
        return fn(*args)
    except Exception as e:  # Einzelne fehlende Daten sollen den Sync nicht abbrechen
        print(f"  Hinweis: {fn.__name__} nicht verfügbar ({type(e).__name__})")
        return default


def dig(d: Any, *path, default=None):
    for p in path:
        if isinstance(d, dict):
            d = d.get(p)
        elif isinstance(d, list) and isinstance(p, int) and len(d) > p:
            d = d[p]
        else:
            return default
    return default if d is None else d


def sport_of(type_key: str) -> str:
    k = (type_key or "").lower()
    if "swim" in k:
        return "swim"
    if any(s in k for s in ("cycling", "biking", "bike", "ride", "virtual_ride")):
        return "bike"
    if "run" in k:
        return "run"
    if "strength" in k:
        return "strength"
    return "other"


def build_snapshot(client: Garmin, days: int = 14) -> dict:
    today = date.today().isoformat()

    stats = safe(client.get_stats, today, default={}) or {}
    sleep = safe(client.get_sleep_data, today, default={}) or {}
    hrv = safe(client.get_hrv_data, today, default={}) or {}
    readiness_list = safe(client.get_training_readiness, today, default=[]) or []
    readiness = readiness_list[0] if readiness_list else {}
    status = safe(client.get_training_status, today, default={}) or {}

    sleep_dto = dig(sleep, "dailySleepDTO", default={})
    sleep_sec = dig(sleep_dto, "sleepTimeSeconds")

    # Trainingsstatus: liegt je Gerät in latestTrainingStatusData
    ts_data = dig(status, "mostRecentTrainingStatus", "latestTrainingStatusData", default={}) or {}
    first_dev = next(iter(ts_data.values()), {}) if isinstance(ts_data, dict) else {}
    training_status = dig(first_dev, "trainingStatusFeedbackPhrase")
    vo2 = dig(status, "mostRecentVO2Max", "generic", "vo2MaxPreciseValue") or dig(
        status, "mostRecentVO2Max", "generic", "vo2MaxValue"
    )

    start = (date.today() - timedelta(days=days)).isoformat()
    raw_acts = safe(client.get_activities_by_date, start, today, default=[]) or []
    activities = []
    for a in raw_acts:
        activities.append(
            {
                "id": str(a.get("activityId")),
                "date": str(a.get("startTimeLocal", ""))[:10],
                "sport": sport_of(dig(a, "activityType", "typeKey", default="")),
                "name": a.get("activityName") or "Aktivität",
                "durationMin": round((a.get("duration") or 0) / 60, 1),
                "distanceKm": round((a.get("distance") or 0) / 1000, 2),
                "avgHr": round(a["averageHR"]) if a.get("averageHR") else None,
                "load": round(a["activityTrainingLoad"]) if a.get("activityTrainingLoad") else None,
            }
        )

    return {
        "updatedAt": datetime.now(timezone.utc).isoformat(),
        "source": "garmin",
        "today": {
            "date": today,
            "readiness": dig(readiness, "score"),
            "readinessLevel": dig(readiness, "level"),
            "bodyBattery": stats.get("bodyBatteryMostRecentValue"),
            "sleepScore": dig(sleep_dto, "sleepScores", "overall", "value"),
            "sleepHours": round(sleep_sec / 3600, 1) if sleep_sec else None,
            "hrv": dig(hrv, "hrvSummary", "lastNightAvg"),
            "hrvStatus": dig(hrv, "hrvSummary", "status"),
            "restingHr": stats.get("restingHeartRate"),
            "steps": stats.get("totalSteps"),
            "stress": stats.get("averageStressLevel"),
        },
        "activities": activities,
        "trainingStatus": training_status,
        "vo2max": vo2,
    }


def main() -> None:
    ap = argparse.ArgumentParser(description="Garmin → Tri Planer")
    ap.add_argument("--days", type=int, default=14)
    ap.add_argument("--out", default=str(HERE / "garmin.json"))
    args = ap.parse_args()
    snap = build_snapshot(connect(), args.days)
    Path(args.out).write_text(json.dumps(snap, ensure_ascii=False, indent=2))
    print(f"Gespeichert: {args.out} ({len(snap['activities'])} Aktivitäten)")


if __name__ == "__main__":
    main()
