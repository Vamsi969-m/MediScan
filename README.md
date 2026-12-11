# MediScan AI

MediScan AI helps users read medicine packaging with AI-assisted image analysis. Upload up to five photos of a medicine pack to view identified product details, a patient-friendly guide, and safety information. Scans can also be saved in the browser.

> **Important:** AI-generated information can be incomplete or incorrect. Always verify medicine details and follow advice from a doctor or pharmacist. This app is not a substitute for professional medical advice.

## Features

- Upload up to five JPG, PNG, or WEBP images (up to 8 MB each).
- Review medicine identification, ingredients, extracted label text, and safety information.
- Save medicines in the current browser.
- View saved medicines and recent scan history.

## Tech stack

- Frontend: React, Vite, React Router, and plain CSS
- Backend: Node.js, Express, Multer, and Google Gemini via `@google/genai`

## Requirements

- Node.js and npm
- A Google Gemini API key for medicine analysis

## Run locally

Install dependencies in each project directory:

```sh
cd backend
npm install

cd ../frontend
npm install
```

Create `backend/.env`:

```dotenv
GEMINI_API_KEY=your_gemini_api_key
# Optional:
GEMINI_MODEL=gemini-2.5-flash
PORT=5000
FRONTEND_ORIGINS=http://localhost:5173
```

The backend loads this file at startup. Keep real credentials out of Git.

Start the backend in one terminal:

```sh
cd backend
npm run dev
```

Start the frontend in another terminal:

```sh
cd frontend
npm run dev
```

Open the Vite URL shown in the frontend terminal (normally `http://localhost:5173`). The backend health endpoint is `http://localhost:5000/`.

## Configuration

In development, the frontend API base URL defaults to `http://localhost:5000/api/medicines`. In production, `VITE_API_URL` must be set to the deployed backend API base URL. To override the development URL, create `frontend/.env`:

```dotenv
VITE_API_URL=http://localhost:5000/api/medicines
```

`VITE_API_URL` is the base URL; the frontend appends `/analyze`. Restart the Vite server after changing frontend environment variables. For a Vercel deployment, deploy the frontend and backend as separate services:

1. Deploy the `frontend` directory to Vercel.
2. Deploy the `backend` directory to a Node.js host that can run the Express server.
3. Set `VITE_API_URL` in the Vercel project to the backend URL ending in `/api/medicines`, for example `https://your-backend.example/api/medicines`, then redeploy the frontend.
4. Set `GEMINI_API_KEY` on the backend host. Set `FRONTEND_ORIGINS` there to the exact Vercel site origin (for example `https://your-app.vercel.app`). Multiple origins can be comma-separated. Keep `http://localhost:5173` in the list if you also use the local frontend.

The backend allows `http://localhost:5173` and `https://frontend-znil.vercel.app` by default. `FRONTEND_ORIGINS` adds comma-separated browser origins; use origins only (no path), for example `https://your-custom-domain.com`. It does not set the backend URL used by the frontend.

## API

`POST /api/medicines/analyze`

Send `multipart/form-data` with one or more files under the repeated field name `image` (maximum five images, 8 MB each). The API returns a JSON result with an identification status and medicine details, or an error message.

## Troubleshooting

- **Browser reports `Failed to fetch`:** The browser could not reach the API or complete the request. In production, make sure Vercel has `VITE_API_URL` set to a deployed backend URL (not `localhost`) and redeploy after setting it. Confirm the backend is running, that `FRONTEND_ORIGINS` includes the exact Vercel origin, and that both frontend and backend use HTTPS.
- **Analysis reports a missing API key:** Check that `backend/.env` exists, contains `GEMINI_API_KEY`, and that the backend was restarted after editing it.
- **Vite still uses an old API URL:** Restart the frontend development server after changing `frontend/.env`; rebuild the frontend after changing environment variables for a deployment.

## Project layout

```text
backend/
  controllers/
  middlewares/
  routes/
  services/
  server.js
frontend/
  src/
    components/
    pages/
    services/
    App.jsx
```
