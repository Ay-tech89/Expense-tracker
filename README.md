# Expense Tracker 

A finance tracker featuring advanced analytics, budget limits, savings goals, and a unified storage engine supporting Guest Mode.

---

## Key Features

- **Guest-First Architecture**: Explore and use all dashboard components, budgets, savings goals, and charts immediately without registering. All data is persisted in browser `localStorage`.
- **Cloud Sync on Auth**: A header banner prompts guest users to log in or register. Once authenticated, their guest data is automatically synced to the server SQLite database.
- **Analytics & Visualizations**: Dynamic charts (Recharts) for monthly cash flow trends and category distribution.
- **Monthly Category Budgets**: Set spending limits on categories. Visual gauges warn you when you hit 80% and exceed 100% of limits.
- **Interactive Savings Goals**: Set savings targets and log deposits/withdrawals with dynamic completion checkmarks.
- **CSV Data Actions**: Bulk export transactions to CSV, or import a CSV file to bulk upload transactions.
- **Full-Screen Viewport Portals**: Modals render at the document root to ensure perfect backdrop blur overlays and click-outside dismissal behavior.

---

## 🛠️ Tech Stack

- **Frontend**: React + Vite + TypeScript + Tailwind CSS
- **State Management**: Zustand (manages Guest/Cloud state dynamically)
- **Charts**: Recharts
- **Backend**: Node.js + Express + TypeScript
- **Database**: SQLite (managed with Prisma ORM)
- **Authentication**: JWT (JSON Web Tokens)

---

## 📂 Project Structure

```text
├── client/                 # React Frontend
│   ├── src/
│   │   ├── components/     # UI Layout & Modal Portals
│   │   ├── pages/          # Dashboard, Budgets, Goals, Transactions
│   │   ├── store/          # Zustand State & API Sync
│   │   └── utils/          # Web Audio & CSV Parsers
└── server/                 # Express Backend
    ├── prisma/             # Schema & SQLite DB File
    └── src/
        ├── controllers/    # Route Handlers & Analytics
        ├── middleware/     # JWT Auth Verification
        └── routes/         # Express API Routing
```

---


##  How to Run Locally

### 1. Backend Server Setup
Navigate into the server directory, install dependencies, and run migrations:
```bash
cd server
npm install
npm run prisma:push   # Initializes the SQLite database
npm run dev           # Starts the API server on http://localhost:3002
```

### 2. Frontend Client Setup
Open a new terminal window, navigate into the client directory, install dependencies, and start Vite:
```bash
cd client
npm install
npm run dev           # Starts the client server on http://localhost:5174
```

Open `http://localhost:5174` in your browser to start tracking your finances!
