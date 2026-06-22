#!/bin/bash
set -e

API_URL="${API_URL:-http://localhost:4542/api}"
PASS=0
FAIL=0

assert_status() {
  local name="$1"
  local expected="$2"
  local actual="$3"
  if [ "$actual" -eq "$expected" ]; then
    echo "✅ $name (HTTP $actual)"
    PASS=$((PASS + 1))
  else
    echo "❌ $name (expected $expected, got $actual)"
    FAIL=$((FAIL + 1))
  fi
}

echo "=== AnchorDock Integration Tests ==="
echo "API: $API_URL"
echo ""

HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL/health")
assert_status "Health Check" 200 "$HTTP_CODE"

LOGIN_RESPONSE=$(curl -s -w "\n%{http_code}" "$API_URL/auth/login" \
  -H 'Content-Type: application/json' \
  -d '{"email":"demo@bodrummarina.com","password":"demo123456"}')
HTTP_CODE=$(echo "$LOGIN_RESPONSE" | tail -1)
BODY=$(echo "$LOGIN_RESPONSE" | sed '$d')
assert_status "Login" 200 "$HTTP_CODE"

TOKEN=$(echo "$BODY" | python3 -c "import sys,json; print(json.load(sys.stdin)['accessToken'])" 2>/dev/null || echo "")

if [ -z "$TOKEN" ]; then
  echo "❌ Could not extract token"
  exit 1
fi

HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL/dashboard/stats" -H "Authorization: Bearer $TOKEN")
assert_status "Dashboard Stats" 200 "$HTTP_CODE"

HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL/owners" -H "Authorization: Bearer $TOKEN")
assert_status "List Owners" 200 "$HTTP_CODE"

HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL/berths" -H "Authorization: Bearer $TOKEN")
assert_status "List Berths" 200 "$HTTP_CODE"

HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL/vessels" -H "Authorization: Bearer $TOKEN")
assert_status "List Vessels" 200 "$HTTP_CODE"

HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL/mooring-contracts" -H "Authorization: Bearer $TOKEN")
assert_status "List Mooring Contracts" 200 "$HTTP_CODE"

HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL/maintenance-tasks" -H "Authorization: Bearer $TOKEN")
assert_status "List Maintenance Tasks" 200 "$HTTP_CODE"

HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL/fuel-logs" -H "Authorization: Bearer $TOKEN")
assert_status "List Fuel Logs" 200 "$HTTP_CODE"

HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL/marina" -H "Authorization: Bearer $TOKEN")
assert_status "Get Marina Profile" 200 "$HTTP_CODE"

HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL/marina" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -X PATCH \
  -d '{"phone":"0252 316 33 01"}')
assert_status "Update Marina Profile" 200 "$HTTP_CODE"

CREATE_OWNER=$(curl -s -w "\n%{http_code}" "$API_URL/owners" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"fullName":"Test Sahip","phone":"0544 999 88 77","email":"test@email.com"}')
HTTP_CODE=$(echo "$CREATE_OWNER" | tail -1)
assert_status "Create Owner" 201 "$HTTP_CODE"

OWNER_ID=$(echo "$CREATE_OWNER" | sed '$d' | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])" 2>/dev/null || echo "")

