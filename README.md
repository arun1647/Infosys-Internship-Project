# BudgetWise AI 🚀

An advanced, AI-powered expense tracking and budgeting web application featuring predictive analytics, smart alerts, and highly interactive dashboards. Built on a modern full-stack architecture using React, Node.js, Express, and MongoDB.

## ✨ Core Features
- **Intelligent Dashboard:** Real-time metrics overview, responsive Recharts visualization, and fully adaptable multi-currency formatting via live context syncs.
- **AI Financial Advisor:** An embedded interactive Chatbot simulating contextual spending pattern analysis and providing actionable savings guidance.
- **Predictive ML Analytics:** Custom Linear Regression backend algorithms predicting `$n+1` future month expense velocity visualized natively on interactive Line Charts.
- **Smart Notification Engine:** Dynamic banner system tracking goal thresholds and warning of strict budget breaches.
- **Receipt OCR AI Scanner:** Automated 'Tesseract.js' image processing converting physical receipt photos into accurately categorized digital ledger entries.
- **Blockchain Ledger Security:** Immutable SHA-256 cryptographic chaining appended behind every single transaction to ensure critical data integrity.
- **Social Community Forum:** A dedicated platform hub engaging users with shared financial tips and like interactions natively managed.
- **Progressive Web App (PWA):** Enterprise caching via Workbox and NetworkFirst patterns with mobile installability enabled.

## 🛠 Tech Stack
- **Frontend Stack:** React (Vite), Tailwind CSS v3, Recharts, Lucide Icons, Context API.
- **Backend Stack:** Node.js, Express.js, Mongoose/MongoDB, JSON Web Token (JWT) Auth, Tesseract.js (Node), Native Crypto (SHA-256).

## ⚡ Quick Start

### 1. Database Setup
Ensure that you are running a local instance of MongoDB (Default URI: `mongodb://localhost:27017/budgetwise`).

### 2. Launching the Data Server
```bash
cd backend
npm install
npm run dev
```
*(Server initializes locally on `http://localhost:5000`)*

### 3. Launching the User Interface
```bash
cd frontend
npm install
npm run dev
```
*(Vite initializes the live-reload PWA on `http://localhost:5173`)*

---
*Developed as an AI-powered expense tracking and budgeting web application showcasing comprehensive technical implementations spanning Data Analytics, Machine Learning, UI/UX, and Blockchains.*
