# AnchorDock — API Dokumantasyonu

Base URL: `/api`

## Auth

| Method | Endpoint | Auth | Status |
|--------|----------|------|--------|
| POST | /auth/register | No | 201 |
| POST | /auth/login | No | 200 |
| GET | /auth/me | JWT | 200 |

## Health

| Method | Endpoint | Auth | Status |
|--------|----------|------|--------|
| GET | /health | No | 200 |

## Marina

| Method | Endpoint | Auth | Status |
|--------|----------|------|--------|
| GET | /marina | JWT | 200 |
| PATCH | /marina | JWT | 200 |

## Owners

| Method | Endpoint | Auth | Status |
|--------|----------|------|--------|
| GET | /owners | JWT | 200 |
| GET | /owners/:id | JWT | 200 |
| POST | /owners | JWT | 201 |
| PATCH | /owners/:id | JWT | 200 |
| DELETE | /owners/:id | JWT | 200 |

## Berths

| Method | Endpoint | Auth | Status |
|--------|----------|------|--------|
| GET | /berths | JWT | 200 |
| GET | /berths/:id | JWT | 200 |
| POST | /berths | JWT | 201 |
| PATCH | /berths/:id | JWT | 200 |
| DELETE | /berths/:id | JWT | 200 |

## Vessels

| Method | Endpoint | Auth | Status |
|--------|----------|------|--------|
| GET | /vessels | JWT | 200 |
| GET | /vessels/:id | JWT | 200 |
| POST | /vessels | JWT | 201 |
| PATCH | /vessels/:id | JWT | 200 |
| DELETE | /vessels/:id | JWT | 200 |

## Mooring Contracts

| Method | Endpoint | Auth | Status |
|--------|----------|------|--------|
| GET | /mooring-contracts | JWT | 200 |
| GET | /mooring-contracts/:id | JWT | 200 |
| POST | /mooring-contracts | JWT | 201 |
| PATCH | /mooring-contracts/:id | JWT | 200 |
| DELETE | /mooring-contracts/:id | JWT | 200 |

## Maintenance Tasks

| Method | Endpoint | Auth | Status |
|--------|----------|------|--------|
| GET | /maintenance-tasks | JWT | 200 |
| GET | /maintenance-tasks/:id | JWT | 200 |
| POST | /maintenance-tasks | JWT | 201 |
| PATCH | /maintenance-tasks/:id | JWT | 200 |
| DELETE | /maintenance-tasks/:id | JWT | 200 |

## Fuel Logs

| Method | Endpoint | Auth | Status |
|--------|----------|------|--------|
| GET | /fuel-logs | JWT | 200 |
| GET | /fuel-logs/:id | JWT | 200 |
| POST | /fuel-logs | JWT | 201 |
| PATCH | /fuel-logs/:id | JWT | 200 |
| DELETE | /fuel-logs/:id | JWT | 200 |

## Dashboard

| Method | Endpoint | Auth | Status |
|--------|----------|------|--------|
| GET | /dashboard/stats | JWT | 200 |
