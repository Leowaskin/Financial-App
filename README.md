# 💼 FinanceFlow — Multi-User Financial Management Platform

> **Portfolio Showcase Edition**: Full-stack personal finance application featuring secure user authentication, cloud database integration (Supabase), and interactive financial analytics.

<img width="1512" height="949" alt="FinanceFlow Dashboard Screenshot" src="https://github.com/user-attachments/assets/8bb56d6f-77f9-4645-bd0d-31d30fa6697c" />

---

## 📌 Project Overview

**FinanceFlow** is a modern, enterprise-ready full-stack financial web application built to empower users with real-time control over their financial health. Designed with a modular architecture, the application offers an intuitive dashboard, dynamic asset management, expense categorization, customizable budgets, goal milestones, and automated bill payment tracking.

This repository serves as a portfolio project demonstrating modern web development best practices, scalable state management, cloud backend integration, and responsive UI design.

---

## ✨ Key Features & Architecture

### 🔐 1. Secure Authentication & User Isolation
- **Authentication System**: User sign-up, login, and session persistence powered by Supabase Auth.
- **Row-Level Security (RLS)**: Enforced database-level policies ensuring complete isolation of user financial data.

### 📊 2. Comprehensive Financial Dashboard
- Real-time aggregation of net worth, total account balances, monthly income vs. expenses, and overall savings metrics.
- Visual charts and analytics rendered via Recharts for quick financial insights.

### 💳 3. Multi-Account CRUD Management
- Track checking, savings, credit card, investment, and loan accounts.
- Automatic balance adjustments upon transaction entry.

### 📝 4. Income & Expense Tracking
- Log granular financial records with custom categories, dates, payment accounts, and notes.
- Instant search, filter, and sorting capabilities.

### 🎯 5. Budgeting & Financial Goals
- **Budgeting Engine**: Set monthly spending limits per category with progress status indicators.
- **Savings Goals Tracker**: Define financial milestones, allocate savings, and track percentage completion.

### 🔔 6. Recurring Bill Management
- Upcoming and overdue bill notifications to ensure zero missed payments.
- One-click bill settlement updates.

---

## 🛠️ Technology Stack

| Category | Technology | Description |
| --- | --- | --- |
| **Frontend Core** | React (Vite) | Component-driven architecture using modern React Hooks |
| **Backend & Database** | Supabase (PostgreSQL) | Real-time database, Authentication & Row Level Security |
| **State & Async Data** | TanStack Query | Efficient server state caching, optimistic updates, and invalidation |
| **Styling & UI** | Tailwind CSS | Modern responsive utility-first layout & custom component styling |
| **Data Visualization** | Recharts | Dynamic interactive financial charts and visual metrics |
| **Routing** | React Router | Seamless client-side single page navigation |
| **Icons & Utilities** | Lucide React, date-fns | Clean SVG icon library & robust date formatting |

---

## 🚀 Getting Started & Local Development

### 1. Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- **Supabase Account**: (For database & authentication backend)

### 2. Installation

```bash
# Clone the repository
git clone https://github.com/Leowaskin/Financial-App.git
cd Financial-App

# Switch to the portfolio branch
git checkout portfolio-version

# Install dependencies
npm install
```

### 3. Environment Configuration

Create a `.env` file in the root directory:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Running the Development Server

```bash
npm run dev
```
Open `http://localhost:5173` to view the application in your browser.

---

## 💻 Technical Highlights for Recruiters & Reviewers

- **Optimistic UI Updates**: Built with TanStack Query to ensure instant feedback on financial entries without waiting for network roundtrips.
- **Component Modularization**: Clean separation of UI components, entity API services, custom hooks, and route views.
- **Scalable Design Patterns**: Client-side API abstraction layer (`apiClient.js`) enabling smooth switching between cloud endpoints and alternative persistence layers.

---

## 📜 License
This project is open-source and available under the [MIT License](LICENSE).
