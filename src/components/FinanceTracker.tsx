import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Wallet, Plus, Trash2, TrendingUp, TrendingDown, 
  ShoppingBag, Coffee, Car, Book, GraduationCap, X,
  ArrowUpRight, ArrowDownLeft, Target, IndianRupee,
  MoreVertical, Calendar, Tag, CreditCard, PieChart,
  Sparkles, AlertCircle
} from 'lucide-react';
import { Transaction, Budget } from '../types';
import { getFinanceAdvice } from '../services/geminiService';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { ScrollArea } from './ui/scroll-area';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { cn } from '../lib/utils';
import { toast } from 'sonner';

interface FinanceTrackerProps {
  transactions: Transaction[];
  onAddTransaction: (txn: Omit<Transaction, 'id' | 'date'>) => void;
  onDeleteTransaction: (id: string) => void;
  budgets: Budget[];
  setBudgets: React.Dispatch<React.SetStateAction<Budget[]>>;
  theme?: 'light' | 'dark';
  accentColor?: string;
}

const FinanceTracker = ({ 
  transactions, 
  onAddTransaction,
  onDeleteTransaction,
  budgets,
  setBudgets,
  theme = 'dark', 
  accentColor = 'green' 
}: FinanceTrackerProps) => {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [transactionType, setTransactionType] = useState<'income' | 'expense'>('expense');
  const [ledgerFilter, setLedgerFilter] = useState<'all' | 'expense' | 'income'>('all');
  const [newTx, setNewTx] = useState({ 
    title: '', 
    amount: '', 
    category: 'Other' as Transaction['category'] 
  });
  const [aiAdvice, setAiAdvice] = useState<string>("Analyzing your spending habits...");

  React.useEffect(() => {
    const fetchAdvice = async () => {
      const advice = await getFinanceAdvice(transactions);
      setAiAdvice(advice);
    };
    fetchAdvice();
  }, [transactions]);

  const stats = useMemo(() => {
    const now = new Date();
    const currentMonthTransactions = transactions.filter(t => {
      const d = new Date(t.date);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });

    const income = currentMonthTransactions
      .filter(t => t.type === 'income')
      .reduce((acc, t) => acc + t.amount, 0);
    const expenses = currentMonthTransactions
      .filter(t => t.type === 'expense')
      .reduce((acc, t) => acc + t.amount, 0);
    
    // Projection Logic
    const balance = income - expenses;
    const dailyBurn = expenses / (now.getDate() || 1);
    const projectedRunway = dailyBurn > 0 ? Math.max(0, Math.floor(balance / dailyBurn)) : 30;

    return {
      income,
      expenses,
      balance,
      savingsRate: income > 0 ? Math.round(((income - expenses) / income) * 100) : 0,
      dailyBurn,
      projectedRunway
    };
  }, [transactions]);

  const categoryIcons: Record<Transaction['category'], any> = {
    Food: Coffee,
    Transport: Car,
    Study: Book,
    Leisure: ShoppingBag,
    Stationery: GraduationCap,
    Allowance: Wallet,
    Work: CreditCard,
    Other: Tag
  };

  const categoryColors: Record<Transaction['category'], string> = {
    Food: 'text-orange-500 bg-orange-500/10',
    Transport: 'text-blue-500 bg-blue-500/10',
    Study: 'text-purple-500 bg-purple-500/10',
    Leisure: 'text-pink-500 bg-pink-500/10',
    Stationery: 'text-emerald-500 bg-emerald-500/10',
    Allowance: 'text-green-500 bg-green-500/10',
    Work: 'text-cyan-500 bg-cyan-500/10',
    Other: 'text-slate-500 bg-slate-500/10'
  };

  const addTransaction = () => {
    if (!newTx.title || !newTx.amount) {
      toast.error("Please fill in all fields");
      return;
    }
    
    const amount = parseFloat(newTx.amount);
    if (isNaN(amount) || amount <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }

    onAddTransaction({
      title: newTx.title,
      amount,
      type: transactionType,
      category: newTx.category
    });
    
    // Budget Alert Logic
    if (transactionType === 'expense') {
      const budgetLimit = newTx.category === 'Food' ? 4000 : newTx.category === 'Leisure' ? 2000 : 1000;
      const categorySpent = transactions
        .filter(t => t.category === newTx.category && t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0) + amount;
        
      if (categorySpent > budgetLimit) {
        toast.error(`BUDGET EXCEEDED: ${newTx.category}`, {
          description: `You've spent ₹${categorySpent} of ₹${budgetLimit} in this category.`,
          icon: <AlertCircle className="text-red-500" />
        });
      }
    }

    setNewTx({ title: '', amount: '', category: 'Other' });
    setIsAddOpen(false);
    toast.success(`${transactionType === 'income' ? 'Income' : 'Expense'} recorded!`);
  };

  const deleteTransaction = (id: string) => {
    onDeleteTransaction(id);
    toast.info("Transaction deleted");
  };

  const formatRupees = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="space-y-8 relative z-10 pb-12">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3"
          >
            <div className="p-3 rounded-2xl bg-primary/10 text-primary">
              <Wallet size={32} />
            </div>
            <h2 className="text-4xl font-black tracking-tighter uppercase italic">Wallet</h2>
          </motion.div>
          <p className="text-muted-foreground font-medium text-sm tracking-tight ml-1">
            Student financial overview and expense tracking
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button 
            onClick={() => setIsAddOpen(true)}
            className="rounded-2xl h-14 px-8 font-black tracking-tight gap-3 shadow-xl shadow-primary/20 hover:scale-105 active:scale-95 transition-all text-lg uppercase italic"
          >
            <Plus size={22} className="stroke-[3]" /> Add Transaction
          </Button>
        </div>
      </div>

      {/* Stats Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-border/40 bg-card/40 backdrop-blur-md shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform">
             <IndianRupee size={80} />
          </div>
          <CardHeader className="pb-2">
            <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Main Balance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black tracking-tighter">{formatRupees(stats.balance)}</div>
            <div className="flex items-center gap-1 mt-1 text-[10px] font-bold text-emerald-500">
              <TrendingUp size={12} /> SAFE TO SPEND
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/40 bg-card/40 backdrop-blur-md shadow-sm relative overflow-hidden group">
          <CardHeader className="pb-2">
            <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Total Income</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black tracking-tighter text-emerald-500">{formatRupees(stats.income)}</div>
            <div className="flex items-center gap-1 mt-1 text-[10px] font-bold text-muted-foreground">
              THIS MONTH
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/40 bg-card/40 backdrop-blur-md shadow-sm relative overflow-hidden group">
          <CardHeader className="pb-2">
            <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Total Spent</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black tracking-tighter text-red-500">{formatRupees(stats.expenses)}</div>
            <div className="flex items-center gap-1 mt-1 text-[10px] font-bold text-muted-foreground">
              THIS MONTH
            </div>
          </CardContent>
        </Card>

        <Card className="border-primary/20 bg-primary/5 backdrop-blur-md shadow-sm relative overflow-hidden group">
          <CardHeader className="pb-2">
            <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Financial Runway</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black tracking-tighter text-primary">{stats.projectedRunway} Days</div>
            <div className="flex items-center gap-1 mt-1 text-[10px] font-bold text-muted-foreground uppercase">
               At ₹{Math.round(stats.dailyBurn)}/day burn
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Transactions */}
        <Card className="lg:col-span-8 border-border/40 bg-card/40 backdrop-blur-md h-[600px] flex flex-col shadow-2xl overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between bg-muted/20 pb-6 border-b border-border/20">
            <div>
              <CardTitle className="text-2xl font-black tracking-tighter uppercase italic">Ledger</CardTitle>
              <CardDescription className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Transaction History</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button onClick={() => setLedgerFilter('all')} variant="ghost" size="sm" className={cn("h-8 rounded-lg text-[10px] font-black uppercase tracking-widest", ledgerFilter !== 'all' && "opacity-50")}>All</Button>
              <Button onClick={() => setLedgerFilter('expense')} variant="ghost" size="sm" className={cn("h-8 rounded-lg text-[10px] font-black uppercase tracking-widest", ledgerFilter !== 'expense' && "opacity-50")}>Expenses</Button>
              <Button onClick={() => setLedgerFilter('income')} variant="ghost" size="sm" className={cn("h-8 rounded-lg text-[10px] font-black uppercase tracking-widest", ledgerFilter !== 'income' && "opacity-50")}>Income</Button>
            </div>
          </CardHeader>
          <ScrollArea className="flex-1">
            <div className="p-6 space-y-4">
              {transactions.filter(t => ledgerFilter === 'all' || t.type === ledgerFilter).length === 0 ? (
                <div className="text-center py-20 flex flex-col items-center gap-4">
                  <div className="w-20 h-20 rounded-full bg-muted/20 flex items-center justify-center text-muted-foreground border-2 border-dashed border-border">
                    <PieChart size={32} className="opacity-20 translate-x-0.5" />
                  </div>
                  <p className="text-muted-foreground font-bold uppercase tracking-widest text-xs italic">No transactions recorded yet.</p>
                </div>
              ) : (
                transactions.filter(t => ledgerFilter === 'all' || t.type === ledgerFilter).map((tx, idx) => {
                  const Icon = categoryIcons[tx.category] || Tag;
                  return (
                    <motion.div
                      layout
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05, type: 'spring', stiffness: 450, damping: 25 }}
                      key={tx.id}
                      className="group flex items-center justify-between p-4 rounded-3xl bg-muted/20 border border-transparent hover:border-border/40 hover:bg-muted/40 transition-all cursor-default"
                    >
                      <div className="flex items-center gap-4">
                        <div className={cn(
                          "w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner transition-transform group-hover:scale-110",
                          categoryColors[tx.category]
                        )}>
                          <Icon size={24} className="stroke-[2.5]" />
                        </div>
                        <div>
                          <h4 className="font-bold text-base tracking-tight">{tx.title}</h4>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{tx.category}</span>
                            <div className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                            <span className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest">
                              {new Date(tx.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-6">
                        <div className="text-right">
                          <div className={cn(
                            "text-lg font-black tracking-tighter",
                            tx.type === 'income' ? 'text-emerald-500' : 'text-foreground'
                          )}>
                            {tx.type === 'income' ? '+' : '-'}{formatRupees(tx.amount)}
                          </div>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => deleteTransaction(tx.id)}
                          className="opacity-0 group-hover:opacity-100 transition-all h-10 w-10 text-muted-foreground hover:text-red-500 hover:bg-red-500/10 rounded-xl translate-x-2 group-hover:translate-x-0"
                        >
                          <Trash2 size={18} />
                        </Button>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>
          </ScrollArea>
        </Card>

        {/* Sidebar Cards */}
        <div className="lg:col-span-4 space-y-6">
          {/* AI Insights Card */}
          <Card className="border-primary/30 bg-primary/5 backdrop-blur-xl relative overflow-hidden group shadow-2xl">
            <div className="absolute top-0 right-0 p-8 opacity-5 scale-150 group-hover:rotate-12 transition-transform duration-700 pointer-events-none">
              <Sparkles size={120} />
            </div>
            <CardHeader className="pb-2">
              <CardTitle className="text-[10px] font-black uppercase tracking-[0.3em] text-primary flex items-center gap-2">
                <Sparkles size={14} className="animate-pulse" /> Student Pulse
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-background/80 p-4 rounded-2xl border border-primary/10">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-primary/10 text-primary mt-0.5">
                    <TrendingDown size={16} />
                  </div>
                  <div>
                    <h5 className="text-[11px] font-black uppercase tracking-tight mb-1">AI Savings Tip</h5>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {aiAdvice}
                    </p>
                  </div>
                </div>
              </div>
              <Button variant="outline" className="w-full rounded-xl text-[10px] font-black uppercase tracking-[0.2em] border-primary/20 hover:bg-primary/10 hover:text-primary transition-all py-6">
                 Review Savings Plan
              </Button>
            </CardContent>
          </Card>

          {/* Quick Categories Distribution */}
          <Card className="border-border/40 bg-card/40 md">
            <CardHeader>
              <CardTitle className="text-sm font-black uppercase tracking-widest italic">Breakdown</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
               {['Food', 'Stationery', 'Leisure', 'Transport', 'Other'].map(cat => {
                 const spent = transactions.filter(t => t.category === cat && t.type === 'expense').reduce((a,b)=>a+b.amount,0);
                 const total = stats.expenses || 1;
                 const percent = Math.round((spent / total) * 100);
                 if (spent === 0) return null;
                 
                 return (
                   <div key={cat} className="space-y-1.5">
                      <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-tight">
                        <span className="text-muted-foreground">{cat}</span>
                        <span>{formatRupees(spent)}</span>
                      </div>
                      <div className="h-1.5 w-full bg-muted/30 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${percent}%` }}
                          className={cn("h-full", categoryColors[cat as keyof typeof categoryColors].split(' ')[1].replace('/10', ''))}
                        />
                      </div>
                   </div>
                 );
               })}
            </CardContent>
          </Card>

          {/* Budget Limits Card */}
          <Card className="border-border/40 bg-card/40 backdrop-blur-md shadow-2xl">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-black uppercase tracking-widest italic flex items-center gap-2">
                  <Target size={16} className="text-primary" /> Budget Goals
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
               {['Food', 'Leisure', 'Transport'].map(cat => {
                 const spent = transactions.filter(t => t.category === cat && t.type === 'expense').reduce((a,b)=>a+b.amount,0);
                 const limit = cat === 'Food' ? 4000 : cat === 'Leisure' ? 2000 : 1000;
                 const progress = Math.min(100, (spent / limit) * 100);
                 const isOver = spent > limit;
                 
                 return (
                   <div key={cat} className="space-y-2">
                      <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-tight">
                        <span className="text-muted-foreground">{cat} Target</span>
                        <span className={cn(isOver ? "text-red-500" : "text-foreground")}>
                          {formatRupees(spent)} / {formatRupees(limit)}
                        </span>
                      </div>
                      <div className="h-2 w-full bg-muted/30 rounded-full overflow-hidden border border-border/10">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${progress}%` }}
                          className={cn(
                            "h-full transition-colors",
                            isOver ? "bg-red-500" : progress > 80 ? "bg-orange-500" : "bg-primary"
                          )}
                        />
                      </div>
                      {isOver && (
                        <div className="flex items-center gap-1 text-[8px] font-black text-red-500 uppercase tracking-widest animate-pulse">
                          <AlertCircle size={10} /> Budget Exceeded
                        </div>
                      )}
                   </div>
                 );
               })}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Add Transaction Modal */}
      <AnimatePresence>
        {isAddOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-background/80 backdrop-blur-xl"
          >
            <motion.div
              layoutId="add-transaction"
              className="w-full max-w-md bg-card border-l-8 border-primary shadow-[0_0_80px_rgba(0,0,0,0.5)] rounded-3xl overflow-hidden"
            >
              <div className="p-8 border-b border-border/20 flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-black tracking-tighter uppercase italic">Record Tx</h3>
                  <p className="text-[10px] font-black text-muted-foreground tracking-widest uppercase">Finance Management</p>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setIsAddOpen(false)} className="rounded-2xl hover:bg-red-500/10 hover:text-red-500 transition-colors">
                  <X size={20} className="stroke-[3]" />
                </Button>
              </div>

              <div className="p-8 space-y-8">
                {/* Type Toggle */}
                <div className="flex p-1 bg-muted/30 rounded-2xl border border-border/50">
                  <button
                    onClick={() => setTransactionType('expense')}
                    className={cn(
                      "flex-1 h-12 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
                      transactionType === 'expense' ? "bg-background shadow-lg text-red-500" : "text-muted-foreground opacity-50"
                    )}
                  >
                    Expense
                  </button>
                  <button
                    onClick={() => setTransactionType('income')}
                    className={cn(
                      "flex-1 h-12 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
                      transactionType === 'income' ? "bg-background shadow-lg text-emerald-500" : "text-muted-foreground opacity-50"
                    )}
                  >
                    Income
                  </button>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] px-2">Identification</label>
                  <Input 
                    value={newTx.title}
                    onChange={(e) => setNewTx({ ...newTx, title: e.target.value })}
                    placeholder="e.g. Starbucks or Tutoring Fee" 
                    className="rounded-2xl h-16 bg-muted/20 border-2 border-transparent focus:border-primary/50 text-base font-bold placeholder:font-medium placeholder:opacity-30"
                  />
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] px-2">Valuation (₹)</label>
                    <Input 
                      type="number"
                      value={newTx.amount}
                      onChange={(e) => setNewTx({ ...newTx, amount: e.target.value })}
                      placeholder="0" 
                      className="rounded-2xl h-16 bg-muted/20 border-2 border-transparent focus:border-primary/50 text-xl font-black text-primary"
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] px-2">Classification</label>
                    <div className="relative">
                      <select 
                        value={newTx.category}
                        onChange={(e) => setNewTx({ ...newTx, category: e.target.value as any })}
                        className="w-full h-16 rounded-2xl bg-muted/20 border-2 border-transparent px-5 text-sm font-black focus:border-primary/50 outline-none appearance-none cursor-pointer uppercase italic tracking-wider"
                      >
                        {transactionType === 'expense' ? (
                          <>
                            <option value="Food">Food & Canteen</option>
                            <option value="Stationery">Books & Stationery</option>
                            <option value="Transport">Travel / Bus</option>
                            <option value="Leisure">Lifestyle</option>
                            <option value="Other">Other Expense</option>
                          </>
                        ) : (
                          <>
                            <option value="Allowance">Weekly Allowance</option>
                            <option value="Work">Part-time Work</option>
                            <option value="Other">Other Income</option>
                          </>
                        )}
                      </select>
                      <MoreVertical className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-muted-foreground" size={16} />
                    </div>
                  </div>
                </div>

                <Button 
                   onClick={addTransaction}
                   className="w-full h-20 rounded-[32px] font-black text-2xl tracking-tighter uppercase italic shadow-2xl hover:translate-y-[-2px] transition-transform"
                >
                  Confirm Registry <ArrowUpRight className="ml-2 stroke-[4]" />
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default React.memo(FinanceTracker);
