# Thespian Track Backend

Express + MongoDB + Mongoose backend using CommonJS.

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

Configure `MONGO_URI` and `JWT_SECRET` in `.env`. The API listens on port 5000 by default.

## Attendance API

Base path: `/productions/:productionId/attendance`

| Method | Endpoint | Access |
|---|---|---|
| GET | `/me` | Production member; returns only the signed-in member's records |
| GET | `/:rehearsalId` | Production member; returns the register and production members |
| POST | `/` | Production admin, director or stage manager |

Example request body for `POST /productions/:productionId/attendance`:

```json
{
  "rehearsalId": "REHEARSAL_OBJECT_ID",
  "records": [
    { "userId": "USER_OBJECT_ID", "status": "present" },
    { "userId": "ANOTHER_USER_OBJECT_ID", "status": "absent" }
  ]
}
```

Allowed statuses are `present` and `absent`. Attendance opens at the rehearsal's scheduled `startTime` and closes 20 minutes later. Once the window has closed, unmarked production members are automatically inserted as absent when a register or personal attendance history is requested. Automatically generated records are flagged with `autoMarked: true` and do not claim that a staff member manually marked them.

All protected requests require `Authorization: Bearer YOUR_JWT_TOKEN`.
