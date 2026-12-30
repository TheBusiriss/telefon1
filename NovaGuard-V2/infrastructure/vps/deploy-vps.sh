#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
if [ ! -f .env ]; then
  echo "ERROR: .env dosyasi bulunamadi. Once .env.example dosyasini kopyalayip doldurun."
  exit 1
fi
docker compose -f infrastructure/vps/docker-compose.prod.yml up -d --build
echo "NovaGuard V2 VPS uzerinde HTTPS ile baslatildi."
