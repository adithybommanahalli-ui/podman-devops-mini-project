#!/usr/bin/env bash
set -euo pipefail

: "${DEMO_IMAGE:?Set DEMO_IMAGE to the image tag to deploy}"
name=devops-demo
port=${DEMO_PORT:-18000}
base="http://127.0.0.1:$port"
mkdir -p evidence
exec > >(tee evidence/demo.log) 2>&1

capture() {
  podman ps -a --filter "name=^$name$" > evidence/container.txt || true
  if [[ "$created" == true ]]; then
    podman logs "$name" > evidence/application.log 2>&1 || true
    podman rm -f "$name" > /dev/null || true
  fi
}
created=false
trap capture EXIT

wait_for_health() {
  for attempt in {1..25}; do
    if response=$(curl --fail --silent --max-time 2 "$base/health") &&
      [[ "$response" == '{"status":"ok"}' ]] &&
      [[ $(podman inspect --format '{{.State.Health.Status}}' "$name") == healthy ]]; then
      printf 'HTTP health: %s | Podman health: healthy\n' "$response"
      return 0
    fi
    sleep 1
  done
  echo "Timed out waiting for a healthy deployment"
  return 1
}

podman run --detach --name "$name" --publish "127.0.0.1:$port:8000" --health-cmd "node healthcheck.js" --health-interval 5s --health-timeout 3s --health-retries 3 "$DEMO_IMAGE"
created=true
echo "Deployed image $DEMO_IMAGE"
wait_for_health
curl --fail --silent --show-error "$base/"
printf '\n'

podman stop "$name"
if curl --fail --silent --max-time 2 "$base/health"; then
  echo "Expected the stopped service to be unavailable"
  exit 1
fi
echo "Outage confirmed after stopping the container"

podman start "$name"
wait_for_health
echo "Recovery confirmed after restarting the same container"
