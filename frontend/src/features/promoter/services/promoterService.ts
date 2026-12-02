import {api} from '@/lib/api';

export type Promoter = {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  address?: string;
  status: 'ACTIVE' | 'ARCHIVED';
};

export type PromoterPayload = {
  name: string;
  phone?: string;
  email?: string;
  address?: string;
};

export const getPromoters = async (): Promise<Promoter[]> => {
  const response = await api.get('/promoters');
  return response.data;
};

export const createPromoter = async (payload: PromoterPayload): Promise<Promoter> => {
  const response = await api.post('/promoters', payload);
  return response.data;
};

export const updatePromoter = async (
  id: string,
  payload: PromoterPayload
): Promise<Promoter> => {
  const response = await api.put(`/promoters/${id}`, payload);
  return response.data;
};

export const archivePromoter = async (id: string): Promise<Promoter> => {
  const response = await api.patch(`/promoters/${id}/archive`);
  return response.data;
};

export const activatePromoter = async (id: string): Promise<Promoter> => {
  const response = await api.patch(`/promoters/${id}/activate`);
  return response.data;
};
