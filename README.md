# Thespian Track

**A Production Management Platform for Theatre Teams**

Thespian Track is a web-based production management application designed to help theatre teams organize production activities, coordinate rehearsals, manage members, and track attendance within a centralized workspace.

The application combines a React frontend with an Express.js and MongoDB backend to provide a structured environment for managing theatre production workflows.

## Tech Stack

**Frontend**
- React
- Vite
- JavaScript
- CSS

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Tokens (JWT)
- bcryptjs

## Project Structure

```text
thespian-track/
├── frontend/
│   └── React + Vite application
│
└── backend/
    ├── controllers/
    ├── models/
    ├── routes/
    └── Express API
```

The frontend handles the user interface and application interactions, while the backend manages API requests, authentication, business logic, and database operations.

## Getting Started

Follow these instructions to set up the project locally.

### Prerequisites

Ensure you have the following installed:

- [Node.js (LTS)](https://nodejs.org/)
- npm
- MongoDB (local installation or MongoDB Atlas)

### 1. Clone the Repository

```bash
git clone https://github.com/Naomi12-chi/thespian-track.git

cd thespian-track
```

### 2. Configure the Backend

Navigate to the backend directory:

```bash
cd backend
npm install
```

Create a `.env` file using the provided `.env.example` template.

Configure the following environment variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
CLIENT_ORIGIN=http://localhost:5173,http://localhost:5174
```

Replace the placeholder values with your actual configuration.

Start the backend development server:

```bash
npm run dev
```

Alternatively, use:

```bash
npm start
```

The API will be available at:

`http://localhost:5000`

### 3. Configure the Frontend

Open a second terminal and navigate to the frontend directory:

```bash
cd frontend
npm install
npm run dev
```

Vite will provide a local development URL, typically:

`http://localhost:5173`

The frontend communicates with the backend API configured in:

`frontend/src/services/api.js`

The default local API base URL is `http://localhost:5000`.

## Core Functionality

### Production Management
Provides a centralized workspace for organizing theatre productions and managing production-related activities.

### Rehearsal Management
Supports rehearsal scheduling and coordination within a production workspace.

### Member Management
Allows production managers to organize production members and manage their assigned roles.

### Attendance Management

The attendance feature is integrated into the production workspace.

Its workflow includes:

- Production admins, directors, and stage managers can access the attendance register.
- Managers can select a scheduled rehearsal and mark production members as Present or Absent.
- Attendance can be recorded from the scheduled rehearsal start time until 20 minutes after the start.
- Once the attendance window closes, members without a recorded status are automatically marked Absent when the attendance register or an individual attendance page is next requested.
- Ordinary production members can access their own attendance history.
- Authorized production managers can view the complete attendance register for a rehearsal.

**Attendance Window:** The 20-minute attendance period is calculated using the rehearsal's saved `startTime`. Accurate rehearsal dates and times are therefore essential.

## Project Status

Thespian Track is an actively developed project.

The attendance functionality and its API integration have been implemented. Other application areas, including certain rehearsal and announcement workflows, are still undergoing development.

This repository represents the current project implementation and does not imply that every feature has been completed or fully production-tested.

## Security & Configuration

- Environment variables and database credentials are excluded from the repository.
- Never commit `.env` files, database connection strings, JWT secrets, or passwords.
- Use `.env.example` as a reference when configuring the application.
- If previously exposed credentials are discovered, rotate them immediately.

## Development

Contributions, feedback, and suggestions for improving the platform are welcome.

## Author

**Naomi Chinemerem**

Full-Stack Software Engineer

[GitHub](https://github.com/Naomi12-chi)
