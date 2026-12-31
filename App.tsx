import React, { useState, useCallback } from 'react';
import { Dashboard } from './components/Dashboard';
import { ChatBot } from './components/ChatBot';
import { ExpenseList } from './components/ExpenseList';
import { Transaction, ChatMessage, FilterType, Category, CurrencyConfig } from './types';
import { parseUserMessage } from './services/geminiService';
import { LayoutDashboard, List, Menu, X, Coins, Settings, ArrowRight, Download, KeyRound } from 'lucide-react';

const SUPPORTED_CURRENCIES: CurrencyConfig[] = [
  { code: 'PKR', symbol: 'Rs', locale: 'en-PK', name: 'Pakistani Rupee' },
  { code: 'USD', symbol: '$', locale: 'en-US', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', locale: 'de-DE', name: 'Euro' },
  { code: 'GBP', symbol: '£', locale: 'en-GB', name: 'British Pound' },
  { code: 'INR', symbol: '₹', locale: 'en-IN', name: 'Indian Rupee' },
  { code: 'JPY', symbol: '¥', locale: 'ja-JP', name: 'Japanese Yen' },
  { code: 'CAD', symbol: 'C$', locale: 'en-CA', name: 'Canadian Dollar' },
  { code: 'AUD', symbol: 'A$', locale: 'en-AU', name: 'Australian Dollar' },
  { code: 'CNY', symbol: '¥', locale: 'zh-CN', name: 'Chinese Yuan' },
  { code: 'AED', symbol: 'AED', locale: 'en-AE', name: 'UAE Dirham' },
];

function readStored<T>(key: string, fallback: T): T {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback; }
  catch { return fallback; }
}

