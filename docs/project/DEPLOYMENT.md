# AnchorDock — Dağıtım Kılavuzu

## Demo Hesap

| Alan | Değer |
|------|-------|
| E-posta | demo@bodrummarina.com |
| Şifre | demo123456 |

## Canlı Demo URL'leri

| Servis | URL | Durum |
|--------|-----|-------|
| Frontend (Vercel) | https://anchordock.vercel.app | Provision bekliyor |
| Backend API (Railway) | https://anchordock-backend-production.up.railway.app/api | Provision bekliyor |
| Sağlık Kontrolü | https://anchordock-backend-production.up.railway.app/api/health | Provision bekliyor |

## Yerel Doğrulama (2026-06-22)

| Bileşen | Durum | Not |
|---------|-------|-----|
| Backend Unit Tests | ✅ 4/4 geçti | Jest |
| Integration Tests | ✅ 23/23 geçti | integration.sh |
| Frontend Build | ✅ | Next.js 14 |

## Bulut Canlı Önizleme Linki (Google IDX)

https://idx.google.com/import?url=https://github.com/gorkemkyolai0666/anchordock

## Ortam Değişkenleri

### Backend (Railway)

| Değişken | Değer |
|----------|-------|
| DATABASE_URL | postgresql://anchordock:***@postgres.railway.internal:5432/anchordock |
| JWT_SECRET | (org secret) |
| PORT | 8080 |
| FRONTEND_URL | https://anchordock.vercel.app |

### Frontend (Vercel)

| Değişken | Değer |
|----------|-------|
| NEXT_PUBLIC_API_URL | https://anchordock-backend-production.up.railway.app/api |

## Yerel Geliştirme

```bash
docker compose up -d postgres
cd backend && npm install --legacy-peer-deps
npx prisma migrate deploy && npx prisma db seed
npm run start:dev

cd frontend && npm install && npm run dev
```

Backend: http://localhost:4542/api  
Frontend: http://localhost:3542
