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

Category

Technology

Frontend Framework

React (with Hooks) & Vite

Backend & Database

Supabase (PostgreSQL with real-time REST API)

Styling

Tailwind CSS

Routing

React Router

Data Fetching & State

TanStack Query

Charting Library

Recharts

Icons

Lucide React

Utilities

date-fns, clsx, tailwind-merge

4. Check out the app here: https://financial-app-wheat.vercel.app/

5. Local Setup and Installation Guide
Follow these instructions to set up and run the project locally.

5.1. Prerequisites
Node.js: Version 18 or higher is recommended.

npm: Included with the Node.js installation.

5.2. Backend Configuration (Supabase)
Create a Supabase Project:

Navigate to supabase.com, sign up for a free account, and create a new project.

Retrieve API Credentials:

In the Supabase project dashboard, go to Settings > API.

Copy the Project URL and the anon public API Key.

Execute SQL Scripts:

Navigate to the SQL Editor in your Supabase project.

Run the SQL scripts provided in the project's README.md to create the necessary tables and security policies.

5.3. Frontend Configuration
Clone the Repository:

git clone [https://github.com/your-username/financial-app.git](https://github.com/your-username/financial-app.git)
cd financial-app

Configure Supabase Credentials:

Open the file src/api/supabaseClient.js.

Replace the placeholder values for supabaseUrl and supabaseKey with your credentials.

const supabaseUrl = 'YOUR_SUPABASE_URL';
const supabaseKey = 'YOUR_SUPABASE_ANON_KEY';

Install Dependencies:

npm install


Run the Application:

npm run dev

The application will be accessible at http://localhost:5173.
