import { api } from '@/lib/api';

export const money = (value?: number) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XOF', maximumFractionDigits: 0 }).format(Number(value || 0));

export type CoproprieteLot = {
	id: string;
	coproprieteId: string;
	coproprieteName: string;
	ownerId?: string | null;
	ownerName?: string | null;
	ownerEmail?: string | null;
	lotReference: string;
	lotType: string;
	quotePart: number;
	monthlyCharge: number;
	status: string;
};

export type CoproFundCallLine = {
	id: string;
	lotReference: string;
	ownerName?: string | null;
	ownerEmail?: string | null;
	amount: number;
	paidAmount: number;
	remainingAmount: number;
	status: string;
};

export type CoproPayment = {
	id: string;
	reference: string;
	coproprieteName: string;
	lotReference?: string | null;
	ownerName?: string | null;
	ownerEmail?: string | null;
	amount: number;
	paymentMethod: string;
	proofUrl?: string | null;
	status: string;
	canValidate: boolean;
	validatedAt?: string | null;
	validatedBy?: string | null;
};

export type CoproOwnerDashboard = {
	lots: CoproprieteLot[];
	fundCalls: CoproFundCallLine[];
	payments: CoproPayment[];
	totalDue: number;
	totalPaid: number;
	totalRemaining: number;
};

export type CoproPaymentDeclarePayload = {
	fundCallLineId?: string;
	coproprieteId: string;
	lotId?: string;
	ownerId?: string;
	amount: number;
	paymentMethod: string;
	proofUrl?: string;
};

export async function getCoproprietes() { const { data } = await api.get('/coproprietes'); return data; }
export async function createCopropriete(payload: any) { const { data } = await api.post('/coproprietes', payload); return data; }
export async function getOwners() { const { data } = await api.get('/coproprietes/owners'); return data; }
export async function createOwner(payload: any) { const { data } = await api.post('/coproprietes/owners', payload); return data; }
export async function getLots(coproprieteId?: string) { const { data } = await api.get('/coproprietes/lots', { params: { coproprieteId } }); return data; }
export async function createLot(payload: any) { const { data } = await api.post('/coproprietes/lots', payload); return data; }
export async function getCharges(coproprieteId?: string) { const { data } = await api.get('/coproprietes/charges', { params: { coproprieteId } }); return data; }
export async function createCharge(payload: any) { const { data } = await api.post('/coproprietes/charges', payload); return data; }
export async function getFundCalls(coproprieteId?: string) { const { data } = await api.get('/coproprietes/fund-calls', { params: { coproprieteId } }); return data; }
export async function generateFundCall(payload: any) { const { data } = await api.post('/coproprietes/fund-calls/generate', payload); return data; }
export async function getCoproPayments() { const { data } = await api.get('/coproprietes/payments'); return data; }
export async function declareCoproPayment(payload: CoproPaymentDeclarePayload): Promise<CoproPayment> { const { data } = await api.post('/coproprietes/payments', payload); return data; }
export async function validateCoproPayment(reference: string) { const { data } = await api.post('/coproprietes/payments/validate', { reference, validatedBy: 'ADMIN' }); return data; }
export async function getOwnerDashboard(email: string): Promise<CoproOwnerDashboard> { const { data } = await api.get<CoproOwnerDashboard>('/coproprietes/dashboard', { params: { email } }); return data; }
