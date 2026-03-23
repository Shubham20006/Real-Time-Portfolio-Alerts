# Real-Time Portfolio Alerts

This is a React-based application designed to help investors track their holdings with live price feeds and automated threshold alerts. It handles everything from bulk Excel imports to real-time gain/loss calculations and price breach notifications.

## Core Functionality

- **Live Market Feed**: A custom React context manages a simulated price engine that updates stock valuations every 4 seconds.
- **Dynamic Alerts**: Users can set +/- percentage thresholds for individual stocks. The system monitors these in the background and triggers UI notifications immediately upon a breach.
- **Portfolio Management**: Supports both manual entry and bulk `.xlsx` file uploads via SheetJS (XLSX). It automatically reconciles new data with existing holdings.
- **NSE Ticker**: A scrolling footer provides a continuous view of major NSE stock movements.

## Use Case Breakdown

### US1 & US2: Registration & Auth
The app uses a secure registration flow with Zod-based validation to ensure passwords meet complexity requirements (mix of cases, numbers, and symbols like `@#$%!^*-_`). Authentication state is preserved across the app using a dedicated `AuthContext` and protected route wrappers.

### US3 & US4: Dashboard & Stocks
The main dashboard serves as the command center for portfolio tracking. It utilizes a centralized stock master list (mapped in `mockDb.js`) to ensure all data entry is consistent with valid NSE tickers.

### US5, US6 & US7: Managing Holdings
Portfolio data can be imported in bulk from Excel sheets or added manually. The application handles data normalization—identifying tickers from various column naming conventions—and allows for easy editing or deletion of existing positions.

### US8, US9 & US10: Monitoring & Alerts
The real-time engine computes `Current Value`, `Gain/Loss (₹)`, and `% Change` on the fly. When a stock crosses a user-defined threshold, the system logs the event and dispatches a persistent alert notification to the UI.

## Technical Implementation

- **Framework**: Vite + React (Fast Refresh enabled)
- **Data Layer**: Persistent mock database using `localStorage` to simulate a REST/Postgres environment.
- **Validation**: `react-hook-form` + `zod` for strict schema enforcement.
- **Icons**: `lucide-react` for a clean, consistent interface.
- **Styling**: Modular CSS components for high performance and custom aesthetics.

## Quick Start

```bash
# Install dependencies
npm install

# Start the dev server
npm run dev

# Build for production
npm run build
```