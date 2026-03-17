# MediCheck

MediCheck is a full-stack medical information web app where users search a medicine and get clear label-based guidance from OpenFDA.

## Features

- Medicine name search with debounced autocomplete
- Drug result card: name, age limit, who can take it, dosage, side effects, warnings
- `DrugDosage` table broken down by children / adults / elderly
- `MedicalDisclaimer` shown on homepage and results page
- Age eligibility checker via `checkAgeEligibility()`
- MongoDB caching of OpenFDA responses
- Mobile responsive Tailwind UI

## Tech Stack

| Layer    | Technology                       |
| -------- | -------------------------------- |
| Frontend | React 18 + Vite + Tailwind CSS   |
| Backend  | Node.js + Express (ESM)          |
| Data     | OpenFDA Drug Label API           |
| Database | MongoDB (cache + search history) |

## Project Structure

```text
healthcareAI/
   frontend/        React + Tailwind frontend
   backend/         Node.js + Express API
  database/        Schema reference (schema.sql)
  api/             API docs (endpoints.md)
  README.md
```

---

## Local Development

### 1. Clone & install dependencies

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 2. Configure environment

```bash
cd backend
copy .env.example .env    # Windows
# or
cp .env.example .env      # macOS / Linux
```

`backend/.env` values:

```env
PORT=5000
OPENFDA_BASE_URL=https://api.fda.gov/drug/label.json
CACHE_TTL_HOURS=24
MONGODB_URI=mongodb://127.0.0.1:27017
MONGODB_DB_NAME=medicheck
```

`frontend/.env` (optional):

```env
VITE_API_BASE_URL=http://localhost:5000
```

### 3. Run backend

```bash
cd backend
npm run dev        # uses node --watch (no nodemon needed)
```

### 4. Run frontend

```bash
cd frontend
npm run dev
```

Frontend: `http://localhost:5173`  
API: `http://localhost:5000`

---

## Deployment

### Frontend → Vercel

1. Push the repo to GitHub.
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → import your repo.
3. Set **Root Directory** to `frontend`.
4. Set **Build Command** to `npm run build` and **Output Directory** to `dist`.
5. Add environment variable:

   | Key                 | Value                              |
   | ------------------- | ---------------------------------- |
   | `VITE_API_BASE_URL` | `https://your-backend.railway.app` |

6. Click **Deploy**.

### Backend → Railway

1. Go to [railway.app](https://railway.app) → **New Project** → **Deploy from GitHub repo**.
2. Set **Root Directory** to `backend`.
3. Set **Start Command** to `npm start`.
4. Add environment variables under **Variables**:

   | Key                | Value                                             |
   | ------------------ | ------------------------------------------------- |
   | `PORT`             | `5000`                                            |
   | `OPENFDA_BASE_URL` | `https://api.fda.gov/drug/label.json`             |
   | `CACHE_TTL_HOURS`  | `24`                                              |
   | `MONGODB_URI`      | `mongodb+srv://<user>:<pass>@cluster.mongodb.net` |
   | `MONGODB_DB_NAME`  | `medicheck`                                       |

> **Alternative — Render:**
>
> 1. Go to [render.com](https://render.com) → **New Web Service** → connect GitHub repo.
> 2. Set **Root Directory** to `backend`, **Build Command** to `npm install`, **Start Command** to `npm start`.
> 3. Add the same environment variables above.

### Database → MongoDB Atlas

1. Create a free cluster at [cloud.mongodb.com](https://cloud.mongodb.com).
2. Under **Database Access** create a user with **readWrite** permissions.
3. Under **Network Access** allow `0.0.0.0/0` (or restrict to your backend server IP).
4. Click **Connect → Drivers** and copy the connection string:
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net
   ```
5. Paste this as `MONGODB_URI` in your backend environment variables.
6. The `medicheck` database and `drug_cache` collection are created automatically on first API call.

---

## API Summary

See `api/endpoints.md` for all routes.

## Important Note

MediCheck provides informational summaries from publicly available drug labels. It is not a substitute for professional medical advice.
