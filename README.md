# SpendWise AI 🧠💰

SpendWise is an intelligent, AI-powered financial tracking application designed to make managing personal finances as easy as chatting with a friend. Built with React, TypeScript, and the Google Gemini API, it allows users to track income and expenses using natural language.

## ✨ Features

### 🤖 AI-Powered Entry & Insights
*   **Natural Language Parsing**: Simply type "Lunch 15" or "Salary 5000" and the AI categorizes and records it instantly.
*   **Context Aware**: Understands corrections like "no, 1500" and handles multiple transactions in a single message.
*   **Smart Q&A**: Ask questions about your finances, such as "How much did I spend on food this week?" or "Total expenses?", and get instant answers based on your actual data.

### 📊 Dynamic Dashboard
*   **Real-time Overview**: View Total Income, Total Expenses, and Net Balance.
*   **Visual Charts**: Interactive Pie charts and Bar charts powered by Recharts to visualize spending distribution.
*   **Time Filtering**: Toggle between Weekly, Monthly, and All-time views.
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
*   **AI Integration**: Google GenAI SDK (Gemini 2.5 Flash)
*   **Charts**: Recharts
*   **Icons**: Lucide React

## 💡 AI Prompt Engineering

The application uses a sophisticated system instruction set for Gemini 2.5 Flash. It feeds the AI a "Financial Snapshot" of the user's current data (Balance, Recent Transactions, Chat History) with every message. This allows the model to perform mathematical reasoning on the client-side data without needing a backend database for analytics.
