import { api } from '@/lib/api';

export type AccountingAccount = {
  id: string;
  reference: string;
  name: string;
  accountType: string;
  module?: string;
  openingBalance: number;
  currentBalance: number;
  status: string;
};

export type AccountingEntry = {
  id: string;
  reference: string;
  entryType: 'INCOME' | 'OUTCOME' | 'REVENUE' | 'EXPENSE' | 'TRANSFER';
  module: string;
  sourceReference?: string;
  label: string;
  clientName?: string;
  beneficiaryName?: string;
  debitAccount?: string;
  creditAccount?: string;
  amount: number;
  paymentMethod?: string;
  status: string;
  validatedBy?: string;
  validatedAt?: string;
  createdAt?: string;
};

export type AccountingEntryPayload = {
  reference?: string;
  entryType: string;
  module: string;
  sourceReference?: string;
  label: string;
  clientName?: string;
  beneficiaryName?: string;
  debitAccountId?: string;
  creditAccountId?: string;
  amount: number;
  paymentMethod?: string;
  status?: string;
};

export type AccountingDashboard = {
  totalIncome: number;
  totalPending: number;
  totalValidated: number;
  totalRejected: number;
  totalToPay: number;
  totalSequestered: number;
  totalSankofa: number;
  byModule: { module: string; amount: number }[];
  accounts: AccountingAccount[];
  recentIncome: AccountingEntry[];
  recentOutcome: AccountingEntry[];
  journal: AccountingEntry[];
};

export type AccountingAccountPayload = {
  reference?: string;
  name: string;
  accountType: string;
  module?: string;
  openingBalance?: number;
  currentBalance?: number;
  status?: string;
};

export async function getAccountingDashboard() {
  const res = await api.get('/accounting/dashboard');
  return res.data;
}

export async function getAccountingAccounts(): Promise<AccountingAccount[]> {
  const res = await api.get('/accounting/accounts');
  return res.data;
}

export async function createAccountingAccount(payload: AccountingAccountPayload) {
  const res = await api.post('/accounting/accounts', payload);
  return res.data;
}

export async function updateAccountingAccount(id: string, payload: AccountingAccountPayload) {
  const res = await api.put(`/accounting/accounts/${id}`, payload);
  return res.data;
}

export async function archiveAccountingAccount(id: string) {
  const res = await api.patch(`/accounting/accounts/${id}/archive`);
  return res.data;
}

export async function getAccountingEntries(type?: string): Promise<AccountingEntry[]> {
  const res = await api.get('/accounting/entries', { params: type ? { type } : {} });
  return res.data;
}

export async function createAccountingEntry(payload: AccountingEntryPayload) {
  const res = await api.post('/accounting/entries', payload);
  return res.data;
}

export async function updateAccountingEntry(id: string, payload: AccountingEntryPayload) {
  const res = await api.put(`/accounting/entries/${id}`, payload);
  return res.data;
}

export async function archiveAccountingEntry(id: string) {
  const res = await api.patch(`/accounting/entries/${id}/archive`);
  return res.data;
}

export async function validateAccountingEntry(reference: string) {
  const res = await api.post('/accounting/entries/validate', { reference, validatedBy: 'Admin Sankofa' });
  return res.data;
}

export async function rejectAccountingEntry(reference: string) {
  const res = await api.post('/accounting/entries/reject', { reference, validatedBy: 'Admin Sankofa' });
  return res.data;
}
