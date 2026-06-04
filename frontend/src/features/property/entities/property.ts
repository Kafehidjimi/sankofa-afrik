export type OperationType = 'DIRECT_PURCHASE' | 'COOWNERSHIP' | 'INVESTMENT' | 'TONTINE' | 'MIXED';

export type PropertyMedia = {
  id?: string;
  mediaType: 'PHOTO' | 'DOCUMENT' | string;
  fileName: string;
  fileUrl: string;
  fileMime?: string;
  fileSize?: number;
  category?: string;
  isPrimary?: boolean;
  sortOrder?: number;
};

export type Property = {
  id: string;
  title: string;
  description?: string;
  propertyType: string;
  operationType: OperationType;
  price: number;
  surface?: number;
  city?: string;
  district?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  status: string;
  legalStatus: string;
  mainImageUrl?: string;
  videoUrl?: string;
  details?: Record<string, any>;
  condition?: string;
  eligibleCopropriete?: boolean;
  eligibleInvestissement?: boolean;
  bedrooms?: number;
  bathrooms?: number;
  parkingSpaces?: number;
  expectedRoi?: number;
  dossierFees?: number;
  notaryFees?: number;
  advanceRate?: number;
  advanceAmount?: number;
  initialRequiredAmount?: number;
  totalShares?: number;
  availableShares?: number;
  sharePrice?: number;
  fundingTarget?: number;
  fundingCollected?: number;
  fundingPercent?: number;
  minimumTicket?: number;
  monthlyContribution?: number;
  maxMembers?: number;
  membersCount?: number;
  isFeatured?: boolean;
  isPublished: boolean;
  images?: string[];
  photos?: PropertyMedia[];
  documents?: PropertyMedia[];
};

export type MarketplaceStats = {
  total: number;
  directPurchase: number;
  coownership: number;
  investment: number;
  tontine: number;
};
