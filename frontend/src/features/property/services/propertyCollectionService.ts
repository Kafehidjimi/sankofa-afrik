import { api } from '@/lib/api';

export async function createPropertyCollectionSubscription(payload: any) {
  const { data } = await api.post('/property-collections/subscriptions', payload);
  return data;
}

export async function getPropertyCollectionSubscriptions(email?: string) {
  const { data } = await api.get('/property-collections/subscriptions', { params: { email } });
  return data;
}
