from collections import defaultdict, deque
import time
from typing import Deque, Dict

from fastapi import status
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import Response

from app.core.config import get_settings


class RateLimitMiddleware(BaseHTTPMiddleware):
    """Sliding-window in-memory rate limiter for API endpoints."""

    def __init__(self, app) -> None:
        super().__init__(app)
        self._buckets: Dict[str, Deque[float]] = defaultdict(deque)
        self._window_seconds = 60.0
        self._last_cleanup = 0.0
        self._max_clients = 10000

    def _client_key(self, request: Request) -> str:
        # Only trust the client resolved by ASGI's explicitly trusted proxy config.
        ip = request.client.host if request.client else "unknown"
        scope = "auth" if request.url.path.startswith(("/api/v1/admin/auth", "/api/v1/compliance/manage/session")) else "api"
        return f"{scope}:{ip}"

    async def dispatch(self, request: Request, call_next) -> Response:
        settings = get_settings()
        if request.url.path in ('/api/v1/health', '/api/v1/live'):
            return await call_next(request)

        key = self._client_key(request)
        limit = (
            settings.AUTH_RATE_LIMIT_PER_MINUTE
            if key.startswith("auth:")
            else settings.RATE_LIMIT_REQUESTS_PER_MINUTE
        )
        now = time.monotonic()
        if now - self._last_cleanup >= self._window_seconds:
            stale = [k for k, times in self._buckets.items() if not times or times[-1] < now - self._window_seconds]
            for stale_key in stale:
                del self._buckets[stale_key]
            self._last_cleanup = now
        if key not in self._buckets and len(self._buckets) >= self._max_clients:
            return JSONResponse(status_code=429, content={'success': False, 'error': {'code': 'RATE_LIMIT_EXCEEDED', 'message': 'Please retry later.'}}, headers={'Retry-After': '60'})
        bucket = self._buckets[key]
        cutoff = now - self._window_seconds
        while bucket and bucket[0] < cutoff:
            bucket.popleft()

        if len(bucket) >= limit:
            return JSONResponse(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                content={
                    "success": False,
                    "error": {
                        "code": "RATE_LIMIT_EXCEEDED",
                        "message": "Too many requests. Please wait a moment and try again.",
                    },
                },
                headers={"Retry-After": "60"},
            )

        bucket.append(now)
        return await call_next(request)
