#!/usr/bin/env bash
# LiftLog Stage 2 test script
# Usage: start your server (npm run dev), then in another terminal:
#   bash test-stage2.sh
# Optional: BASE=http://localhost:4000 bash test-stage2.sh
#
# Heads up: this creates and deletes entries in data/workouts.json.
# Run `npm run seed` afterwards if you want your seed data back.

BASE="${BASE:-http://localhost:3000}"
PASS=0
FAIL=0
BODY_FILE=$(mktemp)

green() { printf "\033[32m%s\033[0m" "$1"; }
red()   { printf "\033[31m%s\033[0m" "$1"; }

# check "<description>" <expected-status> <METHOD> <path> [json-body]
check() {
  local desc="$1" expected="$2" method="$3" path="$4" body="$5"
  local status
  if [ -n "$body" ]; then
    status=$(curl -s -o "$BODY_FILE" -w '%{http_code}' -X "$method" "$BASE$path" \
      -H 'Content-Type: application/json' --data-raw "$body")
  else
    status=$(curl -s -o "$BODY_FILE" -w '%{http_code}' -X "$method" "$BASE$path")
  fi

  if [ "$status" = "$expected" ]; then
    PASS=$((PASS + 1)); printf "%s  %-55s %s\n" "$(green PASS)" "$desc" "$status"
  else
    FAIL=$((FAIL + 1)); printf "%s  %-55s expected %s, got %s\n" "$(red FAIL)" "$desc" "$expected" "$status"
    printf "      body: %s\n" "$(head -c 200 "$BODY_FILE")"
  fi
}

# assert "<description>" <js-expression using `b` = parsed response body>
assert() {
  local desc="$1" expr="$2"
  if node -e "const b = JSON.parse(require('fs').readFileSync('$BODY_FILE','utf8')); process.exit(($expr) ? 0 : 1)" 2>/dev/null; then
    PASS=$((PASS + 1)); printf "%s  %-55s\n" "$(green PASS)" "  ↳ $desc"
  else
    FAIL=$((FAIL + 1)); printf "%s  %-55s\n" "$(red FAIL)" "  ↳ $desc"
    printf "      body: %s\n" "$(head -c 200 "$BODY_FILE")"
  fi
}

field() { node -e "const b = JSON.parse(require('fs').readFileSync('$BODY_FILE','utf8')); console.log(b.$1 ?? '')" 2>/dev/null; }

if ! curl -s -o /dev/null "$BASE/health"; then
  echo "Can't reach $BASE — is your server running?"; exit 1
fi

VALID='{"date":"2026-11-27","exercise":"Squat","sets":3,"reps":5,"weight":100,"variation":null}'

echo; echo "── Basics"
check "GET /health"                               200 GET  /health
assert "returns { ok: true }"                     "b.ok === true"
check "GET /workouts"                             200 GET  /workouts
assert "returns an array"                         "Array.isArray(b)"
BEFORE=$(node -e "console.log(JSON.parse(require('fs').readFileSync('$BODY_FILE','utf8')).length)")
check "GET /workouts?foo=bar (query string)"      200 GET  "/workouts?foo=bar"
check "Unknown route"                             404 GET  /nope
check "Wrong method on /workouts (PUT)"           404 PUT  /workouts

echo; echo "── POST /workouts"
check "Valid workout"                             201 POST /workouts "$VALID"
assert "response has an id"                       "typeof b.id === 'string' && b.id.length > 0"
assert "response keeps the fields"                "b.exercise === 'Squat' && b.weight === 100"
ID=$(field id)

check "Client-sent id is ignored"                 201 POST /workouts '{"id":"hacker","date":"2026-11-27","exercise":"Row","sets":3,"reps":8,"weight":60}'
assert "server generated its own id"              "b.id !== 'hacker'"
ID2=$(field id)

check "Broken JSON"                               400 POST /workouts '{"exercise":'
check "Empty body"                                400 POST /workouts
check "Array instead of object"                   400 POST /workouts '[1,2,3]'
check "null body"                                 400 POST /workouts 'null'
check "Missing exercise"                          400 POST /workouts '{"date":"2026-11-27","sets":3,"reps":5,"weight":100}'
check "Empty exercise name"                       400 POST /workouts '{"date":"2026-11-27","exercise":"  ","sets":3,"reps":5,"weight":100}'
check "sets as a string"                          400 POST /workouts '{"date":"2026-11-27","exercise":"Squat","sets":"3","reps":5,"weight":100}'
check "Negative weight"                           400 POST /workouts '{"date":"2026-11-27","exercise":"Squat","sets":3,"reps":5,"weight":-10}'
check "Missing date"                              400 POST /workouts '{"exercise":"Squat","sets":3,"reps":5,"weight":100}'

check "List grew by 2"                            200 GET  /workouts
assert "length is $((BEFORE + 2))"                "b.length === $BEFORE + 2"

echo; echo "── GET /workouts/:id"
check "Existing id"                               200 GET  "/workouts/$ID"
assert "returns the right workout"                "b.id === '$ID' && b.exercise === 'Squat'"
check "Unknown id"                                404 GET  /workouts/does-not-exist
check "Trailing slash /workouts/"                 404 GET  /workouts/
check "Too-long path /workouts/:id/extra"         404 GET  "/workouts/$ID/extra"
check "Id with query string"                      200 GET  "/workouts/$ID?units=kg"

echo; echo "── PATCH /workouts/:id"
check "Update weight"                             200 PATCH "/workouts/$ID" '{"weight":105}'
assert "weight changed"                           "b.weight === 105"
assert "other fields kept"                        "b.exercise === 'Squat' && b.sets === 3"
check "Change is saved"                           200 GET  "/workouts/$ID"
assert "GET shows weight 105"                     "b.weight === 105"
check "Trying to change id"                       200 PATCH "/workouts/$ID" '{"id":"hacker","reps":6}'
assert "id unchanged"                             "b.id === '$ID'"
check "Unknown id"                                404 PATCH /workouts/does-not-exist '{"weight":1}'
check "Broken JSON"                               400 PATCH "/workouts/$ID" '{"weight":'
check "Invalid type (reps as string)"             400 PATCH "/workouts/$ID" '{"reps":"lots"}'

echo; echo "── DELETE /workouts/:id"
check "Delete existing"                           204 DELETE "/workouts/$ID"
check "It's gone"                                 404 GET    "/workouts/$ID"
check "Delete again"                              404 DELETE "/workouts/$ID"
check "Clean up second entry"                     204 DELETE "/workouts/$ID2"
check "List back to original size"                200 GET    /workouts
assert "length is $BEFORE"                        "b.length === $BEFORE"

rm -f "$BODY_FILE"
echo
echo "Result: $(green "$PASS passed"), $( [ $FAIL -eq 0 ] && echo "0 failed" || red "$FAIL failed")"
[ $FAIL -eq 0 ]
