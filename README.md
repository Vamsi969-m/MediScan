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

The frontend API base URL defaults to `http://localhost:5000/api/medicines`. To override it, create `frontend/.env`:

```dotenv
VITE_API_URL=http://localhost:5000/api/medicines
```

`VITE_API_URL` is the base URL; the frontend appends `/analyze`. Restart the Vite server after changing frontend environment variables. For a deployed frontend, set `VITE_API_URL` to the deployed API base URL and configure the backend CORS policy to allow the frontend's origin. The current backend CORS policy allows `http://localhost:5173` only.

## API

`POST /api/medicines/analyze`

Send `multipart/form-data` with one or more files under the repeated field name `image` (maximum five images, 8 MB each). The API returns a JSON result with an identification status and medicine details, or an error message.

## Troubleshooting

- **Browser reports `Failed to fetch`:** The browser could not reach the API or complete the request. Confirm the backend is running, check that `VITE_API_URL` points to the correct API base URL, and verify that the backend allows the frontend's origin through CORS. An HTTPS frontend also needs an HTTPS API.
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
