# React Developer Hiring Assignment

This submission uses the open-source repo `berthutapea/mern-employee-salary-management` because it already has an employee, attendance, payroll, and payslip flow in React + Node/Express + MySQL, which made it a strong fit for the assignment.

## What I Added

### Overtime Entry & Approval
- New admin screen at `/data-lembur`
- Worker selection from the existing employee list
- Fields for overtime date, hours, and reason
- Frontend validation:
  - all fields required
  - hours must be 1-6
  - date cannot be in the future
  - date cannot be older than 7 days
  - reason must be at least 10 characters
- Backend validation:
  - repeats all frontend rules
  - rejects duplicate worker + date entries
  - rejects unknown workers
  - rejects entries that would push monthly overtime above 60 hours
- Entries are stored with status `Submitted for Payroll`

### Ticket Fixes
- `LF-101`: payslip print dates now render as `DD/MM/YYYY`
- `LF-102`: positive-number validation added on frontend + backend for salary and amount fields
- `LF-103`: employee designation is now a dropdown and is shown on the employee list
- `LF-104`: employee list can now be exported to CSV
- `LF-105`: employee list now has a mobile card layout so salary/details are visible without horizontal clipping

## Notes

- The source system did not have a dedicated department field. For the CSV export, I used the existing employee `status` field as the nearest available operational grouping.
- The backend now runs `sequelize.sync()` on startup so the new overtime table and session table are created automatically after the base SQL import.

## Setup

### 1. Database
- Create a MySQL database named `db_penggajian3`
- Import [`Backend/db/db_penggajian3.sql`](Backend/db/db_penggajian3.sql)

### 2. Backend
Create `Backend/.env` with:

```env
APP_PORT=5000
SESS_SECRET=deepthought-assignment-secret
DB_HOST=localhost
DB_NAME=db_penggajian3
DB_USER=root
DB_PASSWORD=
```

Then run:

```bash
cd Backend
npm install
npm start
```

### 3. Frontend

```bash
cd Frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173` and expects the backend on `http://localhost:5000`.

## Verification

- Frontend build: `npm run build` in `Frontend` succeeded
- Backend syntax check: `node --check index.js` in `Backend` succeeded

## AI Tools Used

- ChatGPT / Codex: repo reading, implementation support, validation logic, and cleanup

## Tickets Handled Differently

- `LF-104`: because this HRMS does not include a standalone department field, the CSV export uses the existing `status` field as the closest available substitute.
