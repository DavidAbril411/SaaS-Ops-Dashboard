# SaaS Ops Dashboard – Executive Summary

## Overview

The SaaS Ops Dashboard is a real-time visibility layer for subscription businesses. It centralises operational KPIs—revenue, support tickets, and billing health—by combining Next.js (App Router) with Firebase Functions and Firestore. The system is designed for rapid deployments on Railway or Firebase, integrates easily with workflow automation tools such as Make or Zapier, and includes a mock data generator for demos.

## Architecture

- **Data ingestion**: HTTP endpoint (`/api/newRecord`) on Firebase Functions accepts payloads for sales, support tickets, and invoices. The endpoint validates input with Zod and writes raw records to Firestore collections (`sales`, `tickets`, `invoices`).
- **Metrics engine**: Every write updates an aggregate document (`metrics/summary`) with totals, moving averages, and trend arrays required by the dashboard UI.
- **Automation simulator**: A scheduled function (`simulateMake`) can generate random payloads every 10 minutes; useful for demos or sandbox testing.
- **Frontend**: Next.js dashboard deployed separately. It fetches metrics via the Functions API and renders them with ShadCN components and Chart.js visualisations.
- **Deployment targets**: Rails-ready Dockerless deployment (two services: frontend and functions) or Firebase-native (`firebase deploy --only functions`).

## Key Features

1. **Real-time KPIs**: Automatic aggregation for revenue, average response time, open tickets, and overdue invoices.
2. **Visual analytics**: Combined line chart (revenue vs ticket volume) plus progress bars for invoice status.
3. **Server-side rendering**: Metrics loaded on the server for consistent performance.
4. **Secure credential loading**: Environment variables (`.env.local`) for service account credentials; local development supported via `dotenv`.
5. **Task automation ready**: Single webhook for Make/Zapier simplifies integration with spreadsheets, CRMs, help desks, or billing tools.

## Suggested Enhancements for Automation Platforms

### Make (Integromat)

- **Google Sheets to Dashboard**: Trigger on new rows for Sales/Tickets/Invoices; transform columns to the expected JSON and POST to `/api/newRecord`.
- **Slack/Teams Alerts**: After a record is stored, branch to notify support or finance teams when `ticket.priority = "urgent"` or `invoice.status = "overdue"`.
- **AirTable/Notion Sync**: Regular scenario that mirrors Firestore records into collaborative tools for larger teams.

### Zapier

- **Stripe / Chargebee sales events**: Capture payment success webhooks, enrich them with customer metadata, and call the dashboard API to keep revenue KPIs current.
- **Zendesk/Freshdesk ticket sync**: When a ticket is created or status changes, send the update to `/api/newRecord` to keep the active/response-time metrics in sync.
- **Accounts receivable follow-ups**: When an invoice becomes overdue, trigger Gmail or HubSpot sequences automatically.

### Common Add-ons

- **Bi-directional status updates**: Add a `/api/updateRecord` endpoint so automations can both create and close tickets/invoices.
- **Daily metric snapshots**: Use Make/Zapier to export the aggregated metrics to Google Slides/Docs for asynchronous reporting.
- **Alert thresholds**: Store configurable thresholds in Firestore (e.g., `maxAllowedOverdueInvoices`) and send notifications when breached.

## Business Value

- **Operations visibility**: Leadership sees revenue health and support load without juggling multiple dashboards.
- **Faster response**: Support leads can identify rising ticket volumes and reprioritize resources.
- **Cash flow risk management**: Finance teams receive early warnings on overdue invoices.
- **Automation-first**: Integrations with Make/Zapier reduce manual data entry and ensure KPIs reflect source-of-truth systems.
- **Scalable deployment**: Railway hosting allows independent scaling of frontend/API; Firebase Functions autoscale by default.

## Deployment Steps (Railway)

1. **Frontend service**
   - Install command: `npm install`
   - Build command: `npm run build`
   - Start command: `npm run start`
   - Environment: `NEXT_PUBLIC_API_BASE_URL` pointing to Functions service URL.
2. **Functions service**
   - Root directory: `functions`
   - Install command: `npm install`
   - Build command: `npm run build`
   - Start command: `npm start`
   - Environment: `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`, optionally `FIREBASE_DATABASE_URL`, `FIREBASE_FUNCTION_REGION`, and `PORT` (Railway default).
3. Configure a custom domain or Railway’s generated domain and update `NEXT_PUBLIC_API_BASE_URL` accordingly.

## Getting Started for Clients

1. Provision Firebase project + Firestore.
2. Generate service account credentials and add them to `.env.local` for local testing.
3. Run locally: `npm run dev:functions` and `npm run dev`.
4. Optionally connect Make/Zapier scenarios to `/api/newRecord`.
5. Deploy to Railway or Firebase.

## Future Roadmap

- Authentication layer (NextAuth, Clerk, or Firebase Auth) with role-based access.
- Historical charts (weekly/monthly comparisons) and SLA tracking.
- WebSocket or Firebase RTDB listeners for live updates without polling.
- Multi-tenant support by adding an `accountId` dimension and isolating metrics per customer.

---

**How to export to PDF/Word**: Open this markdown file in VS Code or any editor, then use a Markdown-to-PDF converter (e.g., `npx @marp-team/marp-cli docs/SaaS-Ops-Dashboard-Report.md --pdf`) or copy the content into Word/Google Docs and export as PDF.
