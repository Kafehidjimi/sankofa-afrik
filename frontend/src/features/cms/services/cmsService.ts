import { api } from '@/lib/api';

export type CmsSlider = {
  id?: string;
  title: string;
  subtitle?: string;
  imageUrl?: string;
  videoUrl?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  displayOrder?: number;
  active?: boolean;
};

export type CmsServiceItem = {
  id?: string;
  title: string;
  description: string;
  icon?: string;
  imageUrl?: string;
  displayOrder?: number;
  active?: boolean;
};

export type CmsFaq = {
  id?: string;
  category: string;
  question: string;
  answer: string;
  displayOrder?: number;
  active?: boolean;
};

export type CmsPage = {
  id?: string;
  slug: string;
  title: string;
  subtitle?: string;
  content?: string;
  imageUrl?: string;
  status?: string;
  seoTitle?: string;
  seoDescription?: string;
};

export type CmsSimple = {
  id?: string;
  name: string;
  title?: string;
  description?: string;
  imageUrl?: string;
  linkUrl?: string;
  displayOrder?: number;
  active?: boolean;
};

export const getPublicCms = async () => (await api.get('/cms/public')).data;

export const getCmsPages = async (): Promise<CmsPage[]> => (await api.get('/cms/pages')).data;
export const saveCmsPage = async (payload: CmsPage): Promise<CmsPage> => (await api.post('/cms/pages', payload)).data;

export const getCmsSliders = async (): Promise<CmsSlider[]> => (await api.get('/cms/sliders')).data;
export const createCmsSlider = async (payload: CmsSlider) => (await api.post('/cms/sliders', payload)).data;
export const updateCmsSlider = async (id: string, payload: CmsSlider) => (await api.put(`/cms/sliders/${id}`, payload)).data;
export const deleteCmsSlider = async (id: string) => (await api.delete(`/cms/sliders/${id}`)).data;

export const getCmsServices = async (): Promise<CmsServiceItem[]> => (await api.get('/cms/services')).data;
export const createCmsService = async (payload: CmsServiceItem) => (await api.post('/cms/services', payload)).data;
export const updateCmsService = async (id: string, payload: CmsServiceItem) => (await api.put(`/cms/services/${id}`, payload)).data;
export const deleteCmsService = async (id: string) => (await api.delete(`/cms/services/${id}`)).data;

export const getCmsFaq = async (): Promise<CmsFaq[]> => (await api.get('/cms/faq')).data;
export const createCmsFaq = async (payload: CmsFaq) => (await api.post('/cms/faq', payload)).data;
export const updateCmsFaq = async (id: string, payload: CmsFaq) => (await api.put(`/cms/faq/${id}`, payload)).data;
export const deleteCmsFaq = async (id: string) => (await api.delete(`/cms/faq/${id}`)).data;

export const getCmsList = async (type: 'testimonials' | 'partners' | 'team' | 'realizations') => (await api.get(`/cms/${type}`)).data;
export const createCmsSimple = async (type: 'testimonials' | 'partners' | 'team' | 'realizations', payload: CmsSimple) => (await api.post(`/cms/${type}`, payload)).data;
export const updateCmsSimple = async (type: 'testimonials' | 'partners' | 'team' | 'realizations', id: string, payload: CmsSimple) => (await api.put(`/cms/${type}/${id}`, payload)).data;
export const deleteCmsSimple = async (type: 'testimonials' | 'partners' | 'team' | 'realizations', id: string) => (await api.delete(`/cms/${type}/${id}`)).data;

export const sendCmsContact = async (payload: any) => (await api.post('/cms/contacts', payload)).data;
export const getCmsContacts = async () => (await api.get('/cms/contacts')).data;
export const getCmsSettings = async () => (await api.get('/cms/settings')).data;
export const saveCmsSetting = async (key: string, value: string) => (await api.put(`/cms/settings/${key}`, { value })).data;

const HOMEPAGE_CONTENT_KEY = 'homepageContent';

export const getCmsContent = async () => {
  const settings = await getCmsSettings();
  const content = settings[HOMEPAGE_CONTENT_KEY];
  if (typeof content !== 'string') return content ?? null;
  return JSON.parse(content);
};

export const saveCmsContent = async (content: unknown) =>
  saveCmsSetting(HOMEPAGE_CONTENT_KEY, JSON.stringify(content));