export type NavTab = 'home' | 'info' | 'accounts' | 'invoices' | 'settings';

export type AccountStatus = 'settled' | 'remaining';

export interface AccountRecord {
  id: string;
  personName: string;
  totalDelivered: number;
  totalInvoices: number;
  remaining: number;
  debt: number;
  status: AccountStatus;
  phone?: string;
  lastUpdated: string;
}

export interface InvoiceRecord {
  id: string;
  invoiceNumber: string;
  personName: string;
  amount: number;
  date: string;
  notes: string;
  hasDocument: boolean;
  documentLabel?: string;
  documentImage?: string;
  status: 'paid' | 'partial' | 'pending';
}

export interface ActivityRecord {
  id: string;
  title: string;
  subtitle: string;
  timestamp: string;
  type: 'account' | 'invoice' | 'payment' | 'system';
}

export interface UserCredentials {
  username: string;
  password: string;
}
