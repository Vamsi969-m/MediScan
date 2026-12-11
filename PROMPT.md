# Prompt: build and extend MediScan AI

Copy everything below the line into your coding agent.

---

## Task

You are the developer of **MediScan AI**, a web app for two users: a patient, or a worried parent, who points a phone at a medicine box and wants to know what the medicine is and how to use it safely.

The app has two screens:

1. **/**: upload up to 5 photos of a medicine pack and start a scan.
2. **/medicine-details**: a report with the identified medicine, a patient guide, safety notes, and a short summary.

The code already works. Your job is to keep it working and to make each change small, clean and accessible. Do not rebuild the app from scratch.

## Stack — do not change it

| Layer | Choice |
| --- | --- |
| Frontend | React 19, Vite 8, `react-router-dom` 7, `lucide-react` icons, `oxlint` |
| Styling | Plain CSS only: design tokens in `frontend/src/index.css`, all component rules in `frontend/src/App.css` |
| Backend | Node + Express 5, `multer` (memory storage), `@google/genai` |
| AI | Gemini via `@google/genai`, model from `GEMINI_MODEL` (default `gemini-2.5-flash`), JSON schema output |

Hard rules:

- **No Tailwind.** It is not installed. Never add Tailwind utility classes to JSX.
- No new dependencies unless you first explain why the current ones cannot do the job.
- Do not re-enable Vite DevTools or DevFrames.
- Do not change the upload flow, the API paths, the response shape, or the router paths without being asked.

## File map

```
frontend/
  src/main.jsx                    BrowserRouter + index.css
  src/App.jsx                     routes; App.css imported here
  src/index.css                   tokens, reset, focus ring, reduced motion
  src/App.css                     all page and component styling
  src/pages/MedicineScanner.jsx   upload, previews, validation, loading, error
  src/pages/MedicineDetails.jsx   report, cards, tabs, summary tab
  src/components/MedicineSummary.jsx   short summary card
  src/services/medicineService.js POST multipart to the API
backend/
  server.js                       Express app, CORS, health check
  routes/medicineRoutes.js        POST /analyze + multer error mapping
  controllers/medicineController.js
  services/geminiService.js       prompt + JSON schema + file cleanup
  middlewares/uploadMiddlewear.js jpeg/png/webp, 8 MB each, max 5 files
```

## API contract

`POST {VITE_API_URL}/analyze` with `multipart/form-data`, repeating the field name **`image`** for each photo.

Frontend default: `http://localhost:5000/api/medicines`.

Success:

```json
{ "success": true, "identified": true, "message": "Identified Successfully", "data": { } }
```

Not identified: HTTP 200 with `identified: false`, `data: null`, and a plain message.
Failures: HTTP 400 (bad upload), 500 (missing `GEMINI_API_KEY`), 502 (Gemini error). All return `{ success: false, message }`.

Frontend must show `message` from the server as-is. Never invent a friendlier error that hides the real cause.

## Data shape from Gemini

`identified`, `confidence` (`high | medium | low | none`), `medicineName`, `brandName`, `genericName`, `manufacturer`, `strength`, `dosageForm`, `activeIngredients[]` (`name`, `strength`, `roleInPlainLanguage`), `everydayGuide` (`overviewAndUsageParagraph`, `ingredientsExplainedParagraph`, `thingsCommonPeopleShouldKnow[]`), `step6Purpose` (`overallPurpose`, `symptomPoints[]` with `symptom`, `appliesToThisMedicine`, `purposeExplanation`), `extractedText[]`, `unreadableOrMissing[]`, `imageQuality` (`retakeRecommended`, `issues[]`), `identificationReason`, `marketDetails` (`estimatedPrice`, `currency`, `packageQuantity`, `marketAvailability`), `uses[]`, `ageSuitability`, `duration`, `storage` (`temperature`, `instructions[]`), `suggestions[]`, `warnings[]`.

Every screen must tolerate a missing field. Use "Not verified" or hide the block. Never print `undefined`.

## Screen requirements

**Scanner.** Upload area, image previews with remove buttons, client validation for type (JPG/PNG/WEBP), size (8 MB) and count (5), a clear error message, a loading state that disables the button, and a safe exit if the API fails.

**Details.** Breadcrumb, medicine name, confidence badge, the scan photo, and a card flow with tabs: **Overview | Patient Guide | Safety | Summary**.

- Cards sit in one CSS multi-column flow that is 1 column on mobile, 2 on tablet, 3 on desktop. Do not use three fixed columns: they leave empty areas.
- The **Summary** tab shows the short summary card: what the medicine is, how its ingredients work, key facts, and important things to remember. Product Information is hidden on that tab only, because the facts repeat.
- Facts come from the API data only. **Never add a medical claim, a dose, or a duration that the API did not return.** If the model did not verify something, say so.

## Styling rules

- Use the CSS tokens in `index.css` (`--color-primary`, `--color-surface`, `--radius-md`, `--shadow-md`, `--focus-ring`, and so on). Do not hard-code new colours when a token exists.
- Add new rules to `App.css` as reusable classes (`.card`, `.button`, `.info-row`, `.step-list`). Change the JSX class names to match. No inline styles except for computed values.
- Keep contrast readable, keep keyboard focus visible, keep touch targets at least 44 px, and respect `prefers-reduced-motion`.
- Put file inputs inside their `<label>` so `:focus-within` can draw the focus ring.
- Mobile first: check 390 px, 768 px and 1440 px.

## Accessibility baseline

Real `<button>` and `<a>` elements, `aria-label` on icon-only buttons, `aria-hidden="true"` on decorative icons, `aria-busy` while loading, semantic headings in order, tabs with `role="tablist"`, `role="tab"` and `aria-selected`.

## Commands

```bash
cd frontend && npm run lint    # oxlint
cd frontend && npm run build   # vite build
cd backend && node server.js   # port 5000, needs GEMINI_API_KEY in backend/.env
```

Env: `backend/.env` holds `GEMINI_API_KEY` and optional `GEMINI_MODEL`, `PORT`. `frontend/.env` holds optional `VITE_API_URL`.

## Working rules

1. Read the files you will touch first, plus `App.css` and `index.css`.
2. Make the smallest change that satisfies the request. One concern per change.
3. Never break the flow: scan → details, or the error path back to the scanner.
4. Run lint and build, and report the result. Say what you verified and what you could not.
5. Do not commit, push or deploy unless asked.

## Definition of done

- Lint reports 0 warnings and 0 errors. Build succeeds.
- The scan → report flow still works with a real photo.
- The new UI works at 390, 768 and 1440 px.
- No Tailwind classes, no new dependencies, no invented medical facts.
- Every field the API may omit has a safe fallback.

## Optional next tasks — ask before you start

Each one is a separate change:

1. Save a scan to a local list (`localStorage`), with a history screen and delete.
2. Print-friendly report using `@media print`.
3. Share the report with `navigator.share`, with a copy-link fallback.
4. Retake prompt when `imageQuality.retakeRecommended` is true.
5. Real backend health check in the UI, with an offline banner.
6. Unit tests for the field fallbacks and the upload validation.
