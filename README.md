# Kennix Customer Account

React/TypeScript portal for KENNIX customers, built from the "Customer CRM" document (2026-12-01): once their project is booked, a customer signs in to follow it from design to handover. My Account has the Dashboard, My Project, Designs & Approvals, Construction Progress, Quality Updates, Payments, Documents and Customer Support, plus Profile.

It runs in one of two modes:

- **API mode** (`VITE_DATA_MODE=api`, with `VITE_API_URL` pointing at the backend's `/api/v1`): `ApiAccountService` signs in with an emailed 6-digit code (`/portal/auth/code/`, `/portal/auth/verify/`) and reads `/portal/account/`, which the backend works out from the Architecture and Project Management records. Approving a design writes the customer's approval on the Architecture checkpoint or the PM change; a support request becomes a Customer Support ticket.
- **Preview** (the default): `LocalAccountService` keeps sample accounts in `localStorage` and shows the code on screen. The sample data is exported from the backend's demo (`manage.py export_support_demo`).

## Preview sign-in

Type one of the demo customers' emails (the sign-in page doesn't list them; for example `kiran.bhatt@example.com` or `gurleen.kaur@example.com`); the 6-digit code appears on screen. The code expires after 10 minutes, a new one can be sent after 30 seconds, and 5 wrong tries void it.

## What a customer sees

- **Dashboard:** project, current stage and overall progress, the journey tracker, the next payment, pending approvals, the latest update, notifications and their contacts.
- **My Project:** the project details, the team (architect, project manager, contractor, support executive), key dates.
- **Designs & Approvals:** design options and the chosen design, items waiting for their approval (Approve, Request Changes, Add Comments), approved changes.
- **Construction Progress:** the ten customer-facing construction stages with their status and dates.
- **Quality Updates:** the quality categories and the inspections done.
- **Payments:** total value, paid, outstanding, the milestone schedule and the payment history.
- **Documents:** the ten customer documents (agreement, approved drawings, quotation, receipts, handover certificate and more) as they become available.
- **Customer Support:** raise a request (category, subject, description, files), get a ticket number, follow it through five steps, reply, and confirm and rate the resolution ("No" reopens it).

Never shown: internal notes, the teams' internal statuses, owners' workloads, contractor costs.

## Run and check

API mode against a local backend: `VITE_DATA_MODE=api npm run dev -- --port 5182` (the backend's development CORS allows port 5182).

```bash
npm install
npm run dev -- --port 5182
npm run lint && npm run typecheck && npm test && npm run build
```
