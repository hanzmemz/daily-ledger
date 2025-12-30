import { useState, useEffect, useMemo } from "react";
import { Plus, Wallet, TrendingUp, TrendingDown, Filter } from "lucide-react";
import { format, startOfMonth, endOfMonth, isSameMonth, startOfYear, endOfYear, eachMonthOfInterval } from "date-fns";
import { ms } from "date-fns/locale";
import { Printer } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DashboardCard } from "@/components/dashboard-card";
import { TransactionList } from "@/components/transaction-list";
import { TransactionForm } from "@/components/transaction-form";
import { SummaryChart } from "@/components/summary-chart";
import { SavingsDashboard } from "@/components/savings-dashboard";
import { 
  getTransactions, 
  saveTransaction, 
  deleteTransaction, 
  updateTransaction, 
  seedInitialData, 
  Transaction 
} from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<string>(new Date().toISOString());
  const { toast } = useToast();

  useEffect(() => {
    seedInitialData();
    setTransactions(getTransactions());
  }, []);

  const filteredTransactions = useMemo(() => {
    const monthStart = startOfMonth(new Date(selectedMonth));
    return transactions.filter(t => isSameMonth(new Date(t.date), monthStart));
  }, [transactions, selectedMonth]);

  const summary = useMemo(() => {
    return filteredTransactions.reduce(
      (acc, curr) => {
        if (curr.type === 'income') {
          acc.income += curr.amount;
        } else {
          acc.expense += curr.amount;
        }
        return acc;
      },
      { income: 0, expense: 0 }
    );
  }, [filteredTransactions]);

  const balance = summary.income - summary.expense;

  const chartData = useMemo(() => {
    // Group by category for chart - simplistic approach for now
    // Actually, requested was "Total Monthly Income and Total Monthly Expense"
    // Let's just show a simple bar for "Pendapatan vs Perbelanjaan"
    return [
      {
        name: format(new Date(selectedMonth), 'MMMM', { locale: ms }),
        income: summary.income,
        expense: summary.expense,
      }
    ];
  }, [summary, selectedMonth]);

  const handleSave = (data: Omit<Transaction, 'id'>) => {
    if (editingTransaction) {
      const updated = updateTransaction({ ...data, id: editingTransaction.id });
      setTransactions(updated);
      toast({
        title: "Berjaya dikemaskini",
        description: "Transaksi telah berjaya dikemaskini.",
      });
      setEditingTransaction(null);
    } else {
      const newTx = saveTransaction(data);
      setTransactions(prev => [newTx, ...prev]);
      toast({
        title: "Berjaya disimpan",
        description: "Transaksi baru telah ditambah.",
      });
    }
  };

  const handleDelete = (id: string) => {
    const updated = deleteTransaction(id);
    setTransactions(updated);
    toast({
      title: "Dipadam",
      description: "Transaksi telah dipadam dari rekod.",
      variant: "destructive",
    });
  };

  const handleEdit = (t: Transaction) => {
    setEditingTransaction(t);
    setIsFormOpen(true);
  };

  const months = useMemo(() => {
    const start = startOfYear(new Date());
    const end = endOfYear(new Date());
    return eachMonthOfInterval({ start, end }).reverse();
  }, []);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20 print:bg-white print:pb-0">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-10 print:static">
        <div className="max-w-md mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-primary/10 p-2 rounded-lg">
              <Wallet className="h-5 w-5 text-primary" />
            </div>
            <h1 className="font-heading font-bold text-xl tracking-tight">Belanjawanku</h1>
          </div>
          
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={handlePrint} className="h-9 w-9 text-slate-500">
              <Printer className="h-5 w-5" />
            </Button>
            <Select 
              value={selectedMonth} 
              onValueChange={setSelectedMonth}
            >
              <SelectTrigger className="w-[140px] h-9 border-none bg-slate-100 font-medium">
                <SelectValue>
                  {format(new Date(selectedMonth), 'MMM yyyy', { locale: ms })}
                </SelectValue>
              </SelectTrigger>
              <SelectContent align="end">
                {months.map((date) => (
                  <SelectItem key={date.toISOString()} value={date.toISOString()}>
                    {format(date, 'MMMM yyyy', { locale: ms })}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 py-6 space-y-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-2 gap-4">
          <DashboardCard 
            title="Baki Semasa" 
            amount={balance} 
            icon={Wallet} 
            className="col-span-2 bg-gradient-to-br from-slate-900 to-slate-800 text-white border-none"
            type="default" // Custom style above overrides this but keeping prop
          />
          {/* Override inner styles for the dark card */}
          <style>{`
            .col-span-2 .text-muted-foreground { color: rgba(255,255,255,0.6) !important; }
            .col-span-2 .font-heading { color: white !important; }
          `}</style>

          <DashboardCard 
            title="Pendapatan" 
            amount={summary.income} 
            icon={TrendingUp} 
            type="income" 
          />
          <DashboardCard 
            title="Perbelanjaan" 
            amount={summary.expense} 
            icon={TrendingDown} 
            type="expense" 
          />
        </div>

        {/* Chart */}
        <SummaryChart data={chartData} />

        {/* Savings Dashboard */}
        <SavingsDashboard />

        {/* Transactions List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-heading font-semibold">Transaksi Terkini</h2>
            <Button variant="outline" size="sm" className="text-xs h-8">
              Lihat Semua
            </Button>
          </div>
          <TransactionList 
            transactions={filteredTransactions} 
            onDelete={handleDelete}
            onEdit={handleEdit}
          />
        </div>
      </main>

      {/* Floating Action Button */}
      <div className="fixed bottom-6 right-6 lg:right-[calc(50%-20rem)] z-50 print:hidden">
        <Button 
          size="lg" 
          className="h-14 w-14 rounded-full shadow-lg bg-primary hover:bg-emerald-600 transition-transform hover:scale-105"
          onClick={() => {
            setEditingTransaction(null);
            setIsFormOpen(true);
          }}
        >
          <Plus className="h-6 w-6" />
        </Button>
      </div>

      <TransactionForm 
        open={isFormOpen} 
        onOpenChange={(open) => {
          setIsFormOpen(open);
          if (!open) setEditingTransaction(null);
        }}
        onSubmit={handleSave}
        editingTransaction={editingTransaction}
      />
    </div>
  );
}
