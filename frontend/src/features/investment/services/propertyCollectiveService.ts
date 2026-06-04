import { api } from '@/lib/api';

export async function createPropertyCollectiveSubscription(payload: any) {
  const { data } = await api.post('/property-collective-subscriptions', payload);
  return data;
}

export async function getPropertyCollectiveSubscriptions(email?: string) {
  const { data } = await api.get('/property-collective-subscriptions', { params: { email } });
  return data;
}

export async function validatePropertyCollectiveSubscription(reference: string) {
  const { data } = await api.post('/property-collective-subscriptions/validate', { reference, validatedBy: 'ADMIN' });
  return data;
}
