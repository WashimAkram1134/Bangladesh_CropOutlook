"""Optional FastAPI wrapper for a frozen EXP_36 forecast snapshot.
Start from the release directory:
  pip install fastapi uvicorn pandas
  uvicorn serve_api:app --host 0.0.0.0 --port 8000
"""
from pathlib import Path
from fastapi import FastAPI, HTTPException, Query
from snapshot_inference import ForecastSnapshot, planning_seasons

snapshot = ForecastSnapshot(Path(__file__).resolve().parent)
app = FastAPI(title="Washim Thesis: Forecast Snapshot API", version="1.0.0")

@app.get("/health")
def health():
    return snapshot.status()

@app.get("/seasons")
def seasons():
    return {"planning_seasons": planning_seasons(), "snapshot": snapshot.status()}

@app.get("/districts")
def districts():
    return {"districts": snapshot.districts}

@app.get("/forecast")
def forecast(
    district: str, crop: str,
    user_area_ha: float | None = Query(default=None, gt=0),
    allow_historical_snapshot: bool = False,
):
    try:
        return snapshot.predict(
            district, crop, user_area_ha=user_area_ha,
            allow_stale_snapshot=allow_historical_snapshot,
        )
    except RuntimeError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
