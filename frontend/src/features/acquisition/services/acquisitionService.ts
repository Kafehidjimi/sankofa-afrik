import { api } from '@/lib/api';
import type { EscrowAccount, Purchase, Reservation } from '../entities/acquisition';

export async function reserveProperty(payload: {
  propertyId: string;
  userEmail: string;
  reservationAmount: number;
  paymentMethod: string;
}): Promise<Reservation> {
  const { data } = await api.post('/acquisitions/reservations', payload);
  return data;
}

export async function createPurchase(payload: {
  propertyId: string;
  userEmail: string;
  totalAmount?: number;
  dossierFees?: number;
  notaryFees?: number;
  advanceAmount?: number;
  acquisitionMode: string;
  scheduleMonths?: number;
  paymentMethod: string;
}): Promise<Purchase> {
  const { data } = await api.post('/acquisitions/purchases', payload);
  return data;
}

export async function createEscrowPayment(payload: {
  purchaseId: string;
  userEmail: string;
  amount: number;
  paymentMethod: string;
  paymentType: string;
  proofUrl?: string;
  externalTransactionId?: string;
}): Promise<Purchase> {
  const { data } = await api.post('/acquisitions/escrow-payments', payload);
  return data;
}

export async function getMyReservations(email: string): Promise<Reservation[]> {
  const { data } = await api.get('/acquisitions/reservations', { params: { email } });
  return data;
}

export async function getMyPurchases(email: string): Promise<Purchase[]> {
  const { data } = await api.get('/acquisitions/purchases', { params: { email } });
  return data;
}

export async function getMyEscrowAccounts(email: string): Promise<EscrowAccount[]> {
  const { data } = await api.get('/acquisitions/escrow-accounts', { params: { email } });
  return data;
}
