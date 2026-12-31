# SpendWise AI — Personal finance copilot

SpendWise is an intelligent, AI-powered financial tracking application designed to make managing personal finances as easy as chatting with a friend. Built with React, TypeScript, and Google Gemini. Users can track income and expenses through natural language, review spending patterns, and export their transaction history.

## ✨ Features

### 🤖 AI-Powered Entry & Insights
*   **Natural Language Parsing**: Simply type "Lunch 15" or "Salary 5000" and the AI categorizes and records it instantly.
*   **Context Aware**: Understands corrections like "no, 1500" and handles multiple transactions in a single message.
*   **Smart Q&A**: Ask questions about your finances, such as "How much did I spend on food this week?" or "Total expenses?", and get instant answers based on your actual data.

### 📊 Dynamic Dashboard
*   **Real-time Overview**: View Total Income, Total Expenses, and Net Balance.
*   **Visual Charts**: Interactive Pie charts and Bar charts powered by Recharts to visualize spending distribution.
*   **Time Filtering**: Toggle between Weekly, Monthly, and All-time views.
*   **Persistent Workspace**: Transactions, settings, and chat history are saved in the current browser using local storage.
*   **CSV Export**: Download transaction records for spreadsheet analysis.
*   **Monthly Budget**: Set a spending limit and see the amount spent, remaining balance, or over-budget status.
*   **Income Management**: Easily set or edit your initial balance/income directly from the dashboard.

### 🌍 Multi-Currency Support
*   **Global Ready**: Support for major currencies including USD ($), PKR (Rs), EUR (€), GBP (£), INR (₹), and more.
*   **Locale Formatting**: Currencies are formatted according to their specific locale standards.

### 📝 Transaction Management
*   **Sortable List**: Sort transactions by Date (Newest), Amount (High to Low), or Amount (Low to High).
*   **Categories**: Automatic categorization into Food, Transport, Housing, Entertainment, Utilities, Health, Shopping, and more.
*   **Edit/Delete**: Easily remove incorrect entries.

## 🚀 Getting Started

1.  **Select Currency**: On first load, choose your preferred currency.
2.  **Set Income (Optional)**: Enter your starting balance or monthly salary.
3.  **Start Chatting**:
    *   *Add Expense*: "Coffee 5", "Uber 12", "Rent 1200"
    *   *Add Income*: "Freelance project 500", "Sold bike 100"
    *   *Ask Questions*: "What is my balance?", "How much for transport?"

## 🛠️ Tech Stack

*   **Frontend**: React 19, TypeScript, Vite
*   **Styling**: Tailwind CSS
*   **AI Integration**: Google GenAI SDK (Gemini 2.5 Flash), using a user-supplied Gemini API key
*   **Charts**: Recharts
*   **Icons**: Lucide React

## 💡 AI Prompt Engineering

The application uses a sophisticated system instruction set for Gemini 2.5 Flash. It feeds the AI a "Financial Snapshot" of the user's current data (Balance, Recent Transactions, Chat History) with every message. This allows the model to perform mathematical reasoning on the client-side data without needing a backend database for analytics.


## Privacy and API key setup

SpendWise is a browser-based prototype. Add your own Gemini API key in AI settings. The key is stored in that browser's local storage and sent directly from the browser to Google's Gemini API. It is not embedded in the production JavaScript bundle or sent to a SpendWise backend. Anyone with access to the browser profile can access locally stored data and the key, so use a trusted device and do not use this prototype for bank credentials, payment-card data, or other highly sensitive financial information.

Transactions and chat history are stored locally in the browser. Clearing site data or using a different browser/device will remove or separate that data. CSV export lets users create their own backup. This version does not connect to bank accounts, initiate payments, or provide regulated financial advice.

## Local development

```bash
npm install
npm run dev
npm run check
```

## Hackathon problem and solution

**Problem:** People often record spending inconsistently and struggle to understand where their money goes. Manual categorization and fragmented records make it harder to maintain a useful personal budget.

**Solution:** SpendWise AI provides a conversational interface for recording transactions, asking questions about recorded data, reviewing spending charts, and exporting records. The AI extracts transaction details, while the app's transaction ledger remains the source of truth for totals and charts.

**Current limitations:** Data is browser-local rather than cloud-synced; AI-generated transaction details should be reviewed; no bank integrations, payment execution, or investment recommendations are provided.
