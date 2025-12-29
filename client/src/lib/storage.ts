export interface Transaction {
  id: string;
  date: string; // ISO date string
  description: string;
  category: string;
  amount: number;
  type: 'income' | 'expense';
}

const STORAGE_KEY = 'belanjawanku_transactions';

export const getTransactions = (): Transaction[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error('Failed to load transactions', e);
    return [];
  }
};

export const saveTransaction = (transaction: Omit<Transaction, 'id'>) => {
  const transactions = getTransactions();
  const newTransaction: Transaction = {
    ...transaction,
    id: crypto.randomUUID(),
  };
  const updated = [newTransaction, ...transactions];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return newTransaction;
};

export const updateTransaction = (updatedTransaction: Transaction) => {
  const transactions = getTransactions();
  const updated = transactions.map((t) =>
    t.id === updatedTransaction.id ? updatedTransaction : t
  );
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return updated;
};

export const deleteTransaction = (id: string) => {
  const transactions = getTransactions();
  const updated = transactions.filter((t) => t.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return updated;
};

// Mock data generator for first time users
export const seedInitialData = () => {
  if (getTransactions().length === 0) {
    const today = new Date();
    const mockData: Transaction[] = [
      {
        id: crypto.randomUUID(),
        date: today.toISOString(),
        description: 'Gaji Bulanan',
        category: 'Gaji',
        amount: 3500,
        type: 'income',
      },
      {
        id: crypto.randomUUID(),
        date: today.toISOString(),
        description: 'Barang Dapur',
        category: 'Makanan',
        amount: 150,
        type: 'expense',
      },
      {
        id: crypto.randomUUID(),
        date: new Date(today.setDate(today.getDate() - 1)).toISOString(),
        description: 'Minyak Kereta',
        category: 'Pengangkutan',
        amount: 50,
        type: 'expense',
      },
    ];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mockData));
    return mockData;
  }
  return [];
};
