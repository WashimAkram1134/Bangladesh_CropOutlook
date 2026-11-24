# 🚀 Bangladesh Crop Outlook — Production Deployment Guide

This project follows the modern cloud-native deployment pattern established in **RentHub**:
* **Frontend**: Hosted on **Vercel** (`https://<your-project>.vercel.app`) with Next.js edge caching and global CDN.
* **Backend**: Hosted on **Render** (or Koyeb / Railway) running Python FastAPI with Uvicorn.
* **Keep-Alive Service**: Automated self-ping background worker to keep Render's free tier active.
* **Container Alternative**: Single-server production deployment via **Docker & Docker Compose**.

---

## 🏗️ Architecture

```
                                  ┌─────────────────────────────┐
                                  │   Vercel Global Edge CDN    │
                                  │  Next.js 16 (apps/web)      │
                                  │  https://your-app.vercel.app│
                                  └──────────────┬──────────────┘
                                                 │
                                        API Calls│ (NEXT_PUBLIC_API_URL)
                                                 ▼
┌─────────────────────────────┐   ┌─────────────────────────────┐
│  Render Keep-Alive Worker   │──▶│     Render Web Service      │
│  (Pings /health every 10m)  │   │  FastAPI (services/api)     │
└─────────────────────────────┘   │  https://your-api.onrender  │
                                  └──────────────┬──────────────┘
                                                 │ Reads
                                                 ▼
                                  ┌─────────────────────────────┐
                                  │    Active TabPFN Release    │
                                  │ (national_384_predictions)  │
                                  └─────────────────────────────┘
```

---

## 1. 🌐 Frontend Deployment (Vercel)

### Step 1: Import Project to Vercel
1. Go to [Vercel Dashboard](https://vercel.com/dashboard) and click **Add New…** → **Project**.
2. Select your GitHub repository: `WashimAkram1134/Bangladesh_CropOutlook`.

### Step 2: Configure Monorepo Settings
* **Framework Preset**: `Next.js`
* **Root Directory**: Click `Edit` and select **`apps/web`**.
* **Build Command**: `next build` (Default)
* **Output Directory**: `.next` (Default)
* **Install Command**: `npm install` (Default)

### Step 3: Add Environment Variables
Add the following in the Vercel project settings:

| Name | Example Value | Description |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `https://bangladesh-crop-outlook-api.onrender.com` | Public URL of your deployed Render backend |

### Step 4: Deploy
Click **Deploy**. Vercel will build the frontend and provide a live URL (`https://bangladesh-crop-outlook.vercel.app`).

---

## 2. 📡 Backend Deployment (Render)

### Option A: Using Blueprint (`render.yaml` — 1-Click)
1. In the [Render Dashboard](https://dashboard.render.com/), click **New +** → **Blueprint**.
2. Connect `WashimAkram1134/Bangladesh_CropOutlook`.
3. Render reads `render.yaml` automatically and configures the service.
4. Set `SELF_PING_URL` to your service URL: `https://<service-name>.onrender.com/health`.

### Option B: Manual Web Service Setup
1. In the [Render Dashboard](https://dashboard.render.com/), click **New +** → **Web Service**.
2. Connect `WashimAkram1134/Bangladesh_CropOutlook`.
3. Set the following parameters:
   * **Name**: `bangladesh-crop-outlook-api`
   * **Region**: `Singapore` (or Frankfurt / Oregon)
   * **Branch**: `main`
   * **Root Directory**: Leave blank (repo root) or `services/api`
   * **Runtime**: `Python 3`
   * **Build Command**: `pip install -r services/api/requirements.txt`
   * **Start Command**: `cd services/api && uvicorn main:app --host 0.0.0.0 --port $PORT`
4. Add Environment Variables:
   | Key | Value |
   |---|---|
   | `PYTHON_VERSION` | `3.11.9` |
   | `EXP36_RELEASE_DIR` | `private/exp_36_release/EXP36_20261016T035235Z_5543b2fe` |
   | `SELF_PING_URL` | `https://bangladesh-crop-outlook-api.onrender.com/health` |
   | `SELF_PING_INTERVAL_MINUTES` | `10` |
5. Click **Create Web Service**.

### 🔄 Keep-Alive Worker
Render's free tier spins down after 15 minutes of inactivity. The built-in worker ([keep_alive.py](file:///Users/washimakram/Desktop/Bangladesh_CropOutlook/services/api/keep_alive.py)) automatically sends a lightweight HTTP ping to `SELF_PING_URL` every 10 minutes, keeping the instance warm 24/7.

---

## 3. 🐳 Self-Hosted / Single-Server Alternative (Docker Compose)

To host both frontend and backend together on a single VPS (DigitalOcean droplet, Hetzner, AWS EC2):

```bash
# 1. Clone repository
git clone https://github.com/WashimAkram1134/Bangladesh_CropOutlook.git
cd Bangladesh_CropOutlook

# 2. Build and run containers in background
docker compose up -d --build

# 3. Check status
docker compose ps
```

* **Frontend**: Port `3000` (`http://<vps-ip>:3000`)
* **Backend**: Port `8001` (`http://<vps-ip>:8001`)

---

## 4. ✅ Post-Deployment Verification Checklist

- [ ] **Backend Health**: `https://<your-render-url>/health` returns:
  ```json
  {"status":"healthy","release_id":"TABPFN_20261108T153007Z_2fbf14","total_records":384}
  ```
- [ ] **Interactive GIS Map**: Vercel frontend loads national choropleth map with all 64 districts.
- [ ] **District Selection**: Clicking a district opens floating card with TabPFN yield, area, and production.
- [ ] **Smart Crop Planner**: Select land unit (Hectare, Acre, Bigha) and view net returns.
- [ ] **CORS Verification**: Browser DevTools Console shows zero CORS errors between Vercel and Render.
- [ ] **Keep-Alive Logs**: Check Render logs to verify `[Keep-Alive] Self-ping returned status 200`.
