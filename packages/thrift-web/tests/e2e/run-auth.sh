#!/usr/bin/env bash
set -euo pipefail
umask 077

web_dir="$(cd "$(dirname "$0")/../.." && pwd)"
source_config="$web_dir/../thrift-api/supabase"
stack="$(mktemp -d "${THRIFT_AUTH_TEST_TMPDIR:-${TMPDIR:-/tmp}}/thrift-auth-e2e.XXXXXX")"
export TMPDIR="$stack"
export NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:55321
export NEXT_PUBLIC_SERVER=http://127.0.0.1:1037
export UPSTASH_REDIS_REST_URL=http://127.0.0.1:55380
export UPSTASH_REDIS_REST_TOKEN=thrift-local-auth-test
: "${NEXT_PUBLIC_SEARCH:?Set NEXT_PUBLIC_SEARCH to the repository search URL}"
: "${NEXT_PUBLIC_SEARCH_KEY:?Set NEXT_PUBLIC_SEARCH_KEY to the repository search key}"

cleanup() {
  if [[ -n ${web_pid:-} ]]; then kill "$web_pid" 2>/dev/null || true; fi
  if [[ -n ${proxy_id:-} ]]; then docker stop "$proxy_id" >/dev/null || true; fi
  if [[ -n ${redis_id:-} ]]; then docker stop "$redis_id" >/dev/null || true; fi
  if [[ -n ${network_id:-} ]]; then docker network rm "$network_id" >/dev/null || true; fi
  if [[ -n ${supabase_started:-} ]]; then
    supabase stop --workdir "$stack" --no-backup >"$stack/supabase-stop.log" 2>&1 || true
  fi
}
trap cleanup EXIT

mkdir -p "$stack/supabase"
cp -R "$source_config/migrations" "$stack/supabase/"
# Keep the default API suite configuration and its running database independent.
sed -E '
  s/^project_id = .*/project_id = "thrift-web-auth-e2e"/
  s/5432([0-9])/5532\1/g
  s/127\.0\.0\.1:3000/127.0.0.1:3108/g
  s/^additional_redirect_urls = .*/additional_redirect_urls = ["http:\/\/127.0.0.1:3108\/auth\/callback?flow=signup", "http:\/\/127.0.0.1:3108\/auth\/callback?flow=recovery"]/
  s/^enable_confirmations = false/enable_confirmations = true/
  s/^jwt_expiry = 3600/jwt_expiry = 120/
  /^\[inbucket\]/,+1 s/^enabled = false/enabled = true/
  /^\[db.seed\]/,/^\[/ s/^enabled = true/enabled = false/
' "$source_config/config.toml" >"$stack/supabase/config.toml"

echo "Starting isolated Supabase Auth and Mailpit"
supabase_started=1
supabase start --workdir "$stack" >"$stack/supabase-start.log" 2>&1 || {
  echo "Supabase startup failed. See $stack/supabase-start.log"
  exit 1
}
status="$(supabase status --workdir "$stack" -o json)"
export NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY="$(jq -er '.PUBLISHABLE_KEY // .ANON_KEY' <<<"$status")"
export AUTH_E2E_SERVICE_ROLE_KEY="$(jq -er '.SECRET_KEY // .SERVICE_ROLE_KEY' <<<"$status")"
unset status

network_id="$(docker network create "thrift-auth-e2e-$$")"
redis_id="$(docker run --rm -d --network "$network_id" --network-alias redis redis:7-alpine)"
proxy_id="$(docker run --rm -d --network "$network_id" -p 127.0.0.1:55380:80 \
  -e SRH_MODE=env -e SRH_CONNECTION_STRING=redis://redis:6379 \
  -e SRH_TOKEN="$UPSTASH_REDIS_REST_TOKEN" hiett/serverless-redis-http:0.0.10)"
curl --retry 10 --retry-all-errors --retry-delay 1 -fsS -X POST \
  -H "Authorization: Bearer $UPSTASH_REDIS_REST_TOKEN" -H 'Content-Type: application/json' \
  --data '["PING"]' "$UPSTASH_REDIS_REST_URL" | jq -e '.result == "PONG"' >/dev/null

cd "$web_dir"
pnpm build
node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 3108 >"$stack/web.log" 2>&1 &
web_pid=$!
curl --retry 25 --retry-all-errors --retry-delay 1 -fsS http://127.0.0.1:3108/auth/login >/dev/null
echo "E2E logs: $stack"
TMPDIR="${AUTH_E2E_BROWSER_TMPDIR:-/tmp}" node --test tests/e2e/auth.e2e.mjs
