# Washim Thesis — Final Model Bundle (EXP36_20261016T035235Z_5543b2fe)

## What is inside
- `models/rf_yield_pipeline.joblib`: fitted Random Forest **plus preprocessing** from EXP_34/35; no retraining was done here.
- `forecasts/national_384_predictions.csv`: **fixed** three-season snapshot for 2026-10-15.
- `forecasts/national_six_crop_summary.csv`: district-area-based national production estimates.
- `audits/`: monthly observed-vs-SARIMA values, 320 converged operational SARIMA fits, historical EVI repairs and zero areas.
- `evaluation/`: chronological RF **observed-input** checks and sampled SARIMA horizon checks.
- `inputs/`: SHA-verified historical input snapshots (when COPY_SOURCE_DATA was enabled).
- `snapshot_inference.py`: district/crop/yield/production query against the saved 384 forecasts; user area is a post-model multiplier.
- `serve_api.py`: optional read-only FastAPI interface.
- `deployment_contract.json`: versioned metadata and publication limitations.

## Example: query the saved snapshot
```python
from snapshot_inference import ForecastSnapshot
engine = ForecastSnapshot('.')
print(engine.status())
print(engine.predict('Dinajpur','Boro Rice',user_area_ha=1.0))
```

## Optional API
Install packages from `requirements.txt` and run from the release directory:
```
uvicorn serve_api:app --host 0.0.0.0 --port 8000
```
Then: `/health`, `/seasons`, `/districts`, `/forecast?district=Dinajpur&crop=Boro%20Rice&user_area_ha=1`.
If the snapshot season window is out of date, `/forecast` returns 409; regenerate the entire forecasting pipeline.

## Refresh / retrain policy
- New satellite/ERA5 data or BBS observations **do not automatically update** this saved snapshot.
- Rerun EXP_34 + EXP_35 with the actual new observations and regenerate 320 SARIMA forecasts + 384 yield predictions.
- Then rerun EXP_36, compare its diagnostics with the previous release, and explicitly promote a new version.
- This bundle does NOT contain 320 serialized SARIMA state-space objects; its SARIMA outputs are forecast tables and fit diagnostics.

## Research limitations
- RF chronological 2024/2025 metrics use observed environmental inputs; do not describe them as full operational yield forecasting error.
- SARIMA 6/8/11/14-month historical MAEs were calculated for a sample of eight districts and are reported in their native units.
- Production assumes latest historical district crop area carries forward; BBS data for some crops are stale.
- Zero reported crop area implies zero forecast district production **only under the unchanged-area assumption**, not zero biological yield potential.
- Future-season long-horizon outputs are provisional. Seasonal calendar windows are day-specific UI choices, but RF features are month-level aggregates.
- For any future seasons after a 70%-rollover, generate a new snapshot; don't relabel old forecasts.

**Release status**: verified research/deployment *candidate*, not automatically promoted.
