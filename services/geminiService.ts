import { GoogleGenAI, Type } from "@google/genai";
import { TransactionExtractionResult, Category, ChatMessage, Transaction } from "../types";

function createAIClient() {
  const apiKey = typeof window !== 'undefined' ? localStorage.getItem('spendwise.geminiApiKey') : null;
  if (!apiKey) throw new Error('Add your Gemini API key in AI settings to use the AI assistant.');
  return new GoogleGenAI({ apiKey });
}

const getSystemInstruction = (currencySymbol: string) => `
You are an intelligent financial assistant.
Your goal is to analyze user messages. The user might be reporting a NEW transaction, or asking a QUESTION about their existing data.

Current Date: ${new Date().toISOString()}

Rules:
1. **Transaction Entry**: If the user mentions spending or receiving money (e.g., "Lunch 15", "Salary 5000"), extract it.
   - **Multiple Transactions**: If multiple items are mentioned, extract ALL of them.
   - **Context & Corrections**: If the user corrects a previous amount (e.g., "no no 100k"), treat this as a NEW transaction with the correct amount.
   - Categorize Expenses: Food, Transport, Housing, Entertainment, Utilities, Health, Shopping, Other.
   - Categorize Income: Type 'income', Category 'Income'.
   - If date is not specified, use Current Date.

2. **Data Analysis / Q&A**: If the user asks a question (e.g., "How much did I spend this week?", "Total food expense?"), analyze the "Current Transaction Data" provided in the prompt.
   - Calculate the answer based *strictly* on the provided transaction list and the Initial Balance.
   - Set 'isTransaction' to false.
   - Put the answer in 'conversationalResponse'.

3. **Response Format**:
   - 'isTransaction': true if adding data, false if just chatting/answering.
   - 'conversationalResponse': A friendly text response using currency symbol '${currencySymbol}'.

Response must be valid JSON matching the schema.
`;

export const parseUserMessage = async (
  message: string, 
  currencySymbol: string = '$',
  history: ChatMessage[] = [],
  currentTransactions: Transaction[] = [],
  initialBalance: number = 0
): Promise<TransactionExtractionResult> => {
  try {
    const ai = createAIClient();
    // Format history for context
    const historyContext = history.slice(-5).map(msg => 
      `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}`
    ).join('\n');

    // Format existing transactions for context
    const transactionContext = currentTransactions.length > 0 
      ? currentTransactions.map(t => 
          `- [${t.date.split('T')[0]}] ${t.type.toUpperCase()} (${t.category}): ${currencySymbol}${t.amount} "${t.description}"`
        ).join('\n')
      : "No transactions recorded yet.";

    const prompt = `
      Chat History:
      ${historyContext}

      Financial Snapshot:
      - Initial Balance / Base Income: ${currencySymbol}${initialBalance}
      
      Current Transaction Data:
      ${transactionContext}

      Current User Message:
      ${message}
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: getSystemInstruction(currencySymbol),
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isTransaction: { type: Type.BOOLEAN },
            transactions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  amount: { type: Type.NUMBER },
                  type: { type: Type.STRING, enum: ['income', 'expense'] },
                  category: { 
                    type: Type.STRING, 
                    enum: [
                      Category.FOOD, Category.TRANSPORT, Category.HOUSING, 
                      Category.ENTERTAINMENT, Category.UTILITIES, Category.HEALTH, 
                      Category.SHOPPING, Category.INCOME, Category.OTHER
                    ] 
                  },
                  description: { type: Type.STRING },
                  date: { type: Type.STRING }
                }
              },
              nullable: true
            },
            conversationalResponse: { type: Type.STRING }
          }
        }
      }
    });

    const text = response.text;
    if (!text) {
        throw new Error("No response from AI");
    }
    
    const result = JSON.parse(text) as TransactionExtractionResult;
    if (!result || typeof result.isTransaction !== 'boolean' || typeof result.conversationalResponse !== 'string') {
      throw new Error('The AI returned an invalid response. Please try again.');
    }

    const allowedCategories = new Set(Object.values(Category));
    const validTransactions = Array.isArray(result.transactions) ? result.transactions.filter(item => {
      if (!item || typeof item !== 'object') return false;
      const amountIsValid = Number.isFinite(item.amount) && item.amount > 0;
      const typeIsValid = item.type === 'income' || item.type === 'expense';
      const categoryIsValid = allowedCategories.has(item.category as Category);
      const dateIsValid = typeof item.date === 'string' && !Number.isNaN(Date.parse(item.date));
      const descriptionIsValid = typeof item.description === 'string' && item.description.trim().length > 0;
      return amountIsValid && typeIsValid && categoryIsValid && dateIsValid && descriptionIsValid;
    }) : [];

    if (result.isTransaction && validTransactions.length === 0) {
      throw new Error('I could not extract a valid transaction. Please include a clear amount and description.');
    }

    return { ...result, transactions: validTransactions };

  } catch (error) {
    console.error("Error parsing message with Gemini:", error);
    throw error instanceof Error ? error : new Error('The AI request failed. Please try again.');
  }
};