const App: React.FC = () => {
  // --- State ---
  const [currency, setCurrency] = useState<CurrencyConfig | null>(() => readStored('spendwise.currency', null));
  const [initialBalance, setInitialBalance] = useState<number>(() => readStored('spendwise.initialBalance', 0));
  const [monthlyBudget, setMonthlyBudget] = useState<number>(() => readStored('spendwise.monthlyBudget', 0));
  const [showApiKeySettings, setShowApiKeySettings] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState(() => localStorage.getItem('spendwise.geminiApiKey') ?? '');
  const [showOnboardingIncome, setShowOnboardingIncome] = useState(false); // For the optional step
  const [tempIncomeInput, setTempIncomeInput] = useState(''); // Temp input for onboarding

  const [transactions, setTransactions] = useState<Transaction[]>(() => readStored('spendwise.transactions', []));
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => readStored('spendwise.chatMessages', []));
  const [filter, setFilter] = useState<FilterType>('all');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isMobileChatOpen, setIsMobileChatOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'list'>('dashboard');

  React.useEffect(() => { localStorage.setItem('spendwise.currency', JSON.stringify(currency)); }, [currency]);
  React.useEffect(() => { localStorage.setItem('spendwise.initialBalance', JSON.stringify(initialBalance)); }, [initialBalance]);
  React.useEffect(() => { localStorage.setItem('spendwise.monthlyBudget', JSON.stringify(monthlyBudget)); }, [monthlyBudget]);
  React.useEffect(() => { localStorage.setItem('spendwise.transactions', JSON.stringify(transactions)); }, [transactions]);
  React.useEffect(() => { localStorage.setItem('spendwise.chatMessages', JSON.stringify(chatMessages)); }, [chatMessages]);

  const handleExportCsv = () => {
    const header = ['Date', 'Type', 'Category', 'Description', 'Amount', 'Currency'];
    const rows = transactions.map(t => [t.date, t.type, t.category, t.description, t.amount, currency?.code ?? '']);
    const csv = [header, ...rows].map(row => row.map(value => '"' + String(value ?? '').replace(/"/g, '""') + '"').join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a'); link.href = url;
    link.download = 'spendwise-transactions-' + new Date().toISOString().slice(0, 10) + '.csv';
    link.click(); URL.revokeObjectURL(url);
  };

  const handleSaveApiKey = () => {
    const key = apiKeyInput.trim();
    if (key) localStorage.setItem('spendwise.geminiApiKey', key);
    else localStorage.removeItem('spendwise.geminiApiKey');
    setApiKeyInput(key); setShowApiKeySettings(false);
  };

  // --- Handlers ---

  const handleSendMessage = useCallback(async (text: string) => {
    if (!currency) return;

    // 1. Add user message
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: Date.now()
    };
    
    // Optimistically update chat UI
    setChatMessages(prev => [...prev, userMsg]);
    setIsProcessing(true);

    // 2. Call AI with currency context, history, transactions AND initial balance
    try {
    const result = await parseUserMessage(text, currency.symbol, chatMessages, transactions, initialBalance);

    // 3. Process Result
    if (result.isTransaction && result.transactions && result.transactions.length > 0) {
      const newTransactions: Transaction[] = result.transactions.map((details, index) => ({
        id: Date.now().toString() + `-txn-${index}`,
        amount: details.amount,
        category: details.category as Category,
        description: details.description,
        date: details.date,
        type: details.type
      }));
      
      setTransactions(prev => [...prev, ...newTransactions]);
    }

    // 4. Add Bot Response
    const botMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: result.conversationalResponse,
      timestamp: Date.now()
    };
    setChatMessages(prev => [...prev, botMsg]);
    } catch (error) {
      const botMsg: ChatMessage = { id: Date.now() + '-error', role: 'assistant', content: error instanceof Error ? error.message : 'Something went wrong. Please try again.', timestamp: Date.now() };
      setChatMessages(prev => [...prev, botMsg]);
    } finally { setIsProcessing(false); }
  }, [currency, chatMessages, transactions, initialBalance]);

  const handleDeleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  const handleCurrencySelect = (selected: CurrencyConfig) => {
    setCurrency(selected);
    setShowOnboardingIncome(true);
  };

  const handleFinishOnboarding = (skip: boolean) => {
    if (!skip && tempIncomeInput) {
      const val = parseFloat(tempIncomeInput);
      if (!isNaN(val)) {
        setInitialBalance(val);
      }
    }
    
    // Initialize chat message
    if (chatMessages.length === 0 && currency) {
      setChatMessages([{
        id: 'welcome',
        role: 'assistant',
        content: `Hello! I am SpendWise AI. I'll track your finances in ${currency.name}. Try saying "Lunch ${currency.symbol}15" or "Salary ${currency.symbol}3000".`,
        timestamp: Date.now()
      }]);
    }
    
    setShowOnboardingIncome(false);
  };

  const handleChangeCurrency = () => {
    // Just reset currency to null to trigger selector
    // We keep transactions intact, though amount values might look weird in new currency
    setCurrency(null);
    setShowOnboardingIncome(false); 
  };

  // --- 1. Currency Selection Screen ---
  if (!currency) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white max-w-2xl w-full rounded-3xl shadow-xl border border-slate-100 p-8 animate-in fade-in zoom-in duration-300">
          <div className="text-center mb-10">
            <div className="w-16 h-16 bg-indigo-600 text-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-indigo-200">
              <Coins size={32} />
            </div>
            <h1 className="text-3xl font-bold text-slate-800 mb-2">Welcome to SpendWise</h1>
            <p className="text-slate-500">Select your preferred currency to get started</p>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {SUPPORTED_CURRENCIES.map((curr) => (
              <button
                key={curr.code}
                onClick={() => handleCurrencySelect(curr)}
                className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-200 hover:border-indigo-600 hover:bg-indigo-50 transition-all duration-200 group"
              >
                <span className="text-2xl font-bold text-slate-700 group-hover:text-indigo-600 mb-1">{curr.symbol}</span>
                <span className="text-xs font-semibold text-slate-500">{curr.code}</span>
              </button>
            ))}
          </div>
          {/* Close button if we are technically "editing" currency with existing data */}
          {transactions.length > 0 && (
             <button 
               onClick={() => {
                 // Find previous currency if possible, or just default to USD logic or stay stuck. 
                 // Actually, better to just let them pick. 
                 // If they want to cancel change, they can't easily if state is null.
                 // Let's assume they must pick one.
               }}
               className="mt-6 w-full text-center text-sm text-slate-400"
             >
               Selecting a new currency will apply the symbol to existing numbers.
             </button>
          )}
        </div>
      </div>
    );
  }

  // --- 2. Optional Income Onboarding ---
  if (showOnboardingIncome) {
     return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white max-w-md w-full rounded-3xl shadow-xl border border-slate-100 p-8 animate-in slide-in-from-right duration-300">
          <div className="text-center mb-8">
             <h2 className="text-2xl font-bold text-slate-800">Setup Initial Balance</h2>
             <p className="text-slate-500 text-sm mt-2">Do you want to set a starting budget or monthly income? This is optional.</p>
          </div>

          <div className="space-y-4">
             <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">{currency.symbol}</span>
                <input 
                  type="number" 
                  value={tempIncomeInput}
                  onChange={(e) => setTempIncomeInput(e.target.value)}
                  placeholder="e.g. 5000"
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-lg"
                  autoFocus
                />
             </div>
             
             <button 
               onClick={() => handleFinishOnboarding(false)}
               className="w-full py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2"
             >
               Set Balance <ArrowRight size={16} />
             </button>
             
             <button 
               onClick={() => handleFinishOnboarding(true)}
               className="w-full py-3 text-slate-500 font-medium hover:text-slate-700 transition-colors"
             >
               Skip for now
             </button>
          </div>
        </div>
      </div>
     )
  }

  // --- 3. Main App Layout ---
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row overflow-hidden">
      
      {/* Mobile Header */}
      <div className="md:hidden bg-white border-b border-slate-200 p-4 flex justify-between items-center sticky top-0 z-20">
        <div className="font-bold text-xl text-indigo-600 flex items-center gap-2">
           <div className="w-8 h-8 bg-indigo-600 text-white rounded-lg flex items-center justify-center">S</div>
           SpendWise
        </div>
        <div className="flex items-center gap-2">
           <button onClick={() => setShowApiKeySettings(true)} className="p-2 text-slate-400 hover:text-indigo-600" aria-label="AI settings"><KeyRound size={18} /></button>
           <button onClick={handleChangeCurrency} className="p-2 text-slate-400 hover:text-indigo-600">
              <Settings size={20} />
           </button>
           <button 
            onClick={() => setIsMobileChatOpen(!isMobileChatOpen)}
            className="p-2 bg-slate-100 rounded-full text-slate-600"
           >
            {isMobileChatOpen ? <X size={20} /> : <Menu size={20} />}
           </button>
        </div>
      </div>

      {/* Main Content Area (Dashboard & List) */}
      <main className={`flex-1 h-[calc(100vh-64px)] md:h-screen overflow-y-auto p-4 md:p-8 transition-all duration-300 ${isMobileChatOpen ? 'hidden md:block' : 'block'}`}>
        
        <div className="max-w-5xl mx-auto space-y-8">
            {/* Desktop Header */}
            <div className="hidden md:flex justify-between items-center mb-8">
               <div className="font-bold text-2xl text-indigo-600 flex items-center gap-2">
                  <div className="w-10 h-10 bg-indigo-600 text-white rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">S</div>
                  SpendWise AI
               </div>
               <div className="flex items-center gap-4">
                  <div className="text-xs font-medium px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full">
                    {currency.code} ({currency.symbol})
                  </div>
                  <button onClick={handleExportCsv} className="flex items-center gap-2 px-3 py-2 text-sm text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Export transactions as CSV"><Download size={17} /> Export</button>
                  <button onClick={() => setShowApiKeySettings(true)} className="flex items-center gap-2 px-3 py-2 text-sm text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Configure your Gemini API key"><KeyRound size={17} /> AI settings</button>
                  <button 
                    onClick={handleChangeCurrency}
                    className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                    title="Change Currency"
                  >
                    <Settings size={20} />
                  </button>
               </div>
            </div>

            {/* Mobile Tabs */}
            <div className="md:hidden flex gap-2 mb-6 bg-white p-1 rounded-xl shadow-sm border border-slate-100">
              <button 
                onClick={() => setActiveTab('dashboard')}
                className={`flex-1 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 ${activeTab === 'dashboard' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500'}`}
              >
                <LayoutDashboard size={16} /> Dashboard
              </button>
              <button 
                onClick={() => setActiveTab('list')}
                className={`flex-1 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 ${activeTab === 'list' ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500'}`}
              >
                <List size={16} /> Transactions
              </button>
            </div>

            {/* Content */}
            <div className={`space-y-8 ${activeTab === 'dashboard' ? 'block' : 'hidden md:block'}`}>
               <Dashboard 
                  transactions={transactions} 
                  filter={filter} 
                  setFilter={setFilter}
                  currency={currency}
                  initialBalance={initialBalance}
                  onUpdateInitialBalance={setInitialBalance}
                  monthlyBudget={monthlyBudget}
                  onUpdateMonthlyBudget={setMonthlyBudget}
               />
            </div>

            <div className={`space-y-8 ${activeTab === 'list' ? 'block' : 'hidden md:block'}`}>
              <ExpenseList 
                expenses={transactions} 
                onDelete={handleDeleteTransaction} 
                currency={currency}
              />
            </div>
        </div>
      </main>

      {showApiKeySettings && <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="api-key-title"><div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-6 space-y-4"><div className="flex items-center justify-between"><h2 id="api-key-title" className="text-lg font-semibold text-slate-800">AI settings</h2><button onClick={() => setShowApiKeySettings(false)} className="p-2 text-slate-400" aria-label="Close settings"><X size={18}/></button></div><p className="text-sm text-slate-500">Add your own Gemini API key. It stays in this browser's local storage and is sent directly to Google's Gemini API, not to a SpendWise server.</p><input type="password" value={apiKeyInput} onChange={e => setApiKeyInput(e.target.value)} placeholder="Gemini API key" autoComplete="off" className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"/><div className="flex justify-end gap-2"><button onClick={() => { setApiKeyInput(''); localStorage.removeItem('spendwise.geminiApiKey'); setShowApiKeySettings(false); }} className="px-4 py-2 text-sm text-rose-600 rounded-lg">Remove key</button><button onClick={handleSaveApiKey} className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg">Save key</button></div><p className="text-xs text-slate-400">Get a key from Google AI Studio. Treat it like a password and use a trusted device.</p></div></div>}

      {/* Chat Sidebar */}
      <aside className={`
        fixed md:relative z-30
        top-16 md:top-0 right-0 bottom-0 left-0 md:left-auto
        w-full md:w-[400px] lg:w-[450px]
        bg-white shadow-2xl md:shadow-none
        transform transition-transform duration-300 ease-in-out
        ${isMobileChatOpen ? 'translate-x-0' : 'translate-x-full md:translate-x-0'}
      `}>
        <ChatBot 
          messages={chatMessages} 
          onSendMessage={handleSendMessage} 
          isProcessing={isProcessing}
          currencySymbol={currency.symbol}
        />
      </aside>
    </div>
  );
};

export default App;