if [ -n "$OWNER_ID" ]; then
  HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL/owners/$OWNER_ID" \
    -H "Authorization: Bearer $TOKEN" \
    -H 'Content-Type: application/json' \
    -X PATCH \
    -d '{"notes":"Test notu"}')
  assert_status "Update Owner" 200 "$HTTP_CODE"

  CREATE_BERTH=$(curl -s -w "\n%{http_code}" "$API_URL/berths" \
    -H "Authorization: Bearer $TOKEN" \
    -H 'Content-Type: application/json' \
    -d '{"code":"T-99","pier":"Test","lengthM":10,"monthlyRate":3000}')
  BERTH_CODE=$(echo "$CREATE_BERTH" | tail -1)
  assert_status "Create Berth" 201 "$BERTH_CODE"

  BERTH_ID=$(echo "$CREATE_BERTH" | sed '$d' | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])" 2>/dev/null || echo "")

  CREATE_VESSEL=$(curl -s -w "\n%{http_code}" "$API_URL/vessels" \
    -H "Authorization: Bearer $TOKEN" \
    -H 'Content-Type: application/json' \
    -d "{\"name\":\"Test Tekne\",\"ownerId\":\"$OWNER_ID\",\"type\":\"dinghy\",\"lengthM\":5}")
  VESSEL_CODE=$(echo "$CREATE_VESSEL" | tail -1)
  assert_status "Create Vessel" 201 "$VESSEL_CODE"

  VESSEL_ID=$(echo "$CREATE_VESSEL" | sed '$d' | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])" 2>/dev/null || echo "")

  if [ -n "$VESSEL_ID" ] && [ -n "$BERTH_ID" ]; then
    CREATE_MAINT=$(curl -s -w "\n%{http_code}" "$API_URL/maintenance-tasks" \
      -H "Authorization: Bearer $TOKEN" \
      -H 'Content-Type: application/json' \
      -d "{\"scheduledAt\":\"2027-06-15T10:00:00Z\",\"type\":\"hull_cleaning\",\"vesselId\":\"$VESSEL_ID\"}")
    MAINT_CODE=$(echo "$CREATE_MAINT" | tail -1)
    assert_status "Create Maintenance Task" 201 "$MAINT_CODE"

    MAINT_ID=$(echo "$CREATE_MAINT" | sed '$d' | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])" 2>/dev/null || echo "")

    if [ -n "$MAINT_ID" ]; then
      HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL/maintenance-tasks/$MAINT_ID" \
        -H "Authorization: Bearer $TOKEN" \
        -X DELETE)
      assert_status "Delete Maintenance Task" 200 "$HTTP_CODE"
    fi

    CREATE_FUEL=$(curl -s -w "\n%{http_code}" "$API_URL/fuel-logs" \
      -H "Authorization: Bearer $TOKEN" \
      -H 'Content-Type: application/json' \
      -d "{\"deliveredAt\":\"2027-06-15T12:00:00Z\",\"fuelType\":\"diesel\",\"liters\":100,\"vesselId\":\"$VESSEL_ID\"}")
    FUEL_CODE=$(echo "$CREATE_FUEL" | tail -1)
    assert_status "Create Fuel Log" 201 "$FUEL_CODE"

    FUEL_ID=$(echo "$CREATE_FUEL" | sed '$d' | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])" 2>/dev/null || echo "")

    if [ -n "$FUEL_ID" ]; then
      HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL/fuel-logs/$FUEL_ID" \
        -H "Authorization: Bearer $TOKEN" \
        -X DELETE)
      assert_status "Delete Fuel Log" 200 "$HTTP_CODE"
    fi

    HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL/vessels/$VESSEL_ID" \
      -H "Authorization: Bearer $TOKEN" \
      -X DELETE)
    assert_status "Delete Vessel" 200 "$HTTP_CODE"
  fi

  if [ -n "$BERTH_ID" ]; then
    HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL/berths/$BERTH_ID" \
      -H "Authorization: Bearer $TOKEN" \
      -X DELETE)
    assert_status "Delete Berth" 200 "$HTTP_CODE"
  fi

  HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL/owners/$OWNER_ID" \
    -H "Authorization: Bearer $TOKEN" \
    -X DELETE)
  assert_status "Delete Owner" 200 "$HTTP_CODE"
fi

HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL/dashboard/stats")
assert_status "Unauthorized Access" 401 "$HTTP_CODE"

echo ""
echo "=== Results: $PASS passed, $FAIL failed ==="
[ "$FAIL" -eq 0 ] && exit 0 || exit 1
