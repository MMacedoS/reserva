// Tipos para relatórios financeiros

export interface AmountData {
  amount: string;
  amount_raw: number;
  percentage?: number;
  label?: string;
}

export interface RevenueBreakdown {
  reservations: AmountData;
  sales: AmountData;
  diaries: AmountData;
  consumptions: AmountData;
}

export interface Revenue {
  total: string;
  total_raw: number;
  breakdown: RevenueBreakdown;
}

export interface ExpensesByPaymentForm {
  [key: string]: AmountData;
}

export interface Expenses {
  total: string;
  total_raw: number;
  withdrawals: AmountData;
  by_payment_form: ExpensesByPaymentForm;
}

export interface CashFlow {
  inputs: AmountData;
  outputs: AmountData;
  withdrawals: AmountData;
  net_flow: AmountData & { status: "positive" | "negative" | "neutral" };
}

export interface PaymentMethods {
  total: string;
  total_raw: number;
  methods: {
    cash: AmountData;
    credit_card: AmountData;
    debit_card: AmountData;
    pix: AmountData;
    transfer: AmountData;
    other: AmountData;
  };
}

export interface FinancialDashboard {
  period: {
    start_date: string;
    end_date: string;
  };
  revenue: Revenue;
  expenses: Expenses;
  balance: string;
  payment_methods: PaymentMethods;
}

export interface FinancialSummary {
  revenue: Revenue;
  expenses: Expenses;
  cash_flow: CashFlow;
  payment_methods: PaymentMethods;
  summary: {
    total_revenue: string;
    total_expenses: string;
    balance: string;
    profit_margin: number;
    status: "profit" | "loss" | "break_even";
  };
}
