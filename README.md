<img width="1512" height="949" alt="image" src="https://github.com/user-attachments/assets/8bb56d6f-77f9-4645-bd0d-31d30fa6697c" />

FinanceFlow - Project Documentation
1. Project Overview
FinanceFlow is a modern, single-page web application designed to help users manage their personal finances with ease. It provides a clean, intuitive dashboard to track accounts, transactions, budgets, goals, and bills, all powered by a real-time backend.

This project was built using React and Vite, with a focus on a modern, component-based architecture and a sleek, responsive user interface styled with Tailwind CSS.

2. Key Features
Dashboard Overview: Provides an at-a-glance summary of the user's total balance, monthly income versus expenses, and total savings.

Account Management: Implements full CRUD (Create, Read, Update, Delete) functionality for all financial accounts, including checking, savings, credit cards, and loans.

Transaction Tracking: Allows users to log all income and expenses with detailed descriptions, categories, and dates.

Budgeting: Enables users to set monthly spending limits for different categories and visually track their progress throughout the month.

Savings Goals: Facilitates the creation and management of financial goals, allowing users to track their savings progress and add funds to stay on target.

Bill Management: Helps users keep track of upcoming and recurring bills to avoid missed payments. It includes features to mark bills as paid and provides status updates (upcoming, due soon, overdue).

Responsive Design: The application features a beautiful and functional interface that works seamlessly on both desktop and mobile devices.

3. Technology Stack
The project leverages a modern and robust set of technologies to deliver a high-quality user experience.

| Category | Technology |
| --- | --- |
| Frontend Framework | React (with Hooks) & Vite |
| Data Layer | LocalStorage (Fully client-side, private & offline-capable) |
| Styling | Tailwind CSS |
| Routing | React Router |
| Data Fetching & State | TanStack Query |
| Charting Library | Recharts |
| Icons | Lucide React |
| Utilities | date-fns, clsx, tailwind-merge |

4. Local Setup and Installation Guide
Follow these instructions to set up and run the project locally.

4.1. Prerequisites
- **Node.js**: Version 18 or higher is recommended.
- **npm**: Included with the Node.js installation.

4.2. Run the Application
1. **Clone the Repository:**
   ```bash
   git clone https://github.com/your-username/financial-app.git
   cd financial-app
   ```

2. **Install Dependencies:**
   ```bash
   npm install
   ```

3. **Run the Development Server:**
   ```bash
   npm run dev
   ```

The application will be accessible at `http://localhost:5173`. No database setup is needed, as all data is kept locally inside your browser's `localStorage`.

### Optional: Smart Import Feature
If you want to use the AI-powered Smart Import feature without manually entering your API key in the browser, you can create a `.env` file in the root directory and add your Gemini API key:
```env
VITE_GEMINI_API_KEY=your_api_key_here
```
