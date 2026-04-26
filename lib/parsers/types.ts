export type BankFormat = 'tinkoff' | 'sber' | 'alfa';

export type TransactionType = 'income' | 'expense';

export type Category =
  | 'налоги'
  | 'ФОТ'
  | 'аренда'
  | 'маркетинг'
  | 'поставщики'
  | 'прочее';

export interface Transaction {
  date: Date;
  amount: number;
  type: TransactionType;
  category: Category;
  description: string;
}

export interface MonthlyAggregate {
  month: string; // YYYY-MM
  income: number;
  expense: number;
}

export interface ParsedStatement {
  transactions: Transaction[];
  monthlyAggregates: MonthlyAggregate[];
  detectedFormat: BankFormat;
}
