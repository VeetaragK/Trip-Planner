# Trip Planner

This repository contains a two-part trip planning project:

- `backend` — Express API for places, hotels, restaurants, and trip generation
- `frontend` — React + Vite user interface

## Requirements

- Node.js 18 or newer
- npm
- MongoDB accessible from the backend

## Setup

### Backend

1. Open a terminal and go to the backend folder:

```powershell
cd c:\Users\veeta\Downloads\Trip\backend
```

2. Install dependencies:

```powershell
npm install
```

3. Create a `.env` file in `backend` with your MongoDB connection string:

```text
MONGO_URI=mongodb://username:password@host:port/database
```

4. Start the backend API:

```powershell
npm run dev
```

The backend listens on `http://localhost:5000` by default.

### Frontend

1. Open a second terminal and go to the frontend folder:

```powershell
cd c:\Users\veeta\Downloads\Trip\frontend
```

2. Install dependencies:

```powershell
npm install
```

3. Start the React app:

```powershell
npm run dev
```

The frontend runs with Vite and typically opens at `http://localhost:5173`.

## Notes

- The root `package.json` does not contain runnable scripts. Use the `backend` and `frontend` folders directly.
- Backend API routes are mounted under `/api`.
- If the backend fails to start, check that `MONGO_URI` is defined in `backend/.env`.

## Useful commands

- Backend development server: `npm run dev`
- Backend production start: `npm run start`
- Backend seed data (if available): `npm run seed`
- Frontend development server: `npm run dev`
- Build frontend for production: `npm run build`
- Preview built frontend: `npm run preview`
