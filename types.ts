export enum Category {
  FOOD = 'Food',
  TRANSPORT = 'Transport',
  HOUSING = 'Housing',
  ENTERTAINMENT = 'Entertainment',
  UTILITIES = 'Utilities',
  HEALTH = 'Health',
  SHOPPING = 'Shopping',
  INCOME = 'Income',
  OTHER = 'Other'
}

export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  amount: number;
  category: Category;
  description: string;
  date: string; // ISO Date string
  type: TransactionType;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export type FilterType = 'all' | 'week' | 'month';

export type SortOption = 'date-desc' | 'amount-asc' | 'amount-desc';

export interface CurrencyConfig {
  code: string;
  symbol: string;
  locale: string;
  name: string;
}

export interface TransactionDetails {
  amount: number;
  category: string;
  description: string;
  date: string;
  type: TransactionType;
}

// API Response Types
export interface TransactionExtractionResult {
  isTransaction: boolean;
  transactions?: TransactionDetails[];
  conversationalResponse: string;
}