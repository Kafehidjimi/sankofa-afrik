import { api } from '@/lib/api';

// ── Types ──────────────────────────────────────────────────
export type Contract = {
  id: string;
  reference: string;
  contractType: string;
  status: string;
  clientName?: string;
  clientEmail?: string;
  propertyTitle?: string;
  notaryName?: string;
  totalAmount?: number;
  fileUrl?: string;
  signedAt?: string;
  createdAt?: string;
};

// ── Données de démonstration ───────────────────────────────
const fallbackContracts: Contract[] = [
  {
    id: '1', reference: 'CTR-2025-001',
    contractType: 'PURCHASE_AGREEMENT',
    status: 'GENERATED',
    clientName: 'Emmanuel Agani',
    clientEmail: 'e.agani@mail.com',
    propertyTitle: 'Villa Riviera Golf 4',
    notaryName: 'Kouamé Assouan',
    totalAmount: 85000000,
    createdAt: '2025-10-01',
  },
  {
    id: '2', reference: 'CTR-2025-002',
    contractType: 'SALE_DEED',
    status: 'SIGNED',
    clientName: 'Marie Koné',
    clientEmail: 'm.kone@mail.com',
    propertyTitle: 'Terrain Bingerville 600m²',
    notaryName: 'Kouamé Assouan',
    totalAmount: 18000000,
    signedAt: '2025-09-15',
    createdAt: '2025-09-01',
  },
  {
    id: '3', reference: 'CTR-2025-003',
    contractType: 'COOWNERSHIP_AGREEMENT',
    status: 'DRAFT',
    clientName: 'Jean Kouassi',
    clientEmail: 'j.kouassi@mail.com',
    propertyTitle: 'Résidence Prestige',
    totalAmount: 12000000,
    createdAt: '2025-10-10',
  },
];

// ── Fonctions API ──────────────────────────────────────────
export async function getContracts(): Promise<Contract[]> {
  try {
    const { data } = await api.get<Contract[]>('/legal/contracts');
    return data?.length ? data : fallbackContracts;
  } catch {
    return fallbackContracts;
  }
}

export async function generateContract(contractId: string): Promise<void> {
  await api.post(`/legal/contracts/${contractId}/generate`);
}

export async function signContract(contractId: string): Promise<void> {
  await api.patch(`/legal/contracts/${contractId}/sign`);
}

export async function archiveContract(contractId: string): Promise<void> {
  await api.patch(`/legal/contracts/${contractId}/archive`);
}