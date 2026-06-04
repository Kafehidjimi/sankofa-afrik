import { api } from '@/lib/api';

export const money = (value?: number) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XOF', maximumFractionDigits: 0 }).format(Number(value || 0));

export async function getInvestmentCatalog() { const { data } = await api.get('/investments/catalog'); return data; }
export async function getInvestmentProjects() { const { data } = await api.get('/investments/projects'); return data; }
export async function createInvestmentProject(payload: any) { const { data } = await api.post('/investments/projects', payload); return data; }
export async function updateInvestmentProject(id: string, payload: any) { const { data } = await api.put(`/investments/projects/${id}`, payload); return data; }
export async function archiveInvestmentProject(id: string) { const { data } = await api.patch(`/investments/projects/${id}/archive`); return data; }
export async function publishInvestmentProject(id: string) { const { data } = await api.patch(`/investments/projects/${id}/publish`); return data; }
export async function subscribeInvestment(payload: any) { const { data } = await api.post('/investments/subscriptions', payload); return data; }
export async function getInvestmentSubscriptions(email?: string) { const { data } = await api.get('/investments/subscriptions', { params: { email } }); return data; }
export async function getInvestmentPayments() { const { data } = await api.get('/investments/payments'); return data; }
export async function declareInvestmentPayment(payload: any) { const { data } = await api.post('/investments/payments', payload); return data; }
export async function validateInvestmentPayment(reference: string) { const { data } = await api.post('/investments/payments/validate', { reference, validatedBy: 'ADMIN' }); return data; }

export function projectTypeLabel(type: string) {
  if (type === 'FINANCIAL_INVESTMENT') return 'Investissement financier';
  if (type === 'LAND_PREFINANCING') return 'Préfinancement foncier';
  if (type === 'WORK_FOR_LOTS') return 'Travaux contre lots';
  return type;
}
