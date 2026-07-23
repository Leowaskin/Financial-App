# 💸 FinanceFlow (Personal Edition)

A sleek, privacy-focused, offline-capable personal finance tracker designed for multi-currency asset management, automated AI transaction importing, and long-term financial goal planning.

---

## 🌟 Key Features

* 🌍 **Multi-Currency Support**: Seamlessly manage accounts in multiple currencies (USD, AED, EUR, GBP, JPY, CAD, AUD) with real-time conversion rates normalized to a USD base balance.
* 🤖 **AI Smart Import (Gemini 3.5 Flash)**: Snap a photo or screenshot of receipts, transaction logs, or daily notes. The built-in vision AI automatically extracts transaction details (date, amount, currency, category, description) and pre-selects the corresponding currency account.
* 🤝 **Parental Payback Ledger**: Dedicated module to log, track, and manage parent investment contributions and repayment schedules over time.
* 🎯 **Intuitive Savings Goals**: Track progress toward custom savings goals categorized by *In Progress* and *Completed*, with automated fund allocations.
* 🔒 **100% Client-Side & Private**: All financial data is stored locally in your browser (`localStorage`). No tracking, no external database servers, complete privacy.
* 📊 **Interactive Financial Analytics**: Rich visualizations powered by Recharts, categorized expense breakdowns, and monthly financial summaries.
* ⚙️ **One-Click Reset**: Built-in data utility to reset application state whenever you want a fresh start.

---

## 🛠️ Technology Stack

| Layer | Technology |
| --- | --- |
| **Frontend Framework** | React (Vite) |
| **Styling** | Vanilla CSS + Tailwind CSS + Shadcn UI |
| **State & Data Fetching** | TanStack Query (React Query) |
| **AI Integration** | `@google/genai` (Gemini 3.5 Flash) |
| **Data Storage** | Browser `localStorage` (Zero backend required) |
| **Data Visualization** | Recharts |
| **Icons & Utilities** | Lucide React, date-fns |

---

## 🚀 Quick Start Guide

### Prerequisites
* **Node.js**: v18.0.0 or higher
* **npm**: v9.0.0 or higher

### Installation & Setup

1. **Clone the Repository & Checkout Branch**:
   ```bash
   git clone https://github.com/Leowaskin/Financial-App.git
   cd Financial-App
   git checkout personal-use
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Configure Gemini AI (Optional for Smart Import)**:
   Create a `.env` file in the root directory and add your Google Gemini API key:
   ```env
   VITE_GEMINI_API_KEY=your_gemini_api_key_here
   ```
   *(Note: You can also enter your API key directly inside the app UI when using the Smart Import modal).*

4. **Launch Development Server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

---

## 🧹 Resetting App Data

If you wish to clear all mock/stored transactions and start fresh, click the **"Reset All Data"** button located at the bottom of the sidebar navigation menu.
