#!/bin/bash
# The shopping list app: both servers in Docker, as in its README, and the contract test
cd "$(dirname "$0")/../downloads/shopping-list" || exit 1
docker compose up -d --build --quiet-pull || exit 1
failed=0
for url in http://localhost:3000 http://localhost:8080; do
  for _ in $(seq 60); do curl -fs $url/health && break; sleep 1; done; echo
  echo "== $url"
  BASE_URL=$url node --test --test-reporter=spec contract/ || { failed=1; docker compose logs --tail 60; }
done
docker compose down -v
exit $failed
