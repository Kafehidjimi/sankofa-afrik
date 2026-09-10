import { api, API_ORIGIN } from '@/lib/api';

export type LegalSignature = {
  id: string;
  party: 'CLIENT' | 'NOTARY' | 'SANKOFA';
  status: 'PENDING' | 'SIGNED' | 'REJECTED';
  signedAt?: string | null;
  ipAddress?: string | null;
};

export type LegalDocument = {
  id: string;
  purchaseId: string;
  assignmentId?: string | null;
  documentType: string;
  title: string;
  reference: string;
  fileUrl: string;
  status: string;
  createdAt: string;
  signatures: LegalSignature[];
};

export type AuditLog = {
  id: string;
  actorType: string;
  actorId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  status: string;
  details?: string | null;
  createdAt: string;
};

export async function generateContract(assignmentId: string, observations?: string): Promise<LegalDocument> {
  const { data } = await api.post('/legal/contracts/generate', { assignmentId, observations });
  return data;
}

export async function documentsByPurchase(purchaseId: string): Promise<LegalDocument[]> {
  const { data } = await api.get(`/legal/documents/purchase/${purchaseId}`);
  return data;
}

export async function getLegalDocument(id: string): Promise<LegalDocument> {
  const { data } = await api.get(`/legal/documents/${id}`);
  return data;
}

export async function signLegalDocument(id: string, party: LegalSignature['party'], signatureDataUrl: string, userId?: string): Promise<LegalDocument> {
  const { data } = await api.post(`/legal/documents/${id}/sign`, {
    party,
    userId,
    signatureDataUrl,
    ipAddress: 'frontend-local',
    userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown',
  });
  return data;
}

export async function latestAudit(): Promise<AuditLog[]> {
  const { data } = await api.get('/legal/audit');
  return data;
}

export function legalDocumentPdfUrl(id: string) {
  return `${API_ORIGIN}/api/legal/documents/${id}/pdf`;
}

export async function listContracts(): Promise<LegalDocument[]> {
  const { data } = await api.get('/legal/contracts');
  return data;
}

export async function signContractForSankofa(id: string, signatureDataUrl: string, userId?: string): Promise<LegalDocument> {
  const { data } = await api.post(`/legal/contracts/${id}/sign-sankofa`, {
    party: 'SANKOFA',
    userId,
    signatureDataUrl,
    ipAddress: 'frontend-local',
    userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown',
  });
  return data;
}
