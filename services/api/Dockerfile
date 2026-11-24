FROM python:3.11-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Install Python requirements
COPY services/api/requirements.txt /app/requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

# Copy API service code
COPY services/api/ /app/

# Copy active model release data into container
COPY private/exp_36_release/EXP36_20261016T035235Z_5543b2fe/ /app/release/

# Default environment variables
ENV EXP36_RELEASE_DIR=/app/release \
    PYTHONUNBUFFERED=1 \
    PORT=8001

EXPOSE 8001

# Start Uvicorn server with dynamic port binding for cloud platforms (Render, Railway, Koyeb)
CMD ["sh", "-c", "uvicorn main:app --host 0.0.0.0 --port ${PORT:-8001}"]
