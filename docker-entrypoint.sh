#!/bin/sh
# ── Runtime environment variable injection ───────────────────────────────────
# Generates /usr/share/nginx/html/env.js from environment variables so the same
# Docker image can be used across environments (dev / staging / prod) without
# rebuilding. The React app reads window.__ENV at runtime.

cat <<EOF > /usr/share/nginx/html/env.js
window.__ENV = {
  VITE_API_BASE_URL: "${VITE_API_BASE_URL:-/api}",
  VITE_APPINSIGHTS_CONNECTION_STRING: "${VITE_APPINSIGHTS_CONNECTION_STRING:-}",
  VITE_ENVIRONMENT: "${VITE_ENVIRONMENT:-production}",
  VITE_APP_VERSION: "${VITE_APP_VERSION:-1.0.0}"
};
EOF

echo "[entrypoint] env.js generated with API_BASE_URL=${VITE_API_BASE_URL:-/api}"

# Hand off to nginx
exec "$@"
