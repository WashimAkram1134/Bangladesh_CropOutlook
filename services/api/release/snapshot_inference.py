"""Read-only forecast-snapshot inference for Washim's Thesis EXP_36.

This reads a previously validated EXP_35 forecast table. It DOES NOT fit
SARIMA, reforecast future months, or substitute user-entered cultivated
area into Random Forest features. New monthly observations or planning
seasons require a new EXP_34/35 run and a new release.
"""
from __future__ import annotations
from datetime import date, datetime, timedelta
from math import ceil
from pathlib import Path
from zoneinfo import ZoneInfo
import json
import re
import pandas as pd

CROP_SEASON = {
    "Aus Rice": "Kharif-I", "Jute": "Kharif-I",
    "Aman Rice": "Kharif-II",
    "Boro Rice": "Rabi", "Potato": "Rabi", "Wheat": "Rabi",
}
SEASON_CROPS = {
    "Kharif-I": ("Aus Rice", "Jute"),
    "Kharif-II": ("Aman Rice",),
    "Rabi": ("Boro Rice", "Potato", "Wheat"),
}
ALIASES = {
    "barisal": "barishal", "bogra": "bogura",
    "chittagong": "chattogram", "comilla": "cumilla",
    "jessore": "jashore", "jhalokati": "jhalakathi",
    "jhalokathi": "jhalakathi", "khagrachhari": "khagrachari",
    "maulvibazar": "moulvibazar", "netrakona": "netrokona",
    "nawabganj": "chapainawabganj", "brahamanbaria": "brahmanbaria",
}


def norm_name(value):
    text = str(value).strip().lower()
    text = re.sub(r"\b(district|zila|zilla)\b", "", text)
    key = re.sub(r"[^a-z0-9]", "", text)
    return ALIASES.get(key, key)


def planning_seasons(day=None):
    """Three consecutive planning seasons with 70% calendar rollover."""
    if day is None:
        day = datetime.now(ZoneInfo("Asia/Dhaka")).date()
    if isinstance(day, str):
        day = date.fromisoformat(day)
    windows = []
    for year in range(day.year - 2, day.year + 5):
        windows.extend([
            ("Kharif-I", year, date(year, 3, 15), date(year, 7, 15)),
            ("Kharif-II", year, date(year, 7, 15), date(year, 10, 15)),
            ("Rabi", year, date(year, 10, 15), date(year + 1, 3, 15)),
        ])
    windows.sort(key=lambda x: x[2])
    current = [i for i, (_, _, start, end) in enumerate(windows)
               if start <= day < end]
    if len(current) != 1:
        raise ValueError("Planning date did not resolve to one season")
    idx = current[0]
    _, _, start, end = windows[idx]
    roll = start + timedelta(days=ceil(0.70 * (end - start).days))
    if day >= roll:
        idx += 1
    selected = windows[idx:idx + 3]
    if len(selected) != 3:
        raise ValueError("Could not resolve three planning seasons")
    output = []
    for rank, (season, year, start, end) in enumerate(selected, 1):
        label = (f"Rabi {year}–{str(year + 1)[-2:]}" if season == "Rabi"
                 else f"{season} {year}")
        output.append({
            "Planning_Order": rank, "Season": season,
            "Target_Year_Start": year, "Season_Label": label,
            "Window_Start": str(start), "Window_End_Exclusive": str(end),
            "Crops": list(SEASON_CROPS[season]),
        })
    return output


def bool_value(v):
    if isinstance(v, bool):
        return v
    if str(v).strip().lower() in {"true", "1"}:
        return True
    if str(v).strip().lower() in {"false", "0"}:
        return False
    raise ValueError(f"Unrecognized boolean value: {v!r}")


