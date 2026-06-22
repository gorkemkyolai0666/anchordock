# AnchorDock — QA Raporu

**Tarih**: 2026-06-22  
**Durum**: production_ready (yerel dogrulama tamamlandi)

## Test Sonuclari

| Test Suite | Sonuc | Detay |
|------------|-------|-------|
| Backend Unit (Jest) | ✅ PASS | 4/4 |
| Integration (integration.sh) | ✅ PASS | 23/23 |
| Frontend Build (Next.js) | ✅ PASS | Tum sayfalar derlendi |

## API Sozlesme Dogrulamasi

- [x] POST /auth/login → HTTP 200 (@HttpCode)
- [x] POST /auth/register → HTTP 201
- [x] GET /api/health → HTTP 200
- [x] Controller segmentleri integration.sh ile uyumlu
- [x] Frontend api.ts endpointleri backend ile uyumlu

## On-Delivery Checklist

- [x] ci.yml npm install --legacy-peer-deps (backend)
- [x] ci.yml npm install (frontend, root)
- [x] ci.yml NO cache: npm
- [x] ci.yml backendPort 4542
- [x] ci.yml Postgres anchordock/anchordock123
- [x] backend/Procfile: web: npm run deploy
- [x] nixpacks.toml legacy-peer-deps
- [x] backend/.npmrc legacy-peer-deps=true
- [x] provision scripts degistirilmedi
