# Thespian Track — Updated Project

This package preserves the existing React/Vite frontend and Express/MongoDB backend. The attendance feature has been connected to the production workspace.

## Project structure

- `frontend/` — React + Vite application
- `backend/` — Express API, MongoDB models, controllers and routes

## Before you start

Install Node.js (LTS) and make sure MongoDB is available locally or through MongoDB Atlas. This archive intentionally does not include `node_modules`, `.env`, or database credentials.

## 1. Configure the backend

1. Open the `backend` folder in a terminal.
2. Run `npm install`.
3. Copy `.env.example` to a new file named `.env`.
4. Update `MONGO_URI` with your MongoDB connection string and replace `JWT_SECRET` with a long random secret.
5. Keep `PORT=5000`. `CLIENT_ORIGIN` already lists the common Vite local ports.
6. Start the backend with `npm run dev` (or `npm start`).

The API should be available at `http://localhost:5000`.

## 2. Start the frontend

Open a second terminal and move into `frontend`:

```bash
npm install
npm run dev
```

Open the local URL Vite prints in the terminal (usually `http://localhost:5173`). The frontend API base is configured in `frontend/src/services/api.js` as `http://localhost:5000`.

## 3. Attendance workflow

1. Sign in and open a production you belong to.
2. Open the Attendance card in that production workspace.
3. Production admins, directors and stage managers can select a rehearsal and record each member as Present or Absent.
4. Attendance can be saved from the scheduled rehearsal start until 20 minutes after the start time.
5. After the 20-minute window closes, unmarked members are automatically recorded as Absent the next time the attendance register or a member's attendance page is requested.
6. Ordinary production members can view only their own attendance history. Production managers can view the rehearsal register.

The 20-minute attendance window is calculated from the rehearsal's saved `startTime`. Ensure the rehearsal date and time are correct before using attendance.

## 4. Important notes

- This is an updated project package, not a claim that every feature in the entire application has been fully completed or production-tested.
- The existing project still contains other unfinished areas (for example, rehearsal and announcement page workflows). This update focuses on the attendance feature and its API integration.
- Do not upload your `.env` file, MongoDB URI, JWT secret, or any passwords.
- If the project previously had real credentials in a shared archive, rotate those credentials.
