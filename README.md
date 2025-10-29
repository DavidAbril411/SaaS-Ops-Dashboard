# SaaS Ops Dashboard

Real-time dashboard for SaaS operations teams. Incoming events from Make (or the included simulator) are persisted to Firestore through a Firebase Cloud Function. A Next.js frontend renders live KPIs with ShadCN UI components and Chart.js visualisations.

```
Google Sheets -> Make Scenario -> Firebase Function (/api/newRecord) -> Firestore -> Next.js Dashboard
```

## Stack

- Next.js 16 App Router · TypeScript · TailwindCSS v4 · ShadCN UI
- Chart.js + react-chartjs-2 for visualisations
- Firebase: Firestore + Cloud Functions (Express wrapper)
- Scheduled mock function (`simulateMake`) generates demo traffic every 10 minutes
- Railway-ready: run the Next.js frontend and the Functions API as separate services

## Project layout

```
app/                    Next.js routes (App Router)
components/             ShadCN components and dashboard widgets
functions/              Firebase Functions (TypeScript + Express)
firebase.json           Firebase configuration
.env.example            Required environment variables
```

## Prerequisites

- Node.js 18.18+ (Railway defaults to Node 20 LTS)
- npm 10+
- Firebase project with Firestore enabled (for production usage)

## Environment variables

Copy `.env.example` to `.env.local` and fill in the values:

```bash
cp .env.example .env.local
```

- `API_BASE_URL` / `NEXT_PUBLIC_API_BASE_URL`: Base URL of the Functions API (e.g. `http://localhost:8080` when running locally or your Railway Functions URL).
- `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`, `FIREBASE_DATABASE_URL`: Service account credentials with access to Firestore.
- `FIREBASE_FUNCTION_REGION` (optional): Deployment region for Firebase Functions (defaults to `us-central1`).

Set the same variables for the Functions service when deploying.

## Local development

Install dependencies for both the frontend and the Functions workspace:

```bash
npm install
cd functions && npm install
```

Run the API (Express + Firebase Admin) and the Next.js frontend in separate terminals:

```bash
# Terminal 1 – Firebase Functions API
npm run dev:functions

# Terminal 2 – Next.js frontend
npm run dev
```

- Functions API: `http://localhost:8080`
- Next.js frontend: `http://localhost:3000`

Trigger mock data manually during demos:

```bash
curl -X POST http://localhost:8080/api/mock
```

## API surface

- `POST /api/newRecord` – Entry point for Make. Accepts a JSON payload with `type` (`sale`, `ticket`, `invoice`) and the corresponding record fields. Stores the record, updates aggregates, and returns `{ status: "stored" }`.
- `GET /api/metrics` – Returns the aggregated metrics consumed by the dashboard (totals, revenue trend, ticket trend, invoice status breakdown).
- `POST /api/mock` – Generates a random payload and feeds it through the same pipeline. Helpful for local demos.

Scheduled function: `simulateMake` (Pub/Sub) runs every 10 minutes and reuses the same pipeline to keep demo environments populated.

## Data model

Firestore collections:

- `sales` – Raw sales events (`amount`, `currency`, `timestamp`).
- `tickets` – Support tickets (`status`, `responseTimeMinutes`, `priority`).
- `invoices` – Billing events (`amount`, `status`, `dueDate`).
- `metrics/summary` – Aggregated KPIs (totals, trends, invoice status counts, metadata).

## Railway deployment

Create two services from this repository:

1. **Frontend (Next.js)**

   - Install command: `npm install`
   - Build command: `npm run build`
   - Start command: `npm run start`
   - Variables: copy `.env.local` values (at least `NEXT_PUBLIC_API_BASE_URL`).

2. **Backend (Functions API)**
   - Service path: `functions`
   - Install command: `npm install`
   - Build command: `npm run build`
   - Start command: `npm start`
   - Variables: same Firebase credentials + `PORT` (Railway injects automatically).

Because the Functions API is an Express server that wraps the Firebase Cloud Function handlers, Railway can run it like any other Node service while the same codebase remains deployable to Google Cloud Functions using the Firebase CLI (`npm run deploy:functions`).

## Deployment to Firebase

If you also want to run the backend on Firebase infrastructure:

1. Install the Firebase CLI and login: `npm install -g firebase-tools`, `firebase login`.
2. Select the target project: `firebase use <project-id>`.
3. Build the functions bundle: `npm run build:functions`.
4. Deploy: `firebase deploy --only functions`.

## Testing & linting

- `npm run lint` – ESLint for the Next.js codebase.
- `cd functions && npm run build` – Type-check the backend (build fails if TypeScript errors are present).

## Further enhancements

- Add authentication/authorisation in front of the dashboard (e.g. NextAuth or Firebase Auth).
- Extend the metrics API with granular charts (e.g. revenue by plan, SLA breaches per priority).
- Wire the mock scheduler to real Make scenarios by swapping the HTTP POST endpoint URL.