class ForecastSnapshot:
    """A validated, fixed forecast snapshot (NOT a live SARIMA engine)."""

    def __init__(self, release_dir):
        self.path = Path(release_dir)
        self.contract = json.loads(
            (self.path / "deployment_contract.json").read_text(encoding="utf-8")
        )
        self.data = pd.read_csv(
            self.path / "forecasts" / "national_384_predictions.csv"
        )
        if len(self.data) != 384 or self.data.District.nunique() != 64:
            raise ValueError("Invalid national forecast table")
        if self.data[["District", "Crop", "Display_Season"]].duplicated().any():
            raise ValueError("Duplicated district/crop/season forecast")
        self.districts = sorted(self.data.District.unique().tolist())
        self.index = {norm_name(x): x for x in self.districts}
        if len(self.index) != 64:
            raise ValueError("Ambiguous normalized district names")
        self.snapshot_labels = sorted(self.data.Display_Season.unique().tolist())
        if sorted(self.contract["snapshot_season_labels"]) != self.snapshot_labels:
            raise ValueError("Forecast table doesn't match release contract")

    def status(self, on_date=None):
        selected = planning_seasons(on_date)
        expected = sorted(x["Season_Label"] for x in selected)
        current = expected == self.snapshot_labels
        return {
            "snapshot_date": self.contract["forecast_planning_date"],
            "forecast_as_of_month": self.contract["forecast_as_of_month"],
            "snapshot_seasons": self.snapshot_labels,
            "current_planning_seasons": expected,
            "matches_current_season_window": current,
            "refresh_required": not current,
            "release_status": self.contract["release_status"],
            "note": "Fixed forecast snapshot; not automatically recalculated from new observations",
        }

    def predict(self, district, crop, user_area_ha=None,
                on_date=None, allow_stale_snapshot=False):
        if not allow_stale_snapshot and not self.status(on_date)["matches_current_season_window"]:
            raise RuntimeError(
                "The stored forecast season is no longer the current planning season. "
                "Regenerate EXP_34/35, then build a new EXP_36 release; "
                "or request a clearly labelled historical snapshot."
            )
        key = norm_name(district)
        if key not in self.index:
            raise ValueError(f"Unknown district: {district}")
        if crop not in CROP_SEASON:
            raise ValueError(f"Unknown crop: {crop}")
        row = self.data.loc[
            (self.data.District == self.index[key]) & (self.data.Crop == crop)
        ]
        if len(row) != 1:
            raise ValueError(f"Missing unique forecast for {district}/{crop}")
        r = row.iloc[0]
        yhat = float(r.Predicted_Yield_t_ha)
        district_area = float(r.Latest_District_Area_Hectares)
        if user_area_ha is not None:
            user_area_ha = float(user_area_ha)
            if not (0 < user_area_ha < float("inf")):
                raise ValueError("User area must be a finite positive number of hectares")
        zero_area = bool_value(r.Reported_Zero_District_Area)
        warnings = []
        if zero_area:
            warnings.append("No reported district crop area; yield is hypothetical if cultivated")
        if bool_value(r.Provisional_Stale_Lag):
            warnings.append("Latest BBS crop-yield lag is older than one year")
        if bool_value(r.Long_Horizon_Warning):
            warnings.append("Long lead time: recheck when new monthly observations arrive")
        if allow_stale_snapshot and not self.status(on_date)["matches_current_season_window"]:
            warnings.append("HISTORICAL SNAPSHOT, NOT A CURRENT FORECAST")
        return {
            "district": self.index[key], "crop": crop,
            "season": str(r.Display_Season),
            "prediction_yield_t_ha": yhat,
            "assumed_district_area_ha": district_area,
            "estimated_district_production_tonnes": yhat * district_area,
            "user_area_ha": user_area_ha,
            "estimated_user_production_tonnes": (
                yhat * user_area_ha if user_area_ha is not None else None
            ),
            "forecast_as_of_month": self.contract["forecast_as_of_month"],
            "max_sarima_lead_months": int(r.Max_Monthly_Forecast_Horizon),
            "recheck_recommendation": str(r.Recheck_Recommendation),
            "warnings": warnings,
            "district_area_assumption": "Latest reported BBS district-crop area carried forward",
            "user_area_rule": "User area multiplies predicted yield after RF; it is not an RF input",
        }

    def district_forecasts(self, district, user_area_ha=None,
                           on_date=None, allow_stale_snapshot=False):
        return [self.predict(district, crop, user_area_ha, on_date, allow_stale_snapshot)
                for crop in CROP_SEASON]
