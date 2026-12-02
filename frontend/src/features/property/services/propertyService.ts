import { API_ORIGIN, api } from '@/lib/api';
import { MarketplaceStats, OperationType, Property } from '../entities/property';

export const fallbackProperties: Property[] = [
  { id: '1', title: 'Villa Riviera Golf 4', operationType: 'DIRECT_PURCHASE', propertyType: 'VILLA', price: 85000000, surface: 450, city: 'Cocody', district: 'Abidjan', address: 'Riviera Golf 4, Cocody', bedrooms: 5, bathrooms: 6, parkingSpaces: 2, expectedRoi: 8.5, dossierFees: 100000, notaryFees: 0, advanceRate: 10, advanceAmount: 8500000, initialRequiredAmount: 8600000, status: 'PUBLISHED', legalStatus: 'VERIFIED', isPublished: true, isFeatured: true, mainImageUrl: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?q=80&w=1400&auto=format&fit=crop', images: ['https://images.unsplash.com/photo-1613490493576-7fde63acd811?q=80&w=1400&auto=format&fit=crop', 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=1400&auto=format&fit=crop', 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?q=80&w=1400&auto=format&fit=crop'], description: 'Magnifique villa duplex avec piscine, située dans le quartier résidentiel de Riviera Golf 4. Prestations haut de gamme, finitions modernes, jardin spacieux et sécurité 24/7.' },
  { id: '2', title: 'Résidence Prestige', operationType: 'COOWNERSHIP', propertyType: 'BUILDING', price: 120000000, surface: 680, city: 'Marcory', district: 'Abidjan', bedrooms: 3, bathrooms: 2, parkingSpaces: 1, expectedRoi: 7.8, dossierFees: 100000, notaryFees: 0, advanceRate: 10, advanceAmount: 12000000, initialRequiredAmount: 12100000, totalShares: 1200, availableShares: 845, sharePrice: 100000, status: 'PUBLISHED', legalStatus: 'VERIFIED', isPublished: true, isFeatured: true, mainImageUrl: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=1400&auto=format&fit=crop', description: 'Programme de copropriété à parts variables selon le bien. Revenus locatifs distribués aux copropriétaires après déduction des frais de gestion.' },
  { id: '3', title: 'Projet Green Valley', operationType: 'INVESTMENT', propertyType: 'BUILDING', price: 500000000, surface: 1200, city: 'Bingerville', district: 'Abidjan', expectedRoi: 12.5, dossierFees: 100000, notaryFees: 0, advanceRate: 10, advanceAmount: 50000000, initialRequiredAmount: 50100000, fundingTarget: 500000000, fundingCollected: 320000000, fundingPercent: 64, status: 'PUBLISHED', legalStatus: 'UNDER_REVIEW', isPublished: true, isFeatured: true, mainImageUrl: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?q=80&w=1400&auto=format&fit=crop', description: 'Projet immobilier en financement. Distribution trimestrielle prévue et distribution finale à la sortie du projet.' },
  { id: '4', title: 'Épargne Pierre Riviera', operationType: 'TONTINE', propertyType: 'VILLA', price: 70000000, surface: 300, city: 'Cocody', district: 'Abidjan', bedrooms: 4, bathrooms: 4, parkingSpaces: 2, monthlyContribution: 500000, dossierFees: 100000, notaryFees: 0, advanceRate: 10, advanceAmount: 7000000, initialRequiredAmount: 7100000, maxMembers: 12, membersCount: 8, status: 'PUBLISHED', legalStatus: 'VERIFIED', isPublished: true, mainImageUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1400&auto=format&fit=crop', description: 'Épargne Pierre à ordre fixe avec score de confiance. Les membres à jour gardent leur rang, les membres défaillants peuvent être rétrogradés.' },
  { id: '5', title: 'Terrain Bingerville', operationType: 'DIRECT_PURCHASE', propertyType: 'LAND', price: 18000000, surface: 600, city: 'Bingerville', district: 'Abidjan', dossierFees: 100000, notaryFees: 0, advanceRate: 10, advanceAmount: 1800000, initialRequiredAmount: 1900000, status: 'PUBLISHED', legalStatus: 'VERIFIED', isPublished: true, mainImageUrl: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=1400&auto=format&fit=crop', description: 'Terrain viabilisé, documents vérifiés, acquisition directe possible avec accompagnement notarial.' },
  { id: '6', title: 'Immeuble Le Phare', operationType: 'COOWNERSHIP', propertyType: 'BUILDING', price: 250000000, surface: 900, city: 'Plateau', district: 'Abidjan', expectedRoi: 9.1, dossierFees: 100000, notaryFees: 0, advanceRate: 10, advanceAmount: 25000000, initialRequiredAmount: 25100000, totalShares: 2500, availableShares: 1700, sharePrice: 150000, status: 'PUBLISHED', legalStatus: 'VERIFIED', isPublished: true, isFeatured: true, mainImageUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=1400&auto=format&fit=crop', description: 'Immeuble locatif premium ouvert à la copropriété. Prix de part variable selon le bien et rendement prévisionnel.' }
];

export function formatCurrency(value?: number) {
  if (value === undefined || value === null) return '—';
  return `${Number(value).toLocaleString('fr-FR')} FCFA`;
}


export function resolveFileUrl(url?: string) {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) return url;
  if (url.startsWith('/api/')) return `${API_ORIGIN}${url}`;
  if (url.startsWith('/uploads/')) return `${API_ORIGIN}${url}`;
  return url;
}

function normalizePropertyFiles(property: Property): Property {
  const photos = property.photos?.map((m) => ({ ...m, fileUrl: resolveFileUrl(m.fileUrl) })) || [];
  const documents = property.documents?.map((m) => ({ ...m, fileUrl: resolveFileUrl(m.fileUrl) })) || [];
  const imagesFromApi = property.images?.map(resolveFileUrl).filter(Boolean) || [];
  const imagesFromPhotos = photos.map((p) => p.fileUrl).filter(Boolean);
  const mainImageUrl = resolveFileUrl(property.mainImageUrl);

  const effectiveOperationType = property.eligibleInvestissement ? 'INVESTMENT' : property.eligibleCopropriete ? 'COOWNERSHIP' : property.operationType;

  return {
    ...property,
    operationType: effectiveOperationType as OperationType,
    mainImageUrl,
    photos,
    documents,
    images: imagesFromPhotos.length ? imagesFromPhotos : imagesFromApi.length ? imagesFromApi : mainImageUrl ? [mainImageUrl] : [],
  };
}

function normalizeProperties(properties: Property[]): Property[] {
  return properties.map(normalizePropertyFiles);
}

export async function getMarketplaceProperties(params?: { q?: string; operationType?: OperationType; city?: string; minPrice?: number; maxPrice?: number }): Promise<Property[]> {
  try {
    const { data } = await api.get<Property[]>('/properties/marketplace', { params });
    return normalizeProperties(data);
  } catch {
    let data = fallbackProperties;
    if (params?.operationType) {
      data = data.filter((p) => {
        if (params.operationType === 'INVESTMENT') return p.operationType === 'INVESTMENT' || p.eligibleInvestissement === true;
        if (params.operationType === 'COOWNERSHIP') return p.operationType === 'COOWNERSHIP' || p.eligibleCopropriete === true;
        return p.operationType === params.operationType;
      });
    }
    if (params?.q) data = data.filter((p) => `${p.title} ${p.description} ${p.city} ${p.district}`.toLowerCase().includes(params.q!.toLowerCase()));
    return data;
  }
}

export async function getFeaturedProperties(): Promise<Property[]> {
  try {
    const { data } = await api.get<Property[]>('/properties/featured');
    return normalizeProperties(data);
  } catch {
    return normalizeProperties(fallbackProperties.filter((p) => p.isFeatured));
  }
}

export async function getMarketplaceStats(): Promise<MarketplaceStats> {
  try {
    const { data } = await api.get<MarketplaceStats>('/properties/stats');
    return data;
  } catch {
    return {
      total: fallbackProperties.length,
      directPurchase: fallbackProperties.filter((p) => p.operationType === 'DIRECT_PURCHASE').length,
      coownership: fallbackProperties.filter((p) => p.operationType === 'COOWNERSHIP' || p.eligibleCopropriete === true).length,
      investment: fallbackProperties.filter((p) => p.operationType === 'INVESTMENT' || p.eligibleInvestissement === true).length,
      tontine: fallbackProperties.filter((p) => p.operationType === 'TONTINE').length,
    };
  }
}

export async function getProperty(id: string): Promise<Property | undefined> {
  try {
    const { data } = await api.get<Property>(`/properties/${id}`);
    return normalizePropertyFiles(data);
  } catch {
    const found = fallbackProperties.find((p) => p.id === id);
    return found ? normalizePropertyFiles(found) : undefined;
  }
}


export async function createProperty(payload: Partial<Property>): Promise<Property> {
  const { data } = await api.post<Property>('/properties', payload);
  return normalizePropertyFiles(data);
}

export async function updateProperty(id: string, payload: Partial<Property>): Promise<Property> {
  const { data } = await api.put<Property>(`/properties/${id}`, payload);
  return normalizePropertyFiles(data);
}

export async function uploadPropertyPhoto(propertyId: string, file: File, options?: { category?: string; primary?: boolean }): Promise<Property> {
  const formData = new FormData();
  formData.append('file', file);
  const { data } = await api.post<Property>(`/files/properties/${propertyId}/photos`, formData, {
    params: { category: options?.category, primary: options?.primary },
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return normalizePropertyFiles(data);
}

export async function uploadPropertyDocument(propertyId: string, file: File, category?: string): Promise<Property> {
  const formData = new FormData();
  formData.append('file', file);
  const { data } = await api.post<Property>(`/files/properties/${propertyId}/documents`, formData, {
    params: { category },
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return normalizePropertyFiles(data);
}

export async function getAdminProperties(): Promise<Property[]> {
  try {
    const { data } = await api.get<Property[]>('/properties');
    return normalizeProperties(data);
  } catch {
    return normalizeProperties(fallbackProperties);
  }
}
