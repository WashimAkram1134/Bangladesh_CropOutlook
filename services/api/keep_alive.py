"""Background Keep-Alive Service for Render Deployment.

Prevents free-tier cloud instances (e.g. Render) from spinning down due to inactivity
by periodically sending an HTTP GET request to its own health check endpoint.
Activated when SELF_PING_URL is defined.
"""

from __future__ import annotations

import asyncio
import logging
import os
import httpx

logger = logging.getLogger("keep_alive")


async def start_keep_alive() -> None:
    """Periodically pings the deployed service URL to prevent sleep."""
    ping_url = os.environ.get("SELF_PING_URL")
    if not ping_url:
        logger.info("[Keep-Alive] SELF_PING_URL not set; keep-alive service disabled.")
        return

    interval_minutes = int(os.environ.get("SELF_PING_INTERVAL_MINUTES", "10"))
    logger.info(
        f"[Keep-Alive] Starting keep-alive service. Target: {ping_url} (interval: {interval_minutes}m)"
    )

    # Initial delay to allow the server to complete startup
    await asyncio.sleep(15)

    while True:
        try:
            async with httpx.AsyncClient(timeout=15.0) as client:
                res = await client.get(ping_url)
                logger.info(
                    f"[Keep-Alive] Self-ping to {ping_url} returned status {res.status_code}"
                )
        except asyncio.CancelledError:
            logger.info("[Keep-Alive] Keep-alive task cancelled.")
            break
        except Exception as e:
            logger.warning(f"[Keep-Alive] Self-ping failed: {e}")

        await asyncio.sleep(interval_minutes * 60)
