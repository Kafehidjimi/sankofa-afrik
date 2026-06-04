import { api } from '@/lib/api';
import type { Payment } from '../entities/payment';

export async function getMyPayments(email: string): Promise<Payment[]> {
  const { data } = await api.get('/payments', { params: { email } });
  return data;
}

export async function getAdminPayments(): Promise<Payment[]> {
  const { data } = await api.get('/payments/admin');
  return data;
}

export async function confirmPayment(reference: string): Promise<Payment> {
  const { data } = await api.post('/payments/confirm', { reference });
  return data;
}
